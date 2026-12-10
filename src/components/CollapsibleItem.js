// src/components/CollapsibleItem.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { C } from '../utils/theme';
import { Divider } from './UI';

export default function CollapsibleItem({ index, title, subtitle, onDelete, children, initialOpen = true }) {
  const [open, setOpen] = useState(initialOpen);

  return (
    <View style={s.wrap}>
      {/* Header */}
      <TouchableOpacity activeOpacity={0.7} onPress={() => setOpen(o => !o)} style={s.header}>
        <View style={s.badge}>
          <Text style={s.badgeText}>{index + 1}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.title} numberOfLines={1}>{title}</Text>
          {!open && subtitle ? <Text style={s.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        <TouchableOpacity onPress={onDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={s.deleteBtn}>🗑</Text>
        </TouchableOpacity>
        <Text style={[s.chevron, open && s.chevronOpen]}>›</Text>
      </TouchableOpacity>

      {/* Body */}
      {open && (
        <View style={s.body}>
          <Divider />
          <View style={{ padding: 14 }}>{children}</View>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: '#fff', borderRadius: 12,
    borderWidth: 1, borderColor: '#E5E7EB',
    overflow: 'hidden', marginBottom: 10,
  },
  header: {
    flexDirection: 'row', alignItems: 'center',
    padding: 12, paddingHorizontal: 14, gap: 10,
  },
  badge: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: '#EFF6FF',
    alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontSize: 12, fontWeight: '700', color: C.primary },
  title: { fontSize: 13, fontWeight: '600', color: C.text },
  subtitle: { fontSize: 11, color: C.muted, marginTop: 1 },
  deleteBtn: { fontSize: 15, marginRight: 4 },
  chevron: { fontSize: 20, color: C.muted, transform: [{ rotate: '90deg' }] },
  chevronOpen: { transform: [{ rotate: '-90deg' }] },
  body: {},
});
