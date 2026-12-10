// src/screens/ApprovalAvailabilityScreen.js
import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { C } from '../utils/theme';
import { POSITIONS_LIST } from '../data';
import { Section, Divider, GhostBtn, PrimaryBtn, DangerBtn, BottomSheet, InfoBanner } from '../components/UI';
import SelectField from '../components/SelectField';
import { Field } from '../components/UI';

const MODE_CONFIG = {
  skip:    { label: 'Auto Skip',       desc: 'Langsung dilewati',          color: C.amber,   bg: C.amberL },
  replace: { label: 'Ganti (Replace)', desc: 'Dialihkan ke orang lain',    color: C.primary, bg: C.primaryL },
};

export default function ApprovalAvailabilityScreen() {
  const { user } = useAuth();

  const [entries, setEntries] = useState([
    {
      id: 1,
      from: '2026-04-10', to: '2026-04-14',
      position: user?.pos || '',
      reason: 'Annual Leave',
      mode: 'skip',
      replaceBy: '', remark: '',
    },
  ]);

  const [showForm, setShowForm] = useState(false);
  const [editIdx,  setEditIdx]  = useState(null);
  const [form, setForm] = useState({
    from: '', to: '', position: user?.pos || '',
    reason: '', mode: 'skip', replaceBy: '', remark: '',
  });

  const openAdd = () => {
    setForm({ from: '', to: '', position: user?.pos || '', reason: '', mode: 'skip', replaceBy: '', remark: '' });
    setEditIdx(null);
    setShowForm(true);
  };

  const openEdit = (i) => {
    setForm({ ...entries[i] });
    setEditIdx(i);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.from || !form.to) {
      Alert.alert('Wajib diisi', 'Tanggal dari dan sampai harus diisi');
      return;
    }
    if (form.mode === 'replace' && !form.replaceBy.trim()) {
      Alert.alert('Wajib diisi', 'Nama pengganti harus diisi jika mode Replace');
      return;
    }
    if (editIdx !== null) {
      setEntries(e => e.map((x, i) => i === editIdx ? { ...form, id: x.id } : x));
    } else {
      setEntries(e => [...e, { ...form, id: Date.now() }]);
    }
    setShowForm(false);
  };

  const handleDelete = (i) => {
    Alert.alert('Hapus', 'Hapus pengaturan cuti ini?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => setEntries(e => e.filter((_, j) => j !== i)) },
    ]);
  };

  const formatDate = (d) => {
    if (!d) return '—';
    const [y, m, day] = d.split('-');
    const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    return `${day} ${months[parseInt(m) - 1]} ${y}`;
  };

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: C.bg }}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
      >
        <InfoBanner
          text="Saat cuti, memo yang menunggu persetujuan Anda akan otomatis di-skip atau dialihkan ke pengganti sesuai pengaturan di bawah."
        />

        {/* Add button */}
        <View style={s.addRow}>
          <Text style={s.countText}>{entries.length} pengaturan aktif</Text>
          <PrimaryBtn label="+ Tambah" onPress={openAdd} small />
        </View>

        {entries.length === 0 ? (
          <View style={s.empty}>
            <Text style={s.emptyIcon}>🗓</Text>
            <Text style={s.emptyTitle}>Belum ada pengaturan cuti</Text>
            <Text style={s.emptyDesc}>Tambahkan pengaturan agar memo tidak terhenti saat Anda tidak ada</Text>
            <View style={{ marginTop: 16 }}>
              <PrimaryBtn label="Tambah Sekarang" onPress={openAdd} />
            </View>
          </View>
        ) : (
          entries.map((e, i) => {
            const mode = MODE_CONFIG[e.mode];
            return (
              <Section key={e.id} style={{ marginBottom: 12 }}>
                <View style={s.entryPad}>
                  {/* Date + mode */}
                  <View style={s.entryTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.dateRange}>{formatDate(e.from)} — {formatDate(e.to)}</Text>
                      <Text style={s.entryPos}>{e.position}</Text>
                    </View>
                    <View style={[s.modeBadge, { backgroundColor: mode.bg }]}>
                      <Text style={[s.modeBadgeText, { color: mode.color }]}>{mode.label}</Text>
                    </View>
                  </View>

                  {/* Detail rows */}
                  <View style={s.detailBox}>
                    {e.reason ? (
                      <View style={s.detailRow}>
                        <Text style={s.detailKey}>Alasan</Text>
                        <Text style={s.detailVal}>{e.reason}</Text>
                      </View>
                    ) : null}
                    {e.mode === 'replace' && e.replaceBy ? (
                      <View style={s.detailRow}>
                        <Text style={s.detailKey}>Digantikan oleh</Text>
                        <Text style={[s.detailVal, { fontWeight: '700', color: C.primary }]}>{e.replaceBy}</Text>
                      </View>
                    ) : null}
                    {e.remark ? (
                      <View style={s.detailRow}>
                        <Text style={s.detailKey}>Keterangan</Text>
                        <Text style={[s.detailVal, { maxWidth: '60%', textAlign: 'right' }]}>{e.remark}</Text>
                      </View>
                    ) : null}
                  </View>

                  {/* Actions */}
                  <View style={s.entryActions}>
                    <GhostBtn label="✏  Edit" onPress={() => openEdit(i)} small />
                    <DangerBtn label="🗑  Hapus" onPress={() => handleDelete(i)} small />
                  </View>
                </View>
              </Section>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add/Edit Bottom Sheet */}
      <BottomSheet
        visible={showForm}
        onClose={() => setShowForm(false)}
        title={editIdx !== null ? 'Edit Pengaturan' : 'Tambah Pengaturan Cuti'}
      >
        {/* Date row */}
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
          <View style={{ flex: 1 }}>
            <Text style={s.fieldLabel}>Dari Tanggal <Text style={{ color: C.red }}>*</Text></Text>
            <TextInput
              value={form.from}
              onChangeText={v => setForm(f => ({ ...f, from: v }))}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={C.muted}
              style={s.dateInput}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.fieldLabel}>Sampai Tanggal <Text style={{ color: C.red }}>*</Text></Text>
            <TextInput
              value={form.to}
              onChangeText={v => setForm(f => ({ ...f, to: v }))}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={C.muted}
              style={s.dateInput}
            />
          </View>
        </View>

        <SelectField
          label="Posisi / Jabatan"
          value={form.position}
          onChange={v => setForm(f => ({ ...f, position: v }))}
          options={[user?.pos, ...POSITIONS_LIST.filter(p => p !== user?.pos)]}
        />

        <Field
          label="Alasan Cuti"
          value={form.reason}
          onChangeText={v => setForm(f => ({ ...f, reason: v }))}
          placeholder="Contoh: Annual Leave, Sakit, Dinas..."
        />

        {/* Mode selector */}
        <Text style={[s.fieldLabel, { marginBottom: 8 }]}>Tindakan saat ada memo masuk</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
          {Object.entries(MODE_CONFIG).map(([key, cfg]) => {
            const active = form.mode === key;
            return (
              <TouchableOpacity
                key={key}
                onPress={() => setForm(f => ({ ...f, mode: key }))}
                activeOpacity={0.8}
                style={[
                  s.modeOption,
                  active && { borderColor: cfg.color, backgroundColor: cfg.bg },
                ]}
              >
                <Text style={[s.modeLabel, active && { color: cfg.color }]}>{cfg.label}</Text>
                <Text style={s.modeDesc}>{cfg.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {form.mode === 'replace' && (
          <Field
            label="Digantikan oleh (Nama Karyawan)"
            value={form.replaceBy}
            onChangeText={v => setForm(f => ({ ...f, replaceBy: v }))}
            placeholder="Nama karyawan pengganti..."
            required
          />
        )}

        <Field
          label="Keterangan Tambahan"
          value={form.remark}
          onChangeText={v => setForm(f => ({ ...f, remark: v }))}
          placeholder="Opsional..."
        />

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
          <GhostBtn label="Batal" onPress={() => setShowForm(false)} />
          <PrimaryBtn label="Simpan" onPress={handleSave} />
        </View>
      </BottomSheet>
    </>
  );
}

const s = StyleSheet.create({
  content:  { padding: 16, flexGrow: 1 },
  addRow:   { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  countText:{ fontSize: 13, color: C.sub },

  empty:      { alignItems: 'center', paddingVertical: 48 },
  emptyIcon:  { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  emptyDesc:  { fontSize: 13, color: C.muted, textAlign: 'center', marginTop: 6, lineHeight: 20 },

  entryPad:   { padding: 14 },
  entryTop:   { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  dateRange:  { fontSize: 14, fontWeight: '700', color: C.text },
  entryPos:   { fontSize: 11, color: C.muted, marginTop: 2 },
  modeBadge:  { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  modeBadgeText: { fontSize: 11, fontWeight: '700' },

  detailBox:  { backgroundColor: C.bg, borderRadius: 8, padding: 10, marginBottom: 12 },
  detailRow:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  detailKey:  { fontSize: 12, color: C.sub },
  detailVal:  { fontSize: 12, color: C.text, fontWeight: '500' },

  entryActions: { flexDirection: 'row', gap: 8 },

  fieldLabel: { fontSize: 12, fontWeight: '600', color: C.sub, marginBottom: 5 },
  dateInput: {
    borderWidth: 1, borderColor: C.border, borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 10,
    fontSize: 13, color: C.text, backgroundColor: C.white,
  },
  modeOption: {
    flex: 1, borderWidth: 2, borderColor: C.border,
    borderRadius: 10, padding: 10, backgroundColor: C.white,
  },
  modeLabel: { fontSize: 12, fontWeight: '700', color: C.text },
  modeDesc:  { fontSize: 11, color: C.muted, marginTop: 2 },
});
