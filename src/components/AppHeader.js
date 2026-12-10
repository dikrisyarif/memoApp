// src/components/AppHeader.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, Shadow, Radius } from '../utils/theme';

export default function AppHeader({ title, subtitle, onBack, right, transparent }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[
      s.wrap,
      transparent ? s.transparent : s.solid,
      { paddingTop: insets.top + 6 },
    ]}>
      <View style={s.row}>
        {/* Left */}
        <View style={s.side}>
          {onBack && (
            <TouchableOpacity onPress={onBack} activeOpacity={0.7} style={s.backBtn}>
              <Text style={s.backArrow}>‹</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Center */}
        <View style={s.center}>
          <Text style={s.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={s.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
        </View>

        {/* Right */}
        <View style={[s.side, { alignItems: 'flex-end' }]}>
          {right || null}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    paddingHorizontal: 16, paddingBottom: 12,
  },
  solid: {
    backgroundColor: '#fff',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E2E8F0',
    ...Shadow.sm,
  },
  transparent: {
    backgroundColor: 'transparent',
  },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 40 },
  side: { width: 48, justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', paddingHorizontal: 4 },
  backBtn: {
    width: 36, height: 36, borderRadius: Radius.md,
    backgroundColor: '#F1F5F9',
    alignItems: 'center', justifyContent: 'center',
  },
  backArrow: { fontSize: 26, color: C.text, lineHeight: 30, marginTop: -2 },
  title: { fontSize: 16, fontWeight: '700', color: C.text, letterSpacing: -0.1 },
  subtitle: { fontSize: 11, color: C.muted, marginTop: 1 },
});