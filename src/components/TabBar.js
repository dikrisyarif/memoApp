// src/components/TabBar.js
import React from 'react';
import { Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../utils/theme';

export default function TabBar({ tabs, active, onChange, onLockedPress }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={s.wrap}
      contentContainerStyle={s.content}
    >
      {tabs.map((t) => {
        const isActive = active === t.id;
        const isLocked = Boolean(t.locked);
        return (
          <TouchableOpacity
            key={t.id}
            activeOpacity={isLocked ? 0.9 : 0.75}
            onPress={() => {
              if (isLocked) {
                if (onLockedPress) onLockedPress(t);
                return;
              }
              onChange(t.id);
            }}
            style={[s.tab, isActive && s.tabActive, isLocked && s.tabLocked]}
          >
            {isLocked && (
              <Ionicons
                name="lock-closed"
                size={12}
                color={C.muted}
                style={{ marginRight: 5 }}
              />
            )}
            <Text
              style={[
                s.label,
                isActive && s.labelActive,
                isLocked && s.labelLocked,
              ]}
            >
              {t.label}
            </Text>
          </TouchableOpacity>
        );
      })}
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: C.primary },
  tabLocked: { opacity: 0.55 },
  label: { fontSize: 13, fontWeight: '600', color: C.sub },
  labelActive: { color: C.primary },
  labelLocked: { color: C.muted },
});
