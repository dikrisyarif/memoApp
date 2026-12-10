// src/services/receiptAiService.js
import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';

const GEMINI_MODEL = process.env.EXPO_PUBLIC_GEMINI_MODEL || 'gemini-3.5-flash-lite';

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    isValidReceipt: {
      type: 'BOOLEAN',
      description: 'true hanya jika gambar adalah struk/nota/invoice/bukti bayar sah yang terbaca jelas dan memiliki nominal uang > 0.',
    },
    rejectionCode: {
      type: 'STRING',
      enum: ['NONE', 'BLURRY_OR_UNREADABLE', 'NO_AMOUNT_FOUND', 'NOT_A_RECEIPT'],
    },
    rejectionMessage: {
      type: 'STRING',
      description: 'Alasan penolakan dalam Bahasa Indonesia yang singkat dan jelas jika isValidReceipt=false, atau string kosong jika valid.',
    },
    merchantName: {
      type: 'STRING',
      description: 'Nama merchant, restoran, SPBU, gerbang tol, atau toko pada struk.',
    },
    merchantAddress: {
      type: 'STRING',
      description: 'Alamat atau lokasi cabang merchant jika tercantum pada struk; kosongkan jika tidak ada.',
    },
    categoryType: {
      type: 'STRING',
      enum: ['restaurant', 'fuel', 'toll', 'parking', 'retail', 'other'],
      description: 'Klasifikasi jenis pengeluaran: restaurant (makan/minum/kafe), fuel (BBM/SPBU), toll (jalan tol), parking (parkir), retail (hadiah/parcel/belanja), other.',
    },
    transactionDate: {
      type: 'STRING',
      description: 'Tanggal transaksi dalam format YYYY-MM-DD jika tertera di struk, atau string kosong jika tidak terbaca.',
    },
    totalAmount: {
      type: 'NUMBER',
      description: 'Total pembayaran akhir (grand total) dalam angka bulat Rupiah tanpa titik/koma.',
    },
    itemsSummary: {
      type: 'STRING',
      description: 'Ringkasan singkat item atau layanan yang dibeli dalam Bahasa Indonesia (maksimal 120 karakter).',
    },
  },
  required: [
    'isValidReceipt',
    'rejectionCode',
    'rejectionMessage',
    'merchantName',
    'merchantAddress',
    'categoryType',
    'transactionDate',
    'totalAmount',
    'itemsSummary',
  ],
};

const SYSTEM_PROMPT = `Anda adalah auditor ekstraksi struk reimbursement perusahaan di Indonesia.
Tugas Anda:
1. Periksa kualitas dan keabsahan gambar. TOLAK (isValidReceipt = false) jika:
   - Gambar buram/blur parah sehingga angka atau nama merchant tidak bisa dipastikan (BLURRY_OR_UNREADABLE).
   - Tidak ditemukan angka nominal pembayaran yang jelas atau total = 0 (NO_AMOUNT_FOUND).
   - Gambar bukan bukti pembayaran/struk/nota/invoice (NOT_A_RECEIPT).
2. Jika valid (isValidReceipt = true), ekstrak grand total pembayaran akhir (setelah pajak/service, bukan uang tunai kembalian), nama merchant, alamat/cabang jika ada, tanggal (YYYY-MM-DD), kategori transaksi, dan ringkasan item yang dibeli.`;

// Dual 32-bit FNV-1a hash untuk fingerprint gambar terkompresi (deterministik, <2ms, 0 dependency)
export function computeBase64Fingerprint(str) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c;
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
}

export async function prepareAndAnalyzeReceipt(uri, existingHashes = new Set()) {
  // Lapis 1A: Client-side pre-flight & kompresi
  const fileInfo = await FileSystem.getInfoAsync(uri);
  if (!fileInfo.exists || (typeof fileInfo.size === 'number' && fileInfo.size === 0)) {
    return {
      ok: false,
      code: 'CORRUPT_FILE',
      message: 'File gambar rusak atau kosong (0 byte). Silakan ambil ulang foto struk.',
    };
  }

  let manipulated;
  try {
    manipulated = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 1280 } }],
      {
        compress: 0.75,
        format: ImageManipulator.SaveFormat.JPEG,
        base64: true,
      }
    );
  } catch (err) {
    return {
      ok: false,
      code: 'CORRUPT_IMAGE',
      message: 'Gambar tidak dapat diproses karena format rusak atau korup.',
    };
  }

  if (!manipulated?.base64) {
    return {
      ok: false,
      code: 'ENCODE_FAILED',
      message: 'Gagal menyiapkan data gambar untuk analisis AI.',
    };
  }

  // Lapis 1B: Exact image deduplication sebelum memanggil Gemini API
  const imageHash = computeBase64Fingerprint(manipulated.base64);
  if (existingHashes.has(imageHash)) {
    return {
      ok: false,
      code: 'DUPLICATE_IMAGE',
      message: 'Foto atau file struk yang sama persis sudah ada di daftar reimbursement ini.',
      canManualFallback: false,
    };
  }

  const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MASUKKAN_API_KEY_GEMINI_KAMU') {
    return {
      ok: false,
      code: 'API_KEY_MISSING',
      message: 'EXPO_PUBLIC_GEMINI_API_KEY belum diatur di file .env.',
      canManualFallback: true,
      processedUri: manipulated.uri,
      imageHash,
    };
  }

  // Lapis 2: Gemini Structured Output Gatekeeper
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [
          {
            role: 'user',
            parts: [
              { text: 'Analisis struk transaksi ini dan kembalikan JSON sesuai skema.' },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: manipulated.base64,
                },
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      }),
    });

    const payload = await response.json();
    if (!response.ok) {
      const apiErr = payload?.error?.message || `HTTP ${response.status}`;
      return {
        ok: false,
        code: 'API_ERROR',
        message: `Gagal menghubungi layanan AI: ${apiErr}`,
        canManualFallback: true,
        processedUri: manipulated.uri,
        imageHash,
      };
    }

    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return {
        ok: false,
        code: 'EMPTY_RESPONSE',
        message: 'AI tidak mengembalikan hasil pembacaan struk.',
        canManualFallback: true,
        processedUri: manipulated.uri,
        imageHash,
      };
    }

    const parsed = JSON.parse(rawText);
    const cleanAmount = Math.round(Number(parsed.totalAmount) || 0);

    if (!parsed.isValidReceipt || cleanAmount <= 0) {
      return {
        ok: false,
        code: parsed.rejectionCode || 'INVALID_RECEIPT',
        message:
          parsed.rejectionMessage ||
          'Foto struk buram atau nominal transaksi tidak terbaca. Silakan foto ulang dengan pencahayaan jelas.',
        canManualFallback: true,
        processedUri: manipulated.uri,
        imageHash,
      };
    }

    return {
      ok: true,
      processedUri: manipulated.uri,
      imageHash,
      aiData: {
        merchantName: (parsed.merchantName || 'Merchant Tidak Diketahui').trim(),
        merchantAddress: (parsed.merchantAddress || '').trim(),
        categoryType: parsed.categoryType || 'other',
        transactionDate: (parsed.transactionDate || '').trim(),
        totalAmount: cleanAmount,
        itemsSummary: (parsed.itemsSummary || 'Transaksi reimbursement').trim(),
      },
    };
  } catch (networkErr) {
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      message: 'Koneksi internet terputus saat memverifikasi struk ke AI.',
      canManualFallback: true,
      processedUri: manipulated.uri,
      imageHash,
    };
  }
}
