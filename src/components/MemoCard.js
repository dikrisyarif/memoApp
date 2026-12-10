// src/components/MemoCard.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { C, Shadow, Radius, statusColor, statusBg } from '../utils/theme';
import { Badge } from './UI';

const MENU_ACCENT = {
  Inbox: '#1A56DB', 'On Hand': '#7C3AED',
  'In Progress': '#D97706', Approved: '#059669',
  Draft: '#94A3B8', Rejected: '#DC2626',
};

export default function MemoCard({ memo, onPress, menu }) {
  const accent = MENU_ACCENT[menu] || '#94A3B8';
  const rejStep = menu === 'Rejected' ? memo.approvalSteps.find(s => s.status === 'rejected') : null;

  // Current progress for In Progress cards
  const doneSteps  = memo.approvalSteps.filter(s => s.status === 'approved').length;
  const totalSteps = memo.approvalSteps.length;
  const pct = totalSteps > 0 ? Math.round((doneSteps / totalSteps) * 100) : 0;

  return (
    <TouchableOpacity activeOpacity={0.8} onPress={onPress} style={s.touch}>
      <View style={[s.card, Shadow.md]}>
        {/* Colored left accent bar */}
        <View style={[s.accent, { backgroundColor: accent }]} />

        <View style={s.body}>
          {/* Top row */}
          <View style={s.topRow}>
            <Text style={s.no} numberOfLines={1}>{memo.no}</Text>
            <Badge label={memo.overallStatus} />
          </View>

          {/* Reference */}
          <Text style={s.ref} numberOfLines={2}>{memo.ref}</Text>

          {/* Progress bar for In Progress */}
          {menu === 'In Progress' && totalSteps > 0 && (
            <View style={s.progressWrap}>
              <View style={s.progressBg}>
                <View style={[s.progressFill, { width: `${pct}%`, backgroundColor: accent }]} />
              </View>
              <Text style={s.progressLabel}>{pct}%</Text>
            </View>
          )}

          {/* Rejection note */}
          {rejStep && (
            <View style={s.rejBanner}>
              <Text style={s.rejText} numberOfLines={2}>
                ✕ Ditolak oleh {rejStep.name}: {rejStep.note}
              </Text>
            </View>
          )}

          {/* Footer */}
          <View style={s.footer}>
            <View style={s.authorChip}>
              <View style={[s.authorDot, { backgroundColor: accent }]} />
              <Text style={s.authorName} numberOfLines={1}>{memo.createdBy}</Text>
            </View>
            <Text style={s.date}>{memo.date}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  touch: { marginBottom: 10 },
  card: {
    backgroundColor: '#fff',
    borderRadius: Radius.lg,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  accent: { width: 4 },
  body: { flex: 1, padding: 14 },
  topRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 5,
  },
  no: { fontSize: 11, color: C.muted, flex: 1, marginRight: 8 },
  ref: { fontSize: 14, fontWeight: '700', color: C.text, marginBottom: 10, lineHeight: 21 },

  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  progressBg: { flex: 1, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: 4, borderRadius: 2 },
  progressLabel: { fontSize: 11, fontWeight: '700', color: C.sub, width: 30, textAlign: 'right' },

  rejBanner: {
    backgroundColor: '#FEF2F2', borderRadius: 6, padding: 7,
    marginBottom: 8, borderLeftWidth: 3, borderLeftColor: '#DC2626',
  },
  rejText: { fontSize: 12, color: '#DC2626', lineHeight: 18 },

  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  authorChip: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  authorDot: { width: 6, height: 6, borderRadius: 3 },
  authorName: { fontSize: 12, color: C.sub, maxWidth: 140 },
  date: { fontSize: 11, color: C.muted },
});