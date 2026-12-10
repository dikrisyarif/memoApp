// src/screens/MemoFormScreen.js
import React, { useState } from 'react';
import {
  View, Text, ScrollView, TextInput, TouchableOpacity,
  StyleSheet, Alert,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { C } from '../utils/theme';
import { BRANCHES, POSITIONS_LIST, ASSIGN_TYPES } from '../data';
import { Section, SectionTitle, GhostBtn, PrimaryBtn, BottomSheet, Divider, InfoBanner, Field } from '../components/UI';
import TabBar from '../components/TabBar';
import CollapsibleItem from '../components/CollapsibleItem';
import SelectField from '../components/SelectField';
import ApprovalTracking from '../components/ApprovalTracking';
import AttachmentManager from '../components/AttachmentManager';

export default function MemoFormScreen({ route, navigation }) {
  const { memoId } = route.params || {};
  const { memos, user, upsertMemo } = useAuth();
  const existingMemo = memoId ? memos.find(m => m.id === memoId) : null;

  const [tab, setTab]   = useState('memo');
  const [ref, setRef]   = useState(existingMemo?.ref || '');
  const [content, setContent] = useState(existingMemo?.content || '');
  const [attachments, setAttachments] = useState(existingMemo?.attachments || []);
  const [memoTo, setMemoTo] = useState(existingMemo?.memoTo || []);
  const [approvers, setApprovers] = useState(existingMemo?.approvalSteps?.filter(s => s.seq > 0) || []);
  const [showSend, setShowSend] = useState(false);
  const [sendNote, setSendNote] = useState('');

  const isInProgress = existingMemo?.overallStatus === 'In Progress';

  const TABS = [
    { id: 'memo',     label: 'Memo' },
    { id: 'attach',   label: 'Lampiran' },
    { id: 'memoTo',   label: 'Tujuan' },
    { id: 'approval', label: 'Approver' },
    ...(isInProgress ? [{ id: 'track', label: 'Tracking' }] : []),
  ];

  const handleSave = () => {
    const saved = {
      ...(existingMemo || {}),
      id: existingMemo?.id || Date.now(),
      ref, content, attachments, memoTo,
      approvalSteps: approvers,
      no: existingMemo?.no || 'N/A',
      overallStatus: 'Draft',
      createdBy: user.name, createdById: user.id, div: user.div,
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    upsertMemo(saved);
    navigation.goBack();
  };

  const handleSend = () => {
    if (approvers.length === 0) {
      Alert.alert('Approver kosong', 'Tambahkan minimal 1 approver sebelum mengirim');
      return;
    }
    const proposer = {
      name: user.name, pos: user.pos, type: 'Reviewed By', seq: 0,
      status: 'approved', note: sendNote,
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      addAttach: [],
    };
    const steps = [proposer, ...approvers.map((a, i) => ({ ...a, seq: i + 1, status: 'pending' }))];
    const sent = {
      ...(existingMemo || {}),
      id: existingMemo?.id || Date.now(),
      ref, content, attachments, memoTo,
      approvalSteps: steps,
      no: existingMemo?.no && existingMemo.no !== 'N/A'
        ? existingMemo.no
        : `000${Math.floor(Math.random() * 999) + 100}/01-IT/III-2026`,
      overallStatus: 'In Progress',
      createdBy: user.name, createdById: user.id, div: user.div,
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    upsertMemo(sent);
    setShowSend(false);
    navigation.goBack();
  };

  // Approver helpers
  const addApprover = () => setApprovers(a => [...a, { id: Date.now(), name: '', pos: 'Select...', type: 'Reviewed By', seq: a.length + 1, status: 'pending', note: '', date: '', addAttach: [] }]);
  const removeApprover = i => setApprovers(a => a.filter((_, j) => j !== i));
  const editApprover = (i, field, val) => setApprovers(a => a.map((x, j) => j === i ? { ...x, [field]: val } : x));

  // MemoTo helpers
  const addMemoTo   = () => setMemoTo(m => [...m, { branch: 'Head Office', position: 'Select...', employee: '' }]);
  const removeMemoTo = i => setMemoTo(m => m.filter((_, j) => j !== i));
  const editMemoTo  = (i, field, val) => setMemoTo(m => m.map((x, j) => j === i ? { ...x, [field]: val } : x));

  // Attachments handled by AttachmentManager via setAttachments

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>

        {/* ── MEMO ── */}
        {tab === 'memo' && (
          <>
            <Section>
              <View style={{ padding: 14 }}>
                {existingMemo?.no && existingMemo.no !== 'N/A' && (
                  <Field label="No. Memo" value={existingMemo.no} readOnly />
                )}
                <Field label="Tanggal" value={existingMemo?.date || new Date().toLocaleDateString('id-ID')} readOnly />
                <Field label="Referensi / Subjek" value={ref} onChangeText={setRef} placeholder="Masukkan subjek memo..." required />
                <View style={s.fieldWrap}>
                  <Text style={s.label}>Isi Memo</Text>
                  <TextInput
                    value={content}
                    onChangeText={setContent}
                    placeholder="Tulis isi memo..."
                    placeholderTextColor={C.muted}
                    multiline
                    style={s.textarea}
                  />
                  <Text style={s.charCount}>{5000 - content.length}/5000</Text>
                </View>
              </View>
            </Section>
            <View style={s.btnRow}>
              <GhostBtn label="Simpan Draft" onPress={handleSave} />
            </View>
          </>
        )}

        {/* ── LAMPIRAN ── */}
        {tab === 'attach' && (
          <View style={{ paddingTop: 4 }}>
            <Text style={s.tabSub}>Dokumen pendukung memo (foto, PDF, Word, Excel, CSV · maks 2 MB)</Text>
            <AttachmentManager
              attachments={attachments}
              onChange={setAttachments}
            />
          </View>
        )}

        {/* ── TUJUAN ── */}
        {tab === 'memoTo' && (
          <>
            <View style={s.tabHeader}>
              <Text style={s.tabSub}>Penerima setelah full approve</Text>
              <GhostBtn label="+ Tambah" small onPress={addMemoTo} />
            </View>
            {memoTo.length === 0 ? (
              <View style={s.empty}><Text style={s.emptyText}>Belum ada penerima</Text></View>
            ) : memoTo.map((r, i) => (
              <CollapsibleItem
                key={i} index={i}
                title={r.employee || `Penerima ${i + 1}`}
                subtitle={`${r.branch} · ${r.position}`}
                onDelete={() => removeMemoTo(i)}
                initialOpen={!r.employee}
              >
                <SelectField label="Cabang" value={r.branch} onChange={v => editMemoTo(i, 'branch', v)} options={BRANCHES} />
                <SelectField label="Jabatan" value={r.position} onChange={v => editMemoTo(i, 'position', v)} options={['Select...', ...POSITIONS_LIST]} />
                <Field label="Nama Karyawan" value={r.employee} onChangeText={v => editMemoTo(i, 'employee', v)} placeholder="Cari nama..." />
              </CollapsibleItem>
            ))}
          </>
        )}

        {/* ── APPROVER ── */}
        {tab === 'approval' && (
          <>
            <InfoBanner
              text={'Urutan approver menentukan alur persetujuan. Klik "Kirim" setelah daftar approver lengkap.'}
              color={C.amber} bg={C.amberL}
            />
            <View style={s.tabHeader}>
              <Text style={s.tabSub}>Daftar approver</Text>
              <GhostBtn label="+ Tambah" small onPress={addApprover} />
            </View>
            {approvers.length === 0 ? (
              <View style={s.empty}><Text style={s.emptyText}>Belum ada approver</Text></View>
            ) : approvers.map((a, i) => {
              const typeColor = a.type === 'Approved By' ? C.green : a.type === 'Acknowledged By' ? C.amber : C.primary;
              return (
                <CollapsibleItem
                  key={a.id || i} index={i}
                  title={a.name || `Approver ${i + 1}`}
                  subtitle={`${a.pos || 'Jabatan belum diisi'} · ${a.type}`}
                  onDelete={() => removeApprover(i)}
                  initialOpen={!a.name}
                >
                  <Field label="Nama Karyawan" value={a.name} onChangeText={v => editApprover(i, 'name', v)} placeholder="Nama approver..." />
                  <SelectField label="Jabatan" value={a.pos || 'Select...'} onChange={v => editApprover(i, 'pos', v)} options={['Select...', ...POSITIONS_LIST]} />
                  <SelectField label="Tipe Persetujuan" value={a.type} onChange={v => editApprover(i, 'type', v)} options={ASSIGN_TYPES} />
                </CollapsibleItem>
              );
            })}
            {approvers.length > 0 && (
              <PrimaryBtn label="Kirim untuk Persetujuan" onPress={() => setShowSend(true)} />
            )}
          </>
        )}

        {/* ── TRACKING ── */}
        {tab === 'track' && existingMemo && (
          <>
            <SectionTitle>Status Persetujuan</SectionTitle>
            <View style={{ marginBottom: 12 }}><ApprovalTracking steps={existingMemo.approvalSteps} /></View>
            <SectionTitle>Log Aktivitas</SectionTitle>
            <Section>
              {existingMemo.approvalSteps.filter(s => s.status === 'approved').map((s, i) => (
                <View key={i}>
                  {i > 0 && <Divider ml={14} />}
                  <View style={{ padding: 12, paddingHorizontal: 14 }}>
                    <Text style={{ fontSize: 13, fontWeight: '600', color: C.text }}>{s.name}</Text>
                    <Text style={{ fontSize: 11, color: C.sub }}>{s.type} · {s.date}</Text>
                    {s.note ? <Text style={{ fontSize: 12, color: C.sub, marginTop: 3, fontStyle: 'italic' }}>"{s.note}"</Text> : null}
                  </View>
                </View>
              ))}
            </Section>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Send bottom sheet */}
      <BottomSheet
        visible={showSend}
        onClose={() => setShowSend(false)}
        title="Kirim untuk Persetujuan"
      >
        <Text style={s.sendSub}>{approvers.length} approver · {memoTo.length} penerima</Text>
        <Field
          label="Catatan pengiriman (opsional)"
          value={sendNote}
          onChangeText={setSendNote}
          placeholder="Tulis catatan..."
          multiline
        />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <GhostBtn label="Batal" onPress={() => setShowSend(false)} />
          <PrimaryBtn label="Kirim Sekarang" onPress={handleSend} />
        </View>
      </BottomSheet>
    </View>
  );
}

const s = StyleSheet.create({
  content: { padding: 16, flexGrow: 1 },
  fieldWrap: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: C.sub, marginBottom: 5 },
  textarea: {
    borderWidth: 1, borderColor: C.border, borderRadius: 8,
    padding: 10, fontSize: 14, color: C.text,
    minHeight: 120, textAlignVertical: 'top', backgroundColor: C.white,
  },
  charCount: { fontSize: 11, color: C.muted, textAlign: 'right', marginTop: 3 },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 10 },
  tabHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  tabSub: { fontSize: 13, color: C.sub },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { fontSize: 13, color: C.muted },
  attRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  attIdx: { fontSize: 12, color: C.muted, width: 20 },
  attInput: {
    flex: 1, borderWidth: 0, fontSize: 13, color: C.text, padding: 0,
  },
  sendSub: { fontSize: 13, color: C.sub, marginBottom: 14 },
});