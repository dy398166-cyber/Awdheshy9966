import { useState, useRef, useEffect, ChangeEvent } from 'react';
import { 
  Sparkles, Mic, Camera, FileText, CheckCircle, AlertCircle, 
  RefreshCw, Sliders, Save, BookOpen, Award, HelpCircle, 
  Send, Volume2, VolumeX, Plus, Trash2, Eye, ShieldCheck, 
  ChevronRight, Upload, Info, AlertTriangle, ArrowRight, UserCheck, Users, GraduationCap, Briefcase
} from 'lucide-react';
import { UserProfile, DocumentMeta, FormDraft } from '../types';
import { db } from '../firebase';
import { doc, updateDoc, collection, addDoc } from 'firebase/firestore';

interface AIDeskProps {
  userProfile: UserProfile;
  documents: DocumentMeta[];
  drafts: FormDraft[];
  onUpdateProfile: (profileData: Partial<UserProfile>) => void;
  onSaveDraft: (serviceId: string, data: Record<string, string>) => void;
  onRecordHistory: (serviceId: string, serviceName: string, isSubmitted: boolean) => void;
  onNavigateToTab: (tab: string) => void;
  onStartVoiceFilling: (formTemplate: FormTemplate) => void;
}

export interface FormTemplate {
  id: string;
  name: string;
  category: 'Student' | 'Scholarship' | 'Employment' | 'Government';
  portalName: string;
  fields: { key: string; label: string; question: string; type: 'text' | 'date' | 'select' | 'number'; options?: string[] }[];
}

export const FORM_TEMPLATES: FormTemplate[] = [
  {
    id: 'sams-odisha-admission',
    name: 'SAMS Odisha College Admission',
    category: 'Student',
    portalName: 'SAMS Odisha',
    fields: [
      { key: 'fullName', label: 'Student Full Name', question: 'What is your full name?', type: 'text' },
      { key: 'dob', label: 'Date of Birth', question: 'What is your date of birth?', type: 'date' },
      { key: 'gender', label: 'Gender', question: 'What is your gender? (Male/Female/Other)', type: 'select', options: ['Male', 'Female', 'Other'] },
      { key: 'category', label: 'Social Category', question: 'What is your caste category? (General/SC/ST/OBC/SEBC)', type: 'select', options: ['General', 'SC', 'ST', 'OBC', 'SEBC'] },
      { key: 'fathersName', label: "Father's Full Name", question: "What is your father's full name?", type: 'text' },
      { key: 'mothersName', label: "Mother's Full Name", question: "What is your mother's full name?", type: 'text' },
      { key: 'mobile', label: 'Mobile Number', question: 'What is your 10-digit mobile number?', type: 'number' },
      { key: 'email', label: 'Email Address', question: 'What is your email address?', type: 'text' },
      { key: 'aadhaarLast4', label: 'Aadhaar Last 4 Digits', question: 'Please share the last four digits of your Aadhaar card.', type: 'number' },
      { key: 'tenthBoard', label: '10th Board Name', question: 'Which board did you pass 10th from? (BSE Odisha, CBSE, ICSE)', type: 'select', options: ['BSE Odisha', 'CBSE', 'ICSE', 'Other'] },
      { key: 'tenthPercentage', label: '10th Marks Percentage', question: 'What was your total percentage in 10th class?', type: 'number' },
      { key: 'streamPreference', label: 'Desired Stream', question: 'Which stream do you wish to apply for? (Arts, Science, Commerce)', type: 'select', options: ['Arts', 'Science', 'Commerce'] },
      { key: 'address', label: 'Permanent Address', question: 'What is your permanent address with block and village?', type: 'text' }
    ]
  },
  {
    id: 'prerana-scholarship',
    name: 'Prerana Post-Matric Scholarship',
    category: 'Scholarship',
    portalName: 'Odisha State Scholarship Portal',
    fields: [
      { key: 'fullName', label: 'Applicant Name', question: 'What is your full name?', type: 'text' },
      { key: 'dob', label: 'Date of Birth', question: 'What is your date of birth?', type: 'date' },
      { key: 'category', label: 'Caste Category', question: 'What is your caste category?', type: 'select', options: ['SC', 'ST', 'OBC', 'SEBC'] },
      { key: 'annualIncome', label: 'Family Annual Income (Rs)', question: 'What is your annual family income in rupees?', type: 'number' },
      { key: 'aadhaarLast4', label: 'Aadhaar Last 4 Digits', question: 'What are the last 4 digits of your Aadhaar card?', type: 'number' },
      { key: 'collegeName', label: 'College / Institute Name', question: 'Which college are you currently studying in?', type: 'text' },
      { key: 'rollNumber', label: 'College Roll Number', question: 'What is your current class roll number?', type: 'text' },
      { key: 'bankAccount', label: 'Bank Account Number', question: 'Please share your bank account number for scholarship transfer.', type: 'number' },
      { key: 'bankIfsc', label: 'Bank IFSC Code', question: 'What is your bank branch IFSC code?', type: 'text' }
    ]
  },
  {
    id: 'osssc-clerical-job',
    name: 'OSSSC Clerical Grade Application',
    category: 'Employment',
    portalName: 'OSSSC Recruitment Portal',
    fields: [
      { key: 'fullName', label: 'Candidate Full Name', question: 'What is your full name?', type: 'text' },
      { key: 'dob', label: 'Date of Birth', question: 'What is your date of birth?', type: 'date' },
      { key: 'gender', label: 'Gender', question: 'What is your gender?', type: 'select', options: ['Male', 'Female', 'Other'] },
      { key: 'mobile', label: 'Contact Number', question: 'What is your mobile number?', type: 'number' },
      { key: 'aadhaarLast4', label: 'Aadhaar Last 4 Digits', question: 'What are the last 4 digits of your Aadhaar card?', type: 'number' },
      { key: 'educationDetails', label: 'Highest Qualification', question: 'What is your highest educational qualification?', type: 'select', options: ['10th Class Board', '12th Class Board', 'Diploma', 'ITI Passout', 'Undergraduate', 'Postgraduate'] },
      { key: 'employmentExchangeId', label: 'Employment Exchange Reg No', question: 'What is your employment exchange registration number?', type: 'text' },
      { key: 'address', label: 'Permanent Address', question: 'What is your permanent address?', type: 'text' }
    ]
  },
  {
    id: 'edistrict-income-cert',
    name: 'e-District Family Income Certificate',
    category: 'Government',
    portalName: 'Odisha e-District',
    fields: [
      { key: 'fullName', label: 'Applicant Name', question: 'What is your full name?', type: 'text' },
      { key: 'dob', label: 'Date of Birth', question: 'What is your date of birth?', type: 'date' },
      { key: 'fathersName', label: 'Father / Guardian Name', question: 'What is your father or guardian name?', type: 'text' },
      { key: 'address', label: 'Permanent Address', question: 'What is your permanent address?', type: 'text' },
      { key: 'district', label: 'District (Odisha)', question: 'Which district of Odisha do you belong to?', type: 'text' },
      { key: 'mobile', label: 'Mobile Number', question: 'What is your mobile number?', type: 'number' },
      { key: 'aadhaarLast4', label: 'Aadhaar Last 4 Digits', question: 'What are the last 4 digits of your Aadhaar card?', type: 'number' },
      { key: 'annualIncome', label: 'Total Annual Income (Rs)', question: 'What is the total annual family income from all sources?', type: 'number' },
      { key: 'purpose', label: 'Purpose of Certificate', question: 'What is the purpose of this certificate? (e.g. Education, Employment)', type: 'select', options: ['Education', 'Scholarship', 'Employment', 'Welfare Scheme', 'Other'] }
    ]
  }
];

