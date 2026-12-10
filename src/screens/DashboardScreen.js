// src/screens/DashboardScreen.js
import React from 'react';
import {
  View, Text, TouchableOpacity, ScrollView,
  StyleSheet, StatusBar, Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { filterByMenu } from '../data';
import { C, Colors, Shadow } from '../utils/theme';

const { width } = Dimensions.get('window');
const CARD_W = width * 0.38;

const MENU_CARDS = [
  { key: 'On Hand',     label: 'On Hand',     icon: 'time-outline',         grad: '#7C3AED', blob: '#A855F7' },
  { key: 'In Progress', label: 'In Progress', icon: 'reload-outline',        grad: '#EA580C', blob: '#F97316' },
  { key: 'Inbox',       label: 'Inbox',       icon: 'mail-outline',          grad: '#0891B2', blob: '#22D3EE' },
  { key: 'Approved',    label: 'Approved',    icon: 'checkmark-circle-outline', grad: '#059669', blob: '#34D399' },
  { key: 'Draft',       label: 'Draft',       icon: 'document-text-outline', grad: '#475569', blob: '#94A3B8' },
  { key: 'Rejected',    label: 'Rejected',    icon: 'close-circle-outline',  grad: '#DC2626', blob: '#F87171' },
];

// ── Gradient Card ─────────────────────────────────────────
function GradCard({ item, count, onPress, isFirst, isLast }) {
  return (
    <TouchableOpacity
      activeOpacity={0.82}
      onPress={onPress}
      style={[
        gc.card,
        { backgroundColor: item.grad },
        isFirst && { marginLeft: 16 },
        isLast  && { marginRight: 16 },
        Shadow.lg,
      ]}
    >
      <View style={[gc.blob, { backgroundColor: item.blob }]} />
      <View style={gc.iconBox}>
        <Ionicons name={item.icon} size={22} color="rgba(255,255,255,0.9)" />
      </View>
      <Text style={gc.label} numberOfLines={2}>{item.label}</Text>
      <Text style={gc.count}>{count} memo</Text>
    </TouchableOpacity>
  );
}
const gc = StyleSheet.create({
  card: {
    width: CARD_W, borderRadius: 18,
    padding: 14, paddingBottom: 16,
    marginRight: 10, overflow: 'hidden', minHeight: 130,
  },
  blob: {
    position: 'absolute', width: 70, height: 70, borderRadius: 35,
    bottom: -20, right: -20, opacity: 0.45,
  },
  iconBox: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 12,
  },
  label: { fontSize: 13, fontWeight: '700', color: '#fff', lineHeight: 18, marginBottom: 5 },
  count: { fontSize: 12, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
});

// ── On Hand quick item ────────────────────────────────────
function OnHandItem({ memo, onPress, showDivider }) {
  return (
    <View>
      {showDivider && <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.border, marginLeft: 16 }} />}
      <TouchableOpacity style={oh.row} activeOpacity={0.75} onPress={onPress}>
        <View style={oh.iconBox}>
          <Ionicons name="time-outline" size={16} color="#7C3AED" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={oh.ref} numberOfLines={1}>{memo.ref}</Text>
          <Text style={oh.by}>{memo.createdBy} · {memo.date}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={C.muted} />
      </TouchableOpacity>
    </View>
  );
}
const oh = StyleSheet.create({
  row:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13, gap: 10 },
  iconBox:{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#F5F3FF', alignItems: 'center', justifyContent: 'center' },
  ref:    { fontSize: 13, fontWeight: '600', color: C.text },
  by:     { fontSize: 11, color: C.muted, marginTop: 2 },
});

