import { ArrowRight, Check, ClipboardCheck, Copy, Printer, X } from 'lucide-react';
import { useMemo, useState } from 'react';

export type GuideTopicId = 'pan' | 'aadhaar' | 'income' | 'voter-jobs';

interface GuideItem {
  id: GuideTopicId;
  tabLabel: string;
  title: string;
  meta: string;
  feeNote: string;
  serviceIdToBook: string;
  bookButtonLabel: string;
  summary: string;
  requiredDocs: Array<{
    name: string;
    detail: string;
    mandatory: boolean;
  }>;
  prepTips: string[];
}

const GUIDE_TOPICS: GuideItem[] = [
  {
    id: 'pan',
    tabLabel: 'PAN Card',
    title: 'PAN Card Application & Correction (Form 49A)',
    meta: 'NSDL / UTIITSL · e-PAN in 3–5 days · Physical Card in 15 days',
    feeNote: '₹180 (incl. govt fee)',
    serviceIdToBook: 'new-pan-apply',
    bookButtonLabel: 'Book PAN Card Service',
    summary:
      'Bring original documents for quick scanning. Your name and date of birth must match your Aadhaar card exactly to avoid portal mismatch.',
    requiredDocs: [
      {
        name: 'Aadhaar Card (Original)',
        detail: 'Used for identity, date of birth, and address proof. Aadhaar-linked mobile helps with instant e-KYC.',
        mandatory: true,
      },
      {
        name: '2 Recent Passport-Size Photographs',
        detail: 'Clear white-background color photos (or get instant passport photos clicked at our counter).',
        mandatory: true,
      },
      {
        name: 'Active Mobile Number & Email ID',
        detail: 'e-PAN PDF is sent directly to your email ID and tracking SMS goes to your phone.',
        mandatory: true,
      },
      {
        name: 'Existing PAN Copy / Number (For Correction or Reprint)',
        detail: 'Required only if you are updating name, DOB, father name, photo, or replacing a lost card.',
        mandatory: false,
      },
      {
        name: '10th Marksheet or Birth Certificate (If DOB Differs)',
        detail: 'Needed if your Aadhaar lacks full DD/MM/YYYY birth date or you are correcting DOB.',
        mandatory: false,
      },
    ],
    prepTips: [
      'Ensure your full signature on plain white paper is ready for scanning (black ink preferred).',
      'For minors (under 18), parent Aadhaar card and parent signature are required.',
      'Check that Aadhaar name spelling matches bank/school records before applying.',
    ],
  },
  {
    id: 'aadhaar',
    tabLabel: 'Aadhaar Updates',
    title: 'Aadhaar Address, Demographic Update & e-Aadhaar',
    meta: 'UIDAI MyAadhaar · Same-day filing & slot booking',
    feeNote: '₹50–₹80 service assistance',
    serviceIdToBook: 'aadhaar-update',
    bookButtonLabel: 'Book Aadhaar Service',
    summary:
      'Online address updates require your Aadhaar-registered mobile number for OTP verification. Biometric or mobile-number linking requires an enrolment center slot, which we book for you.',
    requiredDocs: [
      {
        name: 'Existing Aadhaar Card / Enrolment Number',
        detail: '12-digit Aadhaar number or 28-digit EID slip.',
        mandatory: true,
      },
      {
        name: 'Registered Mobile Phone (For OTP)',
        detail: 'Carry the phone carrying your Aadhaar-linked SIM to receive UIDAI login OTPs.',
        mandatory: true,
      },
      {
        name: 'Valid Proof of Address (PoA) for Address Change',
        detail: 'Electricity/Water bill (last 3 months), Ration Card, Domicile Certificate, Bank Passbook with photo, or Passport.',
        mandatory: true,
      },
      {
        name: 'Valid Proof of Identity (PoI) for Name Correction',
        detail: 'PAN Card, Voter ID, Passport, or 10th Marksheet showing exact corrected spelling.',
        mandatory: false,
      },
    ],
    prepTips: [
      'Utility bills used as address proof must be in the applicant name (or use Head of Family HOF consent with Ration Card).',
      'Address proof document must be clear, uncropped, and legible for UIDAI verification.',
      'Need a durable card? Request an official UIDAI PVC Aadhaar order (₹50 UIDAI fee + service).',
    ],
  },
  {
    id: 'income',
    tabLabel: 'Income & Certificates',
    title: 'Income, Caste & Domicile Certificates (e-District)',
    meta: 'State e-District Portal · Turnaround: 7–15 working days',
    feeNote: '₹100 per certificate',
    serviceIdToBook: 'income-certificate',
    bookButtonLabel: 'Book Certificate Application',
    summary:
      'Required for scholarships, school/college admissions, EWS quota, and government welfare schemes. We prepare and print the Self-Declaration form at the shop if you do not have one.',
    requiredDocs: [
      {
        name: 'Applicant Aadhaar Card (Original)',
        detail: 'Front and back scan required for e-District applicant verification.',
        mandatory: true,
      },
      {
        name: '1 Passport-Size Photograph',
        detail: 'Recent clear photo of the applicant (we can capture & print on the spot).',
        mandatory: true,
      },
      {
        name: 'Self-Declaration Form (Swa-Ghoshna Patra)',
        detail: 'Signed declaration of annual family income / residence / caste (provided & printed at our desk).',
        mandatory: true,
      },
      {
        name: 'Ration Card or Electricity Bill (Address & Family Proof)',
        detail: 'Helps verify household members and current residential ward/village.',
        mandatory: true,
      },
      {
        name: 'Income / Salary / Caste Supporting Proof',
        detail: 'Salary slip / Tehsil report / Parent Aadhaar for Income; Father or sibling Caste Certificate / land record for Caste.',
        mandatory: false,
      },
    ],
    prepTips: [
      'For student scholarships, apply in the student name with father/guardian income details.',
      'Confirm the exact annual income figure (in ₹) needed before Tehsil/Lekhpal verification.',
      'Keep your mobile phone active—Tehsil verification updates and final QR-signed PDF alerts arrive via SMS.',
    ],
  },
  {
    id: 'voter-jobs',
    tabLabel: 'Voter ID & Jobs',
    title: 'Voter ID Registration & Online Exam / Job Forms',
    meta: 'NVSP / SSC / UPSC / Railway · Instant form & photo resize',
    feeNote: '₹60–₹100 service fee',
    serviceIdToBook: 'govt-job-form',
    bookButtonLabel: 'Book Job / Voter Service',
    summary:
      'Avoid exam form rejections caused by blurry photos or wrong KB file sizes. Bring all marksheets so we verify roll numbers, passing years, and category certificates line by line.',
    requiredDocs: [
      {
        name: 'Aadhaar Card & Active Email / Mobile Number',
        detail: 'Used for One-Time Registration (OTR) and admit card / EPIC SMS alerts.',
        mandatory: true,
      },
      {
        name: '10th, 12th & Graduation Marksheets / Certificates',
        detail: 'Carry originals or clear PDFs so board name, roll number, and percentage are entered accurately.',
        mandatory: true,
      },
      {
        name: 'Passport Photo & Signature on White Paper',
        detail: 'We scan and resize photos/signatures to exact portal KB and pixel dimensions.',
        mandatory: true,
      },
      {
        name: 'Caste / EWS / Domicile Certificate (If Claiming Reservation)',
        detail: 'Check certificate issue date and certificate number required by the exam portal.',
        mandatory: false,
      },
      {
        name: 'Address Proof (For New Voter ID Form 6)',
        detail: 'Electricity bill, bank passbook, or Aadhaar showing current constituency address.',
        mandatory: false,
      },
    ],
    prepTips: [
      'Double-check your live photo webcam requirement for SSC/UPSC portals before visiting.',
      'Bring UPI / debit card or cash for official exam portal fee payment.',
      'Always collect your printed application confirmation PDF before leaving the counter.',
    ],
  },
];

