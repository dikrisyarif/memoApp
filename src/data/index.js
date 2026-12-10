// src/data/index.js

export const BRANCHES = [
  'Head Office','Kelapa Gading','Serpong','Semarang','Surabaya',
  'Bandung','Yogyakarta','Medan','Palembang','Denpasar','Balikpapan',
];

export const POSITIONS_LIST = [
  'Account Payables Officer','Account Receivable Lead','Accounting Dept Head',
  'Anti Fraud Specialist','BOD Secretary','Branch Audit Dept Head',
  'Dept Head - IT','Dept Head - Finance','Division Head','Executive Director',
  'IT Operations Dept Head','Junior Developer','Non-Core System Developer',
  'President Director','Senior Developer','Technical Advisor',
];

export const ASSIGN_TYPES = ['Reviewed By', 'Approved By', 'Acknowledged By'];


export const MEMO_TYPES = [
  {
    key: 'open',
    title: 'Open Memo',
    subtitle: 'Memo umum untuk pengajuan, pemberitahuan, atau koordinasi internal',
    icon: 'document-text-outline',
    color: '#1A56DB',
    bg: '#EBF2FF',
    badge: 'General',
  },
  {
    key: 'reimbursement',
    title: 'Memo Reimbursement',
    subtitle: 'Klaim biaya Business Relationship, Entertainment, & Incentive Reward',
    icon: 'receipt-outline',
    color: '#059669',
    bg: '#ECFDF5',
    badge: 'Expenditure',
  },
];

export const EXPENSE_TYPES = [
  'Business Relationship',
  'Participation Incentive Reward',
  'Entertainment',
];

export const EXPENSE_TYPE_DETAILS = {
  'Business Relationship': [
    'Gift',
    'Top up Flazz card',
    'Parcel',
    'Flower Greeting',
    'Handphone',
    'Others',
  ],
  'Participation Incentive Reward': [
    'Dealer Incentive',
    'Sales Contest Reward',
    'Customer Loyalty Reward',
    'Event Sponsorship',
    'Others',
  ],
  'Entertainment': [
    'Client Meal / Dinner',
    'Coffee / Refreshment',
    'Golf / Sports Activity',
    'Hospitality',
    'Others',
  ],
};

export const EXPENSE_CATEGORIES = [
  'Customer / Debtor',
  'Dealer / Showroom',
  'Business Partner / Vendor',
  'Government / Regulator',
  'Internal Operational',
];

export const MOCK_USERS = [
  { id:'USR001', name:'DIKRI SYARIF H',  div:'IT', branch:'Head Office', pos:'Non-Core System Developer', username:'dikri',  password:'12345' },
  { id:'USR010', name:'Joko Ariawan',     div:'FA', branch:'Head Office', pos:'Finance Officer',           username:'lo',     password:'12345' },
  { id:'USR011', name:'Mulyadi Permana',  div:'FA', branch:'Head Office', pos:'Accounting Lead',           username:'shania', password:'12345' },
];