// ── Main ──────────────────────────────────────────────────
export default function DashboardScreen({ navigation }) {
  const { user, memos } = useAuth();
  const insets = useSafeAreaInsets();

  const countOf    = key => filterByMenu(memos, key, user).length;
  const totalMemos = memos.filter(m =>
    m.createdById === user?.id || m.approvalSteps.some(s => s.name === user?.name)
  ).length;
  const doneMemos  = memos.filter(m =>
    m.overallStatus === 'Approved' &&
    (m.createdById === user?.id || m.approvalSteps.some(s => s.name === user?.name))
  ).length;
  const pct        = totalMemos > 0 ? Math.round((doneMemos / totalMemos) * 100) : 0;
  const onHandList = filterByMenu(memos, 'On Hand', user);
  const goMenu     = key => navigation.navigate('MemoList', { menu: key });
  const totalNotif = countOf('On Hand') + countOf('Inbox');

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>

        {/* ── HERO ── */}
        <View style={[s.hero, { paddingTop: insets.top + 20 }]}>

          {/* Top bar: progress ring + notif bell */}
          <View style={s.heroTopBar}>
            {/* Progress ring */}
            <View style={s.progressRing}>
              <View style={s.progressInner}>
                <Text style={s.progressPct}>{pct}%</Text>
              </View>
            </View>

            {/* Bell notif */}
            <TouchableOpacity style={s.bellBtn} activeOpacity={0.8}>
              <Ionicons name="notifications-outline" size={22} color="#fff" />
              {totalNotif > 0 && (
                <View style={s.bellBadge}>
                  <Text style={s.bellBadgeText}>{totalNotif > 9 ? '9+' : totalNotif}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Title */}
          <Text style={s.heroTitle}>Your approvals</Text>
          <Text style={s.heroSub}>{doneMemos}/{totalMemos} memo selesai</Text>

          {/* Bottom padding before cards */}
          <View style={{ height: 24 }} />
        </View>

        {/* ── HORIZONTAL SCROLL CARDS ── */}
        <View style={s.cardsOuter}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.cardsScroll}
            decelerationRate="fast"
            snapToInterval={CARD_W + 10}
            snapToAlignment="start"
          >
            {MENU_CARDS.map((m, i) => (
              <GradCard
                key={m.key} item={m}
                count={countOf(m.key)}
                onPress={() => goMenu(m.key)}
                isFirst={i === 0}
                isLast={i === MENU_CARDS.length - 1}
              />
            ))}
          </ScrollView>
        </View>

        {/* ── BODY ── */}
        <View style={s.body}>

          {/* On Hand quick list */}
          {onHandList.length > 0 && (
            <View>
              <View style={s.sectionHeader}>
                <Text style={s.sectionTitle}>Perlu Persetujuan Anda</Text>
                <TouchableOpacity onPress={() => goMenu('On Hand')}>
                  <Text style={s.seeAll}>Lihat semua</Text>
                </TouchableOpacity>
              </View>
              <View style={[s.listCard, Shadow.md]}>
                {onHandList.slice(0, 3).map((m, i) => (
                  <OnHandItem
                    key={m.id} memo={m}
                    showDivider={i > 0}
                    onPress={() => navigation.navigate('OnHand', { memoId: m.id })}
                  />
                ))}
              </View>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
}

const BLEED = 52;

const s = StyleSheet.create({
  hero: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 20,
    paddingBottom: BLEED,
  },
  heroTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  progressRing: {
    width: 62, height: 62, borderRadius: 31,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)',
    padding: 4, backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center', justifyContent: 'center',
  },
  progressInner: {
    width: 48, height: 48, borderRadius: 24,
    borderWidth: 3, borderColor: '#fff',
    borderTopColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  progressPct: { fontSize: 13, fontWeight: '800', color: '#fff' },

  bellBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute', top: 5, right: 5,
    backgroundColor: '#F97316',
    width: 16, height: 16, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: Colors.primary,
  },
  bellBadgeText: { fontSize: 8, color: '#fff', fontWeight: '800' },

  heroTitle: { fontSize: 26, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  heroSub:   { fontSize: 13, color: 'rgba(255,255,255,0.65)', marginTop: 4 },

  cardsOuter:  { marginTop: -BLEED },
  cardsScroll: { paddingVertical: 8 },

  body: { paddingHorizontal: 16, paddingTop: 18 },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: C.text },
  seeAll:       { fontSize: 12, fontWeight: '700', color: Colors.primary },
  listCard:     { backgroundColor: '#fff', borderRadius: 16, overflow: 'hidden' },
});