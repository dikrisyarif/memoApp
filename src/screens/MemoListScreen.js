// src/screens/MemoListScreen.js
import React, { useState } from 'react';
import { View, FlatList, StyleSheet, Text } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { filterByMenu } from '../data';
import { C } from '../utils/theme';
import MemoCard from '../components/MemoCard';
import { PrimaryBtn, EmptyState } from '../components/UI';
import MemoTypeModal from '../components/MemoTypeModal';

export default function MemoListScreen({ route, navigation }) {
  const { menu } = route.params;
  const { memos, user } = useAuth();
  const list = filterByMenu(memos, menu, user);
  const [pickTypeOpen, setPickTypeOpen] = useState(false);

  const handleTap = (m) => {
    if (menu === 'On Hand') {
      navigation.navigate('OnHand', { memoId: m.id });
    } else if (menu === 'Draft') {
      navigation.navigate('MemoForm', { memoId: m.id });
    } else {
      navigation.navigate('MemoDetail', { memoId: m.id });
    }
  };

  return (
    <>
      <FlatList
      data={list}
      keyExtractor={item => String(item.id)}
      contentContainerStyle={s.list}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        menu === 'Draft' ? (
          <View style={{ marginBottom: 8 }}>
            <PrimaryBtn label="+ Buat Memo Baru" onPress={() => setPickTypeOpen(true)} />
          </View>
        ) : null
      }
      ListEmptyComponent={
        <EmptyState
          message={`Tidak ada memo di ${menu}`}
          action={menu === 'Draft'
            ? <PrimaryBtn label="Buat Memo Baru" onPress={() => setPickTypeOpen(true)} />
            : null}
        />
      }
      renderItem={({ item }) => (
        <MemoCard memo={item} menu={menu} onPress={() => handleTap(item)} />
      )}
    />
      <MemoTypeModal
        visible={pickTypeOpen}
        onClose={() => setPickTypeOpen(false)}
        onSelect={(memoType) => navigation.navigate('MemoForm', { memoType })}
      />
    </>
  );
}

const s = StyleSheet.create({
  list: { padding: 16, flexGrow: 1 },
});