export default function AIDesk({
  userProfile,
  documents,
  drafts,
  onUpdateProfile,
  onSaveDraft,
  onRecordHistory,
  onNavigateToTab,
  onStartVoiceFilling
}: AIDeskProps) {
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'autofill' | 'ocr' | 'screenshot'>('dashboard');
  
  // ---------------------------------------------------------------------------
  // Dashboard Coordinates
  // ---------------------------------------------------------------------------
  const getMissingFields = () => {
    const missing = [];
    if (!userProfile.fullName) missing.push('Full Name');
    if (!userProfile.dob) missing.push('Date of Birth');
    if (!userProfile.gender) missing.push('Gender');
    if (!userProfile.mobileNumber) missing.push('Mobile Number');
    if (!userProfile.address) missing.push('Permanent Address');
    if (!userProfile.district) missing.push('District');
    if (!userProfile.occupation) missing.push('Occupation');
    if (!userProfile.aadhaarLast4) missing.push('Aadhaar Last 4 Digits');
    if (!userProfile.educationDetails) missing.push('Education Details');
    return missing;
  };

  const missingFields = getMissingFields();
  const completenessScore = Math.round(
    ((9 - missingFields.length) / 9) * 100
  );

  // ---------------------------------------------------------------------------
  // Form Template & Autofill Center States
  // ---------------------------------------------------------------------------
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate | null>(null);
  const [activeDraftForm, setActiveDraftForm] = useState<Record<string, string>>({});
  const [autofillLog, setAutofillLog] = useState('');

  const handleSelectTemplate = (template: FormTemplate) => {
    setSelectedTemplate(template);
    // Find if draft exists in Firestore, or prepopulate from profile
    const existingDraft = drafts.find(d => d.serviceId === template.id);
    if (existingDraft) {
      setActiveDraftForm(existingDraft.formData);
    } else {
      // Map profile fields to form fields
      const prepopulated: Record<string, string> = {};
      template.fields.forEach(f => {
        if (f.key === 'fullName') prepopulated[f.key] = userProfile.fullName || '';
        else if (f.key === 'dob') prepopulated[f.key] = userProfile.dob || '';
        else if (f.key === 'gender') prepopulated[f.key] = userProfile.gender || '';
        else if (f.key === 'mobile') prepopulated[f.key] = userProfile.mobileNumber || '';
        else if (f.key === 'address') prepopulated[f.key] = userProfile.address || '';
        else if (f.key === 'district') prepopulated[f.key] = userProfile.district || '';
        else if (f.key === 'aadhaarLast4') prepopulated[f.key] = userProfile.aadhaarLast4 || '';
        else if (f.key === 'educationDetails') prepopulated[f.key] = userProfile.educationDetails || '';
        else if (f.key === 'email') prepopulated[f.key] = userProfile.email || '';
      });
      setActiveDraftForm(prepopulated);
    }
    setAutofillLog('');
  };

  const handleSaveActiveDraft = () => {
    if (!selectedTemplate) return;
    onSaveDraft(selectedTemplate.id, activeDraftForm);
    setAutofillLog('Draft synchronized securely in your secure cloud database!');
    setTimeout(() => setAutofillLog(''), 3000);
  };

  const handleTriggerAutofill = () => {
    if (!selectedTemplate) return;
    const merged: Record<string, string> = { ...activeDraftForm };
    selectedTemplate.fields.forEach(f => {
      // Prioritize Profile Data
      let val = '';
      if (f.key === 'fullName') val = userProfile.fullName || '';
      else if (f.key === 'dob') val = userProfile.dob || '';
      else if (f.key === 'gender') val = userProfile.gender || '';
      else if (f.key === 'mobile') val = userProfile.mobileNumber || '';
      else if (f.key === 'address') val = userProfile.address || '';
      else if (f.key === 'district') val = userProfile.district || '';
      else if (f.key === 'aadhaarLast4') val = userProfile.aadhaarLast4 || '';
      else if (f.key === 'educationDetails') val = userProfile.educationDetails || '';
      else if (f.key === 'email') val = userProfile.email || '';

      if (val && !merged[f.key]) {
        merged[f.key] = val;
      }
    });
    setActiveDraftForm(merged);
    setAutofillLog('Autofilled missing fields successfully using Master Profile data!');
    setTimeout(() => setAutofillLog(''), 3000);
  };

  // ---------------------------------------------------------------------------
  // Smart OCR Screen States & Triggers
  // ---------------------------------------------------------------------------
  const [ocrImage, setOcrImage] = useState<string | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState<any>(null);
  const [ocrError, setOcrError] = useState('');
  const [ocrSuccessMsg, setOcrSuccessMsg] = useState('');

  // Handle local OCR file upload or capture
  const handleOcrFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setOcrImage(event.target.result as string);
          setOcrResult(null);
          setOcrError('');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerOcrExtraction = async () => {
    if (!ocrImage) return;
    setOcrLoading(true);
    setOcrError('');
    setOcrResult(null);
    try {
      const res = await fetch('/api/ocr-structured', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: ocrImage })
      });
      if (!res.ok) throw new Error('OCR extraction failed');
      const data = await res.json();
      setOcrResult(data);
    } catch (err: any) {
      console.error(err);
      setOcrError('Failed to extract document coordinates. Ensure GEMINI_API_KEY is active.');
    } finally {
      setOcrLoading(false);
    }
  };

  const handleUpdateOcrField = (key: string, newVal: string) => {
    if (!ocrResult) return;
    setOcrResult({
      ...ocrResult,
      extractedData: {
        ...ocrResult.extractedData,
        [key]: {
          ...ocrResult.extractedData[key],
          value: newVal
        }
      }
    });
  };

  const handleSaveOcrToProfile = () => {
    if (!ocrResult) return;
    const data = ocrResult.extractedData;
    const updates: Partial<UserProfile> = {};

    if (data.fullName?.value) updates.fullName = data.fullName.value;
    if (data.dob?.value) updates.dob = data.dob.value;
    if (data.gender?.value) updates.gender = data.gender.value;
    if (data.mobileNumber?.value) updates.mobileNumber = data.mobileNumber.value;
    if (data.address?.value) updates.address = data.address.value;
    if (data.aadhaarNumber?.value) {
      const clean = data.aadhaarNumber.value.replace(/\D/g, '');
      if (clean.length >= 4) {
        updates.aadhaarLast4 = clean.substring(clean.length - 4);
      }
    }

    onUpdateProfile(updates);
    setOcrSuccessMsg('Extracted data synced to your Master Citizen Profile instantly!');
    setTimeout(() => setOcrSuccessMsg(''), 4000);
  };

  // ---------------------------------------------------------------------------
  // Form Screenshot Recognition Screen
  // ---------------------------------------------------------------------------
  const [formScreenshot, setFormScreenshot] = useState<string | null>(null);
  const [formRecognitionLoading, setFormRecognitionLoading] = useState(false);
  const [formRecognitionResult, setFormRecognitionResult] = useState<any>(null);
  const [formRecognitionError, setFormRecognitionError] = useState('');
  const [screenshotSuccess, setScreenshotSuccess] = useState('');

  const handleScreenshotSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFormScreenshot(event.target.result as string);
          setFormRecognitionResult(null);
          setFormRecognitionError('');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFormRecognition = async () => {
    if (!formScreenshot) return;
    setFormRecognitionLoading(true);
    setFormRecognitionError('');
    setFormRecognitionResult(null);
    try {
      const res = await fetch('/api/recognize-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: formScreenshot, userProfile })
      });
      if (!res.ok) throw new Error('Form recognition failed');
      const data = await res.json();
      setFormRecognitionResult(data);
    } catch (err: any) {
      console.error(err);
      setFormRecognitionError('Failed to analyze form screenshot. Verify Gemini configuration.');
    } finally {
      setFormRecognitionLoading(false);
    }
  };

  const handleApplyFormSuggestions = () => {
    if (!formRecognitionResult) return;
    
    // Create an auto-fill draft out of the screenshot suggestions
    const generatedDraft: Record<string, string> = {};
    formRecognitionResult.fields.forEach((f: any) => {
      if (f.suggestedValue) {
        const key = f.fieldName.toLowerCase().replace(/\s+/g, '');
        generatedDraft[key] = f.suggestedValue;
      }
    });

    onSaveDraft('screenshot-autofill-' + Date.now(), generatedDraft);
    setScreenshotSuccess('Successfully generated a form auto-fill draft based on your screenshots!');
    setTimeout(() => setScreenshotSuccess(''), 4000);
  };

  return (
    <div className="pb-24 px-4 pt-4 max-w-4xl mx-auto space-y-6 font-sans text-gray-800">
      
      {/* Brand Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-950 rounded-2xl p-6 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-48 h-48 bg-yellow-400 opacity-5 rounded-full"></div>
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-1.5 bg-yellow-400 bg-opacity-20 text-yellow-300 text-xs px-3 py-1 rounded-full font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Desk & Digital Intelligence Suite</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white flex items-center">
            Odisha Auto-Fill Center
          </h2>
          <p className="text-sm text-blue-100 max-w-lg">
            Complete forms entirely by voice, extract documents with smart OCR, recognize application sheets, and map multi-portal templates.
          </p>
        </div>
      </div>

      {/* Primary Sub Tabs */}
      <div className="flex gap-2 border-b border-gray-200 pb-1 overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('dashboard')}
          className={`py-2 px-4 rounded-t-xl text-xs font-black transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'dashboard' ? 'text-blue-900 border-b-2 border-blue-900 bg-blue-50/50' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          AI Assistant Dashboard
        </button>
        <button
          onClick={() => setActiveSubTab('autofill')}
          className={`py-2 px-4 rounded-t-xl text-xs font-black transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'autofill' ? 'text-blue-900 border-b-2 border-blue-900 bg-blue-50/50' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          Form Template Manager
        </button>
        <button
          onClick={() => setActiveSubTab('ocr')}
          className={`py-2 px-4 rounded-t-xl text-xs font-black transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'ocr' ? 'text-blue-900 border-b-2 border-blue-900 bg-blue-50/50' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          Smart OCR Extraction
        </button>
        <button
          onClick={() => setActiveSubTab('screenshot')}
          className={`py-2 px-4 rounded-t-xl text-xs font-black transition whitespace-nowrap cursor-pointer ${
            activeSubTab === 'screenshot' ? 'text-blue-900 border-b-2 border-blue-900 bg-blue-50/50' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          Form Screenshot AI
        </button>
      </div>

      {/* -----------------------------------------------------------------------
          SUBTAB: DASHBOARD
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-6">
          
          {/* Completeness Card */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="text-center space-y-2">
              <div className="relative inline-flex items-center justify-center">
                {/* Visual circle progress */}
                <svg className="w-24 h-24">
                  <circle className="text-gray-100" strokeWidth="8" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48" />
                  <circle className="text-blue-900 transition-all duration-500" strokeWidth="8" strokeDasharray={2 * Math.PI * 38} strokeDashoffset={2 * Math.PI * 38 * (1 - completenessScore / 100)} strokeLinecap="round" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48" />
                </svg>
                <span className="absolute text-xl font-black text-blue-950">{completenessScore}%</span>
              </div>
              <h4 className="text-xs font-black text-gray-500 uppercase">Master Profile Completeness</h4>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-sm font-black text-blue-950 flex items-center">
                <UserCheck className="w-5 h-5 text-blue-900 mr-2" />
                Status: {completenessScore === 100 ? 'Fully Prepared' : 'Missing Critical Coordinates'}
              </h3>
              <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                Your Master Citizen Profile contains all information required to auto-populate admissions, scholarships, and resident certificates. Keep it up to date to enable instant 1-click filing.
              </p>
              
              {missingFields.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {missingFields.map((f, i) => (
                    <span key={i} className="text-[10px] font-bold text-yellow-800 bg-yellow-50 border border-yellow-100 px-2 py-0.5 rounded-full flex items-center">
                      <AlertCircle className="w-3 h-3 mr-1 shrink-0" />
                      Missing {f}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions & AI Intelligence Guide */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider flex items-center justify-between border-b border-gray-100 pb-2">
                <span>Citizen Profile Summary</span>
                <span className="text-[10px] text-blue-900 bg-blue-50 px-2 py-0.5 rounded-full font-bold">Secure</span>
              </h4>
              <div className="space-y-2.5 text-xs font-semibold">
                <div className="flex justify-between border-b border-gray-50 pb-1.5">
                  <span className="text-gray-400">Full Name</span>
                  <span className="text-gray-900 font-black">{userProfile.fullName || '—'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-1.5">
                  <span className="text-gray-400">Date of Birth</span>
                  <span className="text-gray-900">{userProfile.dob || '—'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-1.5">
                  <span className="text-gray-400">Gender</span>
                  <span className="text-gray-900">{userProfile.gender || '—'}</span>
                </div>
                <div className="flex justify-between border-b border-gray-50 pb-1.5">
                  <span className="text-gray-400">Education Details</span>
                  <span className="text-gray-900 font-extrabold">{userProfile.educationDetails || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Aadhaar (Last 4)</span>
                  <span className="text-gray-900 font-black text-blue-950">XXXX-XXXX-{userProfile.aadhaarLast4 || '—'}</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h4 className="text-xs font-black text-gray-400 uppercase tracking-wider flex items-center justify-between border-b border-gray-100 pb-2">
                <span>Smart Suggestions</span>
                <Sparkles className="w-4 h-4 text-yellow-500" />
              </h4>

              <div className="space-y-3">
                {missingFields.length > 0 ? (
                  <div className="p-3.5 bg-yellow-50/80 border border-yellow-100 rounded-xl space-y-2 text-xs">
                    <p className="font-extrabold text-yellow-950">Update Your Profile via Speech</p>
                    <p className="text-[10px] text-gray-600 leading-normal">
                      Turn on the float voice assistant and tell it: <em className="font-black text-blue-900">"Update my date of birth to 15 August 2000"</em> to instantly sync coordinates.
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-100 rounded-xl space-y-1 text-xs">
                    <p className="font-extrabold text-emerald-950">Master Profile Completed!</p>
                    <p className="text-[10px] text-emerald-800 leading-normal">
                      Excellent job! You are ready to autofill any state college admission, scholarship or certificate form instantly. Try selecting a template on the next sub-tab.
                    </p>
                  </div>
                )}

                <div className="p-3.5 bg-blue-50 border border-blue-100 rounded-xl space-y-2 text-xs">
                  <p className="font-extrabold text-blue-950">Upload a Form Screenshot</p>
                  <p className="text-[10px] text-gray-600 leading-normal">
                    Have an offline form paper or a new state application portal? Go to "Form Screenshot AI" tab, snap/upload its layout, and let Gemini detect fillable coordinate boxes.
                  </p>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* -----------------------------------------------------------------------
          SUBTAB: FORM TEMPLATES & AUTOFILL
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'autofill' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Template Selector Panel */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <h3 className="text-xs font-black text-gray-400 uppercase border-b border-gray-100 pb-2 flex items-center">
                <BookOpen className="w-4 h-4 mr-1 text-blue-900" />
                Form Templates
              </h3>
              
              <div className="space-y-2">
                {FORM_TEMPLATES.map(temp => (
                  <button
                    key={temp.id}
                    onClick={() => handleSelectTemplate(temp)}
                    className={`w-full text-left p-3 rounded-xl border text-xs font-semibold transition cursor-pointer flex justify-between items-center ${
                      selectedTemplate?.id === temp.id
                        ? 'bg-blue-900 text-white border-blue-900 shadow-md'
                        : 'bg-gray-50 text-gray-800 border-gray-100 hover:border-blue-900'
                    }`}
                  >
                    <div>
                      <h4 className="font-extrabold">{temp.name}</h4>
                      <p className={`text-[9px] mt-0.5 ${selectedTemplate?.id === temp.id ? 'text-yellow-300' : 'text-gray-400'}`}>
                        {temp.portalName}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>

            {/* Template Drafting Canvas */}
            <div className="md:col-span-2 bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              {selectedTemplate ? (
                <div className="space-y-4">
                  
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-gray-100 pb-3 gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 border border-yellow-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        {selectedTemplate.category} Form Template
                      </span>
                      <h3 className="text-sm font-black text-blue-950 mt-1">{selectedTemplate.name}</h3>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => onStartVoiceFilling(selectedTemplate)}
                        className="py-1.5 px-3 bg-gradient-to-r from-yellow-500 to-yellow-600 text-blue-950 rounded-lg text-[10px] font-black hover:from-yellow-600 hover:to-yellow-700 flex items-center space-x-1 cursor-pointer transition shadow-sm animate-bounce"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>Voice Form Filling</span>
                      </button>
                      <button
                        onClick={handleTriggerAutofill}
                        className="py-1.5 px-3 bg-blue-900 text-white hover:bg-blue-950 rounded-lg text-[10px] font-black flex items-center space-x-1 cursor-pointer transition shadow-sm"
                      >
                        <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
                        <span>Instant Autofill</span>
                      </button>
                    </div>
                  </div>

                  {autofillLog && (
                    <div className="p-2.5 bg-blue-50 border border-blue-100 text-blue-900 text-[10px] rounded-lg font-bold flex items-center">
                      <CheckCircle className="w-4 h-4 mr-1 text-blue-900 shrink-0" />
                      {autofillLog}
                    </div>
                  )}

                  {/* Dynamic Form Render */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-semibold">
                    {selectedTemplate.fields.map(field => (
                      <div key={field.key} className="space-y-1">
                        <label className="text-gray-500 block text-[10px] uppercase">{field.label}</label>
                        {field.type === 'select' ? (
                          <select
                            value={activeDraftForm[field.key] || ''}
                            onChange={(e) => setActiveDraftForm({ ...activeDraftForm, [field.key]: e.target.value })}
                            className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg text-xs font-semibold text-gray-700 focus:outline-none focus:border-blue-900 focus:bg-white"
                          >
                            <option value="">Select Option</option>
                            {field.options?.map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'}
                            value={activeDraftForm[field.key] || ''}
                            onChange={(e) => setActiveDraftForm({ ...activeDraftForm, [field.key]: e.target.value })}
                            className="w-full bg-gray-50 border border-gray-200 p-2 rounded-lg text-xs focus:outline-none focus:border-blue-900 focus:bg-white"
                            placeholder={`Enter ${field.label}`}
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex justify-end gap-2.5">
                    <button
                      onClick={handleSaveActiveDraft}
                      className="py-2.5 px-6 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-sm transition cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      <span>Sync Draft & Save</span>
                    </button>
                  </div>

                </div>
              ) : (
                <div className="text-center py-12 text-gray-400 space-y-2">
                  <BookOpen className="w-12 h-12 text-gray-200 mx-auto" />
                  <p className="font-extrabold text-sm">No Template Selected</p>
                  <p className="text-[10px] text-gray-400 leading-normal max-w-xs mx-auto">
                    Choose a SAMS Odisha college admission form, Prerana Scholarship tracker, or OSSSC clerical template from the sidebar to launch auto-filling.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          SUBTAB: SMART OCR EXTRACTION
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'ocr' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-black text-blue-950 flex items-center">
              <Camera className="w-5 h-5 text-blue-900 mr-2" />
              Smart Document OCR Analyzer
            </h3>
            <span className="text-[10px] text-yellow-600 bg-yellow-50 border border-yellow-100 px-2 py-0.5 rounded-full font-black">
              Multi-Language OCR
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Upload / Capture */}
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center space-y-3 bg-gray-50">
                {ocrImage ? (
                  <div className="space-y-3">
                    <img src={ocrImage} alt="Scanned Document Preview" className="max-h-48 mx-auto rounded-lg border border-gray-200 shadow-sm object-contain" />
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => setOcrImage(null)}
                        className="py-1 px-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-extrabold text-[10px] rounded-lg transition"
                      >
                        Reset Image
                      </button>
                      <button
                        onClick={triggerOcrExtraction}
                        disabled={ocrLoading}
                        className="py-1 px-4 bg-blue-900 hover:bg-blue-950 text-white font-black text-[10px] rounded-lg transition flex items-center space-x-1"
                      >
                        {ocrLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>Extract Structured Coordinates</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <Camera className="w-12 h-12 text-gray-300 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-xs font-black text-gray-700">Scan or Upload Document Image</p>
                      <p className="text-[10px] text-gray-400">Supports Aadhaar, PAN, Marksheets and Caste Certificates (JPEG/PNG)</p>
                    </div>
                    
                    <label className="inline-flex items-center space-x-1.5 py-2 px-4 bg-blue-900 hover:bg-blue-950 text-white text-xs font-black rounded-xl cursor-pointer shadow transition">
                      <Upload className="w-4 h-4" />
                      <span>Choose Document</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleOcrFileSelect}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-start space-x-2 text-[10px] text-amber-900 leading-normal font-bold">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Our AI scans the document, auto-detects fields, generates a confidence score, and syncs directly into your secure master profile with one-click approval.</span>
              </div>
            </div>

            {/* Right Extracted Results / Intelligence Canvas */}
            <div className="space-y-4">
              {ocrLoading ? (
                <div className="h-full border border-gray-100 rounded-2xl bg-gray-50 flex flex-col justify-center items-center py-16 space-y-3">
                  <RefreshCw className="w-10 h-10 text-blue-900 animate-spin" />
                  <p className="text-xs font-black text-blue-950">AI Multimodal Vision processing...</p>
                  <p className="text-[10px] text-gray-400 max-w-xs text-center">Reading text structures, verifying seal markers, and mapping demographic coordinates.</p>
                </div>
              ) : ocrResult ? (
                <div className="space-y-4">
                  
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <div>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full uppercase tracking-wider">
                        Document Type: {ocrResult.documentType}
                      </span>
                      <h4 className="text-xs font-extrabold text-gray-500 mt-1">Overall Accuracy: {ocrResult.overallConfidence}%</h4>
                    </div>
                  </div>

                  {ocrSuccessMsg && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-900 text-[10px] rounded-lg font-black flex items-center">
                      <CheckCircle className="w-4 h-4 mr-1 text-emerald-800 shrink-0" />
                      {ocrSuccessMsg}
                    </div>
                  )}

                  <div className="border border-gray-100 rounded-xl overflow-hidden text-xs font-semibold">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b border-gray-100 text-gray-400 uppercase text-[9px]">
                        <tr>
                          <th className="p-2.5 font-bold">Field Name</th>
                          <th className="p-2.5 font-bold">Extracted Coordinate Value</th>
                          <th className="p-2.5 font-bold">Accuracy</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 text-gray-700">
                        {Object.entries(ocrResult.extractedData).map(([key, item]: any) => (
                          <tr key={key} className="hover:bg-gray-50">
                            <td className="p-2.5 text-gray-500 uppercase text-[9px]">{key.replace(/([A-Z])/g, ' $1')}</td>
                            <td className="p-2.5">
                              <input
                                type="text"
                                value={item?.value || ''}
                                onChange={(e) => handleUpdateOcrField(key, e.target.value)}
                                className="w-full bg-transparent border-b border-dashed border-gray-200 hover:border-blue-900 focus:outline-none focus:border-solid focus:border-blue-900 font-extrabold text-blue-950"
                                placeholder="Not detected"
                              />
                            </td>
                            <td className="p-2.5 text-[10px]">
                              {item?.confidence ? (
                                <span className={`font-bold ${item.confidence > 0.85 ? 'text-emerald-700 bg-emerald-50' : 'text-amber-700 bg-amber-50'} px-1.5 py-0.5 rounded-md`}>
                                  {Math.round(item.confidence * 100)}%
                                </span>
                              ) : '0%'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    onClick={handleSaveOcrToProfile}
                    className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-sm transition"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>Approve & Write to Master Profile</span>
                  </button>

                </div>
              ) : (
                <div className="h-full border border-dashed border-gray-100 rounded-2xl bg-gray-50/50 flex flex-col justify-center items-center py-20 text-gray-400 space-y-2">
                  <FileText className="w-12 h-12 text-gray-200" />
                  <p className="font-extrabold text-xs">Awaiting Extraction</p>
                  <p className="text-[10px] text-gray-400 leading-normal max-w-xs text-center">
                    Once you upload or capture an image of your Aadhaar card or Marksheet, our vision engine will output structured coordinates here.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          SUBTAB: FORM SCREENSHOT RECOGNITION
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'screenshot' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-black text-blue-950 flex items-center">
              <Sparkles className="w-5 h-5 text-blue-900 mr-2" />
              AI Form Recognition Suite
            </h3>
            <span className="text-[10px] text-yellow-600 bg-yellow-50 border border-yellow-100 px-2 py-0.5 rounded-full font-black">
              Detect Visible Fields
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Upload Screen */}
            <div className="space-y-4">
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center space-y-3 bg-gray-50">
                {formScreenshot ? (
                  <div className="space-y-3">
                    <img src={formScreenshot} alt="Form Screenshot Preview" className="max-h-48 mx-auto rounded-lg border border-gray-200 shadow-sm object-contain" />
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => setFormScreenshot(null)}
                        className="py-1 px-3 bg-gray-200 hover:bg-gray-300 text-gray-700 font-extrabold text-[10px] rounded-lg transition"
                      >
                        Reset Form Image
                      </button>
                      <button
                        onClick={triggerFormRecognition}
                        disabled={formRecognitionLoading}
                        className="py-1 px-4 bg-blue-900 hover:bg-blue-950 text-white font-black text-[10px] rounded-lg transition flex items-center space-x-1"
                      >
                        {formRecognitionLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                        <span>Analyze Fields & Coordinate Maps</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto" />
                    <div className="space-y-1">
                      <p className="text-xs font-black text-gray-700">Upload Blank Form Screenshot</p>
                      <p className="text-[10px] text-gray-400">Upload a snapshot of any offline paper or online application page to parse its fields</p>
                    </div>
                    
                    <label className="inline-flex items-center space-x-1.5 py-2 px-4 bg-blue-900 hover:bg-blue-950 text-white text-xs font-black rounded-xl cursor-pointer shadow transition">
                      <Upload className="w-4 h-4" />
                      <span>Choose Form Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScreenshotSelect}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              <div className="p-3.5 bg-blue-50 border border-blue-100 rounded-xl space-y-1 text-xs">
                <p className="font-extrabold text-blue-950 flex items-center">
                  <Info className="w-4 h-4 mr-1 text-blue-900 shrink-0" /> How does it work?
                </p>
                <p className="text-[10px] text-gray-600 leading-normal">
                  Our neural vision analyzer scans all input boxes on the uploaded document, detects field names and requirements, and automatically compares them to your Master Profile coordinates to provide a ready autofill schema.
                </p>
              </div>
            </div>

            {/* Right Detection Results */}
            <div className="space-y-4">
              {formRecognitionLoading ? (
                <div className="h-full border border-gray-100 rounded-2xl bg-gray-50 flex flex-col justify-center items-center py-16 space-y-3">
                  <RefreshCw className="w-10 h-10 text-blue-900 animate-spin" />
                  <p className="text-xs font-black text-blue-950">Detecting visual boundary fields...</p>
                  <p className="text-[10px] text-gray-400 text-center max-w-xs">Comparing detected inputs with database fields.</p>
                </div>
              ) : formRecognitionResult ? (
                <div className="space-y-4">
                  <div className="border-b border-gray-100 pb-2">
                    <span className="text-[10px] font-bold text-blue-900 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full uppercase">
                      Detected Name: {formRecognitionResult.detectedFormName || 'SAMS Admission Page'}
                    </span>
                  </div>

                  {screenshotSuccess && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-900 text-[10px] rounded-lg font-black flex items-center">
                      <CheckCircle className="w-4 h-4 mr-1 text-emerald-800 shrink-0" />
                      {screenshotSuccess}
                    </div>
                  )}

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {formRecognitionResult.fields?.map((f: any, idx: number) => (
                      <div key={idx} className="p-3 border border-gray-100 rounded-xl bg-gray-50 flex justify-between items-center text-xs font-semibold">
                        <div className="space-y-0.5">
                          <p className="font-extrabold text-gray-950">{f.fieldName}</p>
                          <p className="text-[10px] text-gray-400 font-medium">Field Type: {f.fieldType}</p>
                        </div>
                        <div>
                          {f.status === 'match_found' ? (
                            <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" />
                              Autofill Suggestion: {f.suggestedValue}
                            </span>
                          ) : (
                            <span className="text-[9px] font-bold text-yellow-800 bg-yellow-50 border border-yellow-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                              Profile Data Missing
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleApplyFormSuggestions}
                    className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-sm transition cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Generate Autofill Form Draft</span>
                  </button>
                </div>
              ) : (
                <div className="h-full border border-dashed border-gray-100 rounded-2xl bg-gray-50/50 flex flex-col justify-center items-center py-20 text-gray-400 space-y-2">
                  <Eye className="w-12 h-12 text-gray-200" />
                  <p className="font-extrabold text-xs">No Form Scanned</p>
                  <p className="text-[10px] text-gray-400 leading-normal max-w-xs text-center">
                    Upload or snap a picture of any admission sheet or official document, and let our Form Screenshot AI identify inputs.
                  </p>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
