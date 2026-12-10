// src/screens/OnHandScreen.js
import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Alert, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { C, Colors, Shadow, Radius } from '../utils/theme';
import { Section, Divider, SectionTitle, GhostBtn, PrimaryBtn, DangerBtn, BottomSheet } from '../components/UI';
import ApprovalTracking from '../components/ApprovalTracking';
import AttachmentManager from '../components/AttachmentManager';
import ReimbursementDetailCard from '../components/ReimbursementDetailCard';

export default function OnHandScreen({ route, navigation }) {
  const { memoId } = route.params;
  const { memos, handleOnHandAction } = useAuth();
  const memo = memos.find(m => m.id === memoId);

  const [reason,      setReason]      = useState('');
  const [addAttach,   setAddAttach]   = useState([]);
  const [action,      setAction]      = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  if (!memo) return null;

  const openConfirm = (act) => {
    if (!reason.trim()) {
      Alert.alert('Wajib diisi', 'Catatan / alasan tidak boleh kosong');
      return;
    }
    setAction(act);
    setShowConfirm(true);
  };

  const handleSubmit = () => {
    handleOnHandAction(memo.id, action, reason, addAttach);
    setShowConfirm(false);
    navigation.goBack();
  };

  return (
    <>
      <ScrollView
        style={s.wrap}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── APPROVAL FORM ── */}
        <View style={[s.formCard, Shadow.md]}>
          <View style={s.formHeader}>
            <View style={s.formHeaderIcon}>
              <Ionicons name="create-outline" size={18} color={Colors.primary} />
            </View>
            <Text style={s.formTitle}>Form Persetujuan</Text>
          </View>

          {/* Reason */}
          <View style={s.fieldWrap}>
            <Text style={s.label}>
              Catatan / Alasan <Text style={{ color: C.red }}>*</Text>
              <Text style={s.labelSub}> (max 1000 karakter)</Text>
            </Text>
            <TextInput
              value={reason}
              onChangeText={setReason}
              placeholder="Tulis catatan atau alasan di sini..."
              placeholderTextColor={C.muted}
              multiline maxLength={1000}
              style={s.textarea}
            />
            <Text style={s.charCount}>{1000 - reason.length} karakter tersisa</Text>
          </View>

          {/* Additional attachments */}
          <View style={s.fieldWrap}>
            <Text style={s.label}>Lampiran Tambahan</Text>
            <AttachmentManager
              attachments={addAttach}
              onChange={setAddAttach}
            />
          </View>

          {/* Action buttons */}
          <View style={s.actionRow}>
            <TouchableOpacity
              style={[s.approveBtn, Shadow.md]}
              activeOpacity={0.85}
              onPress={() => openConfirm('approve')}
            >
              <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
              <Text style={s.actBtnText}>Setuju</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.rejectBtn, Shadow.md]}
              activeOpacity={0.85}
              onPress={() => openConfirm('reject')}
            >
              <Ionicons name="close-circle-outline" size={18} color="#fff" />
              <Text style={s.actBtnText}>Tolak</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── MEMO INFO ── */}
        <View style={[s.infoCard, Shadow.sm]}>
          <Text style={s.memoNo}>{memo.no}</Text>
          <Text style={s.memoRef}>{memo.ref}</Text>
          {[
            ['Dibuat oleh', memo.createdBy],
            ['Divisi',      memo.div || '-'],
            ['Tanggal',     memo.date],
          ].map(([k, v], i, arr) => (
            <View key={k}>
              <View style={s.infoRow}>
                <Text style={s.infoKey}>{k}</Text>
                <Text style={s.infoVal}>{v}</Text>
              </View>
              {i < arr.length - 1 && <Divider ml={0} />}
            </View>
          ))}
          {memo.content ? <Text style={s.bodyText}>{memo.content}</Text> : null}
        </View>

        {memo.memoType === 'reimbursement' && <ReimbursementDetailCard data={memo.reimbursement} />}

        {/* ── LAMPIRAN MEMO (view-only) ── */}
        <Text style={s.sectionLabel}>LAMPIRAN MEMO</Text>
        <View style={[s.infoCard, Shadow.sm]}>
          <AttachmentManager
            attachments={memo.attachments || []}
            onChange={() => {}}
            readOnly
          />
        </View>

        {/* ── RIWAYAT PERSETUJUAN ── */}
        <Text style={s.sectionLabel}>RIWAYAT PERSETUJUAN</Text>
        <ApprovalTracking steps={memo.approvalSteps} />

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ── CONFIRM BOTTOM SHEET ── */}
      <BottomSheet
        visible={showConfirm}
        onClose={() => setShowConfirm(false)}
        title={action === 'approve' ? 'Konfirmasi Setuju' : 'Konfirmasi Tolak'}
      >
        <View style={[s.confirmBanner, {
          backgroundColor: action === 'approve' ? C.greenL : C.redL,
          borderColor: action === 'approve' ? C.green + '44' : C.red + '44',
        }]}>
          <Ionicons
            name={action === 'approve' ? 'checkmark-circle' : 'close-circle'}
            size={20}
            color={action === 'approve' ? C.green : C.red}
          />
          <Text style={[s.confirmBannerText, { color: action === 'approve' ? C.green : C.red }]}>
            {action === 'approve' ? 'Anda akan menyetujui memo ini.' : 'Anda akan menolak memo ini.'}
          </Text>
        </View>

        <Text style={s.label}>Catatan yang akan disimpan:</Text>
        <View style={s.notePreview}>
          <Text style={{ fontSize: 13, color: reason ? C.text : C.muted, fontStyle: reason ? 'normal' : 'italic' }}>
            {reason || 'Belum diisi'}
          </Text>
        </View>

        {addAttach.length > 0 && (
          <View style={s.attachSummary}>
            <Ionicons name="attach-outline" size={14} color={C.sub} />
            <Text style={s.attachSummaryText}>{addAttach.length} lampiran tambahan</Text>
          </View>
        )}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
          <GhostBtn label="Batal" onPress={() => setShowConfirm(false)} />
          <PrimaryBtn
            label={action === 'approve' ? 'Ya, Setuju' : 'Ya, Tolak'}
            color={action === 'approve' ? C.green : C.red}
            onPress={handleSubmit}
          />
        </View>
      </BottomSheet>
    </>
  );
}

