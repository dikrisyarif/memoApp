// src/components/TabBar.js
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { C } from '../utils/theme';

export default function TabBar({ tabs, active, onChange }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={s.wrap}
      contentContainerStyle={s.content}
    >
      {tabs.map(t => (
        <TouchableOpacity
          key={t.id}
          onPress={() => onChange(t.id)}
          style={[s.tab, active === t.id && s.tabActive]}
        >
          <Text style={[s.label, active === t.id && s.labelActive]}>{t.label}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
    flexGrow: 0,
  },
  content: { flexDirection: 'row' },
  tab: {
    paddingHorizontal: 16, paddingVertical: 11,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: C.primary },
  label: { fontSize: 13, fontWeight: '600', color: C.sub, whiteSpace: 'nowrap' },
  labelActive: { color: C.primary },
});
