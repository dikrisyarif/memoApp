// src/components/AttachmentManager.js
import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Modal, StyleSheet,
  Alert, ActivityIndicator, Image, Platform, Dimensions,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';
import { C, Colors, Shadow } from '../utils/theme';

const { width: SW, height: SH } = Dimensions.get('window');
const MAX_SIZE_MB    = 2;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

const ALLOWED_TYPES = [
  'image/jpeg','image/jpg','image/png','image/heic','image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/csv','application/csv',
];
const ALLOWED_EXT = ['jpg','jpeg','png','heic','webp','pdf','doc','docx','xls','xlsx','csv'];

// MIME map untuk IntentLauncher
const MIME_MAP = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png',
  heic: 'image/heic', webp: 'image/webp',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  csv: 'text/csv',
};

// ── Helpers ───────────────────────────────────────────────
function getFileType(mimeType, name) {
  const ext = name?.split('.').pop()?.toLowerCase() || '';
  if (mimeType?.startsWith('image/') || ['jpg','jpeg','png','heic','webp'].includes(ext)) return 'image';
  if (mimeType === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (['doc','docx'].includes(ext) || mimeType?.includes('word')) return 'word';
  if (['xls','xlsx'].includes(ext) || mimeType?.includes('excel') || mimeType?.includes('spreadsheet')) return 'excel';
  if (ext === 'csv' || mimeType?.includes('csv')) return 'csv';
  return 'other';
}

function getFileIcon(type) {
  switch (type) {
    case 'image': return { name: 'image-outline',         color: '#0891B2' };
    case 'pdf':   return { name: 'document-text-outline', color: '#DC2626' };
    case 'word':  return { name: 'document-outline',      color: '#1A56DB' };
    case 'excel': return { name: 'grid-outline',          color: '#059669' };
    case 'csv':   return { name: 'list-outline',          color: '#D97706' };
    default:      return { name: 'attach-outline',        color: C.sub    };
  }
}

const FILE_LABELS = {
  image: 'Foto / Gambar', pdf: 'PDF Document',
  word: 'Word Document',  excel: 'Excel Spreadsheet',
  csv: 'CSV File',        other: 'File',
};

function formatSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getMime(file) {
  if (file.mimeType) return file.mimeType;
  const ext = file.name?.split('.').pop()?.toLowerCase();
  return MIME_MAP[ext] || 'application/octet-stream';
}

// ── Open file natively (Android IntentLauncher) ───────────
async function openFileNative(file) {
  if (!file.uri) {
    Alert.alert('File tidak tersedia', 'Upload ulang file ini untuk membukanya.');
    return;
  }

  try {
    const mime = getMime(file);

    if (Platform.OS === 'android') {
      // Get content URI via FileSystem
      const cUri = await FileSystem.getContentUriAsync(file.uri);
      await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
        data: cUri,
        flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
        type: mime,
      });
    } else {
      // iOS: fallback ke sharing
      await Sharing.shareAsync(file.uri, { mimeType: mime, dialogTitle: file.name });
    }
  } catch (e) {
    // Kalau tidak ada app yang bisa buka
    Alert.alert(
      'Tidak bisa membuka file',
      'Tidak ada aplikasi yang terpasang untuk membuka file ini. Coba install PDF Reader atau Office app.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Bagikan',
          onPress: async () => {
            try {
              await Sharing.shareAsync(file.uri, { mimeType: getMime(file) });
            } catch (_) {}
          },
        },
      ]
    );
  }
}

