// src/utils/reimbursementAggregator.js

const VENUE_PRIORITY = {
  restaurant: 5,
  retail: 4,
  fuel: 3,
  toll: 2,
  parking: 1,
  other: 0,
};

export function formatRupiah(num) {
  const clean = Math.round(Number(num) || 0);
  return 'Rp ' + clean.toLocaleString('id-ID');
}

export function selectPrimaryVenue(receipts = []) {
  const verified = receipts.filter((r) => r.aiStatus === 'verified' && r.aiData);
  if (verified.length === 0) {
    return { venueName: '', venueAddress: '', categoryType: '' };
  }

  const sorted = [...verified].sort((a, b) => {
    const pA = VENUE_PRIORITY[a.aiData.categoryType] ?? 0;
    const pB = VENUE_PRIORITY[b.aiData.categoryType] ?? 0;
    if (pB !== pA) return pB - pA;
    return (b.aiData.totalAmount || 0) - (a.aiData.totalAmount || 0);
  });

  const winner = sorted[0].aiData;
  return {
    venueName: winner.merchantName || '',
    venueAddress: winner.merchantAddress || '',
    categoryType: winner.categoryType || 'other',
  };
}

export function computeAiTotal(receipts = []) {
  return receipts.reduce((sum, r) => {
    if (r.aiStatus === 'verified' && r.aiData) {
      return sum + (Number(r.aiData.totalAmount) || 0);
    }
    return sum;
  }, 0);
}

export function formatReceiptBullet(receipt) {
  if (!receipt?.aiData) {
    return `- [Manual/Unverified] ${receipt?.name || 'Lampiran struk'}`;
  }
  const d = receipt.aiData;
  const datePart = d.transactionDate ? ` (${d.transactionDate})` : '';
  return `- ${d.merchantName}${datePart}: ${formatRupiah(d.totalAmount)} - ${d.itemsSummary}`;
}

export function buildAutoPurpose(formData, receipts = []) {
  const verified = receipts.filter((r) => r.aiStatus === 'verified' && r.aiData);
  if (verified.length === 0) return formData.purpose || '';

  const typeLabel = [formData.expenseType, formData.expenseTypeDetail]
    .filter(Boolean)
    .join(' - ') || 'Kegiatan Operasional & Relasi Bisnis';
  const catLabel = formData.category ? ` untuk kategori ${formData.category}` : '';
  const dateLabel = formData.expenseDate ? ` pada tanggal ${formData.expenseDate}` : '';

  const lines = receipts.map(formatReceiptBullet).join('\n');
  const total = computeAiTotal(receipts);

  let text = `Pengajuan reimbursement ${typeLabel}${catLabel}${dateLabel} dengan rincian transaksi sebagai berikut:\n${lines}\nTotal klaim terverifikasi: ${formatRupiah(total)}.`;

  if (text.length < 100) {
    text += ' Seluruh bukti transaksi telah dilampirkan sebagai dokumentasi pertanggungjawaban biaya perusahaan.';
  }
  return text;
}

export function evaluateAuditFlags(formData, receipts = []) {
  const aiTotal = computeAiTotal(receipts);
  const claimedTotal = Number(formData.priceAmount) || 0;
  const verifiedCount = receipts.filter((r) => r.aiStatus === 'verified').length;
  const unverifiedCount = receipts.filter((r) => r.aiStatus === 'manual_unverified').length;
  const hasPriceMismatch = verifiedCount > 0 && claimedTotal !== aiTotal;

  return {
    aiTotalAmount: aiTotal,
    claimedAmount: claimedTotal,
    differenceAmount: claimedTotal - aiTotal,
    hasPriceMismatch,
    verifiedCount,
    unverifiedCount,
    hasUnverifiedReceipts: unverifiedCount > 0,
  };
}
