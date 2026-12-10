// src/screens/ProfileScreen.js
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { C, Colors, Shadow, Radius } from '../utils/theme';
import { Divider } from '../components/UI';

// ── Sub-components ────────────────────────────────────────
function StatCard({ label, value, color }) {
  return (
    <View style={[s.statBox, Shadow.sm]}>
      <Text style={[s.statVal, { color }]}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

function InfoRow({ label, value, isLast }) {
  return (
    <View>
      <View style={s.infoRow}>
        <Text style={s.infoKey}>{label}</Text>
        <Text style={s.infoVal} numberOfLines={1}>{value}</Text>
      </View>
      {!isLast && <Divider ml={16} />}
    </View>
  );
}

function MenuRow({ icon, label, desc, onPress, isLast }) {
  return (
    <View>
      <TouchableOpacity style={s.menuRow} activeOpacity={0.7} onPress={onPress}>
        <View style={s.menuIconBox}>
          <Text style={{ fontSize: 18 }}>{icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.menuLabel}>{label}</Text>
          <Text style={s.menuDesc}>{desc}</Text>
        </View>
        <Text style={s.chevron}>›</Text>
      </TouchableOpacity>
      {!isLast && <Divider ml={58} />}
    </View>
  );
}

// ── Main ──────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const { user, memos, logout } = useAuth();
  const insets  = useSafeAreaInsets();
  const myMemos = memos.filter(m => m.createdById === user?.id);
  const initials = user?.name?.split(' ').map(w => w[0]).slice(0, 2).join('') || 'ME';

  const confirmLogout = () => Alert.alert(
    'Keluar', 'Yakin ingin keluar dari akun ini?',
    [{ text: 'Batal', style: 'cancel' }, { text: 'Keluar', style: 'destructive', onPress: logout }]
  );

  return (
    <ScrollView
      style={s.scroll}
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero header */}
      <View style={[s.hero, { paddingTop: insets.top + 20 }]}>
        <View style={[s.avatar, Shadow.blue]}>
          <Text style={s.avatarText}>{initials}</Text>
        </View>
        <Text style={s.heroName}>{user?.name}</Text>
        <Text style={s.heroPos}>{user?.pos}</Text>
        <View style={s.heroBranch}>
          <Text style={s.heroBranchText}>{user?.div} · {user?.branch}</Text>
        </View>
      </View>

      <View style={s.body}>
        {/* Stats */}
        <View style={s.statsRow}>
          <StatCard label="Dibuat"    value={myMemos.length} color={Colors.primary} />
          <StatCard label="Disetujui" value={myMemos.filter(m => m.overallStatus === 'Approved').length} color={Colors.success} />
          <StatCard label="Pending"   value={myMemos.filter(m => m.overallStatus === 'In Progress').length} color={Colors.warning} />
        </View>

        {/* Info */}
        <Text style={s.sectionLabel}>INFORMASI AKUN</Text>
        <View style={[s.card, Shadow.sm]}>
          {[
            ['Nama Lengkap', user?.name],
            ['Divisi',       user?.div],
            ['Kantor',       user?.branch],
            ['Jabatan',      user?.pos],
          ].map(([k, v], i, arr) => (
            <InfoRow key={k} label={k} value={v} isLast={i === arr.length - 1} />
          ))}
        </View>

        {/* Settings */}
        <Text style={s.sectionLabel}>PENGATURAN</Text>
        <View style={[s.card, Shadow.sm]}>
          <MenuRow
            icon="🗓" label="Approval Availability"
            desc="Atur delegasi memo saat cuti"
            onPress={() => navigation.navigate('ApprovalAvailability')}
            isLast
          />
        </View>

        {/* Logout */}
        <TouchableOpacity style={[s.logoutBtn, Shadow.sm]} onPress={confirmLogout} activeOpacity={0.85}>
          <Text style={s.logoutText}>🚪  Keluar dari Akun</Text>
        </TouchableOpacity>

        <Text style={s.versionText}>Memo App v1.0.0</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.bg },

  hero: {
    backgroundColor: C.primary,
    alignItems: 'center', paddingBottom: 28, paddingHorizontal: 20,
  },
  avatar: {
    width: 70, height: 70, borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { fontSize: 26, fontWeight: '800', color: '#fff' },
  heroName: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: -0.3 },
  heroPos:  { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 3 },
  heroBranch: {
    marginTop: 8, backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: Radius.full, paddingHorizontal: 12, paddingVertical: 4,
  },
  heroBranchText: { fontSize: 11, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },

  body: { padding: 16 },

  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 22, marginTop: 4 },
  statBox: {
    flex: 1, backgroundColor: '#fff', borderRadius: Radius.lg,
    paddingVertical: 14, alignItems: 'center',
  },
  statVal:   { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 11, color: C.sub, marginTop: 4, fontWeight: '500' },

  sectionLabel: {
    fontSize: 11, fontWeight: '700', color: C.muted,
    letterSpacing: 0.8, marginBottom: 8, marginLeft: 2,
  },
  card: {
    backgroundColor: '#fff', borderRadius: Radius.lg,
    overflow: 'hidden', marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  infoKey: { fontSize: 13, color: C.sub },
  infoVal: { fontSize: 13, fontWeight: '600', color: C.text, maxWidth: '55%', textAlign: 'right' },

  menuRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 14, gap: 12,
  },
  menuIconBox: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: Colors.primaryLight, alignItems: 'center', justifyContent: 'center',
  },
  menuLabel: { fontSize: 14, fontWeight: '600', color: C.text },
  menuDesc:  { fontSize: 11, color: C.muted, marginTop: 1 },
  chevron:   { fontSize: 20, color: C.muted },

  logoutBtn: {
    backgroundColor: C.redL, borderRadius: Radius.lg,
    paddingVertical: 15, alignItems: 'center', marginBottom: 12,
    borderWidth: 1, borderColor: C.red + '22',
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: C.red },
  versionText: { textAlign: 'center', fontSize: 11, color: C.muted },
});