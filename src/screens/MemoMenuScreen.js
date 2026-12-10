// src/screens/MemoMenuScreen.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { filterByMenu } from '../data';
import { C, Colors, Shadow, Radius } from '../utils/theme';
import { Divider } from '../components/UI';
import MemoTypeModal from '../components/MemoTypeModal';

const MENUS = [
  { key: 'Inbox',       emoji: '📥', color: Colors.primary,       bg: Colors.primaryLight, desc: 'Full approved, ditujukan ke Anda' },
  { key: 'On Hand',     emoji: '⏳', color: Colors.purple,        bg: Colors.purpleLight,  desc: 'Menunggu persetujuan Anda' },
  { key: 'In Progress', emoji: '🔄', color: Colors.warning,       bg: Colors.warningLight, desc: 'Sedang dalam proses approval' },
  { key: 'Approved',    emoji: '✅', color: Colors.success,       bg: Colors.successLight, desc: 'Sudah full disetujui' },
  { key: 'Draft',       emoji: '📝', color: Colors.textSecondary, bg: '#F1F5F9',           desc: 'Belum dikirim untuk approval' },
  { key: 'Rejected',    emoji: '❌', color: Colors.danger,        bg: Colors.dangerLight,  desc: 'Ditolak oleh approver' },
];

export default function MemoMenuScreen({ navigation }) {
  const { memos, user } = useAuth();
  const insets = useSafeAreaInsets();
  const [pickTypeOpen, setPickTypeOpen] = useState(false);

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={{ padding: 16, paddingTop: insets.top + 16, paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <Text style={s.pageTitle}>Menu Memo</Text>
      <Text style={s.pageSub}>Pilih kategori yang ingin dilihat</Text>

      {/* Menu list */}
      <View style={[s.menuCard, Shadow.md]}>
        {MENUS.map((m, i) => {
          const cnt    = filterByMenu(memos, m.key, user).length;
          const active = cnt > 0;
          return (
            <View key={m.key}>
              {i > 0 && <Divider ml={58} />}
              <TouchableOpacity
                activeOpacity={active ? 0.75 : 1}
                onPress={() => navigation.navigate('MemoList', { menu: m.key })}
                style={s.row}
              >
                <View style={[s.iconBox, { backgroundColor: active ? m.bg : '#F8FAFC' }]}>
                  <Text style={{ fontSize: 18 }}>{m.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[s.menuKey, !active && { color: C.muted }]}>{m.key}</Text>
                  <Text style={s.menuDesc}>{m.desc}</Text>
                </View>
                <View style={[s.countBox, { backgroundColor: active ? m.bg : '#F1F5F9' }]}>
                  <Text style={[s.countText, { color: active ? m.color : C.muted }]}>{cnt}</Text>
                </View>
                <Text style={s.chevron}>›</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      {/* FAB-style create button */}
      <TouchableOpacity
        style={[s.createBtn, Shadow.blue]}
        activeOpacity={0.88}
        onPress={() => setPickTypeOpen(true)}
      >
        <Text style={s.createBtnText}>✏  Buat Memo Baru</Text>
      </TouchableOpacity>
      <MemoTypeModal
        visible={pickTypeOpen}
        onClose={() => setPickTypeOpen(false)}
        onSelect={(memoType) => navigation.navigate('MemoForm', { memoType })}
      />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.bg },
  pageTitle: { fontSize: 22, fontWeight: '800', color: C.text, letterSpacing: -0.4, marginBottom: 3 },
  pageSub:   { fontSize: 13, color: C.muted, marginBottom: 18 },
  menuCard:  { backgroundColor: '#fff', borderRadius: Radius.lg, overflow: 'hidden', marginBottom: 16 },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 15, gap: 12,
  },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  menuKey:  { fontSize: 14, fontWeight: '700', color: C.text },
  menuDesc: { fontSize: 11, color: C.muted, marginTop: 1 },
  countBox: { minWidth: 28, height: 24, borderRadius: 7, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  countText: { fontSize: 13, fontWeight: '700' },
  chevron:  { fontSize: 20, color: C.muted },
  createBtn: {
    backgroundColor: C.primary, borderRadius: Radius.lg,
    paddingVertical: 15, alignItems: 'center',
  },
  createBtnText: { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
});