const s = StyleSheet.create({
  wrap:    { flex: 1, backgroundColor: C.bg },
  content: { padding: 16, gap: 12 },

  formCard: {
    backgroundColor: '#fff', borderRadius: 16,
    padding: 16, borderTopWidth: 3, borderTopColor: Colors.primary,
  },
  formHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  formHeaderIcon: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  formTitle: { fontSize: 14, fontWeight: '700', color: C.text },

  fieldWrap: { marginBottom: 14 },
  label:    { fontSize: 12, fontWeight: '700', color: C.sub, marginBottom: 6, letterSpacing: 0.2 },
  labelSub: { fontSize: 11, fontWeight: '400', color: C.muted },
  textarea: {
    backgroundColor: C.bg, borderWidth: 1.5, borderColor: C.border,
    borderRadius: 10, padding: 12, fontSize: 14, color: C.text,
    minHeight: 90, textAlignVertical: 'top',
  },
  charCount: { fontSize: 11, color: C.muted, textAlign: 'right', marginTop: 4 },

  actionRow:  { flexDirection: 'row', gap: 10, marginTop: 4 },
  approveBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.success, borderRadius: 10, paddingVertical: 13,
  },
  rejectBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.danger, borderRadius: 10, paddingVertical: 13,
  },
  actBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },

  infoCard: { backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  memoNo:   { fontSize: 11, color: C.muted, marginBottom: 3 },
  memoRef:  { fontSize: 15, fontWeight: '700', color: C.text, marginBottom: 12, lineHeight: 22 },
  infoRow:  { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9 },
  infoKey:  { fontSize: 13, color: C.sub },
  infoVal:  { fontSize: 13, fontWeight: '600', color: C.text },
  bodyText: { fontSize: 14, color: C.text, lineHeight: 22, marginTop: 10 },

  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: C.muted,
    letterSpacing: 0.8, marginBottom: 8, marginTop: 4,
  },

  confirmBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    borderRadius: 10, padding: 12, marginBottom: 14,
    borderWidth: 1,
  },
  confirmBannerText: { fontSize: 13, fontWeight: '600' },
  notePreview: {
    backgroundColor: C.bg, borderRadius: 8, padding: 12,
    minHeight: 44, borderWidth: 1, borderColor: C.border,
  },
  attachSummary: {
    flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8,
  },
  attachSummaryText: { fontSize: 12, color: C.sub },
});