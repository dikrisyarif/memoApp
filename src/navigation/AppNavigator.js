// src/navigation/AppNavigator.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { C, Colors, Shadow } from '../utils/theme';
import { filterByMenu } from '../data';
import { Loading } from '../components/UI';

import LoginScreen                from '../screens/LoginScreen';
import DashboardScreen            from '../screens/DashboardScreen';
import MemoMenuScreen             from '../screens/MemoMenuScreen';
import MemoListScreen             from '../screens/MemoListScreen';
import MemoDetailScreen           from '../screens/MemoDetailScreen';
import OnHandScreen               from '../screens/OnHandScreen';
import MemoFormScreen             from '../screens/MemoFormScreen';
import ProfileScreen              from '../screens/ProfileScreen';
import ApprovalAvailabilityScreen from '../screens/ApprovalAvailabilityScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

const TAB_CONFIG = [
  { name: 'HomeTab',    icon: 'home',          iconOut: 'home-outline',          label: 'Home'  },
  { name: 'MemoTab',   icon: 'document-text', iconOut: 'document-text-outline', label: 'Memo'  },
  { name: 'ProfileTab',icon: 'person',        iconOut: 'person-outline',        label: 'Profil'},
];

// ── Custom Tab Bar ────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation, onHandCnt }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[tb.bar, { paddingBottom: insets.bottom, height: 60 + insets.bottom }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const tab     = TAB_CONFIG.find(t => t.name === route.name);
        if (!tab) return null;

        const badgeCount = route.name === 'MemoTab' ? onHandCnt : 0;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.8}
            style={tb.item}
          >
            {focused ? (
              <View style={tb.pill}>
                <Ionicons name={tab.icon} size={17} color={Colors.primary} />
                <Text style={tb.pillLabel}>{tab.label}</Text>
              </View>
            ) : (
              <View style={tb.ghost}>
                <Ionicons name={tab.iconOut} size={24} color={C.muted} />
                {badgeCount > 0 && (
                  <View style={tb.badge}>
                    <Text style={tb.badgeText}>{badgeCount > 9 ? '9+' : String(badgeCount)}</Text>
                  </View>
                )}
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const tb = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.border,
    paddingTop: 8,
    ...Shadow.md,
  },
  item: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: 20,
  },
  pillLabel: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  ghost:     { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  badge: {
    position: 'absolute', top: -4, right: -10,
    backgroundColor: Colors.danger, borderRadius: 8,
    minWidth: 16, height: 16,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3,
  },
  badgeText: { fontSize: 9, color: '#fff', fontWeight: '700' },
});

// ── Stack header options ──────────────────────────────────
const sOpts = (title) => ({
  headerShown: true,
  headerTitle: title,
  headerStyle: { backgroundColor: Colors.primary },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '700', fontSize: 16 },
  headerShadowVisible: false,
  headerBackTitle: '',
  statusBarColor: Colors.primary,
  statusBarStyle: 'light',
});

// ── Stacks ────────────────────────────────────────────────
function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard"  component={DashboardScreen} />
      <Stack.Screen name="MemoList"   component={MemoListScreen}   options={({ route }) => sOpts(route.params?.menu || 'Memo')} />
      <Stack.Screen name="MemoDetail" component={MemoDetailScreen} options={sOpts('Detail Memo')} />
      <Stack.Screen name="OnHand"     component={OnHandScreen}     options={sOpts('On Hand')} />
      <Stack.Screen name="MemoForm"   component={MemoFormScreen}   options={({ route }) => sOpts(route.params?.memoId ? 'Edit Memo' : route.params?.memoType === 'reimbursement' ? 'Buat Reimbursement' : 'Buat Open Memo')} />
    </Stack.Navigator>
  );
}

function MemoStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MemoMenu"   component={MemoMenuScreen} />
      <Stack.Screen name="MemoList"   component={MemoListScreen}   options={({ route }) => sOpts(route.params?.menu || 'Memo')} />
      <Stack.Screen name="MemoDetail" component={MemoDetailScreen} options={sOpts('Detail Memo')} />
      <Stack.Screen name="OnHand"     component={OnHandScreen}     options={sOpts('On Hand')} />
      <Stack.Screen name="MemoForm"   component={MemoFormScreen}   options={({ route }) => sOpts(route.params?.memoId ? 'Edit Memo' : route.params?.memoType === 'reimbursement' ? 'Buat Reimbursement' : 'Buat Open Memo')} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Profile"              component={ProfileScreen} />
      <Stack.Screen name="ApprovalAvailability" component={ApprovalAvailabilityScreen} options={sOpts('Approval Availability')} />
    </Stack.Navigator>
  );
}

// ── Bottom Tabs ───────────────────────────────────────────
function MainTabs() {
  const { memos, user } = useAuth();
  const onHandCnt = user ? filterByMenu(memos, 'On Hand', user).length : 0;

  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} onHandCnt={onHandCnt} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="HomeTab"    component={DashboardStack} />
      <Tab.Screen name="MemoTab"    component={MemoStack} />
      <Tab.Screen name="ProfileTab" component={ProfileStack} />
    </Tab.Navigator>
  );
}

// ── Root ──────────────────────────────────────────────────
export default function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade_from_bottom' }}>
        {user
          ? <Stack.Screen name="Main"  component={MainTabs} />
          : <Stack.Screen name="Login" component={LoginScreen} />
        }
      </Stack.Navigator>
    </NavigationContainer>
  );
}