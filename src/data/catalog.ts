import type { AnnouncementItem, RequestStatus, ServiceCategory, ServiceItem } from '../types';

export const ADMIN_EMAIL = 'charvicyber2026@gmail.com';
export const SHOP_APP_URL =
  'https://ais-pre-tzunaf3jggf6xlmzg7be24-610798712583.asia-east1.run.app';

export const CATEGORY_LABELS: Record<ServiceCategory, string> = {
  'printing-scanning': 'Printing & Scanning',
  'pan-aadhaar': 'PAN & Aadhaar',
  'certificates': 'Income & Caste Certificates',
  'voter-passport': 'Voter ID & Passport',
  'online-jobs': 'Online Jobs & Exams',
  'govt-banking': 'All Govt & Utility Work',
};

export const STATUS_META: Record<
  RequestStatus,
  { label: string; colorClass: string; description: string }
> = {
  submitted: {
    label: 'Submitted',
    colorClass: 'text-brand',
    description: 'Request received. Visit shop or wait for initial review.',
  },
  verification: {
    label: 'Document Verification',
    colorClass: 'text-amber-700',
    description: 'Checking submitted details and required documents.',
  },
  processing: {
    label: 'In Processing',
    colorClass: 'text-indigo-700',
    description: 'Application filed on official portal.',
  },
  ready: {
    label: 'Ready for Pickup',
    colorClass: 'text-emerald-700',
    description: 'Printout, card, or acknowledgment is ready at the counter.',
  },
  completed: {
    label: 'Completed',
    colorClass: 'text-slate-700',
    description: 'Delivered to customer.',
  },
  cancelled: {
    label: 'Cancelled',
    colorClass: 'text-rose-700',
    description: 'Request cancelled.',
  },
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'bw-color-printing',
    title: 'Laser Printing (B&W & Color)',
    category: 'printing-scanning',
    fee: 2,
    feeUnit: 'per page onwards',
    turnaround: 'Instant (5 mins)',
    description:
      'High-clarity A4, Legal, and A3 laser printing for forms, projects, resumes, and official PDFs.',
    requiredDocs: ['PDF or Word file via WhatsApp, Email, or USB Drive'],
  },
  {
    id: 'high-dpi-scanning',
    title: 'Document Scanning & PDF Merge',
    category: 'printing-scanning',
    fee: 10,
    feeUnit: 'per page',
    turnaround: 'Instant (5 mins)',
    description:
      'High-resolution color scanning, file size compression (under 200KB/500KB for govt portals), and multi-page PDF merging.',
    requiredDocs: ['Original physical documents to be scanned'],
  },
  {
    id: 'pvc-lamination',
    title: 'PVC Card Print & Lamination',
    category: 'printing-scanning',
    fee: 50,
    feeUnit: 'per card / sheet',
    turnaround: '10 mins',
    description:
      'Durable waterproof PVC smart card printing and thermal pouch lamination for certificates and ID cards.',
    requiredDocs: ['Digital PDF or original document / ID card'],
  },
  {
    id: 'passport-photos',
    title: 'Passport Size Photos (Instant)',
    category: 'printing-scanning',
    fee: 60,
    feeUnit: 'for 8 glossy prints',
    turnaround: '10 mins',
    description:
      'Studio-lit passport and stamp-size photos formatted to exact SSC, UPSC, and Passport Seva specifications.',
    requiredDocs: ['Walk-in photo capture or soft-copy portrait'],
  },
  {
    id: 'spiral-binding',
    title: 'Project Report & Spiral Binding',
    category: 'printing-scanning',
    fee: 40,
    feeUnit: 'per book',
    turnaround: '15 mins',
    description:
      'Clean transparent-cover spiral binding for college project reports, notes, and legal document bundles.',
    requiredDocs: ['Printed pages or document PDF for printing + binding'],
  },
  {
    id: 'new-pan-apply',
    title: 'New PAN Card Apply (Form 49A)',
    category: 'pan-aadhaar',
    fee: 180,
    feeUnit: 'incl. govt fee',
    turnaround: '3-5 days e-PAN / 15 days physical',
    description:
      'Complete NSDL / UTIITSL new PAN card online filing with photo/signature resizing and acknowledgment slip.',
    requiredDocs: [
      'Aadhaar Card (with linked mobile number preferred)',
      '2 Passport-size photographs',
      'Active Mobile Number & Email ID',
    ],
  },
  {
    id: 'pan-correction',
    title: 'PAN Card Correction / Reprint',
    category: 'pan-aadhaar',
    fee: 180,
    feeUnit: 'incl. govt fee',
    turnaround: '7-15 working days',
    description:
      'Update name, date of birth, father name, photo, or order a lost/damaged PAN card reprint.',
    requiredDocs: [
      'Existing PAN Number or Copy',
      'Aadhaar Card',
      'Supporting proof for name/DOB change',
    ],
  },
  {
    id: 'aadhaar-update',
    title: 'Aadhaar Address & Demographic Update',
    category: 'pan-aadhaar',
    fee: 80,
    feeUnit: 'service assistance',
    turnaround: 'Same day filing',
    description:
      'Online Aadhaar address update via MyAadhaar portal, document upload (PoI/PoA), and biometric center slot booking.',
    requiredDocs: [
      'Aadhaar Card (Mobile OTP required)',
      'Valid Address Proof (Electricity Bill / Ration Card / Domicile)',
    ],
  },
  {
    id: 'aadhaar-pvc',
    title: 'e-Aadhaar Download & Official PVC Order',
    category: 'pan-aadhaar',
    fee: 50,
    feeUnit: 'plus UIDAI PVC fee if ordered',
    turnaround: '10 mins',
    description:
      'Masked or regular e-Aadhaar PDF download, password unlock print, and UIDAI official PVC card order.',
    requiredDocs: ['Aadhaar Number or Enrolment Slip', 'Registered Mobile Number for OTP'],
  },
  {
    id: 'income-certificate',
    title: 'Income Certificate (Aay Praman Patra)',
    category: 'certificates',
    fee: 100,
    feeUnit: 'service + portal fee',
    turnaround: '7-15 working days',
    description:
      'State e-District online application for scholarship, EWS, school admission, and govt scheme income certificates.',
    requiredDocs: [
      'Aadhaar Card of applicant',
      'Self-Declaration Form (Swa-Ghoshna Patra)',
      'Ration Card / Electricity Bill & Salary/Income proof',
      '1 Passport-size photo',
    ],
  },
  {
    id: 'caste-certificate',
    title: 'Caste Certificate (Jati Praman Patra)',
    category: 'certificates',
    fee: 100,
    feeUnit: 'service + portal fee',
    turnaround: '7-15 working days',
    description:
      'e-District online filing for SC/ST/OBC caste certificate with complete document verification and status tracking.',
    requiredDocs: [
      'Aadhaar Card',
      'Self-Declaration Form',
      'Father/Family Caste Proof or Land Record',
      '1 Passport-size photo',
    ],
  },
  {
    id: 'domicile-certificate',
    title: 'Residence / Domicile Certificate (Niwas)',
    category: 'certificates',
    fee: 100,
    feeUnit: 'service + portal fee',
    turnaround: '7-15 working days',
    description:
      'Official State Residence / Domicile certificate filing required for state govt jobs, admissions, and quotas.',
    requiredDocs: [
      'Aadhaar Card',
      'Ration Card / Voter ID / Electricity Bill',
      'Self-Declaration & 1 Passport Photo',
    ],
  },
  {
    id: 'new-voter-id',
    title: 'New Voter ID Registration (Form 6)',
    category: 'voter-passport',
    fee: 60,
    feeUnit: 'service fee',
    turnaround: 'Same day filing',
    description:
      'NVSP / Voters Service Portal Form 6 online registration for first-time voters (18+ years) with EPIC tracking.',
    requiredDocs: [
      'Aadhaar Card / Birth Certificate (Age Proof)',
      'Address Proof (Electricity Bill / Bank Passbook)',
      '1 Passport-size color photo',
    ],
  },
  {
    id: 'voter-correction',
    title: 'Voter ID Correction / Transfer (Form 8)',
    category: 'voter-passport',
    fee: 60,
    feeUnit: 'service fee',
    turnaround: 'Same day filing',
    description:
      'Fix spelling errors, update photograph, link Aadhaar, or transfer constituency address via Form 8.',
    requiredDocs: ['Existing EPIC / Voter Number', 'Aadhaar Card', 'Proof of correction'],
  },
  {
    id: 'passport-seva',
    title: 'Passport Seva Form & Appointment',
    category: 'voter-passport',
    fee: 200,
    feeUnit: 'service fee (excl. govt fee)',
    turnaround: 'Same day slot booking',
    description:
      'Fresh or Tatkaal Passport application filling, PSK appointment scheduling, and document checklist verification.',
    requiredDocs: [
      'Aadhaar Card & PAN Card',
      '10th Marksheet (for ECNR)',
      'Bank Passbook / Utility Bill',
    ],
  },
  {
    id: 'govt-job-form',
    title: 'Online Job & Exam Form Filling',
    category: 'online-jobs',
    fee: 100,
    feeUnit: 'service fee (excl. exam fee)',
    turnaround: '30 mins',
    description:
      'Error-free online form submission for SSC, UPSC, Railway RRB, Police, Banking, Teaching, and State PSC exams.',
    requiredDocs: [
      '10th / 12th / Graduation Marksheets',
      'Aadhaar Card & Caste/Income Certificate (if applicable)',
      'Photo & Signature (we resize to exact KB)',
    ],
  },
  {
    id: 'admit-card-resume',
    title: 'Admit Card, Result & Resume Building',
    category: 'online-jobs',
    fee: 80,
    feeUnit: 'complete package',
    turnaround: '20 mins',
    description:
      'Quick admit card / scorecard printout and clean ATS-friendly job resume / biodata formatting.',
    requiredDocs: ['Registration Number & DOB (for Admit Card)', 'Education & Experience details'],
  },
  {
    id: 'ration-ayushman',
    title: 'Ration Card, Ayushman & Utility Services',
    category: 'govt-banking',
    fee: 80,
    feeUnit: 'per service',
    turnaround: 'Same day filing',
    description:
      'Ration card member add/eKYC, Ayushman Bharat Health Card download, PF/UAN withdrawal, and electricity/ticket bookings.',
    requiredDocs: [
      'Aadhaar Card of family members',
      'Ration Card Number / UAN / Consumer Number',
      'Bank Passbook copy',
    ],
  },
];

