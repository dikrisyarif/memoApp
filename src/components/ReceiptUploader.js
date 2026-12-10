// src/components/ReceiptUploader.js
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Image, Modal,
  StyleSheet, Alert, ActivityIndicator, Dimensions, Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Ionicons } from '@expo/vector-icons';
import { prepareAndAnalyzeReceipt } from '../services/receiptAiService';
import { formatRupiah } from '../utils/reimbursementAggregator';
import { C, Colors, Radius, Shadow } from '../utils/theme';

const { width: SW } = Dimensions.get('window');

const CAT_BADGE = {
  restaurant: { label: 'Restoran / F&B', color: '#059669', bg: '#ECFDF5' },
  retail:     { label: 'Retail / Gift',  color: '#1A56DB', bg: '#EBF2FF' },
  fuel:       { label: 'BBM / Bensin',   color: '#D97706', bg: '#FFFBEB' },
  toll:       { label: 'Tol',            color: '#475569', bg: '#F1F5F9' },
  parking:    { label: 'Parkir',         color: '#475569', bg: '#F1F5F9' },
  other:      { label: 'Lainnya',        color: '#64748B', bg: '#F8FAFC' },
};

async function saveToAppStorage(sourceUri, prefix = 'Struk') {
  const destDir = FileSystem.documentDirectory + 'attachments/';
  const info = await FileSystem.getInfoAsync(destDir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(destDir, { intermediates: true });
  }
  const destPath = `${destDir}${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}.jpg`;
  await FileSystem.copyAsync({ from: sourceUri, to: destPath });
  const copied = await FileSystem.getInfoAsync(destPath);
  return { uri: destPath, size: copied.size || 0 };
}

function findSemanticDuplicate(aiData, currentList) {
  if (!aiData) return null;
  const normMerchant = (aiData.merchantName || '').trim().toLowerCase();
  const normDate = (aiData.transactionDate || '').trim();
  const amt = Number(aiData.totalAmount) || 0;

  return currentList.find((r) => {
    if (r.aiStatus !== 'verified' || !r.aiData) return false;
    const rMerchant = (r.aiData.merchantName || '').trim().toLowerCase();
    const rDate = (r.aiData.transactionDate || '').trim();
    const rAmt = Number(r.aiData.totalAmount) || 0;

    const sameMerchant = normMerchant && rMerchant && normMerchant === rMerchant;
    const sameAmount = amt > 0 && amt === rAmt;
    const sameOrUnknownDate = !normDate || !rDate || normDate === rDate;
    return sameMerchant && sameAmount && sameOrUnknownDate;
  });
}

