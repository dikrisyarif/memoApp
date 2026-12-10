# Memo App — React Native (Expo)

Aplikasi persetujuan memo digital berbasis React Native + Expo.

---

## 📁 Struktur Project

```
MemoApp/
├── App.js                          ← Root entry point
├── package.json
├── babel.config.js
└── src/
    ├── context/
    │   └── AuthContext.js          ← Login / logout / memo state (global)
    ├── data/
    │   └── index.js                ← Seed data, mock users, filter logic
    ├── utils/
    │   └── theme.js                ← Design tokens, statusColor helpers
    ├── components/
    │   ├── UI.js                   ← Badge, Section, PrimaryBtn, GhostBtn, Field, Modal, dll
    │   ├── AppHeader.js            ← Header dengan back button dan right action
    │   ├── TabBar.js               ← Horizontal scrollable tab bar
    │   ├── ApprovalTracking.js     ← Timeline approval (Tokopedia-style)
    │   ├── MemoCard.js             ← Card memo untuk list view
    │   ├── CollapsibleItem.js      ← Accordion item (Approver & MemoTo)
    │   └── SelectField.js          ← Custom select dengan bottom sheet
    ├── screens/
    │   ├── LoginScreen.js          ← Halaman login + demo accounts
    │   ├── DashboardScreen.js      ← Dashboard + status summary + on-hand quick
    │   ├── MemoMenuScreen.js       ← List menu (Inbox, On Hand, dll)
    │   ├── MemoListScreen.js       ← List memo per kategori
    │   ├── MemoDetailScreen.js     ← Detail memo + tracking + lampiran
    │   ├── OnHandScreen.js         ← Approve / Reject dengan lampiran tambahan
    │   ├── MemoFormScreen.js       ← Buat / edit memo (5 tab)
    │   ├── ProfileScreen.js        ← Profil user + logout
    │   └── ApprovalAvailabilityScreen.js ← Setting cuti (skip / replace)
    └── navigation/
        └── AppNavigator.js         ← Auth flow + Bottom Tabs + Stack navigators
```

---

## 🚀 Setup & Jalankan

### 1. Install dependencies

```bash
cd MemoApp
npm install
```

### 2. Jalankan Expo

```bash
npx expo start
```

Scan QR code dengan **Expo Go** (Android/iOS), atau tekan:
- `a` → Android emulator
- `i` → iOS simulator

---

## 👤 Akun Demo

| Username | Password | Nama            | Divisi |
|----------|----------|-----------------|--------|
| dikri    | 12345    | DIKRI SYARIF H  | IT     |
| lo       | 12345    | LO FIT TJIU     | FA     |
| shania   | 12345    | SHANIA HARTINI  | FA     |

> Login dengan akun berbeda untuk melihat tampilan memo yang berbeda (tiap akun punya context tersendiri).

---

## 🧩 Logika Menu

| Menu         | Kondisi                                                                                  |
|--------------|------------------------------------------------------------------------------------------|
| **Inbox**    | Memo `Approved` penuh & `memoTo` menyertakan user login                                 |
| **On Hand**  | Current pending approver adalah user login                                               |
| **In Progress** | User ada di daftar approver / pembuat & belum full approve & bukan On Hand user     |
| **Approved** | User adalah pembuat atau ada di approver & status `Approved`                             |
| **Draft**    | Dibuat user login & belum diajukan                                                       |
| **Rejected** | Dibuat user login & ada approver yang reject                                             |

---

## 📦 Dependencies Utama

- `expo` ~51
- `react-navigation` v6 (native-stack + bottom-tabs)
- `react-native-safe-area-context`
- `@react-native-async-storage/async-storage` (persistensi sesi login)
- `react-native-svg` (opsional, siap digunakan untuk ikon SVG)

---

## 🔄 Migrasi ke API Nyata

1. **AuthContext.js** — ganti `MOCK_USERS` login dengan `fetch('/api/auth/login')`
2. **data/index.js** — ganti `makeSeedMemos()` dengan `fetch('/api/memos')`
3. **OnHandScreen.js** — `handleOnHandAction` → `PUT /api/memos/:id/action`
4. **MemoFormScreen.js** — `handleSave` → `POST/PUT /api/memos`, `handleSend` → `POST /api/memos/:id/submit`
5. Tambahkan **push notification** (expo-notifications) untuk notif On Hand baru
6. Lampiran: gunakan `expo-document-picker` + `expo-file-system` untuk upload file nyata
