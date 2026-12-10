// src/components/ReimbursementDetailCard.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, Colors, Shadow } from '../utils/theme';
import { Divider } from './UI';
import { formatRupiah, evaluateAuditFlags } from '../utils/reimbursementAggregator';

export default function ReimbursementDetailCard({ data }) {
  if (!data) return null;

  const receipts = data.receipts || [];
  const audit = data.aiFlags || evaluateAuditFlags(data, receipts);

  const rows = [
    ['Expense Type', data.expenseType || '-'],
    ['Expense Detail', data.expenseTypeDetail || '-'],
    ['Expense Date', data.expenseDate || '-'],
    ['Category', data.category || '-'],
    ['Venue Name', data.venueName || '-'],
    ['Venue Address', data.venueAddress || '-'],
  ];

  return (
    <View style={s.wrap}>
      <Text style={s.sectionLabel}>EXPENDITURE INFORMATION</Text>
      <View style={[s.card, Shadow.sm]}>
        <View style={s.amountBanner}>
          <Text style={s.amountLabel}>Total Price Amount</Text>
          <Text style={s.amountValue}>{formatRupiah(data.priceAmount)}</Text>
        </View>

        {audit.hasPriceMismatch && (
          <View style={s.auditFlag}>
            <Ionicons name="warning-outline" size={16} color={C.amber} />
            <Text style={s.auditFlagText}>
              Flag Selisih Nominal: Klaim {formatRupiah(audit.claimedAmount)} vs Total AI {formatRupiah(audit.aiTotalAmount)} (Selisih {audit.differenceAmount > 0 ? '+' : ''}{formatRupiah(audit.differenceAmount)})
            </Text>
          </View>
        )}

        {audit.hasUnverifiedReceipts && (
          <View style={s.auditFlag}>
            <Ionicons name="alert-circle-outline" size={16} color={C.amber} />
            <Text style={s.auditFlagText}>
              [Unverified Receipt]: Terdapat {audit.unverifiedCount} bukti struk manual tanpa pembacaan AI.
            </Text>
          </View>
        )}

        {rows.map(([k, v], idx) => (
          <View key={k}>
            <View style={s.row}>
              <Text style={s.key}>{k}</Text>
              <Text style={s.val}>{v}</Text>
            </View>
            {idx < rows.length - 1 && <Divider ml={0} />}
          </View>
        ))}

        {data.purpose ? (
          <View style={s.purposeBox}>
            <Text style={s.purposeTitle}>Purpose</Text>
            <Text style={s.purposeText}>{data.purpose}</Text>
          </View>
        ) : null}
      </View>

      {receipts.length > 0 && (
        <>
          <Text style={s.sectionLabel}>RINCIAN STRUK TERLAMPIR ({receipts.length})</Text>
          <View style={[s.card, Shadow.sm]}>
            {receipts.map((r, i) => (
              <View key={r.id || i}>
                {i > 0 && <Divider ml={0} />}
                <View style={s.receiptRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.personName}>
                      {r.aiData?.merchantName || r.name}
                    </Text>
                    <Text style={s.personMeta}>
                      {r.aiData
                        ? `${r.aiData.transactionDate || '-'} - ${r.aiData.itemsSummary}`
                        : '[Unverified Receipt - Input Manual]'}
                    </Text>
                  </View>
                  {r.aiData && (
                    <Text style={s.receiptAmt}>{formatRupiah(r.aiData.totalAmount)}</Text>
                  )}
                </View>
              </View>
            ))}
          </View>
        </>
      )}

      <Text style={s.sectionLabel}>PARTICIPANTS ({(data.participants || []).length})</Text>
      <View style={[s.card, Shadow.sm]}>
        {(data.participants || []).length === 0 ? (
          <Text style={s.empty}>Tidak ada participant eksternal</Text>
        ) : (
          data.participants.map((p, i) => (
            <View key={p.id || i}>
              {i > 0 && <Divider ml={0} />}
              <View style={s.personRow}>
                <Text style={s.personName}>{p.name}</Text>
                <Text style={s.personMeta}>
                  {[p.position, p.company].filter(Boolean).join(' - ') || '-'}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      <Text style={s.sectionLabel}>PROMOTOR ({(data.promotors || []).length})</Text>
      <View style={[s.card, Shadow.sm]}>
        {(data.promotors || []).length === 0 ? (
          <Text style={s.empty}>Tidak ada promotor</Text>
        ) : (
          data.promotors.map((pr, i) => (
            <View key={pr.id || i}>
              {i > 0 && <Divider ml={0} />}
              <View style={s.personRow}>
                <Text style={s.personName}>{pr.name}</Text>
                <Text style={s.personMeta}>
                  {[pr.position, pr.division].filter(Boolean).join(' - ') || '-'}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginTop: 4 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: C.muted,
    letterSpacing: 0.8,
    marginBottom: 8,
    marginTop: 8,
  },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 4 },
  amountBanner: {
    backgroundColor: Colors.successLight,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountLabel: { fontSize: 12, fontWeight: '600', color: Colors.success },
  amountValue: { fontSize: 17, fontWeight: '800', color: Colors.success },
  auditFlag: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: C.amberL,
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: C.amber + '55',
  },
  auditFlagText: { flex: 1, fontSize: 12, color: C.text, lineHeight: 17, fontWeight: '500' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, gap: 12 },
  key: { fontSize: 13, color: C.sub },
  val: { fontSize: 13, fontWeight: '600', color: C.text, flex: 1, textAlign: 'right' },
  purposeBox: {
    marginTop: 10,
    backgroundColor: C.bg,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: C.border,
  },
  purposeTitle: { fontSize: 11, fontWeight: '700', color: C.sub, marginBottom: 4 },
  purposeText: { fontSize: 13, color: C.text, lineHeight: 20 },
  receiptRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 9, gap: 10 },
  receiptAmt: { fontSize: 13, fontWeight: '700', color: Colors.primary },
  personRow: { paddingVertical: 8 },
  personName: { fontSize: 13, fontWeight: '700', color: C.text },
  personMeta: { fontSize: 12, color: C.sub, marginTop: 2 },
  empty: { fontSize: 12, color: C.muted, textAlign: 'center', paddingVertical: 8 },
});