interface DocumentGuideModalProps {
  isOpen: boolean;
  initialTopic?: GuideTopicId;
  onClose: () => void;
  onBookServiceById: (serviceId: string) => void;
}

export function DocumentGuideModal({
  isOpen,
  initialTopic = 'pan',
  onClose,
  onBookServiceById,
}: DocumentGuideModalProps) {
  const [activeTopic, setActiveTopic] = useState<GuideTopicId>(initialTopic);
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  const currentGuide = useMemo(
    () => GUIDE_TOPICS.find((t) => t.id === activeTopic) || GUIDE_TOPICS[0],
    [activeTopic],
  );

  if (!isOpen) return null;

  const mandatoryDocs = currentGuide.requiredDocs.filter((d) => d.mandatory);
  const checkedCount = currentGuide.requiredDocs.filter(
    (_, idx) => checkedMap[`${currentGuide.id}-${idx}`],
  ).length;
  const mandatoryCheckedCount = mandatoryDocs.filter((docItem) => {
    const idx = currentGuide.requiredDocs.indexOf(docItem);
    return Boolean(checkedMap[`${currentGuide.id}-${idx}`]);
  }).length;

  const toggleItem = (idx: number) => {
    const key = `${currentGuide.id}-${idx}`;
    setCheckedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleCopyChecklist = async () => {
    const lines = [
      `Charvi Cyber Center — ${currentGuide.title}`,
      `Fee: ${currentGuide.feeNote}`,
      '',
      'Documents to Bring:',
      ...currentGuide.requiredDocs.map(
        (d) => `- [${d.mandatory ? 'Required' : 'If Applicable'}] ${d.name}: ${d.detail}`,
      ),
      '',
      'Tips:',
      ...currentGuide.prepTips.map((t) => `* ${t}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedChecklist(true);
      window.setTimeout(() => setCopiedChecklist(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="doc-guide-title"
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-3xl shadow-xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-2.5">
            <ClipboardCheck className="w-5 h-5 text-brand shrink-0" aria-hidden="true" />
            <div>
              <h2 id="doc-guide-title" className="font-display text-lg font-bold text-slate-900">
                Customer Document Preparation Guide
              </h2>
              <p className="text-xs text-slate-500">
                Check off the documents you have ready before visiting Charvi Cyber Center
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close document guide"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Topic Tabs */}
        <div className="px-6 pt-4 pb-3 bg-canvas border-b border-slate-200 print:hidden">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl w-fit">
            {GUIDE_TOPICS.map((topic) => {
              const active = topic.id === currentGuide.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setActiveTopic(topic.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {topic.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Guide Content */}
        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="space-y-1.5">
              <div className="text-xs text-slate-500">{currentGuide.meta}</div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                {currentGuide.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{currentGuide.summary}</p>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <div className="text-xs text-slate-500">Shop Fee</div>
              <div className="font-mono tabular-nums text-base font-bold text-brand">
                {currentGuide.feeNote}
              </div>
            </div>
          </div>

          {/* Interactive Checklist */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900">
                Required Documents Checklist
              </h4>
              <span className="font-mono tabular-nums text-xs text-slate-600">
                {checkedCount} of {currentGuide.requiredDocs.length} checked ·{' '}
                {mandatoryCheckedCount}/{mandatoryDocs.length} mandatory ready
              </span>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
              {currentGuide.requiredDocs.map((docItem, idx) => {
                const isChecked = Boolean(checkedMap[`${currentGuide.id}-${idx}`]);
                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-3.5 p-4 cursor-pointer transition-colors ${
                      isChecked ? 'bg-brand-soft/60' : 'hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleItem(idx)}
                      className="mt-1 w-4 h-4 rounded border-slate-300 text-brand focus:ring-brand shrink-0"
                    />
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm font-medium ${
                            isChecked ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {docItem.name}
                        </span>
                        <span className="text-xs text-slate-500">
                          · {docItem.mandatory ? 'Mandatory' : 'If Applicable'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{docItem.detail}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Helpful Prep Notes */}
          <div className="bg-canvas border border-slate-200 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-semibold text-slate-900">
              Before You Visit — Quick Preparation Tips
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {currentGuide.prepTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyChecklist}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {copiedChecklist ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Checklist Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Checklist</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Guide</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onBookServiceById(currentGuide.serviceIdToBook);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand text-white text-sm font-semibold rounded-lg hover:bg-brand-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{currentGuide.bookButtonLabel}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
