// src/components/ReimbursementForm.js
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EXPENSE_TYPES, EXPENSE_TYPE_DETAILS, EXPENSE_CATEGORIES } from '../data';
import {
  formatRupiah,
  selectPrimaryVenue,
  computeAiTotal,
  buildAutoPurpose,
  formatReceiptBullet,
  evaluateAuditFlags,
} from '../utils/reimbursementAggregator';
import { C, Colors, Radius } from '../utils/theme';
import { Section, Field, GhostBtn } from './UI';
import SelectField from './SelectField';
import DatePickerField from './DatePickerField';
import CollapsibleItem from './CollapsibleItem';
import ReceiptUploader from './ReceiptUploader';

export { formatRupiah };

export default function ReimbursementForm({ data, onChange }) {
  const [isVenueDirty, setIsVenueDirty] = useState(Boolean(data.venueName));
  const [isPurposeDirty, setIsPurposeDirty] = useState(Boolean(data.purpose));

  const receipts = data.receipts || [];
  const audit = evaluateAuditFlags(data, receipts);
  const suggestedVenue = selectPrimaryVenue(receipts);

  const syncFromReceipts = (nextReceipts, baseData = data, forceVenue = false, forcePurpose = false) => {
    const nextAiTotal = computeAiTotal(nextReceipts);
    const primary = selectPrimaryVenue(nextReceipts);
    const patch = {
      ...baseData,
      receipts: nextReceipts,
      priceAmount: nextAiTotal > 0 ? nextAiTotal : baseData.priceAmount,
    };

    if ((!isVenueDirty || forceVenue) && primary.venueName) {
      patch.venueName = primary.venueName;
      patch.venueAddress = primary.venueAddress;
    }

    if (!isPurposeDirty || forcePurpose) {
      patch.purpose = buildAutoPurpose(patch, nextReceipts);
    }

    patch.aiFlags = evaluateAuditFlags(patch, nextReceipts);
    onChange(patch);
  };

  const handleReceiptAdded = (newReceipt) => {
    const nextReceipts = [...receipts, newReceipt];
    const nextAiTotal = computeAiTotal(nextReceipts);
    const primary = selectPrimaryVenue(nextReceipts);

    const patch = {
      ...data,
      receipts: nextReceipts,
      priceAmount: nextAiTotal > 0 ? nextAiTotal : data.priceAmount,
    };

    if (!isVenueDirty && primary.venueName) {
      patch.venueName = primary.venueName;
      patch.venueAddress = primary.venueAddress;
    }

    if (!isPurposeDirty) {
      patch.purpose = buildAutoPurpose(patch, nextReceipts);
    } else {
      // Non-destructive append jika user sudah edit purpose secara manual
      const bullet = formatReceiptBullet(newReceipt);
      patch.purpose = (data.purpose || '').trim()
        ? `${data.purpose.trim()}\n${bullet}`
        : bullet;
    }

    patch.aiFlags = evaluateAuditFlags(patch, nextReceipts);
    onChange(patch);
  };

  const handleReceiptRemoved = (receiptId) => {
    const nextReceipts = receipts.filter((r) => r.id !== receiptId);
    const nextAiTotal = computeAiTotal(nextReceipts);
    const primary = selectPrimaryVenue(nextReceipts);

    const patch = {
      ...data,
      receipts: nextReceipts,
      priceAmount: nextAiTotal,
    };

    if (!isVenueDirty) {
      patch.venueName = primary.venueName || '';
      patch.venueAddress = primary.venueAddress || '';
    }

    if (!isPurposeDirty) {
      patch.purpose = nextReceipts.length > 0 ? buildAutoPurpose(patch, nextReceipts) : '';
    }

    patch.aiFlags = evaluateAuditFlags(patch, nextReceipts);
    onChange(patch);
  };

  const updateField = (patchObj) => {
    const next = { ...data, ...patchObj };
    next.aiFlags = evaluateAuditFlags(next, receipts);
    onChange(next);
  };

  const handlePriceChange = (text) => {
    const digits = text.replace(/[^0-9]/g, '');
    const numeric = digits ? parseInt(digits, 10) : 0;
    updateField({ priceAmount: numeric });
  };

  const detailOptions = data.expenseType ? (EXPENSE_TYPE_DETAILS[data.expenseType] || []) : [];
  const purposeLen = (data.purpose || '').trim().length;
  const purposeValid = purposeLen >= 100;
  const hasReceiptsOrSavedData = receipts.length > 0 || Boolean(data.venueName) || (data.priceAmount || 0) > 0;

  // Participants CRUD
  const addParticipant = () => {
    updateField({
      participants: [
        ...(data.participants || []),
        { id: Date.now(), name: '', company: '', position: '' },
      ],
    });
  };
  const editParticipant = (idx, field, val) => {
    const next = (data.participants || []).map((p, i) => (i === idx ? { ...p, [field]: val } : p));
    updateField({ participants: next });
  };
  const removeParticipant = (idx) => {
    updateField({ participants: (data.participants || []).filter((_, i) => i !== idx) });
  };

  // Promotors CRUD
  const addPromotor = () => {
    updateField({
      promotors: [
        ...(data.promotors || []),
        { id: Date.now(), name: '', position: '', division: '' },
      ],
    });
  };
  const editPromotor = (idx, field, val) => {
    const next = (data.promotors || []).map((p, i) => (i === idx ? { ...p, [field]: val } : p));
    updateField({ promotors: next });
  };
  const removePromotor = (idx) => {
    updateField({ promotors: (data.promotors || []).filter((_, i) => i !== idx) });
  };

  return (
    <View style={s.wrap}>
      {/* 1. EXPENDITURE INFORMATION & AI RECEIPT SCANNER */}
      <Section style={s.card}>
        <View style={s.pad}>
          <Text style={s.cardHeading}>Expenditure Information</Text>

          <SelectField
            label="Expense Type"
            required
            value={data.expenseType}
            onChange={(val) => updateField({ expenseType: val, expenseTypeDetail: '' })}
            options={EXPENSE_TYPES}
          />

          {data.expenseType ? (
            <SelectField
              label="Expense Type Detail"
              required
              value={data.expenseTypeDetail}
              onChange={(val) => updateField({ expenseTypeDetail: val })}
              options={detailOptions}
            />
          ) : (
            <View style={s.disabledField}>
              <Text style={s.label}>
                Expense Type Detail <Text style={{ color: C.red }}>*</Text>
              </Text>
              <View style={s.disabledBox}>
                <Text style={s.disabledText}>Pilih Expense Type terlebih dahulu...</Text>
              </View>
            </View>
          )}

          <DatePickerField
            label="Expense Date"
            required
            value={data.expenseDate}
            onChange={(val) => updateField({ expenseDate: val })}
          />

          <SelectField
            label="Category"
            required
            value={data.category}
            onChange={(val) => updateField({ category: val })}
            options={EXPENSE_CATEGORIES}
          />

          {/* STEP UPLOAD STRUK + AI EXTRACTION */}
          <View style={s.receiptSection}>
            <ReceiptUploader
              receipts={receipts}
              onReceiptAdded={handleReceiptAdded}
              onReceiptRemoved={handleReceiptRemoved}
            />
          </View>

          {/* AUTO-POPULATED FIELDS (MUNCUL SETELAH STRUK DI-UPLOAD) */}
          {hasReceiptsOrSavedData && (
            <>
              <View style={s.venueHeaderRow}>
                <Text style={s.subHeading}>Venue & Rincian Klaim</Text>
                {isVenueDirty && suggestedVenue.venueName ? (
                  <TouchableOpacity
                    onPress={() => {
                      setIsVenueDirty(false);
                      updateField({
                        venueName: suggestedVenue.venueName,
                        venueAddress: suggestedVenue.venueAddress,
                      });
                    }}
                    style={s.resetChip}
                  >
                    <Text style={s.resetChipText}>Pakai Venue AI</Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              <Field
                label="Venue Name"
                required
                value={data.venueName}
                onChangeText={(val) => {
                  setIsVenueDirty(true);
                  updateField({ venueName: val });
                }}
                placeholder="Nama restoran / toko / lokasi..."
              />

              <Field
                label="Venue Address"
                required
                value={data.venueAddress}
                onChangeText={(val) => {
                  setIsVenueDirty(true);
                  updateField({ venueAddress: val });
                }}
                placeholder="Alamat lengkap lokasi..."
              />

              {/* PRICE AMOUNT + MISMATCH FLAG */}
              <View style={s.fieldWrap}>
                <View style={s.priceHeaderRow}>
                  <Text style={s.label}>
                    Price Amount <Text style={{ color: C.red }}>*</Text>
                  </Text>
                  {audit.aiTotalAmount > 0 && (
                    <Text style={s.aiTotalHint}>
                      Total AI: {formatRupiah(audit.aiTotalAmount)}
                    </Text>
                  )}
                </View>

                <TextInput
                  value={data.priceAmount > 0 ? formatRupiah(data.priceAmount) : ''}
                  onChangeText={handlePriceChange}
                  placeholder="Rp 0"
                  placeholderTextColor={C.muted}
                  keyboardType="numeric"
                  style={[
                    s.input,
                    s.priceInput,
                    audit.hasPriceMismatch && { borderColor: C.amber, backgroundColor: C.amberL },
                  ]}
                />

                {audit.hasPriceMismatch && (
                  <View style={s.flagBanner}>
                    <Ionicons name="warning-outline" size={16} color={C.amber} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.flagTitle}>Nominal Tidak Sesuai Total Struk AI</Text>
                      <Text style={s.flagDesc}>
                        Input: {formatRupiah(audit.claimedAmount)} | Terbaca AI: {formatRupiah(audit.aiTotalAmount)} (Selisih {audit.differenceAmount > 0 ? '+' : ''}{formatRupiah(audit.differenceAmount)}). Flag ini akan ditampilkan ke Approver.
                      </Text>
                      <TouchableOpacity
                        onPress={() => updateField({ priceAmount: audit.aiTotalAmount })}
                        style={{ marginTop: 4 }}
                      >
                        <Text style={s.flagAction}>Samakan dengan total AI ({formatRupiah(audit.aiTotalAmount)})</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {audit.hasUnverifiedReceipts && (
                  <View style={[s.flagBanner, { marginTop: 8 }]}>
                    <Ionicons name="alert-circle-outline" size={16} color={C.amber} />
                    <Text style={s.flagDesc}>
                      Terdapat {audit.unverifiedCount} struk lampiran manual [Unverified Receipt] yang tidak terbaca AI.
                    </Text>
                  </View>
                )}
              </View>

              {/* PURPOSE (AUTO-FILLED + EDITABLE) */}
              <View style={[s.fieldWrap, { marginBottom: 4 }]}>
                <View style={s.priceHeaderRow}>
                  <Text style={s.label}>
                    Purpose <Text style={{ color: C.red }}>*</Text>
                  </Text>
                  {isPurposeDirty && receipts.length > 0 && (
                    <TouchableOpacity
                      onPress={() => {
                        setIsPurposeDirty(false);
                        updateField({ purpose: buildAutoPurpose(data, receipts) });
                      }}
                      style={s.resetChip}
                    >
                      <Text style={s.resetChipText}>Susun Ulang via AI</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <TextInput
                  value={data.purpose}
                  onChangeText={(val) => {
                    setIsPurposeDirty(true);
                    updateField({ purpose: val });
                  }}
                  placeholder="Enter purpose here (minimal 100 karakter)..."
                  placeholderTextColor={C.muted}
                  multiline
                  style={[
                    s.textarea,
                    !purposeValid && (data.purpose || '').length > 0 && { borderColor: C.red },
                    purposeValid && { borderColor: C.green },
                  ]}
                />
                <View style={s.purposeMeta}>
                  <Text style={[s.purposeRule, { color: purposeValid ? C.green : C.red }]}>
                    {purposeValid
                      ? 'Minimal 100 karakter terpenuhi.'
                      : 'Purpose must be at least 100 characters.'}
                  </Text>
                  <Text style={[s.purposeCount, { color: purposeValid ? C.green : C.muted }]}>
                    {purposeLen}/100
                  </Text>
                </View>
              </View>
            </>
          )}
        </View>
      </Section>

      {/* 2. PARTICIPANTS */}
      <Section style={s.card}>
        <View style={s.pad}>
          <View style={s.secHeader}>
            <View>
              <Text style={s.cardHeadingNoMargin}>Participants</Text>
              <Text style={s.secSub}>Pihak eksternal / klien yang terlibat</Text>
            </View>
            <GhostBtn label="+ Add Participant" small onPress={addParticipant} />
          </View>

          {(data.participants || []).length === 0 ? (
            <View style={s.emptyBox}>
              <Ionicons name="people-outline" size={28} color={C.muted} />
              <Text style={s.emptyText}>No Data</Text>
            </View>
          ) : (
            (data.participants || []).map((p, idx) => (
              <CollapsibleItem
                key={p.id || idx}
                index={idx}
                title={p.name || 'Participant ' + (idx + 1)}
                subtitle={[p.position, p.company].filter(Boolean).join(' - ') || 'Lengkapi data participant'}
                onDelete={() => removeParticipant(idx)}
                initialOpen={!p.name}
              >
                <Field
                  label="Participant Name"
                  required
                  value={p.name}
                  onChangeText={(val) => editParticipant(idx, 'name', val)}
                  placeholder="Nama lengkap participant..."
                />
                <Field
                  label="Company / Institution"
                  required
                  value={p.company}
                  onChangeText={(val) => editParticipant(idx, 'company', val)}
                  placeholder="Nama perusahaan / instansi..."
                />
                <Field
                  label="Position / Jabatan"
                  value={p.position}
                  onChangeText={(val) => editParticipant(idx, 'position', val)}
                  placeholder="Jabatan participant..."
                />
              </CollapsibleItem>
            ))
          )}
        </View>
      </Section>

      {/* 3. PROMOTOR */}
      <Section style={s.card}>
        <View style={s.pad}>
          <View style={s.secHeader}>
            <View>
              <Text style={s.cardHeadingNoMargin}>Promotor</Text>
              <Text style={s.secSub}>PIC internal pengaju / pendamping</Text>
            </View>
            <GhostBtn label="+ Add Promotor" small onPress={addPromotor} />
          </View>

          {(data.promotors || []).length === 0 ? (
            <View style={s.emptyBox}>
              <Ionicons name="person-outline" size={28} color={C.muted} />
              <Text style={s.emptyText}>Belum ada promotor</Text>
            </View>
          ) : (
            (data.promotors || []).map((pr, idx) => (
              <CollapsibleItem
                key={pr.id || idx}
                index={idx}
                title={pr.name || 'Promotor ' + (idx + 1)}
                subtitle={[pr.position, pr.division].filter(Boolean).join(' - ') || 'Lengkapi data promotor'}
                onDelete={() => removePromotor(idx)}
                initialOpen={!pr.name}
              >
                <Field
                  label="Promotor Name"
                  required
                  value={pr.name}
                  onChangeText={(val) => editPromotor(idx, 'name', val)}
                  placeholder="Nama karyawan promotor..."
                />
                <Field
                  label="Position / Jabatan"
                  value={pr.position}
                  onChangeText={(val) => editPromotor(idx, 'position', val)}
                  placeholder="Jabatan..."
                />
                <Field
                  label="Division / Divisi"
                  value={pr.division}
                  onChangeText={(val) => editPromotor(idx, 'division', val)}
                  placeholder="Divisi / Departemen..."
                />
              </CollapsibleItem>
            ))
          )}
        </View>
      </Section>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { gap: 14 },
  card: { marginBottom: 2 },
  pad: { padding: 14 },
  cardHeading: { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 14 },
  cardHeadingNoMargin: { fontSize: 16, fontWeight: '700', color: C.text },
  receiptSection: {
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.border,
  },
  venueHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: C.border,
  },
  subHeading: { fontSize: 15, fontWeight: '700', color: C.text },
  resetChip: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  resetChipText: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  fieldWrap: { marginBottom: 14 },
  label: { fontSize: 12, fontWeight: '600', color: C.sub, marginBottom: 6 },
  disabledField: { marginBottom: 14 },
  disabledBox: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: C.bg,
  },
  disabledText: { fontSize: 13, color: C.muted },
  priceHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  aiTotalHint: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  input: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: C.text,
  },
  priceInput: { fontWeight: '700', color: C.text },
  flagBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: C.amberL,
    borderWidth: 1,
    borderColor: C.amber + '66',
    borderRadius: Radius.md,
    padding: 10,
    marginTop: 8,
  },
  flagTitle: { fontSize: 12, fontWeight: '700', color: C.amber, marginBottom: 2 },
  flagDesc: { flex: 1, fontSize: 11, color: C.sub, lineHeight: 16 },
  flagAction: { fontSize: 11, fontWeight: '700', color: Colors.primary },
  textarea: {
    backgroundColor: C.white,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: Radius.md,
    padding: 12,
    fontSize: 14,
    color: C.text,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  purposeMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
    gap: 8,
  },
  purposeRule: { fontSize: 11, flex: 1 },
  purposeCount: { fontSize: 11, fontWeight: '700' },
  secHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  secSub: { fontSize: 11, color: C.muted, marginTop: 1 },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    backgroundColor: C.bg,
    borderRadius: Radius.md,
    gap: 6,
  },
  emptyText: { fontSize: 12, color: C.muted, fontWeight: '600' },
});