export default function ReceiptUploader({
  receipts = [],
  onReceiptAdded,
  onReceiptRemoved,
}) {
  const [processingText, setProcessingText] = useState('');
  const [strikeCount, setStrikeCount] = useState(0);
  const [previewReceipt, setPreviewReceipt] = useState(null);

  const processSingleAsset = async (rawUri, displayName, currentList) => {
    const existingHashes = new Set(currentList.map((r) => r.imageHash).filter(Boolean));
    const analysis = await prepareAndAnalyzeReceipt(rawUri, existingHashes);

    // Tolak instan jika file/foto identik (Exact Hash Match)
    if (!analysis.ok && analysis.code === 'DUPLICATE_IMAGE') {
      Alert.alert('Struk Duplikat Ditolak', analysis.message);
      return null;
    }

    if (analysis.ok) {
      const stored = await saveToAppStorage(analysis.processedUri, 'StrukAI');
      setStrikeCount(0);

      const candidate = {
        id: Date.now() + Math.floor(Math.random() * 10000),
        name: displayName || `Struk_${Date.now()}.jpg`,
        uri: stored.uri,
        mimeType: 'image/jpeg',
        size: stored.size,
        imageHash: analysis.imageHash,
        aiStatus: 'verified',
        aiData: analysis.aiData,
      };

      // Cek kemiripan transaksi (misal memotret ulang struk kertas yang sama dengan kamera)
      const semanticDup = findSemanticDuplicate(analysis.aiData, currentList);
      if (semanticDup) {
        return new Promise((resolve) => {
          Alert.alert(
            'Struk Serupa Terdeteksi',
            `Struk dari "${analysis.aiData.merchantName}" sebesar ${formatRupiah(analysis.aiData.totalAmount)} sudah ada di daftar.\n\nJika ini adalah foto ulang dari struk yang sama, pilih Batalkan agar nominal tidak terhitung ganda.`,
            [
              {
                text: 'Batalkan (Duplikat)',
                style: 'destructive',
                onPress: async () => {
                  try {
                    await FileSystem.deleteAsync(stored.uri, { idempotent: true });
                  } catch (_) {}
                  resolve(null);
                },
              },
              {
                text: 'Tetap Tambahkan',
                onPress: () => resolve(candidate),
              },
            ]
          );
        });
      }

      return candidate;
    }

    // Gagal validasi AI / file korup
    const nextStrikes = strikeCount + 1;
    setStrikeCount(nextStrikes);

    const allowManual = analysis.canManualFallback && nextStrikes >= 2;

    return new Promise((resolve) => {
      if (!allowManual) {
        Alert.alert(
          'Foto Struk Ditolak',
          `${analysis.message}\n\n(Percobaan gagal: ${nextStrikes}/2. Pastikan seluruh teks dan total harga terlihat jelas.)`,
          [{ text: 'Foto / Pilih Ulang', onPress: () => resolve(null) }]
        );
      } else {
        Alert.alert(
          'Verifikasi AI Gagal (2x)',
          `${analysis.message}\n\nAnda dapat mengambil ulang foto atau melampirkannya sebagai bukti manual (ditandai [Unverified Receipt] untuk review GA).`,
          [
            { text: 'Batal / Foto Ulang', style: 'cancel', onPress: () => resolve(null) },
            {
              text: 'Lampirkan Manual',
              onPress: async () => {
                try {
                  const targetUri = analysis.processedUri || rawUri;
                  const stored = await saveToAppStorage(targetUri, 'StrukManual');
                  setStrikeCount(0);
                  resolve({
                    id: Date.now() + Math.floor(Math.random() * 10000),
                    name: displayName || `Manual_Struk_${Date.now()}.jpg`,
                    uri: stored.uri,
                    mimeType: 'image/jpeg',
                    size: stored.size,
                    imageHash: analysis.imageHash || '',
                    aiStatus: 'manual_unverified',
                    aiData: null,
                  });
                } catch (_) {
                  resolve(null);
                }
              },
            },
          ]
        );
      }
    });
  };

  const handleCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin Kamera Ditolak', 'Aktifkan izin kamera di pengaturan perangkat.');
      return;
    }

    const res = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.85,
      allowsEditing: false,
    });

    if (res.canceled || !res.assets?.[0]) return;
    const asset = res.assets[0];

    setProcessingText('Memverifikasi struk dengan AI...');
    const item = await processSingleAsset(asset.uri, asset.fileName || 'Kamera_Struk.jpg', receipts);
    setProcessingText('');

    if (item) onReceiptAdded(item);
  };

  const handleGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin Galeri Ditolak', 'Aktifkan izin galeri untuk memilih foto struk.');
      return;
    }

    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
      allowsMultipleSelection: true,
    });

    if (res.canceled || !res.assets?.length) return;

    // Lacak daftar berjalan dalam satu batch multi-select agar duplikat dalam 1 pilihan langsung tertangkap
    let runningList = [...receipts];
    for (let i = 0; i < res.assets.length; i++) {
      const asset = res.assets[i];
      setProcessingText(`Menganalisis struk ${i + 1}/${res.assets.length}...`);
      const item = await processSingleAsset(
        asset.uri,
        asset.fileName || `Galeri_Struk_${i + 1}.jpg`,
        runningList
      );
      if (item) {
        runningList = [...runningList, item];
        onReceiptAdded(item);
      }
    }
    setProcessingText('');
  };

  const confirmDelete = (item) => {
    Alert.alert('Hapus Struk?', `Hapus "${item.name}" dari daftar reimbursement?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          if (item.uri?.startsWith(FileSystem.documentDirectory)) {
            const fi = await FileSystem.getInfoAsync(item.uri);
            if (fi.exists) await FileSystem.deleteAsync(item.uri, { idempotent: true });
          }
          onReceiptRemoved(item.id);
        },
      },
    ]);
  };

  const busy = Boolean(processingText);

  return (
    <View style={s.wrap}>
      <Text style={s.label}>
        Upload Struk / Bukti Transaksi <Text style={{ color: C.red }}>*</Text>
      </Text>
      <Text style={s.hint}>
        Unggah 1 atau beberapa struk (restoran, bensin, tol, dll). AI akan otomatis membaca rincian, memilih venue utama, dan menghitung total biaya.
      </Text>

      <View style={s.btnRow}>
        <TouchableOpacity
          style={[s.pickBtn, s.camBtn, busy && { opacity: 0.6 }]}
          activeOpacity={0.8}
          onPress={handleCamera}
          disabled={busy}
        >
          <Ionicons name="camera-outline" size={20} color={Colors.success} />
          <Text style={[s.pickBtnText, { color: Colors.success }]}>Foto Kamera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[s.pickBtn, s.galBtn, busy && { opacity: 0.6 }]}
          activeOpacity={0.8}
          onPress={handleGallery}
          disabled={busy}
        >
          <Ionicons name="images-outline" size={20} color={Colors.primary} />
          <Text style={[s.pickBtnText, { color: Colors.primary }]}>Pilih Galeri</Text>
        </TouchableOpacity>
      </View>

      {busy && (
        <View style={s.loadingBox}>
          <ActivityIndicator size="small" color={Colors.primary} />
          <Text style={s.loadingText}>{processingText}</Text>
        </View>
      )}

      {receipts.length > 0 && (
        <View style={s.list}>
          {receipts.map((item) => {
            const isVerified = item.aiStatus === 'verified' && item.aiData;
            const cat = isVerified ? (CAT_BADGE[item.aiData.categoryType] || CAT_BADGE.other) : null;

            return (
              <View key={item.id} style={[s.itemCard, Shadow.sm]}>
                <TouchableOpacity
                  style={s.itemMain}
                  activeOpacity={0.8}
                  onPress={() => setPreviewReceipt(item)}
                >
                  <Image source={{ uri: item.uri }} style={s.thumb} />
                  <View style={{ flex: 1 }}>
                    <View style={s.topBadgeRow}>
                      {isVerified ? (
                        <View style={[s.statusPill, { backgroundColor: cat.bg }]}>
                          <Text style={[s.statusPillText, { color: cat.color }]}>{cat.label}</Text>
                        </View>
                      ) : (
                        <View style={[s.statusPill, { backgroundColor: C.amberL }]}>
                          <Text style={[s.statusPillText, { color: C.amber }]}>Unverified Manual</Text>
                        </View>
                      )}
                      {isVerified && item.aiData.transactionDate ? (
                        <Text style={s.dateText}>{item.aiData.transactionDate}</Text>
                      ) : null}
                    </View>

                    <Text style={s.merchant} numberOfLines={1}>
                      {isVerified ? item.aiData.merchantName : item.name}
                    </Text>

                    <Text style={s.summary} numberOfLines={2}>
                      {isVerified
                        ? item.aiData.itemsSummary
                        : 'Struk manual tanpa ekstraksi AI - input nominal secara manual.'}
                    </Text>

                    {isVerified && (
                      <Text style={s.amount}>{formatRupiah(item.aiData.totalAmount)}</Text>
                    )}
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => confirmDelete(item)}
                  style={s.delBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="trash-outline" size={18} color={C.red} />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}

      <Modal
        visible={Boolean(previewReceipt)}
        animationType="slide"
        onRequestClose={() => setPreviewReceipt(null)}
      >
        <View style={s.previewRoot}>
          <View style={s.previewHeader}>
            <TouchableOpacity onPress={() => setPreviewReceipt(null)} style={s.previewClose}>
              <Ionicons name="close" size={20} color={C.text} />
            </TouchableOpacity>
            <Text style={s.previewTitle} numberOfLines={1}>
              {previewReceipt?.aiData?.merchantName || previewReceipt?.name || 'Struk'}
            </Text>
            <View style={{ width: 36 }} />
          </View>
          {previewReceipt?.uri && (
            <Image source={{ uri: previewReceipt.uri }} style={s.previewImg} resizeMode="contain" />
          )}
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '700', color: C.sub, marginBottom: 4 },
  hint: { fontSize: 11, color: C.muted, lineHeight: 16, marginBottom: 10 },
  btnRow: { flexDirection: 'row', gap: 10 },
  pickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
  },
  camBtn: { borderColor: Colors.success, backgroundColor: Colors.successLight },
  galBtn: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight },
  pickBtnText: { fontSize: 13, fontWeight: '700' },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.md,
    padding: 12,
    marginTop: 10,
  },
  loadingText: { fontSize: 12, fontWeight: '600', color: Colors.primary },
  list: { marginTop: 12, gap: 8 },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.bg,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: C.border,
    padding: 10,
  },
  itemMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 52, height: 64, borderRadius: 8, backgroundColor: '#E2E8F0' },
  topBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  statusPill: { borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  statusPillText: { fontSize: 10, fontWeight: '700' },
  dateText: { fontSize: 10, color: C.muted },
  merchant: { fontSize: 13, fontWeight: '700', color: C.text },
  summary: { fontSize: 11, color: C.sub, marginTop: 1, lineHeight: 15 },
  amount: { fontSize: 13, fontWeight: '800', color: Colors.success, marginTop: 3 },
  delBtn: { paddingLeft: 10, paddingVertical: 8 },
  previewRoot: { flex: 1, backgroundColor: '#fff' },
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'android' ? 40 : 54,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },
  previewClose: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewTitle: { flex: 1, textAlign: 'center', fontSize: 14, fontWeight: '700', color: C.text, marginHorizontal: 8 },
  previewImg: { width: SW, flex: 1, backgroundColor: '#0F172A' },
});