export const FALLBACK_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'fallback-ssc-forms',
    title: 'SSC, Railway & State Recruitment Forms Open',
    category: 'online-jobs',
    deadline: 'Check active cycle',
    description:
      'Visit Charvi Cyber Center with your 10th/12th marksheets, Aadhaar, and photo for error-free OTR registration and form submission.',
    isActive: true,
    createdBy: 'shop',
    createdAt: null,
    updatedAt: null,
    isFallback: true,
  },
  {
    id: 'fallback-scholarship',
    title: 'Post-Matric Scholarship & Income Certificate Renewal',
    category: 'scholarship',
    deadline: 'Ongoing',
    description:
      'Ensure your Income, Caste, and Domicile certificates are updated and Aadhaar-seeded with your bank account before applying.',
    isActive: true,
    createdBy: 'shop',
    createdAt: null,
    updatedAt: null,
    isFallback: true,
  },
  {
    id: 'fallback-pan-aadhaar',
    title: 'PAN-Aadhaar Status Check & e-KYC Assistance',
    category: 'govt-notice',
    deadline: 'Daily service',
    description:
      'Verify your PAN-Aadhaar link status, update Aadhaar address documents, or order an official PVC card in minutes.',
    isActive: true,
    createdBy: 'shop',
    createdAt: null,
    updatedAt: null,
    isFallback: true,
  },
];
