// src/components/MemoTypeModal.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MEMO_TYPES } from '../data';
import { C, Radius } from '../utils/theme';
import { BottomSheet } from './UI';

export default function MemoTypeModal({ visible, onClose, onSelect }) {
  return (
    <BottomSheet visible={visible} onClose={onClose} title="Pilih Jenis Memo">
      <Text style={s.sub}>
        Pilih template formulir memo. Alur lampiran, tujuan, dan approval tetap mengikuti standar perusahaan.
      </Text>
      <View style={s.list}>
        {MEMO_TYPES.map((item) => (
          <TouchableOpacity
            key={item.key}
            style={s.card}
            activeOpacity={0.8}
            onPress={() => {
              onClose();
              onSelect(item.key);
            }}
          >
            <View style={[s.iconBox, { backgroundColor: item.bg }]}>
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <View style={{ flex: 1 }}>
              <View style={s.titleRow}>
                <Text style={s.title}>{item.title}</Text>
                <View style={[s.badge, { backgroundColor: item.bg }]}>
                  <Text style={[s.badgeText, { color: item.color }]}>{item.badge}</Text>
                </View>
              </View>
              <Text style={s.desc}>{item.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={C.muted} />
          </TouchableOpacity>
        ))}
      </View>
    </BottomSheet>
  );
}

const s = StyleSheet.create({
  sub: { fontSize: 12, color: C.sub, lineHeight: 18, marginBottom: 14 },
  list: { gap: 10, paddingBottom: 8 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: Radius.lg,
    borderWidth: 1.5,
    borderColor: C.border,
    backgroundColor: C.white,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  title: { fontSize: 14, fontWeight: '700', color: C.text },
  badge: { borderRadius: 6, paddingHorizontal: 7, paddingVertical: 2 },
  badgeText: { fontSize: 10, fontWeight: '700' },
  desc: { fontSize: 12, color: C.sub, lineHeight: 17 },
});
