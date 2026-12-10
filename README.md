# MemoApp — Enterprise Digital Memo & AI Reimbursement

Mobile application for digital internal memos, multi-tier sequential approvals, and AI-assisted reimbursement processing built with **React Native (Expo SDK 58)** and **Gemini Multimodal API**.

---

## Screenshots

| 1. Dashboard & Queues | 2. Memo Type Selector | 3. AI Receipt Extraction (1) | 4. AI Receipt Extraction (2) |
| :---: | :---: | :---: | :---: |
| ![Dashboard](docs/screenshots/Dashboard.jpeg) | ![Memo Type](docs/screenshots/Memo%20Type.jpeg) | ![AI Extraction 1](docs/screenshots/Extraksi%20AI%201.jpeg) | ![AI Extraction 2](docs/screenshots/Extraksi%20AI%202.jpeg) |

| 5. Multi-Receipt Summary | 6. Audit Mismatch Flag | 7. Sequential Approval Line |
| :---: | :---: | :---: |
| ![AI Extraction 3](docs/screenshots/Extraksi%20AI%203.jpeg) | ![Audit Flag](docs/screenshots/Validasi%20Nominal%20AI.jpeg) | ![Line Approval](docs/screenshots/Line%20Approval.jpeg) |

---

## Key Features

### 1. Registry-Driven Multi-Memo Architecture
- **Unified Workflow Shell (`MemoFormScreen`):** Supports multiple memo types (`Open Memo`, `Memo Reimbursement`, and extensible future templates) sharing a single state machine (`Form` -> `Supporting Docs` -> `Recipients` -> `Approvers` -> `Tracking`).
- **Sequential Tab Locking:** Enforces workflow integrity by locking subsequent tabs until the active stage is validated and saved.
- **Overlay-Free Slide-Up Bottom Sheets:** Custom bottom-sheet pickers, inline monthly calendar date picker, and confirmation sheets without dark backdrop overlays.

### 2. AI-Assisted Reimbursement Pipeline (Map-Reduce Pattern)
- **Client-Side Pre-Flight & Compression:** Resizes and compresses receipt photos locally (`1280px` JPEG) via `expo-image-manipulator` to prevent memory spikes and reject corrupt/zero-byte files before network calls.
- **2-Layer Deduplication:**
  1. *Exact Image Fingerprint:* Dual 32-bit FNV-1a hash on compressed Base64 payloads blocks identical re-uploads in `<5ms` with zero API cost.
  2. *Semantic Duplicate Check:* Detects matching merchant, amount, and transaction date across re-photographed physical receipts and prompts user confirmation.
- **Structured Receipt Gatekeeper (`gemini-3.5-flash-lite`):** Uses `responseSchema` (Structured Outputs) to reject blurry, unreadable, zero-amount, or non-receipt images, with a 2-strike manual fallback tagged `[Unverified Receipt]`.
- **Deterministic Aggregation & Non-Destructive Editing:** Computes totals and selects the primary venue via deterministic category-priority rules in JavaScript (`restaurant > retail > fuel > toll > parking > other`) while protecting manual edits using dirty flags.
- **Audit Advisory Flags:** Flags discrepancies when a user manually overrides `Price Amount` away from the AI-extracted total, surfacing the variance directly to approvers in the `On Hand` review screen.

### 3. Role-Based Sequential Approval Engine
- **6 Dynamic Queues:** Automatically routes memos into `On Hand`, `In Progress`, `Inbox`, `Approved`, `Draft`, and `Rejected` based on the authenticated user's position in the approval chain.
- **Approval Delegation (`Approval Availability`):** Supports date-bounded `Auto Skip` or `Replace` delegation rules during leave periods.

---

## Project Structure

```text
MemoApp/
├── App.js
├── app.json
├── docs/
│   └── screenshots/                     # Real device UI captures
├── src/
│   ├── components/
│   │   ├── ApprovalTracking.js          # Vertical multi-step approval timeline
│   │   ├── AttachmentManager.js         # Multi-format file picker & native viewer
│   │   ├── DatePickerField.js           # Custom slide-up calendar picker
│   │   ├── MemoTypeModal.js             # Template selector bottom sheet
│   │   ├── ReceiptUploader.js           # AI gatekeeper & 2-layer receipt deduplicator
│   │   ├── ReimbursementDetailCard.js   # Audit flags & itemized receipt breakdown
│   │   ├── ReimbursementForm.js           # Dependent dropdowns, dirty-flag protection, participants/promotors
│   │   ├── SelectField.js               # Slide-up option selector
│   │   └── TabBar.js                    # Sequential lock-aware tab bar
│   ├── context/
│   │   └── AuthContext.js               # Session & approval state machine
│   ├── data/
│   │   └── index.js                     # Memo type registry, master lists, queue filters
│   ├── navigation/
│   │   └── AppNavigator.js              # Auth gate, custom pill bottom tabs, stacks
│   ├── screens/
│   │   ├── DashboardScreen.js
│   │   ├── MemoMenuScreen.js
│   │   ├── MemoListScreen.js
│   │   ├── MemoFormScreen.js
│   │   ├── MemoDetailScreen.js
│   │   ├── OnHandScreen.js
│   │   ├── ProfileScreen.js
│   │   └── ApprovalAvailabilityScreen.js
│   ├── services/
│   │   └── receiptAiService.js          # Gemini Multimodal Structured Output client
│   └── utils/
│       ├── reimbursementAggregator.js   # Deterministic summation, venue priority, audit flags
│       └── theme.js                     # Design tokens
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the project root:
   ```env
   EXPO_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
   EXPO_PUBLIC_GEMINI_MODEL=gemini-3.5-flash-lite
   ```

3. **Run on Expo Go (SDK 58):**
   ```bash
   npx expo start --go --clear
   ```

---

## Demo Accounts

| Username | Password | Role | Division |
| :--- | :--- | :--- | :--- |
| `dikri` | `12345` | Non-Core System Developer | IT |
| `lo` | `12345` | Finance Officer | FA |
| `shania` | `12345` | Accounting Lead | FA |

---

## Architecture & Production Trade-Offs

- **API Key Proxy:** This repository runs in a self-contained mobile prototype mode calling Gemini directly via `EXPO_PUBLIC_GEMINI_API_KEY`. For production deployment, route `receiptAiService.js` through an authenticated backend proxy so API keys are never bundled in client binaries.
- **State Persistence:** Memo records currently live in React Context memory for deterministic demo resets; replace `AuthContext` mutations with REST API calls for multi-user persistence.