export const makeSeedMemos = (me) => [
  {
    id:1, no:'000967/01-FA/II-2026', ref:'HO Treasury Correction Memo',
    content:'Mohon koreksi treasury HO bulan Februari 2026.', date:'20 Feb 2026',
    createdBy:'Joko Ariawan', createdById:'USR010', div:'FA',
    memoTo:[{branch:'Head Office',position:'Non-Core System Developer',employee:me.name}],
    attachments:[{id:1,title:'SBR26110101',file:null},{id:2,title:'SBR26110102',file:null}],
    approvalSteps:[
      {name:'Joko Ariawan',    pos:'Proposer',      type:'Reviewed By',seq:0,status:'approved',note:'',date:'20 Feb 14:48',addAttach:[]},
      {name:'Prabowo', pos:'Reviewer Lv.1', type:'Reviewed By',seq:1,status:'approved',note:'',date:'20 Feb 14:55',addAttach:[]},
      {name:'Ganjar',   pos:'Final Approver',type:'Approved By',seq:2,status:'pending', note:'',date:'',            addAttach:[]},
    ],
    overallStatus:'In Progress',
  },
  {
    id:2, no:'001087/01-FA/II-2026', ref:'Account Payable - Correction Memo',
    content:'Koreksi Account Payable bulan Februari.', date:'24 Feb 2026',
    createdBy:'Jurgen', createdById:'USR011', div:'FA',
    memoTo:[{branch:'Head Office',position:'Non-Core System Developer',employee:me.name}],
    attachments:[{id:1,title:'Dokumentasi AP Februari',file:null}],
    approvalSteps:[
      {name:'Jurgen',pos:'Proposer',      type:'Reviewed By',seq:0,status:'approved',note:'',date:'24 Feb 10:55',addAttach:[]},
      {name:'Gibran',       pos:'Division Head', type:'Approved By',seq:1,status:'approved',note:'',date:'24 Feb 15:00',addAttach:[]},
      {name:'Ganjar',  pos:'Final Approver',type:'Approved By',seq:2,status:'approved',note:'',date:'25 Feb 09:00',addAttach:[]},
    ],
    overallStatus:'Approved',
  },
  {
    id:3, no:'000169/01-IT/III-2026', ref:'Test Memo Internal IT',
    content:'isi memo nih\ntest\nisi ini\njsdfsdf', date:'04 Mar 2026',
    createdBy:me.name, createdById:me.id, div:'IT',
    memoTo:[{branch:'Head Office',position:'Dept Head - IT',employee:'Indra Suyono'}],
    attachments:[
      {id:1,title:'Dokumentasi PR 014 RCF 2025',file:null},
      {id:2,title:'Registration_EBenefitMobileApps',file:null},
    ],
    approvalSteps:[
      {name:me.name,     pos:'Proposer',                    type:'Reviewed By',seq:0,status:'approved',note:'test',date:'04 Mar 09:37',addAttach:[]},
      {name:'Anis',    pos:'Dept Head - Non Core System', type:'Reviewed By',seq:1,status:'pending', note:'',    date:'',            addAttach:[]},
      {name:'Indra Suyono',pos:'IT Operations Dept Head',     type:'Reviewed By',seq:2,status:'pending', note:'',    date:'',            addAttach:[]},
      {name:'Gibran',   pos:'IT Division Head',            type:'Approved By',seq:3,status:'pending', note:'',    date:'',            addAttach:[]},
    ],
    overallStatus:'In Progress',
  },
  {
    id:4, no:'000050/01-IT/II-2026', ref:'IT Infrastructure Review Q1',
    content:'Review infrastruktur IT kuartal pertama 2026.', date:'01 Feb 2026',
    createdBy:me.name, createdById:me.id, div:'IT',
    memoTo:[{branch:'Head Office',position:'Dept Head - IT',employee:'Indra Suyono'}],
    attachments:[],
    approvalSteps:[
      {name:me.name,  pos:'Proposer',      type:'Reviewed By',seq:0,status:'approved',note:'',date:'01 Feb 10:00',addAttach:[]},
      {name:'Gibran',pos:'Division Head', type:'Approved By',seq:1,status:'approved',note:'',date:'01 Feb 14:00',addAttach:[]},
      {name:'Anis', pos:'Final Approver',type:'Approved By',seq:2,status:'approved',note:'',date:'02 Feb 09:00',addAttach:[]},
    ],
    overallStatus:'Approved',
  },
  {
    id:5, no:'N/A', ref:'Draft Memo Baru',
    content:'', date:'04 Mar 2026',
    createdBy:me.name, createdById:me.id, div:'IT',
    memoTo:[], attachments:[], approvalSteps:[],
    overallStatus:'Draft',
  },
  {
    id:6, no:'000088/01-IT/II-2026', ref:'Pengajuan Budget IT Q2',
    content:'Pengajuan budget IT untuk Q2 2026.', date:'15 Feb 2026',
    createdBy:me.name, createdById:me.id, div:'IT',
    memoTo:[{branch:'Head Office',position:'Dept Head - IT',employee:'Indra Suyono'}],
    attachments:[{id:1,title:'Budget IT Q2 2026',file:null}],
    approvalSteps:[
      {name:me.name,  pos:'Proposer',     type:'Reviewed By',seq:0,status:'approved',note:'',                                date:'15 Feb 09:00',addAttach:[]},
      {name:'Gibran',pos:'Division Head',type:'Approved By',seq:1,status:'rejected', note:'Budget terlalu besar, revisi ulang',date:'15 Feb 14:00',addAttach:[]},
    ],
    overallStatus:'Rejected',
  },
  {
    id:7, no:'001300/01-FA/III-2026', ref:'HO Finance Correction Memo Maret',
    content:'Koreksi data finance bulan Maret 2026.', date:'01 Mar 2026',
    createdBy:'Jakson', createdById:'USR012', div:'FA',
    memoTo:[{branch:'Head Office',position:'IT Operations Dept Head',employee:me.name}],
    attachments:[{id:1,title:'Finance Data Maret',file:null}],
    approvalSteps:[
      {name:'Jakson',pos:'Proposer',        type:'Reviewed By',seq:0,status:'approved',note:'',date:'01 Mar 09:00',addAttach:[]},
      {name:me.name,        pos:'IT Ops Dept Head',type:'Reviewed By',seq:1,status:'pending', note:'',date:'',            addAttach:[]},
      {name:'Gibran',      pos:'Division Head',   type:'Approved By',seq:2,status:'pending', note:'',date:'',            addAttach:[]},
    ],
    overallStatus:'In Progress',
  },
  {
    id:8, no:'000412/01-REIMB/XII-2026', memoType:'reimbursement',
    ref:'[Reimbursement] Business Relationship - Gift (Grand Indonesia)',
    content:'Pengajuan reimbursement pembelian corporate gift untuk kunjungan relasi bisnis klien utama akhir tahun sesuai program retensi mitra strategis perusahaan.',
    date:'09 Dec 2026',
    createdBy:'Jurgen', createdById:'USR011', div:'FA',
    memoTo:[{branch:'Head Office',position:'Finance Officer',employee:'Joko Ariawan'}],
    attachments:[{id:1,title:'Invoice_Gift_Partner_Dec2026.pdf',file:null}],
    reimbursement:{
      expenseType:'Business Relationship',
      expenseTypeDetail:'Gift',
      expenseDate:'2026-12-08',
      category:'Business Partner / Vendor',
      venueName:'Grand Indonesia - Central Dept Store',
      venueAddress:'Jl. M.H. Thamrin No.1, Menteng, Jakarta Pusat',
      priceAmount:1250000,
      purpose:'Pengajuan reimbursement pembelian corporate gift untuk kunjungan relasi bisnis klien utama akhir tahun sesuai program retensi mitra strategis perusahaan.',
      participants:[
        {id:101,name:'Budi Santoso',company:'PT Mitra Utama Sejahtera',position:'Procurement Director'}
      ],
      promotors:[
        {id:201,name:'Jurgen',position:'Accounting Lead',division:'FA'}
      ],
    },
    approvalSteps:[
      {name:'Jurgen',pos:'Proposer',type:'Reviewed By',seq:0,status:'approved',note:'',date:'09 Dec 10:15',addAttach:[]},
      {name:me.name,pos:me.pos,type:'Reviewed By',seq:1,status:'pending',note:'',date:'',addAttach:[]},
      {name:'Gibran',pos:'Division Head',type:'Approved By',seq:2,status:'pending',note:'',date:'',addAttach:[]},
    ],
    overallStatus:'In Progress',
  },
];

