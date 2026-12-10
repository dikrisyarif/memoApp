// src/components/SelectField.js
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet, SafeAreaView } from 'react-native';
import { C } from '../utils/theme';

export default function SelectField({ label, value, onChange, options, required }) {
  const [open, setOpen] = useState(false);

  return (
    <View style={s.wrap}>
      {label && (
        <Text style={s.label}>
          {label}{required && <Text style={{ color: C.red }}> *</Text>}
        </Text>
      )}
      <TouchableOpacity style={s.picker} onPress={() => setOpen(true)} activeOpacity={0.8}>
        <Text style={[s.pickerText, !value && { color: C.muted }]} numberOfLines={1}>
          {value || 'Pilih...'}
        </Text>
        <Text style={s.chevron}>▾</Text>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setOpen(false)} />
        <SafeAreaView style={s.sheet}>
          <View style={s.sheetHandle} />
          <Text style={s.sheetTitle}>{label || 'Pilih opsi'}</Text>
          <FlatList
            data={options}
            keyExtractor={item => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[s.option, item === value && s.optionActive]}
                onPress={() => { onChange(item); setOpen(false); }}
                activeOpacity={0.7}
              >
                <Text style={[s.optionText, item === value && { color: C.primary, fontWeight: '700' }]}>
                  {item}
                </Text>
                {item === value && <Text style={s.checkmark}>✓</Text>}
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.border }} />}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: C.sub, marginBottom: 5 },
  picker: {
    borderWidth: 1, borderColor: C.border, borderRadius: 8,
    paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: C.white,
    flexDirection: 'row', alignItems: 'center',
  },
  pickerText: { flex: 1, fontSize: 14, color: C.text },
  chevron: { color: C.muted, fontSize: 14 },
  overlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: C.white, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    maxHeight: '60%', paddingBottom: 20,
  },
  sheetHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: C.border, alignSelf: 'center', marginVertical: 12,
  },
  sheetTitle: {
    fontSize: 15, fontWeight: '700', color: C.text,
    paddingHorizontal: 16, marginBottom: 8,
  },
  option: { paddingHorizontal: 16, paddingVertical: 13, flexDirection: 'row', alignItems: 'center' },
  optionActive: { backgroundColor: C.primaryL },
  optionText: { flex: 1, fontSize: 14, color: C.text },
  checkmark: { fontSize: 14, color: C.primary, fontWeight: '700' },
});
