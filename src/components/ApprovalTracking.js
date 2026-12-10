// src/components/ApprovalTracking.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { C, Shadow, Radius } from '../utils/theme';
import { Badge } from './UI';

export default function ApprovalTracking({ steps }) {
  if (!steps || steps.length === 0) return null;
  return (
    <View style={s.wrap}>
      {steps.map((step, i) => {
        const isDone   = step.status === 'approved';
        const isRej    = step.status === 'rejected';
        const isActive = !isDone && !isRej && steps.slice(0, i).every(s => s.status === 'approved');
        const isLast   = i === steps.length - 1;

        return (
          <View key={i} style={s.row}>
            {/* Timeline */}
            <View style={s.timeline}>
              {/* Line above dot */}
              <View style={[
                s.lineSegment,
                { backgroundColor: i === 0 ? 'transparent' : steps[i - 1].status === 'approved' ? C.primary : '#E2E8F0' },
              ]} />

              {/* Dot */}
              <View style={[
                s.dot,
                isDone   && s.dotDone,
                isRej    && s.dotRej,
                isActive && s.dotActive,
              ]}>
                {isDone  && <Text style={s.dotCheck}>✓</Text>}
                {isRej   && <Text style={[s.dotCheck, { fontSize: 9 }]}>✕</Text>}
                {!isDone && !isRej && (
                  <Text style={[s.dotNum, { color: isActive ? C.primary : C.muted }]}>{i + 1}</Text>
                )}
              </View>

              {/* Line below dot */}
              <View style={[
                s.lineSegment,
                { backgroundColor: isLast ? 'transparent' : isDone ? C.primary : '#E2E8F0' },
              ]} />
            </View>

            {/* Content */}
            <View style={[s.content, isLast && { marginBottom: 0 }]}>
              <View style={s.contentTop}>
                <View style={{ flex: 1 }}>
                  <Text style={[s.name, { opacity: isDone || isActive || isRej ? 1 : 0.45 }]}>
                    {step.name}
                  </Text>
                  <Text style={s.role}>{step.pos} · {step.type}</Text>
                </View>
                <Badge label={
                  isDone   ? 'Approved' :
                  isRej    ? 'Rejected' :
                  isActive ? 'Menunggu' : 'Belum giliran'
                } />
              </View>

              {step.date ? <Text style={s.date}>{step.date}</Text> : null}
              {isActive && <Text style={s.waitText}>Menunggu persetujuan...</Text>}

              {step.note ? (
                <View style={[s.note, { borderLeftColor: isRej ? C.red : C.amber }]}>
                  <Text style={[s.noteText, { color: isRej ? C.red : C.sub }]}>
                    "{step.note}"
                  </Text>
                </View>
              ) : null}

              {step.addAttach?.length > 0 && step.addAttach.map((a, j) => (
                <Text key={j} style={s.attachLine}>📎 {a.title}</Text>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: '#fff', borderRadius: Radius.lg,
    borderWidth: 1, borderColor: '#E2E8F0',
    paddingTop: 8, paddingBottom: 4,
    ...Shadow.sm,
  },
  row: { flexDirection: 'row' },
  timeline: {
    width: 48, alignItems: 'center',
  },
  lineSegment: { width: 2, flex: 1, minHeight: 10 },
  dot: {
    width: 28, height: 28, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#F1F5F9', borderWidth: 2, borderColor: '#E2E8F0',
    marginVertical: 2,
  },
  dotDone:   { backgroundColor: C.primary, borderColor: C.primary },
  dotRej:    { backgroundColor: C.red,     borderColor: C.red },
  dotActive: { backgroundColor: '#EBF2FF', borderColor: C.primary, borderWidth: 2 },
  dotCheck:  { fontSize: 11, color: '#fff', fontWeight: '700' },
  dotNum:    { fontSize: 11, fontWeight: '700' },

  content: { flex: 1, paddingTop: 4, paddingBottom: 16, paddingRight: 16 },
  contentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  name: { fontSize: 13, fontWeight: '700', color: C.text },
  role: { fontSize: 11, color: C.muted, marginTop: 2 },
  date: { fontSize: 11, color: C.muted, marginTop: 4 },
  waitText: { fontSize: 11, color: C.primary, fontWeight: '600', marginTop: 4 },
  note: {
    marginTop: 8, backgroundColor: '#FAFAFA',
    borderRadius: 6, padding: 8,
    borderLeftWidth: 3,
  },
  noteText: { fontSize: 12, lineHeight: 18, fontStyle: 'italic' },
  attachLine: { fontSize: 11, color: C.primary, marginTop: 3 },
});