// Business logic filters ──────────────────────────────
export const currentStep  = (m) => m.approvalSteps.find(s => s.status === 'pending');
export const isInbox      = (m, me) => m.overallStatus === 'Approved' && m.memoTo.some(r => r.employee === me.name);
export const isOnHand     = (m, me) => { const cs = currentStep(m); return cs && cs.name === me.name; };
export const isInProgress = (m, me) => m.overallStatus === 'In Progress' && m.approvalSteps.some(s => s.name === me.name) && !isOnHand(m, me);
export const isApproved   = (m, me) => m.overallStatus === 'Approved' && (m.createdById === me.id || m.approvalSteps.some(s => s.name === me.name));
export const isDraft      = (m, me) => m.overallStatus === 'Draft' && m.createdById === me.id;
export const isRejected   = (m, me) => m.overallStatus === 'Rejected' && m.createdById === me.id;

export const filterByMenu = (memos, menu, me) => {
  if (menu === 'Inbox')       return memos.filter(m => isInbox(m, me));
  if (menu === 'On Hand')     return memos.filter(m => isOnHand(m, me));
  if (menu === 'In Progress') return memos.filter(m => isInProgress(m, me));
  if (menu === 'Approved')    return memos.filter(m => isApproved(m, me));
  if (menu === 'Draft')       return memos.filter(m => isDraft(m, me));
  if (menu === 'Rejected')    return memos.filter(m => isRejected(m, me));
  return [];
};