// ── File Viewer Modal ─────────────────────────────────────
function FileViewerModal({ file, onClose }) {
  const [opening, setOpening] = useState(false);
  if (!file) return null;

  const type  = getFileType(file.mimeType, file.name);
  const icon  = getFileIcon(type);
  const isImg = type === 'image';

  const handleOpen = async () => {
    setOpening(true);
    await openFileNative(file);
    setOpening(false);
  };

  return (
    <Modal visible animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={fv.root}>

        {/* Header */}
        <View style={fv.header}>
          <TouchableOpacity onPress={onClose} style={fv.closeBtn} activeOpacity={0.7}>
            <Ionicons name="close" size={20} color={C.text} />
          </TouchableOpacity>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <Text style={fv.title} numberOfLines={1}>{file.name}</Text>
            <Text style={fv.subtitle}>
              {FILE_LABELS[type]}{file.size ? `  ·  ${formatSize(file.size)}` : ''}
            </Text>
          </View>
          {file.uri && (
            <TouchableOpacity
              style={fv.openHeaderBtn}
              onPress={handleOpen}
              disabled={opening}
              activeOpacity={0.8}
            >
              <Ionicons name="open-outline" size={18} color={Colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Body */}
        <View style={fv.body}>
          {isImg && file.uri ? (
            // ── Image preview ──
            <Image
              source={{ uri: file.uri }}
              style={fv.imgPreview}
              resizeMode="contain"
            />
          ) : (
            // ── Doc preview ──
            <View style={fv.docWrap}>
              <View style={[fv.docIconBg, { backgroundColor: icon.color + '15' }]}>
                <Ionicons name={icon.name} size={64} color={icon.color} />
              </View>

              <Text style={fv.docName}>{file.name}</Text>
              <Text style={fv.docMeta}>
                {FILE_LABELS[type]}{file.size ? `  ·  ${formatSize(file.size)}` : ''}
              </Text>

              {file.uri ? (
                <>
                  <Text style={fv.docHint}>
                    Tap tombol di bawah untuk membuka file menggunakan aplikasi yang terinstall di perangkat Anda.
                  </Text>
                  <TouchableOpacity
                    style={[fv.openBtn, opening && { opacity: 0.7 }, Shadow.blue]}
                    onPress={handleOpen}
                    activeOpacity={0.85}
                    disabled={opening}
                  >
                    {opening
                      ? <ActivityIndicator size="small" color="#fff" />
                      : <>
                          <Ionicons name="open-outline" size={20} color="#fff" />
                          <Text style={fv.openBtnText}>Buka File</Text>
                        </>
                    }
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={fv.shareBtn}
                    onPress={async () => {
                      try { await Sharing.shareAsync(file.uri, { mimeType: getMime(file) }); }
                      catch (_) {}
                    }}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="share-outline" size={18} color={Colors.primary} />
                    <Text style={fv.shareBtnText}>Bagikan File</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={fv.noUriBox}>
                  <Ionicons name="warning-outline" size={18} color={C.amber} />
                  <Text style={fv.noUriText}>
                    File ini adalah referensi lama. Upload ulang untuk bisa dibuka.
                  </Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const fv = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 16, paddingTop: Platform.OS === 'android' ? 48 : 58, paddingBottom: 12,
    backgroundColor: '#fff', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border,
    ...Shadow.sm,
  },
  closeBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: '#F1F5F9', alignItems: 'center', justifyContent: 'center',
  },
  title:    { fontSize: 14, fontWeight: '700', color: C.text },
  subtitle: { fontSize: 11, color: C.muted, marginTop: 1 },
  openHeaderBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
  },

  body: { flex: 1, backgroundColor: '#F3F6FC' },

  // Image
  imgPreview: { width: SW, flex: 1, backgroundColor: '#000' },

  // Doc
  docWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  docIconBg: {
    width: 130, height: 130, borderRadius: 36,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  docName: { fontSize: 16, fontWeight: '700', color: C.text, textAlign: 'center', marginBottom: 6, lineHeight: 22 },
  docMeta: { fontSize: 13, color: C.sub, marginBottom: 16 },
  docHint: { fontSize: 13, color: C.muted, textAlign: 'center', lineHeight: 20, marginBottom: 20, paddingHorizontal: 8 },

  openBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.primary, borderRadius: 14,
    paddingVertical: 14, paddingHorizontal: 32, marginBottom: 12,
  },
  openBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },

  shareBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 10, paddingHorizontal: 20,
    borderRadius: 10, borderWidth: 1.5, borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  shareBtnText: { fontSize: 13, fontWeight: '600', color: Colors.primary },

  noUriBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: C.amberL, borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: C.amber + '44', marginTop: 8,
  },
  noUriText: { flex: 1, fontSize: 12, color: C.sub, lineHeight: 18 },
});

// ── Attachment Row ────────────────────────────────────────
function AttachRow({ file, onView, onDelete, showDelete }) {
  const type = getFileType(file.mimeType, file.name);
  const icon = getFileIcon(type);
  return (
    <View style={ar.row}>
      <TouchableOpacity style={ar.main} activeOpacity={0.75} onPress={() => onView(file)}>
        <View style={[ar.iconBox, { backgroundColor: icon.color + '15' }]}>
          <Ionicons name={icon.name} size={20} color={icon.color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={ar.name} numberOfLines={1}>{file.name}</Text>
          <Text style={ar.meta}>
            {FILE_LABELS[type]}{file.size ? `  ·  ${formatSize(file.size)}` : ''}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={C.muted} />
      </TouchableOpacity>
      {showDelete && (
        <TouchableOpacity
          onPress={() => onDelete(file.id)}
          style={ar.deleteBtn}
          hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
        >
          <Ionicons name="trash-outline" size={17} color={C.red} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const ar = StyleSheet.create({
  row:       { flexDirection: 'row', alignItems: 'center' },
  main:      { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, gap: 10 },
  iconBox:   { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  name:      { fontSize: 13, fontWeight: '600', color: C.text },
  meta:      { fontSize: 11, color: C.muted, marginTop: 2 },
  deleteBtn: { paddingHorizontal: 14, paddingVertical: 12 },
});

// ── Main Component ────────────────────────────────────────
export default function AttachmentManager({ attachments = [], onChange, readOnly = false }) {
  const [viewing,   setViewing]   = useState(null);
  const [uploading, setUploading] = useState(false);

  const pickFile = async () => {
    try {
      setUploading(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: ALLOWED_TYPES,
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled) return;
      const asset = result.assets?.[0];
      if (!asset) return;

      // Validate extension
      const ext = asset.name?.split('.').pop()?.toLowerCase();
      if (!ALLOWED_EXT.includes(ext)) {
        Alert.alert('Format tidak didukung', `Hanya: foto, PDF, Word, Excel, CSV.\nFile Anda: .${ext}`);
        return;
      }

      // Validate size
      if (asset.size && asset.size > MAX_SIZE_BYTES) {
        Alert.alert('File terlalu besar', `Maks ${MAX_SIZE_MB} MB.\nUkuran: ${formatSize(asset.size)}`);
        return;
      }

      // Copy to persistent local storage
      const destDir = FileSystem.documentDirectory + 'attachments/';
      const info    = await FileSystem.getInfoAsync(destDir);
      if (!info.exists) await FileSystem.makeDirectoryAsync(destDir, { intermediates: true });

      const safeName = asset.name.replace(/\s/g, '_');
      const destPath = `${destDir}${Date.now()}_${safeName}`;
      await FileSystem.copyAsync({ from: asset.uri, to: destPath });

      onChange([...attachments, {
        id:       Date.now(),
        name:     asset.name,
        uri:      destPath,
        mimeType: asset.mimeType || MIME_MAP[ext] || '',
        size:     asset.size || 0,
      }]);
    } catch (e) {
      if (!e.message?.includes('cancel')) Alert.alert('Gagal upload', e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = (id) => {
    Alert.alert('Hapus lampiran?', 'File akan dihapus permanen.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus', style: 'destructive',
        onPress: async () => {
          const file = attachments.find(a => a.id === id);
          if (file?.uri?.startsWith(FileSystem.documentDirectory)) {
            const fi = await FileSystem.getInfoAsync(file.uri);
            if (fi.exists) await FileSystem.deleteAsync(file.uri, { idempotent: true });
          }
          onChange(attachments.filter(a => a.id !== id));
        },
      },
    ]);
  };

  return (
    <View>
      {/* Upload button */}
      {!readOnly && (
        <TouchableOpacity
          style={[ms.uploadBtn, uploading && { opacity: 0.65 }]}
          activeOpacity={0.8}
          onPress={pickFile}
          disabled={uploading}
        >
          <View style={ms.uploadIconBox}>
            {uploading
              ? <ActivityIndicator size="small" color={Colors.primary} />
              : <Ionicons name="cloud-upload-outline" size={20} color={Colors.primary} />
            }
          </View>
          <View style={{ flex: 1 }}>
            <Text style={ms.uploadBtnText}>{uploading ? 'Mengupload...' : 'Tambah Lampiran'}</Text>
            <Text style={ms.uploadHint}>Foto, PDF, Word, Excel, CSV · maks. 2 MB</Text>
          </View>
          {!uploading && <Ionicons name="add-circle-outline" size={20} color={Colors.primary} />}
        </TouchableOpacity>
      )}

      {/* File list */}
      {attachments.length > 0 && (
        <View style={[ms.list, Shadow.sm]}>
          {attachments.map((file, i) => (
            <View key={file.id ?? i}>
              {i > 0 && <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.border, marginLeft: 14 }} />}
              <AttachRow
                file={file}
                onView={setViewing}
                onDelete={handleDelete}
                showDelete={!readOnly}
              />
            </View>
          ))}
        </View>
      )}

      {/* Empty state read-only */}
      {attachments.length === 0 && readOnly && (
        <View style={ms.empty}>
          <Ionicons name="attach-outline" size={26} color={C.muted} />
          <Text style={ms.emptyText}>Tidak ada lampiran</Text>
        </View>
      )}

      {/* Viewer modal */}
      {viewing && <FileViewerModal file={viewing} onClose={() => setViewing(null)} />}
    </View>
  );
}

const ms = StyleSheet.create({
  uploadBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 1.5, borderColor: Colors.primary, borderStyle: 'dashed',
    borderRadius: 12, padding: 13, backgroundColor: Colors.primaryLight, marginBottom: 10,
  },
  uploadIconBox: {
    width: 36, height: 36, borderRadius: 9,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...Shadow.sm,
  },
  uploadBtnText: { fontSize: 14, fontWeight: '700', color: Colors.primary },
  uploadHint:    { fontSize: 11, color: C.muted, marginTop: 1 },
  list:  { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: C.border },
  empty: { alignItems: 'center', paddingVertical: 16, gap: 6 },
  emptyText: { fontSize: 13, color: C.muted },
});