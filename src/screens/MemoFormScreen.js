// src/screens/MemoFormScreen.js
import React, { useState } from 'react';
import {
  View, Text, ScrollView, TextInput, StyleSheet, Alert,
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
import ReimbursementForm, { formatRupiah } from '../components/ReimbursementForm';

export default function MemoFormScreen({ route, navigation }) {
  const { memoId, memoType: paramType } = route.params || {};
  const { memos, user, upsertMemo } = useAuth();
  const existingMemo = memoId ? memos.find(m => m.id === memoId) : null;
  const memoType = existingMemo?.memoType || paramType || 'open';
  const isReimb = memoType === 'reimbursement';

  const [currentMemoId, setCurrentMemoId] = useState(existingMemo?.id || null);
  const [memoSaved, setMemoSaved] = useState(Boolean(existingMemo));
  const [attachSaved, setAttachSaved] = useState(
    Boolean(
      existingMemo &&
        ((existingMemo.attachments && existingMemo.attachments.length > 0) ||
          (existingMemo.memoTo && existingMemo.memoTo.length > 0) ||
          (existingMemo.approvalSteps && existingMemo.approvalSteps.length > 0))
    )
  );

  const [reimbursement, setReimbursement] = useState(
    existingMemo?.reimbursement || {
      receipts: [],
      expenseType: '',
      expenseTypeDetail: '',
      expenseDate: new Date().toISOString().slice(0, 10),
      category: '',
      venueName: '',
      venueAddress: '',
      priceAmount: 0,
      purpose: '',
      participants: [],
      promotors: user
        ? [{ id: Date.now(), name: user.name, position: user.pos, division: user.div }]
        : [],
    }
  );

  const [tab, setTab] = useState('memo');
  const [ref, setRef] = useState(existingMemo?.ref || '');
  const [content, setContent] = useState(existingMemo?.content || '');
  const [attachments, setAttachments] = useState(() => {
    const raw = existingMemo?.attachments || [];
    if (isReimb && existingMemo?.reimbursement?.receipts?.length) {
      const receiptIds = new Set(existingMemo.reimbursement.receipts.map(r => r.id));
      return raw.filter(a => !receiptIds.has(a.id));
    }
    return raw;
  });
  const [memoTo, setMemoTo] = useState(existingMemo?.memoTo || []);
  const [approvers, setApprovers] = useState(existingMemo?.approvalSteps?.filter(s => s.seq > 0) || []);
  const [showSend, setShowSend] = useState(false);
  const [sendNote, setSendNote] = useState('');

  const isInProgress = existingMemo?.overallStatus === 'In Progress';

  const TABS = [
    { id: 'memo',     label: isReimb ? 'Reimbursement' : 'Memo', locked: false },
    { id: 'attach',   label: isReimb ? 'Dok. Pendukung' : 'Lampiran', locked: !memoSaved },
    { id: 'memoTo',   label: 'Tujuan',   locked: !memoSaved || !attachSaved },
    { id: 'approval', label: 'Approver', locked: !memoSaved || !attachSaved },
    ...(isInProgress ? [{ id: 'track', label: 'Tracking', locked: false }] : []),
  ];

  const getMergedAttachments = (customSupporting = attachments) => {
    if (!isReimb) return customSupporting;
    const receipts = reimbursement.receipts || [];
    const receiptIds = new Set(receipts.map(r => r.id));
    return [...receipts, ...customSupporting.filter(a => !receiptIds.has(a.id))];
  };

  const handleLockedTabPress = (lockedTab) => {
    if (lockedTab.id === 'attach') {
      Alert.alert(
        'Memo Belum Disimpan',
        'Simpan memo terlebih dahulu pada tab pertama untuk membuka tab berikutnya.'
      );
      return;
    }
    Alert.alert(
      'Lampiran Belum Disimpan',
      !memoSaved
        ? 'Simpan memo dan lampiran terlebih dahulu.'
        : 'Simpan lampiran / dokumen pendukung terlebih dahulu untuk membuka tab Tujuan dan Approver.'
    );
  };

  const buildResolvedSubject = () => {
    if (!isReimb) return ref.trim();
    const labelType = [reimbursement.expenseType, reimbursement.expenseTypeDetail].filter(Boolean).join(' - ') || 'Expense Claim';
    const venuePart = reimbursement.venueName ? ' (' + reimbursement.venueName + ')' : '';
    const amtPart = reimbursement.priceAmount > 0 ? ' - ' + formatRupiah(reimbursement.priceAmount) : '';
    return '[Reimbursement] ' + labelType + venuePart + amtPart;
  };

  const validateReimbursement = () => {
    if (!reimbursement.expenseType) return 'Expense Type wajib dipilih.';
    if (!reimbursement.expenseTypeDetail) return 'Expense Type Detail wajib dipilih.';
    if (!reimbursement.expenseDate.trim()) return 'Expense Date wajib diisi.';
    if (!reimbursement.category) return 'Category wajib dipilih.';
    if ((reimbursement.receipts || []).length === 0) return 'Upload minimal 1 foto struk transaksi.';
    if (!reimbursement.venueName.trim()) return 'Venue Name wajib diisi.';
    if (!reimbursement.venueAddress.trim()) return 'Venue Address wajib diisi.';
    if (!reimbursement.priceAmount || reimbursement.priceAmount <= 0) return 'Price Amount harus lebih dari Rp 0.';
    if ((reimbursement.purpose || '').trim().length < 100) return 'Purpose minimal 100 karakter.';
    if ((reimbursement.participants || []).some(p => !p.name.trim() || !p.company.trim())) {
      return 'Nama dan Perusahaan pada setiap Participant wajib diisi.';
    }
    if ((reimbursement.promotors || []).length === 0 || reimbursement.promotors.some(p => !p.name.trim())) {
      return 'Minimal 1 Promotor dengan nama lengkap wajib diisi.';
    }
    return null;
  };

  const persistDraftState = (overridePatch = {}) => {
    const nextId = currentMemoId || Date.now();
    if (!currentMemoId) setCurrentMemoId(nextId);

    const resolvedRef = buildResolvedSubject() || (isReimb ? 'Draft Reimbursement' : 'Draft Memo');
    const saved = {
      ...(existingMemo || {}),
      id: nextId,
      memoType,
      ref: resolvedRef,
      content: isReimb ? reimbursement.purpose : content,
      reimbursement: isReimb ? reimbursement : undefined,
      attachments: getMergedAttachments(),
      memoTo,
      approvalSteps: approvers,
      no: existingMemo?.no || 'N/A',
      overallStatus: existingMemo?.overallStatus && existingMemo.overallStatus !== 'Draft'
        ? existingMemo.overallStatus
        : 'Draft',
      createdBy: user.name,
      createdById: user.id,
      div: user.div,
      date: existingMemo?.date || new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
      ...overridePatch,
    };
    upsertMemo(saved);
    return saved;
  };

  const handleSaveMemoStep = (goNext = true) => {
    if (isReimb) {
      const err = validateReimbursement();
      if (err) {
        Alert.alert('Form Belum Lengkap', err);
        return;
      }
    } else if (!ref.trim()) {
      Alert.alert('Form Belum Lengkap', 'Referensi / Subjek memo wajib diisi.');
      return;
    }

    persistDraftState();
    setMemoSaved(true);
    if (goNext) {
      setTab('attach');
    } else {
      navigation.goBack();
    }
  };

  const handleSaveAttachmentStep = (goNext = true) => {
    if (!memoSaved) {
      Alert.alert('Memo Belum Disimpan', 'Simpan memo terlebih dahulu.');
      setTab('memo');
      return;
    }
    if (!isReimb && attachments.length === 0) {
      Alert.alert('Lampiran Kosong', 'Upload minimal 1 dokumen lampiran sebelum menyimpan.');
      return;
    }

    persistDraftState({ attachments: getMergedAttachments(attachments) });
    setAttachSaved(true);
    if (goNext) {
      setTab('memoTo');
    } else {
      navigation.goBack();
    }
  };

  const handleSaveDraftAndExit = () => {
    persistDraftState();
    navigation.goBack();
  };

  const openSendSheet = () => {
    if (!memoSaved) {
      Alert.alert('Memo Belum Disimpan', 'Simpan memo terlebih dahulu.');
      setTab('memo');
      return;
    }
    if (!attachSaved) {
      Alert.alert('Lampiran Belum Disimpan', 'Simpan lampiran terlebih dahulu.');
      setTab('attach');
      return;
    }
    if (approvers.length === 0 || approvers.some(a => !a.name.trim())) {
      Alert.alert('Approver Belum Lengkap', 'Tambahkan minimal 1 approver dan pastikan namanya terisi.');
      return;
    }
    setShowSend(true);
  };

  const handleSend = () => {
    const proposer = {
      name: user.name, pos: user.pos, type: 'Reviewed By', seq: 0,
      status: 'approved', note: sendNote,
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      addAttach: [],
    };
    const steps = [proposer, ...approvers.map((a, i) => ({ ...a, seq: i + 1, status: 'pending' }))];
    const codePrefix = isReimb ? 'REIMB' : (user.div || 'IT');
    const nextId = currentMemoId || Date.now();
    const sent = {
      ...(existingMemo || {}),
      id: nextId,
      memoType,
      ref: buildResolvedSubject(),
      content: isReimb ? reimbursement.purpose : content,
      reimbursement: isReimb ? reimbursement : undefined,
      attachments: getMergedAttachments(),
      memoTo,
      approvalSteps: steps,
      no: existingMemo?.no && existingMemo.no !== 'N/A'
        ? existingMemo.no
        : `000${Math.floor(Math.random() * 900) + 100}/01-${codePrefix}/XII-2026`,
      overallStatus: 'In Progress',
      createdBy: user.name,
      createdById: user.id,
      div: user.div,
      date: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    upsertMemo(sent);
    setShowSend(false);
    navigation.goBack();
  };

  const addApprover = () => setApprovers(a => [...a, { id: Date.now(), name: '', pos: 'Select...', type: 'Reviewed By', seq: a.length + 1, status: 'pending', note: '', date: '', addAttach: [] }]);
  const removeApprover = i => setApprovers(a => a.filter((_, j) => j !== i));
  const editApprover = (i, field, val) => setApprovers(a => a.map((x, j) => j === i ? { ...x, [field]: val } : x));

  const addMemoTo    = () => setMemoTo(m => [...m, { branch: 'Head Office', position: 'Select...', employee: '' }]);
  const removeMemoTo = i => setMemoTo(m => m.filter((_, j) => j !== i));
  const editMemoTo   = (i, field, val) => setMemoTo(m => m.map((x, j) => j === i ? { ...x, [field]: val } : x));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <TabBar
        tabs={TABS}
        active={tab}
        onChange={setTab}
        onLockedPress={handleLockedTabPress}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={s.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* TAB 1: FORM */}
        {tab === 'memo' && (
          <>
            {isReimb ? (
              <ReimbursementForm
                data={reimbursement}
                onChange={(next) => {
                  setReimbursement(next);
                  if (memoSaved) setMemoSaved(false);
                }}
              />
            ) : (
              <Section>
                <View style={{ padding: 14 }}>
                  {existingMemo?.no && existingMemo.no !== 'N/A' && (
                    <Field label="No. Memo" value={existingMemo.no} readOnly />
                  )}
                  <Field label="Tanggal" value={existingMemo?.date || new Date().toLocaleDateString('id-ID')} readOnly />
                  <Field
                    label="Referensi / Subjek"
                    value={ref}
                    onChangeText={(v) => {
                      setRef(v);
                      if (memoSaved) setMemoSaved(false);
                    }}
                    placeholder="Masukkan subjek memo..."
                    required
                  />
                  <View style={s.fieldWrap}>
                    <Text style={s.label}>Isi Memo</Text>
                    <TextInput
                      value={content}
                      onChangeText={(v) => {
                        setContent(v);
                        if (memoSaved) setMemoSaved(false);
                      }}
                      placeholder="Tulis isi memo..."
                      placeholderTextColor={C.muted}
                      multiline
                      style={s.textarea}
                    />
                    <Text style={s.charCount}>{5000 - content.length}/5000</Text>
                  </View>
                </View>
              </Section>
            )}

            <View style={s.btnRow}>
              <GhostBtn label="Simpan & Keluar" onPress={() => handleSaveMemoStep(false)} />
              <PrimaryBtn label="Simpan Memo" onPress={() => handleSaveMemoStep(true)} />
            </View>
          </>
        )}

        {/* TAB 2: LAMPIRAN / DOKUMEN PENDUKUNG */}
        {tab === 'attach' && (
          <View style={{ paddingTop: 4 }}>
            {isReimb && (
              <InfoBanner
                text="Opsional: Tambahkan dokumen pendukung non-struk (undangan rapat, daftar hadir, email persetujuan), lalu klik Simpan Lampiran untuk membuka tab Tujuan & Approver."
              />
            )}
            <Text style={s.tabSub}>Dokumen pendukung memo (foto JPG/PNG, PDF, Word, Excel, CSV)</Text>
            <AttachmentManager
              attachments={attachments}
              onChange={(next) => {
                setAttachments(next);
                if (attachSaved) setAttachSaved(false);
              }}
              allowCamera={isReimb}
            />
            <View style={s.btnRow}>
              <GhostBtn label="Simpan & Keluar" onPress={() => handleSaveAttachmentStep(false)} />
              <PrimaryBtn label="Simpan Lampiran" onPress={() => handleSaveAttachmentStep(true)} />
            </View>
          </View>
        )}

        {/* TAB 3: TUJUAN */}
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
                subtitle={`${r.branch} - ${r.position}`}
                onDelete={() => removeMemoTo(i)}
                initialOpen={!r.employee}
              >
                <SelectField label="Cabang" value={r.branch} onChange={v => editMemoTo(i, 'branch', v)} options={BRANCHES} />
                <SelectField label="Jabatan" value={r.position} onChange={v => editMemoTo(i, 'position', v)} options={['Select...', ...POSITIONS_LIST]} />
                <Field label="Nama Karyawan" value={r.employee} onChangeText={v => editMemoTo(i, 'employee', v)} placeholder="Cari nama..." />
              </CollapsibleItem>
            ))}
            <View style={s.btnRow}>
              <GhostBtn label="Simpan Draft" onPress={handleSaveDraftAndExit} />
              <PrimaryBtn label="Lanjut Approver" onPress={() => setTab('approval')} />
            </View>
          </>
        )}

        {/* TAB 4: APPROVER */}
        {tab === 'approval' && (
          <>
            <InfoBanner
              text={'Urutan approver menentukan alur persetujuan. Klik "Kirim Persetujuan" setelah daftar approver lengkap.'}
              color={C.amber} bg={C.amberL}
            />
            <View style={s.tabHeader}>
              <Text style={s.tabSub}>Daftar approver</Text>
              <GhostBtn label="+ Tambah" small onPress={addApprover} />
            </View>
            {approvers.length === 0 ? (
              <View style={s.empty}><Text style={s.emptyText}>Belum ada approver</Text></View>
            ) : approvers.map((a, i) => (
              <CollapsibleItem
                key={a.id || i} index={i}
                title={a.name || `Approver ${i + 1}`}
                subtitle={`${a.pos || 'Jabatan belum diisi'} - ${a.type}`}
                onDelete={() => removeApprover(i)}
                initialOpen={!a.name}
              >
                <Field label="Nama Karyawan" value={a.name} onChangeText={v => editApprover(i, 'name', v)} placeholder="Nama approver..." />
                <SelectField label="Jabatan" value={a.pos || 'Select...'} onChange={v => editApprover(i, 'pos', v)} options={['Select...', ...POSITIONS_LIST]} />
                <SelectField label="Tipe Persetujuan" value={a.type} onChange={v => editApprover(i, 'type', v)} options={ASSIGN_TYPES} />
              </CollapsibleItem>
            ))}
            <View style={s.btnRow}>
              <GhostBtn label="Simpan Draft" onPress={handleSaveDraftAndExit} />
              {approvers.length > 0 && (
                <PrimaryBtn label="Kirim Persetujuan" onPress={openSendSheet} />
              )}
            </View>
          </>
        )}

        {/* TAB 5: TRACKING */}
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
                    <Text style={{ fontSize: 11, color: C.sub }}>{s.type} - {s.date}</Text>
                    {s.note ? <Text style={{ fontSize: 12, color: C.sub, marginTop: 3, fontStyle: 'italic' }}>"{s.note}"</Text> : null}
                  </View>
                </View>
              ))}
            </Section>
          </>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Send confirmation sheet */}
      <BottomSheet
        visible={showSend}
        onClose={() => setShowSend(false)}
        title="Kirim untuk Persetujuan"
      >
        <Text style={s.sendSub}>{approvers.length} approver - {memoTo.length} penerima</Text>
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
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 14 },
  tabHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  tabSub: { fontSize: 13, color: C.sub, marginBottom: 10 },
  empty: { paddingVertical: 40, alignItems: 'center' },
  emptyText: { fontSize: 13, color: C.muted },
  sendSub: { fontSize: 13, color: C.sub, marginBottom: 14 },
});
