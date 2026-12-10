// src/components/DatePickerField.js
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, Colors, Radius } from '../utils/theme';
import { BottomSheet } from './UI';

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];
const DAYS_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function toIsoDate(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function formatDisplayDate(iso) {
  const dt = parseIsoDate(iso);
  if (!dt) return '';
  const dayName = DAYS_SHORT[dt.getDay()];
  const d = String(dt.getDate()).padStart(2, '0');
  const m = MONTHS_SHORT[dt.getMonth()];
  const y = dt.getFullYear();
  return `${dayName}, ${d} ${m} ${y} (${iso})`;
}

export default function DatePickerField({ label, value, onChange, required }) {
  const [open, setOpen] = useState(false);

  const initialDate = parseIsoDate(value) || new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  useEffect(() => {
    if (open) {
      const target = parseIsoDate(value) || new Date();
      setViewYear(target.getFullYear());
      setViewMonth(target.getMonth());
    }
  }, [open, value]);

  const todayIso = toIsoDate(new Date());

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const selectQuickOffset = (offsetDays) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    onChange(toIsoDate(d));
    setOpen(false);
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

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
          {value ? formatDisplayDate(value) : 'Pilih tanggal transaksi...'}
        </Text>
        <Ionicons name="calendar-outline" size={18} color={Colors.primary} />
      </TouchableOpacity>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title={label || 'Pilih Tanggal'}>
        <View style={s.quickRow}>
          <TouchableOpacity style={s.quickChip} onPress={() => selectQuickOffset(0)}>
            <Text style={s.quickText}>Hari Ini</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickChip} onPress={() => selectQuickOffset(-1)}>
            <Text style={s.quickText}>Kemarin</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.quickChip} onPress={() => selectQuickOffset(-2)}>
            <Text style={s.quickText}>2 Hari Lalu</Text>
          </TouchableOpacity>
        </View>

        <View style={s.calHeader}>
          <TouchableOpacity onPress={prevMonth} style={s.navBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={18} color={C.text} />
          </TouchableOpacity>
          <Text style={s.calTitle}>
            {MONTHS_ID[viewMonth]} {viewYear}
          </Text>
          <TouchableOpacity onPress={nextMonth} style={s.navBtn} activeOpacity={0.7}>
            <Ionicons name="chevron-forward" size={18} color={C.text} />
          </TouchableOpacity>
        </View>

        <View style={s.weekRow}>
          {DAYS_SHORT.map((d, idx) => (
            <View key={d} style={s.weekCell}>
              <Text style={[s.weekText, idx === 0 && { color: C.red }]}>{d}</Text>
            </View>
          ))}
        </View>

        <View style={s.grid}>
          {cells.map((day, idx) => {
            if (!day) return <View key={'empty-' + idx} style={s.dayCell} />;
            const cellIso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const isSelected = cellIso === value;
            const isToday = cellIso === todayIso;
            const isSunday = idx % 7 === 0;

            return (
              <TouchableOpacity
                key={cellIso}
                style={s.dayCell}
                activeOpacity={0.75}
                onPress={() => {
                  onChange(cellIso);
                  setOpen(false);
                }}
              >
                <View
                  style={[
                    s.dayCircle,
                    isToday && !isSelected && s.dayToday,
                    isSelected && s.daySelected,
                  ]}
                >
                  <Text
                    style={[
                      s.dayText,
                      isSunday && { color: C.red },
                      isToday && !isSelected && { color: Colors.primary, fontWeight: '700' },
                      isSelected && { color: '#fff', fontWeight: '700' },
                    ]}
                  >
                    {day}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </BottomSheet>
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
  pickerText: { flex: 1, fontSize: 14, color: C.text, fontWeight: '500' },
  quickRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  quickChip: {
    flex: 1,
    backgroundColor: Colors.primaryLight,
    paddingVertical: 8,
    borderRadius: Radius.md,
    alignItems: 'center',
  },
  quickText: { fontSize: 12, fontWeight: '700', color: Colors.primary },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: C.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  weekRow: { flexDirection: 'row', marginBottom: 6 },
  weekCell: { width: '14.28%', alignItems: 'center' },
  weekText: { fontSize: 11, fontWeight: '700', color: C.muted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingBottom: 8 },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayToday: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  daySelected: {
    backgroundColor: Colors.primary,
  },
  dayText: { fontSize: 13, color: C.text, fontWeight: '500' },
});
