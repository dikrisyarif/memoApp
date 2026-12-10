// src/components/SelectField.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C, Colors, Radius } from '../utils/theme';

export default function SelectField({ label, value, onChange, options = [], required }) {
  const [open, setOpen] = useState(false);

  return (
    <View style={s.wrap}>
      {label && (
        <Text style={s.label}>
          {label}
          {required && <Text style={{ color: C.red }}> *</Text>}
        </Text>
      )}
      <TouchableOpacity style={s.picker} onPress={() => setOpen(true)} activeOpacity={0.8}>
        <Text style={[s.pickerText, !value && { color: C.muted }]} numberOfLines={1}>
          {value || 'Pilih...'}
        </Text>
        <Ionicons name="chevron-down" size={16} color={C.muted} />
      </TouchableOpacity>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setOpen(false)}
      >
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setOpen(false)} />
        <SafeAreaView edges={['bottom']} style={s.sheet}>
          <View style={s.sheetHandle} />
          <Text style={s.sheetTitle}>{label || 'Pilih opsi'}</Text>
          <FlatList
            data={options}
            keyExtractor={(item, idx) => item + '-' + idx}
            renderItem={({ item }) => {
              const selected = item === value;
              return (
                <TouchableOpacity
                  style={[s.option, selected && s.optionActive]}
                  onPress={() => {
                    onChange(item);
                    setOpen(false);
                  }}
                  activeOpacity={0.75}
                >
                  <Text style={[s.optionText, selected && { color: Colors.primary, fontWeight: '700' }]}>
                    {item}
                  </Text>
                  {selected && <Ionicons name="checkmark" size={17} color={Colors.primary} />}
                </TouchableOpacity>
              );
            }}
            ItemSeparatorComponent={() => (
              <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.border }} />
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: C.sub, marginBottom: 6 },
  picker: {
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: C.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  pickerText: { flex: 1, fontSize: 14, color: C.text },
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
    maxHeight: '60%',
    paddingBottom: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 12,
  },
  sheetHandle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: C.border, alignSelf: 'center', marginVertical: 12,
  },
  sheetTitle: {
    fontSize: 16, fontWeight: '700', color: C.text,
    paddingHorizontal: 16, marginBottom: 8,
  },
  option: {
    paddingHorizontal: 16, paddingVertical: 13,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  optionActive: { backgroundColor: Colors.primaryLight },
  optionText: { flex: 1, fontSize: 14, color: C.text },
});
