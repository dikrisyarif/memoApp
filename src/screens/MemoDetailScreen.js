// src/screens/MemoDetailScreen.js
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { C, Shadow, Radius } from '../utils/theme';
import { Badge, Section, Divider } from '../components/UI';
import ApprovalTracking from '../components/ApprovalTracking';
import AttachmentManager from '../components/AttachmentManager';
import ReimbursementDetailCard from '../components/ReimbursementDetailCard';

export default function MemoDetailScreen({ route }) {
  const { memoId } = route.params;
  const { memos }  = useAuth();
  const memo = memos.find(m => m.id === memoId);

  if (!memo) return null;

  return (
    <ScrollView
      style={s.wrap}
      contentContainerStyle={s.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── INFO ── */}
      <View style={[s.card, Shadow.md]}>
        <Text style={s.no}>{memo.no}</Text>
        <Text style={s.ref}>{memo.ref}</Text>
        <View style={{ marginBottom: 12 }}><Badge label={memo.overallStatus} /></View>

        {[
          ['Dibuat oleh', memo.createdBy],
          ['Divisi',      memo.div || '-'],
          ['Tanggal',     memo.date],
          ['Tipe',        'Open Memo'],
        ].map(([k, v], i, arr) => (
          <View key={k}>
            <View style={s.infoRow}>
              <Text style={s.infoKey}>{k}</Text>
              <Text style={s.infoVal}>{v}</Text>
            </View>
            {i < arr.length - 1 && <Divider ml={0} />}
          </View>
        ))}

        {memo.content ? (
          <View style={s.bodyWrap}>
            <Text style={s.bodyText}>{memo.content}</Text>
          </View>
        ) : null}
      </View>

      {memo.memoType === 'reimbursement' && <ReimbursementDetailCard data={memo.reimbursement} />}

      {/* ── APPROVAL TRACKING ── */}
      <Text style={s.sectionLabel}>APPROVAL TRACKING</Text>
      <View style={{ marginBottom: 4 }}>
        <ApprovalTracking steps={memo.approvalSteps} />
      </View>

      {/* ── LAMPIRAN (view-only) ── */}
      <Text style={s.sectionLabel}>LAMPIRAN</Text>
      <View style={[s.card, Shadow.sm]}>
        <AttachmentManager
          attachments={memo.attachments || []}
          onChange={() => {}}
          readOnly
        />
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap:    { flex: 1, backgroundColor: '#F3F6FC' },
  content: { padding: 16, gap: 4 },

  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 4 },

  no:  { fontSize: 11, color: '#94A3B8', marginBottom: 3 },
  ref: { fontSize: 16, fontWeight: '700', color: '#0F172A', lineHeight: 23, marginBottom: 8 },

  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 },
  infoKey: { fontSize: 13, color: '#475569' },
  infoVal: { fontSize: 13, fontWeight: '600', color: '#0F172A', maxWidth: '55%', textAlign: 'right' },

  bodyWrap: {
    marginTop: 12, backgroundColor: '#F3F6FC',
    borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  bodyText: { fontSize: 14, color: '#0F172A', lineHeight: 22 },

  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: '#94A3B8',
    letterSpacing: 0.8, marginBottom: 8, marginTop: 8,
  },
});