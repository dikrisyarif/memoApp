// src/components/UI.js
import React from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  ActivityIndicator, Modal, ScrollView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, Shadow, Radius, statusColor, statusBg } from '../utils/theme';

// ── Badge ────────────────────────────────────────────────
export function Badge({ label }) {
  return (
    <View style={[s.badge, { backgroundColor: statusBg(label) }]}>
      <Text style={[s.badgeText, { color: statusColor(label) }]}>{label}</Text>
    </View>
  );
}

// ── Divider ──────────────────────────────────────────────
export function Divider({ ml = 0 }) {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.border, marginLeft: ml }} />;
}

// ── Card ─────────────────────────────────────────────────
export function Card({ children, onPress, style }) {
  const inner = <View style={[s.card, style]}>{children}</View>;
  if (onPress) return <TouchableOpacity activeOpacity={0.75} onPress={onPress}>{inner}</TouchableOpacity>;
  return inner;
}

// ── Section ──────────────────────────────────────────────
export function Section({ children, style }) {
  return <View style={[s.section, style]}>{children}</View>;
}

// ── SectionTitle ─────────────────────────────────────────
export function SectionTitle({ children, action }) {
  return (
    <View style={s.sectionTitleRow}>
      <Text style={s.sectionTitleText}>{children}</Text>
      {action}
    </View>
  );
}

// ── PrimaryBtn ───────────────────────────────────────────
export function PrimaryBtn({ label, onPress, color, disabled, small, loading }) {
  const bg = disabled || loading ? C.muted : (color || C.primary);
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={disabled || loading}
      style={[s.primaryBtn, { backgroundColor: bg }, small && s.btnSmall, Shadow.blue]}
    >
      {loading
        ? <ActivityIndicator size="small" color="#fff" />
        : <Text style={[s.primaryBtnText, small && { fontSize: 12 }]}>{label}</Text>
      }
    </TouchableOpacity>
  );
}

// ── OutlineBtn ────────────────────────────────────────────
export function OutlineBtn({ label, onPress, color, small }) {
  const c = color || C.primary;
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[s.outlineBtn, { borderColor: c }, small && s.btnSmall]}
    >
      <Text style={[s.outlineBtnText, { color: c }, small && { fontSize: 12 }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── GhostBtn (backward compat) ────────────────────────────
export function GhostBtn({ label, onPress, color, small }) {
  return <OutlineBtn label={label} onPress={onPress} color={color} small={small} />;
}

// ── DangerBtn ─────────────────────────────────────────────
export function DangerBtn({ label, onPress, small }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[s.dangerBtn, small && s.btnSmall]}
    >
      <Text style={[s.dangerBtnText, small && { fontSize: 12 }]}>{label}</Text>
    </TouchableOpacity>
  );
}

// ── Field ─────────────────────────────────────────────────
export function Field({ label, value, onChangeText, placeholder, readOnly, multiline, required }) {
  return (
    <View style={s.fieldWrap}>
      {label && (
        <Text style={s.fieldLabel}>
          {label}{required && <Text style={{ color: C.red }}> *</Text>}
        </Text>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        editable={!readOnly}
        multiline={multiline}
        numberOfLines={multiline ? 4 : 1}
        style={[
          s.fieldInput,
          multiline && s.fieldMultiline,
          readOnly && s.fieldReadOnly,
        ]}
      />
    </View>
  );
}

// ── BottomSheet Modal ─────────────────────────────────────
export function BottomSheet({ visible, onClose, title, children }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={s.modalWrap}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={onClose} />
        <View style={s.sheet}>
          <View style={s.sheetHandle} />
          {title && <Text style={s.sheetTitle}>{title}</Text>}
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

// ── Empty State ──────────────────────────────────────────
export function EmptyState({ icon = '📄', title = 'Tidak ada data', message, action }) {
  return (
    <View style={s.empty}>
      <Text style={s.emptyIcon}>{icon}</Text>
      <Text style={s.emptyTitle}>{title}</Text>
      {message ? <Text style={s.emptyMessage}>{message}</Text> : null}
      {action ? <View style={{ marginTop: 16 }}>{action}</View> : null}
    </View>
  );
}

// ── Loading ───────────────────────────────────────────────
export function Loading() {
  return (
    <View style={s.loadingWrap}>
      <ActivityIndicator size="large" color={C.primary} />
    </View>
  );
}

// ── InfoBanner ───────────────────────────────────────────
export function InfoBanner({ text, color, bg }) {
  return (
    <View style={[s.infoBanner, { backgroundColor: bg || C.primaryL, borderColor: (color || C.primary) + '44' }]}>
      <Text style={[s.infoBannerText, { color: color || C.primary }]}>{text}</Text>
    </View>
  );
}

// ── Screen wrapper (replaces SafeAreaView) ───────────────
export function Screen({ children, style }) {
  return (
    <SafeAreaView edges={['top']} style={[s.screen, style]}>
      {children}
    </SafeAreaView>
  );
}

// ── Row helper ────────────────────────────────────────────
export function Row({ children, style }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center' }, style]}>{children}</View>;
}

// ── STYLES ────────────────────────────────────────────────
const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },

  badge: { borderRadius: Radius.sm, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.2 },

  card: {
    backgroundColor: C.white, borderRadius: Radius.lg,
    overflow: 'hidden', ...Shadow.md,
  },
  section: {
    backgroundColor: C.white, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: C.border, overflow: 'hidden',
    ...Shadow.sm,
  },
  sectionTitleRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  sectionTitleText: { fontSize: 13, fontWeight: '700', color: C.text, letterSpacing: 0.1 },

  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: Radius.md, paddingVertical: 13, paddingHorizontal: 20,
    backgroundColor: C.primary,
  },
  primaryBtnText: { color: '#fff', fontSize: 14, fontWeight: '700', letterSpacing: 0.2 },

  outlineBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: Radius.md, paddingVertical: 11, paddingHorizontal: 16,
    borderWidth: 1.5, backgroundColor: C.white,
  },
  outlineBtnText: { fontSize: 13, fontWeight: '600' },

  dangerBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderRadius: Radius.md, paddingVertical: 11, paddingHorizontal: 16,
    borderWidth: 1.5, borderColor: C.red + '55', backgroundColor: C.redL,
  },
  dangerBtnText: { fontSize: 13, fontWeight: '600', color: C.red },
  btnSmall: { paddingVertical: 7, paddingHorizontal: 12 },

  fieldWrap: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: C.sub, marginBottom: 6, letterSpacing: 0.2 },
  fieldInput: {
    backgroundColor: C.white, borderWidth: 1.5, borderColor: C.border,
    borderRadius: Radius.md, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: C.text,
  },
  fieldMultiline: { minHeight: 100, textAlignVertical: 'top' },
  fieldReadOnly: { backgroundColor: C.bg, color: C.sub, borderColor: C.border },

  modalWrap: { flex: 1 },
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'transparent',
  },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: C.white,
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1,
    borderColor: C.border,
    padding: 20, paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    maxHeight: '88%',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 12,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: C.border, alignSelf: 'center', marginBottom: 16,
  },
  sheetTitle: { fontSize: 17, fontWeight: '700', color: C.text, marginBottom: 16 },

  empty: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 24 },
  emptyIcon: { fontSize: 44, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  emptyMessage: { fontSize: 13, color: C.muted, marginTop: 6, textAlign: 'center', lineHeight: 20 },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },

  infoBanner: {
    borderRadius: Radius.md, padding: 13, borderWidth: 1, marginBottom: 14,
  },
  infoBannerText: { fontSize: 12, lineHeight: 19 },
});