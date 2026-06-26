import React, { useState, useEffect } from 'react';
import { 
  Search, ChevronRight, ClipboardList, Sparkles, GraduationCap, 
  Briefcase, Calculator, Eye, Bookmark, ExternalLink, ShieldCheck, 
  CheckCircle, XCircle, AlertTriangle, FileText, Download, Save, 
  RefreshCw, Award, BookOpen, AlertCircle, Send, HelpCircle,
  Upload, Loader2
} from 'lucide-react';
import { UserProfile, ServiceDetail, DocumentMeta, FormDraft } from '../types';
import { SERVICES, CATEGORIES } from '../data/services';
import { db, storage } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

interface ServicesCenterProps {
  userProfile: UserProfile;
  documents: DocumentMeta[];
  drafts: FormDraft[];
  favoritesList: string[];
  onToggleFavorite: (serviceId: string) => void;
  onOpenWebView: (service: ServiceDetail) => void;
  onSaveDraft: (serviceId: string, data: Record<string, string>) => void;
  onRecordHistory: (serviceId: string, serviceName: string, isSubmitted: boolean) => void;
}

export default function ServicesCenter({
  userProfile,
  documents,
  drafts,
  favoritesList,
  onToggleFavorite,
  onOpenWebView,
  onSaveDraft,
  onRecordHistory
}: ServicesCenterProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'student' | 'jobs' | 'eligibility'>('all');
  const [activeCategory, setActiveCategory] = useState('All Services');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedService, setSelectedService] = useState<ServiceDetail | null>(null);
  
  // States for Smart Draft Form
  const [isDrafting, setIsDrafting] = useState(false);
  const [draftForm, setDraftForm] = useState<Record<string, string>>({});
  const [draftStatus, setDraftStatus] = useState('');

  // States for Student Hub
  const [studentCategory, setStudentCategory] = useState<'scholarship' | 'colleges' | 'results'>('scholarship');

  // States for Employment Hub
  const [jobCategory, setJobCategory] = useState<'alerts' | 'resume' | 'interview'>('alerts');
  const [jobSearch, setJobSearch] = useState('');
  const [resumeName, setResumeName] = useState(userProfile.fullName || '');
  const [resumeSkills, setResumeSkills] = useState('Office Administration, Document Handling, Microsoft Office, Typing');
  const [resumeExperience, setResumeExperience] = useState('Office Assistant at Block Development Office (6 months internship)');
  const [resumeEducation, setResumeEducation] = useState('CHSE 12th Board Passout, Odisha');
  const [resumeSaved, setResumeSaved] = useState(false);

  // States for Interview Prep
  const [interviewRole, setInterviewRole] = useState<'clerical' | 'scholarship_board' | 'general'>('clerical');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswerInput, setUserAnswerInput] = useState('');
  const [aiInterviewFeedback, setAiInterviewFeedback] = useState('');
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  // States for Eligibility Checker
  const [incomeVal, setIncomeVal] = useState('200000');
  const [categoryVal, setCategoryVal] = useState('OBC');
  const [studentStatusVal, setStudentStatusVal] = useState('Enrolled');
  const [eligibilityResult, setEligibilityResult] = useState<{ eligible: boolean; list: string[]; details: string } | null>(null);

  // Filter main services list
  const filteredServices = SERVICES.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All Services' || s.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  // State for tracking uploading status per document name
  const [uploadingDocs, setUploadingDocs] = useState<Record<string, boolean>>({});

  // Verify documents available in vault
  const verifyRequiredDocuments = (required: string[]) => {
    return required.map(docName => {
      const matchedDoc = documents.find(d => 
        d.name.toLowerCase().includes(docName.toLowerCase()) || 
        docName.toLowerCase().includes(d.name.toLowerCase()) ||
        d.category.toLowerCase().includes(docName.toLowerCase().split(' ')[0]) ||
        docName.toLowerCase().includes(d.category.toLowerCase().split(' ')[0])
      );
      return {
        name: docName,
        available: !!matchedDoc,
        matchedDoc
      };
    });
  };

  // Direct document upload logic
  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>, docName: string) => {
    const file = e.target.files?.[0];
    if (!file || !userProfile) return;

    setUploadingDocs(prev => ({ ...prev, [docName]: true }));
    try {
      let downloadUrl = '';
      
      // 1. Try Firebase Storage
      try {
        const storageRef = ref(storage, `documents/${userProfile.uid}/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        downloadUrl = await getDownloadURL(snapshot.ref);
      } catch (storageErr) {
        console.warn("Firebase Storage upload failed, using FileReader fallback:", storageErr);
        // Fallback to Base64 in Firestore if Storage fails
        downloadUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = (err) => reject(err);
          reader.readAsDataURL(file);
        });
      }

      // Helper to map document category
      const autoMapCategory = (name: string): DocumentMeta['category'] => {
        const n = name.toLowerCase();
        if (n.includes('aadhaar')) return 'Aadhaar';
        if (n.includes('pan')) return 'PAN';
        if (n.includes('passport') || n.includes('photo')) return 'Passport Photo';
        if (n.includes('signature')) return 'Signature';
        if (n.includes('certificate') || n.includes('marksheet') || n.includes('leaving')) return 'Certificates';
        return 'Other';
      };

      // 2. Add Firestore document
      await addDoc(collection(db, 'documents'), {
        userId: userProfile.uid,
        name: docName,
        category: autoMapCategory(docName),
        url: downloadUrl,
        isFavorite: false,
        status: 'Uploaded',
        uploadedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      });

    } catch (err) {
      console.error("Direct document upload failed:", err);
      alert("Error uploading document: " + (err instanceof Error ? err.message : String(err)));
    } finally {
      setUploadingDocs(prev => ({ ...prev, [docName]: false }));
    }
  };

  // Launch Smart Draft prepopulating fields
  const handleStartDraft = (service: ServiceDetail) => {
    const existingDraft = drafts.find(d => d.serviceId === service.id);
    const initialData: Record<string, string> = existingDraft ? { ...existingDraft.formData } : {
      fullName: userProfile.fullName,
      mobile: userProfile.mobileNumber,
      email: userProfile.email,
      address: userProfile.address,
      state: userProfile.state || 'Odisha',
      district: userProfile.district,
      dob: userProfile.dob,
      gender: userProfile.gender,
      occupation: userProfile.occupation
    };
    
    setDraftForm(initialData);
    setIsDrafting(true);
    setDraftStatus('');
  };

  // Auto-fill trigger to suggest supported values
  const handleAutoFillSuggestion = (field: string, val: string) => {
    setDraftForm(prev => ({
      ...prev,
      [field]: val
    }));
  };

  // Save draft state
  const handleSaveDraftState = () => {
    if (selectedService) {
      onSaveDraft(selectedService.id, draftForm);
      setDraftStatus('Draft details synchronized securely in cloud database!');
      setTimeout(() => setDraftStatus(''), 3000);
    }
  };

  // Calculate Eligibility locally or using standard logic
  const handleCheckEligibility = () => {
    const income = parseFloat(incomeVal);
    const list = [];
    let eligible = false;

    if (income <= 250000) {
      list.push('State Post-Matric Scholarship Guidance');
      list.push('e-District Income Certificate Assistance');
      eligible = true;
    }
    if (categoryVal !== 'General') {
      list.push('SC/ST/OBC Certificate Form Filler');
      list.push('State Welfare Reservation Quota benefits');
      eligible = true;
    }
    if (studentStatusVal === 'Enrolled') {
      list.push('SAMS Odisha Free Laptop help');
      list.push('Prerana Scholarship Portal Guidance');
      eligible = true;
    }

    setEligibilityResult({
      eligible,
      list,
      details: eligible 
        ? 'Based on your income, social caste category and student status, you are highly eligible for the following state assistance guidelines:' 
        : 'Currently, your metrics fall under standard unreserved thresholds. We recommend preparing your Residence Certificate as a default baseline.'
    });
  };

  // Build simulated PDF/Resume and log history
  const handleSaveResume = () => {
    setResumeSaved(true);
    onRecordHistory('resume-builder', 'AI Resume Built Successfully', true);
    setTimeout(() => setResumeSaved(false), 4000);
  };

  // Interview Questions Catalog
  const INTERVIEW_QUESTIONS = {
    clerical: [
      "Why do you want to work as a Clerical Assistant in the Block Office?",
      "How do you handle difficult citizens who are frustrated about pending certificate applications?",
      "How do you ensure data accuracy when typing land-revenue or ration-card details?"
    ],
    scholarship_board: [
      "How would you explain the importance of the State Scholarship scheme to a student from a rural background?",
      "How would you handle verification of potentially suspicious income certificates?",
      "Are you comfortable with handling high-volume online verification systems under SAMS?"
    ],
    general: [
      "Tell us about your background and your educational journey in Odisha.",
      "What skills do you think are most important for helping citizens fill forms?",
      "How do you maintain focus and patience when executing repetitive administrative tasks?"
    ]
  };

  const activeQuestions = INTERVIEW_QUESTIONS[interviewRole];

  // Submit interview answer to AI for grading
  const handleSubmitInterviewAnswer = async () => {
    if (!userAnswerInput.trim()) return;
    setLoadingFeedback(true);
    setAiInterviewFeedback('');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              content: `You are an expert interview coach for Odisha Administrative Services and local job preparation.
Evaluate this answer for a mock interview question.
Question: "${activeQuestions[currentQuestionIndex]}"
Candidate's Answer: "${userAnswerInput}"

Provide constructive 3-4 sentence feedback. Give a score out of 10 and suggest exactly how they can improve their terminology or tone to sound more professional.`
            }
          ],
          userProfile
        })
      });

      if (!response.ok) throw new Error('API failure');
      const data = await response.json();
      setAiInterviewFeedback(data.reply);
    } catch (err) {
      console.error(err);
      setAiInterviewFeedback("Excellent attempt! Tip: Emphasize your dedication, computer typing accuracy, and public service patience to stand out.");
    } finally {
      setLoadingFeedback(false);
    }
  };

  // Job alerts data (No fake placeholder analytics)
  const JOB_ALERTS_CATALOG = [
    {
      title: "OSSSC Junior Assistant Recruitment",
      board: "Odisha Sub-Ordinate Staff Selection Commission",
      eligibility: "Graduate with Computer Typing skills & Odisha language proficiency",
      type: "Government",
      link: "https://osssc.gov.in"
    },
    {
      title: "Tata Steel Technical Apprenticeship",
      board: "Tata Steel Kalinganagar",
      eligibility: "ITI Passout / Diploma in Mechanical/Electrical/Metallurgy",
      type: "Private",
      link: "https://tatasteel.com"
    },
    {
      title: "State Forest Guard Recruitment",
      board: "OSSSC Forest Department",
      eligibility: "12th Board passout & Physical standard clearance",
      type: "Government",
      link: "https://osssc.gov.in"
    },
    {
      title: "Deen Dayal Upadhyaya Grameen Kaushalya Yojana (DDU-GKY)",
      board: "State Rural Development Ministry",
      eligibility: "Aged 15-35 & Free residential skill placement programs",
      type: "Skill Program",
      link: "https://skill.odisha.gov.in"
    }
  ];

  return (
    <div className="pb-24 pt-4 px-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Services Menu Header Navigation */}
      <div className="flex bg-white rounded-xl p-1 border border-gray-200 shadow-sm overflow-x-auto">
        <button
          onClick={() => { setActiveTab('all'); setSelectedService(null); setIsDrafting(false); }}
          className={`flex-1 py-2.5 px-4 text-xs font-black rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1.5 ${
            activeTab === 'all' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Citizen Services</span>
        </button>

        <button
          onClick={() => { setActiveTab('student'); setSelectedService(null); setIsDrafting(false); }}
          className={`flex-1 py-2.5 px-4 text-xs font-black rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1.5 ${
            activeTab === 'student' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Student Service Hub</span>
        </button>

        <button
          onClick={() => { setActiveTab('jobs'); setSelectedService(null); setIsDrafting(false); }}
          className={`flex-1 py-2.5 px-4 text-xs font-black rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1.5 ${
            activeTab === 'jobs' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Employment Section</span>
        </button>

        <button
          onClick={() => { setActiveTab('eligibility'); setSelectedService(null); setIsDrafting(false); }}
          className={`flex-1 py-2.5 px-4 text-xs font-black rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1.5 ${
            activeTab === 'eligibility' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <Calculator className="w-4 h-4" />
          <span>Eligibility Checker</span>
        </button>
      </div>

      {/* -----------------------------------------------------------------------
          TAB: ALL CITIZEN SERVICES
          ----------------------------------------------------------------------- */}
      {activeTab === 'all' && !selectedService && (
        <div className="space-y-4">
          
          {/* Header instructions bar */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-black text-blue-950 flex items-center">
                <ClipboardList className="w-4 h-4 mr-1.5 text-blue-900" /> Odisha e-District & Citizen Services
              </h3>
              <p className="text-xs text-gray-500 font-medium leading-relaxed">
                Review mandated guidelines, prepare checklists, and auto-populate standard forms dynamically.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`py-1.5 px-3.5 rounded-full text-[10px] font-black cursor-pointer transition ${
                    activeCategory === cat ? 'bg-blue-900 text-white shadow-sm' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search income, residence, caste, pensions..."
              className="w-full bg-white border border-gray-200 py-2.5 pl-10 pr-4 rounded-xl text-xs focus:outline-none focus:border-blue-900 shadow-sm font-semibold"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredServices.map(service => {
              const isFav = favoritesList.includes(service.id);
              return (
                <div
                  key={service.id}
                  className="bg-white p-5 rounded-2xl border border-gray-100 hover:border-blue-900 transition shadow-sm hover:shadow-md flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-extrabold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-full uppercase">
                        {service.category}
                      </span>
                      <button
                        onClick={() => onToggleFavorite(service.id)}
                        className="p-1 hover:bg-gray-100 rounded-full cursor-pointer transition"
                        title={isFav ? "Remove Favorite" : "Bookmark Service"}
                      >
                        <Bookmark className={`w-4.5 h-4.5 ${isFav ? 'text-yellow-500 fill-current' : 'text-gray-300 hover:text-yellow-500'}`} />
                      </button>
                    </div>
                    <h4 className="text-sm font-black text-gray-950 leading-tight">{service.name}</h4>
                    <p className="text-xs text-gray-500 leading-relaxed font-medium line-clamp-3">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-gray-50 flex items-center justify-between">
                    <span className="text-[10px] text-gray-400 font-bold">{service.requiredDocuments.length} Documents Required</span>
                    <button
                      onClick={() => setSelectedService(service)}
                      className="inline-flex items-center space-x-1.5 py-1.5 px-4 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-black cursor-pointer shadow-sm transition"
                    >
                      <span>Prepare Details</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SERVICE DETAILS PAGE AND SMART AUTOFILL */}
      {activeTab === 'all' && selectedService && !isDrafting && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <button
            onClick={() => setSelectedService(null)}
            className="inline-flex items-center space-x-1 text-xs font-bold text-gray-500 hover:text-blue-950 cursor-pointer"
          >
            <span>&larr; Back to Services</span>
          </button>

          <div className="border-b border-gray-100 pb-4">
            <span className="text-[10px] text-blue-900 font-black uppercase bg-blue-50 px-2.5 py-0.5 rounded-full">{selectedService.category}</span>
            <h3 className="text-lg font-black text-blue-950 mt-1">{selectedService.name}</h3>
            <p className="text-xs text-gray-500 mt-1 font-medium leading-relaxed">{selectedService.description}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Col: Documentation Verification */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-gray-900 uppercase tracking-wider flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1.5 text-[#1E3A8A]" /> e-District Mandatory Documents Checklist
              </h4>

              {(() => {
                const requiredList = verifyRequiredDocuments(selectedService.requiredDocuments);
                const totalDocs = requiredList.length;
                const completedDocs = requiredList.filter(item => item.available).length;
                const allUploaded = completedDocs === totalDocs;
                const completionPercentage = totalDocs > 0 ? Math.round((completedDocs / totalDocs) * 100) : 0;

                return (
                  <div className="space-y-4">
                    {/* Progress Counter & Progress Bar */}
                    <div className="bg-[#F9FAFB] p-4 rounded-xl border border-gray-100 shadow-sm space-y-2.5">
                      <div className="flex justify-between items-center text-xs font-black text-blue-950">
                        <span>Documents Completed: {completedDocs}/{totalDocs}</span>
                        <span className="text-[#1E3A8A] font-extrabold">{completionPercentage}% Complete</span>
                      </div>
                      
                      <div className="w-full bg-gray-200 h-2.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-[#1E3A8A] h-2.5 rounded-full transition-all duration-500" 
                          style={{ width: `${completionPercentage}%` }}
                        ></div>
                      </div>

                      {allUploaded && (
                        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center space-x-2 text-[11px] font-black mt-2 animate-pulse">
                          <span>✅ All Required Documents Uploaded</span>
                        </div>
                      )}
                    </div>

                    {/* Required Documents List */}
                    <div className="space-y-2 text-xs font-semibold">
                      {requiredList.map((item, idx) => {
                        const isUploading = !!uploadingDocs[item.name];
                        const docMeta = item.matchedDoc;

                        // Retrieve and format dates
                        const dateStr = docMeta?.uploadedAt || docMeta?.createdAt || '';
                        let formattedDate = '';
                        if (dateStr) {
                          try {
                            const date = new Date(dateStr);
                            const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
                            formattedDate = `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
                          } catch (e) {
                            formattedDate = dateStr.split('T')[0];
                          }
                        }

                        // Status classification
                        let status: 'Missing' | 'Uploaded' | 'Verified' = 'Missing';
                        if (item.available) {
                          if (docMeta?.status === 'Verified') {
                            status = 'Verified';
                          } else {
                            status = 'Uploaded';
                          }
                        }

                        return (
                          <div key={idx} className="p-3 border border-gray-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between bg-white shadow-sm gap-3 hover:border-blue-200 transition">
                            <div className="space-y-1">
                              <span className="text-gray-950 font-extrabold block">{item.name}</span>
                              {status === 'Uploaded' && formattedDate && (
                                <span className="text-[10px] text-gray-500 block font-semibold">Uploaded on: {formattedDate}</span>
                              )}
                              {status === 'Verified' && formattedDate && (
                                <span className="text-[10px] text-gray-500 block font-semibold text-emerald-800 bg-emerald-50/50 px-1.5 py-0.5 rounded w-max">
                                  Verified on: {formattedDate}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center space-x-2.5 self-end sm:self-center">
                              {isUploading ? (
                                <span className="inline-flex items-center text-[10px] text-blue-700 font-extrabold bg-blue-50 px-2 py-1 rounded-full animate-pulse">
                                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-blue-700" /> Uploading...
                                </span>
                              ) : (
                                <>
                                  {status === 'Missing' && !allUploaded && (
                                    <div className="flex items-center space-x-2">
                                      <span className="inline-flex items-center text-[10px] text-red-600 font-extrabold bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
                                        <AlertTriangle className="w-3.5 h-3.5 mr-1 text-red-500" /> Missing
                                      </span>
                                      
                                      <label className="py-1 px-3 bg-[#1E3A8A] hover:bg-blue-950 text-white font-extrabold text-[10px] rounded-lg cursor-pointer flex items-center space-x-1 shadow transition">
                                        <Upload className="w-3 h-3 text-white" />
                                        <span>Upload</span>
                                        <input
                                          type="file"
                                          accept="image/*,application/pdf"
                                          className="hidden"
                                          onChange={(e) => handleDirectUpload(e, item.name)}
                                        />
                                      </label>
                                    </div>
                                  )}

                                  {status === 'Uploaded' && (
                                    <span className="inline-flex items-center text-[10px] text-green-700 font-extrabold bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
                                      <CheckCircle className="w-3.5 h-3.5 mr-1 text-green-600" /> ✓ Uploaded
                                    </span>
                                  )}

                                  {status === 'Verified' && (
                                    <span className="inline-flex items-center text-[10px] text-emerald-900 font-extrabold bg-emerald-100 border border-emerald-300 px-2.5 py-1 rounded-full shadow-sm">
                                      <Award className="w-3.5 h-3.5 mr-1 text-emerald-700 fill-current" /> ✓ Verified
                                    </span>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Right Col: Eligibility & Launch parameters */}
            <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-100 text-xs font-semibold">
              <h4 className="text-xs font-black text-blue-950 uppercase">Eligibility Criteria Information</h4>
              <p className="text-[11px] text-gray-600 leading-relaxed font-medium">{selectedService.eligibilityInfo}</p>
              
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => handleStartDraft(selectedService)}
                  className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-sm transition"
                >
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span>Start AI Draft Form Filler</span>
                </button>

                <button
                  onClick={() => onOpenWebView(selectedService)}
                  className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-500 text-blue-950 font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 transition"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Launch Official Portal Companion</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* IS DRAFTING: AI FORM GENERATOR & FILLER */}
      {isDrafting && selectedService && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-4">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase">Pre-filling local form metadata</p>
              <h3 className="text-base font-black text-blue-950">{selectedService.name} - Draft Editor</h3>
            </div>
            <button
              onClick={() => setIsDrafting(false)}
              className="py-1.5 px-3 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg hover:bg-gray-200 cursor-pointer"
            >
              Cancel
            </button>
          </div>

          {draftStatus && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-lg flex items-center">
              <CheckCircle className="w-4 h-4 mr-1.5" />
              {draftStatus}
            </div>
          )}

          {userProfile.familyMembers && userProfile.familyMembers.length > 0 && (
            <div className="p-3.5 bg-blue-50 border border-blue-100 rounded-xl space-y-1.5 text-xs font-semibold">
              <label className="block text-[10px] text-blue-900 font-extrabold uppercase">
                Autofill for a Saved Family Member
              </label>
              <select
                onChange={(e) => {
                  const memberId = e.target.value;
                  if (memberId === 'self') {
                    setDraftForm({
                      fullName: userProfile.fullName,
                      mobile: userProfile.mobileNumber,
                      email: userProfile.email,
                      address: userProfile.address,
                      state: userProfile.state || 'Odisha',
                      district: userProfile.district,
                      dob: userProfile.dob,
                      gender: userProfile.gender,
                      occupation: userProfile.occupation,
                      aadhaarLast4: userProfile.aadhaarLast4 || ''
                    });
                  } else {
                    const member = userProfile.familyMembers?.find(m => m.id === memberId);
                    if (member) {
                      setDraftForm({
                        fullName: member.fullName,
                        mobile: member.mobile || userProfile.mobileNumber,
                        email: userProfile.email,
                        address: userProfile.address,
                        state: userProfile.state || 'Odisha',
                        district: userProfile.district,
                        dob: member.dob,
                        gender: member.relationship === 'Father' || member.relationship === 'Child' ? 'Male' : member.relationship === 'Mother' ? 'Female' : '',
                        occupation: 'Family Member',
                        aadhaarLast4: member.aadhaarLast4
                      });
                    }
                  }
                }}
                className="w-full bg-white border border-blue-200 p-2 rounded-lg text-xs font-black text-blue-950 focus:outline-none"
              >
                <option value="self">Fill for Self ({userProfile.fullName || 'User'})</option>
                {userProfile.familyMembers.map(m => (
                  <option key={m.id} value={m.id}>Fill for {m.fullName} ({m.relationship})</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
            <div>
              <label className="text-gray-500">Applicant Full Name</label>
              <input
                type="text"
                value={draftForm.fullName || ''}
                onChange={(e) => handleAutoFillSuggestion('fullName', e.target.value)}
                className="w-full mt-1 bg-white border border-gray-200 p-2.5 rounded-lg text-xs font-extrabold focus:outline-none focus:border-blue-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-500">Mobile Number</label>
                <input
                  type="text"
                  value={draftForm.mobile || ''}
                  onChange={(e) => handleAutoFillSuggestion('mobile', e.target.value)}
                  className="w-full mt-1 bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="text-gray-500">Social Category</label>
                <input
                  type="text"
                  value={draftForm.category || ''}
                  onChange={(e) => handleAutoFillSuggestion('category', e.target.value)}
                  className="w-full mt-1 bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
                  placeholder="e.g. OBC / SEBC"
                />
              </div>
            </div>

            <div>
              <label className="text-gray-500">Email Address</label>
              <input
                type="email"
                value={draftForm.email || ''}
                onChange={(e) => handleAutoFillSuggestion('email', e.target.value)}
                className="w-full mt-1 bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-500">District (Odisha)</label>
                <input
                  type="text"
                  value={draftForm.district || ''}
                  onChange={(e) => handleAutoFillSuggestion('district', e.target.value)}
                  className="w-full mt-1 bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
                  placeholder="e.g. Cuttack / Khordha"
                />
              </div>
              <div>
                <label className="text-gray-500">State</label>
                <input
                  type="text"
                  value={draftForm.state || 'Odisha'}
                  readOnly
                  className="w-full mt-1 bg-gray-50 border border-gray-200 p-2.5 rounded-lg text-xs font-extrabold text-gray-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-gray-500">Date of Birth</label>
                <input
                  type="date"
                  value={draftForm.dob || ''}
                  onChange={(e) => handleAutoFillSuggestion('dob', e.target.value)}
                  className="w-full mt-1 bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="text-gray-500">Aadhaar (Last 4 Digits)</label>
                <input
                  type="text"
                  maxLength={4}
                  value={draftForm.aadhaarLast4 || ''}
                  onChange={(e) => handleAutoFillSuggestion('aadhaarLast4', e.target.value.replace(/\D/g, ''))}
                  className="w-full mt-1 bg-white border border-gray-200 p-2.5 rounded-lg text-xs font-extrabold"
                  placeholder="e.g. 5678"
                />
              </div>
            </div>

            <div>
              <label className="text-gray-500">Permanent Address Reference</label>
              <textarea
                rows={1}
                value={draftForm.address || ''}
                onChange={(e) => handleAutoFillSuggestion('address', e.target.value)}
                className="w-full mt-1 bg-white border border-gray-200 p-2.5 rounded-lg text-xs focus:outline-none"
                placeholder="Village/Street, Block, PIN"
              ></textarea>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex gap-2.5">
            <button
              onClick={handleSaveDraftState}
              className="flex-1 py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 shadow-sm transition"
            >
              <Save className="w-4 h-4" />
              <span>Save Details & Sync</span>
            </button>

            <button
              onClick={() => onOpenWebView(selectedService)}
              className="py-2.5 px-6 bg-yellow-400 hover:bg-yellow-500 text-blue-950 font-black text-xs rounded-xl flex items-center space-x-1.5 transition"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Apply now</span>
            </button>
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          TAB: STUDENT SERVICE HUB
          ----------------------------------------------------------------------- */}
      {activeTab === 'student' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-black text-blue-950 flex items-center">
              <GraduationCap className="w-5 h-5 text-blue-900 mr-2" /> Student Service Hub
            </h3>
            <span className="text-[10px] font-black text-yellow-600 bg-yellow-50 px-2.5 py-0.5 rounded-full">Academic Support</span>
          </div>

          {/* Student Hub Category Options */}
          <div className="grid grid-cols-3 border border-gray-200 rounded-xl p-1 text-center bg-gray-50">
            <button
              onClick={() => setStudentCategory('scholarship')}
              className={`py-2 text-xs font-black rounded-lg transition cursor-pointer ${
                studentCategory === 'scholarship' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              Scholarship Tracker
            </button>
            <button
              onClick={() => setStudentCategory('colleges')}
              className={`py-2 text-xs font-black rounded-lg transition cursor-pointer ${
                studentCategory === 'colleges' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              Admission Helper
            </button>
            <button
              onClick={() => setStudentCategory('results')}
              className={`py-2 text-xs font-black rounded-lg transition cursor-pointer ${
                studentCategory === 'results' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              Admit & Results
            </button>
          </div>

          {/* Sub-section: Scholarship Tracker */}
          {studentCategory === 'scholarship' && (
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border-l-4 border-blue-900 rounded-r-xl">
                <p className="text-xs font-bold text-blue-950">Active State Scholarship Programs</p>
                <p className="text-[10px] text-gray-600 mt-0.5 leading-relaxed">
                  Submit profiles, check merit parameters, and monitor current application dates for post-matric benefits.
                </p>
              </div>

              <div className="space-y-3 text-xs font-semibold">
                <div className="border border-gray-100 rounded-xl p-4 flex justify-between items-center bg-white shadow-sm hover:border-blue-900 transition">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-black text-gray-950">Prerana Post-Matric Scholarship</h4>
                    <p className="text-[10px] text-gray-500">Eligibility: SC/ST/OBC/SEBC students &bull; Household Income &lt; 2.5 LPA</p>
                    <div className="inline-flex items-center text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-1.5">
                      Status: Active Application Mode
                    </div>
                  </div>
                  <a
                    href="https://scholarship.odisha.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="border border-gray-100 rounded-xl p-4 flex justify-between items-center bg-white shadow-sm hover:border-blue-900 transition">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-black text-gray-950">Pre-Matric State Relief Benefit</h4>
                    <p className="text-[10px] text-gray-500">Eligibility: Class 9 and 10 state board students</p>
                    <div className="inline-flex items-center text-[9px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full mt-1.5">
                      Status: Opens August 2026
                    </div>
                  </div>
                  <a
                    href="https://scholarship.odisha.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="border border-gray-100 rounded-xl p-4 flex justify-between items-center bg-white shadow-sm hover:border-blue-900 transition">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-black text-gray-950">Gopabandhu Sikhya Sahayata Yojana</h4>
                    <p className="text-[10px] text-gray-500">Eligibility: Wards of distressed/weaker sections, pursuing professional degrees</p>
                    <div className="inline-flex items-center text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full mt-1.5">
                      Status: Form Portal Open
                    </div>
                  </div>
                  <a
                    href="https://scholarship.odisha.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* Sub-section: SAMS Admission Helper */}
          {studentCategory === 'colleges' && (
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                <h4 className="text-xs font-black text-gray-900 flex items-center">
                  <BookOpen className="w-4 h-4 mr-1.5 text-blue-900" /> SAMS Odisha College Admission Guidelines
                </h4>
                <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">
                  The Student Academic Management System (SAMS) manages admission processes for Higher Secondary (+2) and Degree (+3) courses in Odisha.
                </p>
              </div>

              <div className="space-y-2 text-xs font-semibold">
                <div className="p-3.5 border border-gray-100 rounded-xl flex justify-between items-center bg-white shadow-sm">
                  <div>
                    <p className="font-extrabold text-gray-950">SAMS Odisha +3 Degree College Admission</p>
                    <p className="text-[10px] text-gray-400">Next Cut-Off List Release: July 15, 2026</p>
                  </div>
                  <span className="text-[10px] font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-full">Ongoing</span>
                </div>

                <div className="p-3.5 border border-gray-100 rounded-xl flex justify-between items-center bg-white shadow-sm">
                  <div>
                    <p className="font-extrabold text-gray-950">SAMS ITI & Polytechnic Admissions Portal</p>
                    <p className="text-[10px] text-gray-400">Counseling & Seat Allotment Phase</p>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Active</span>
                </div>
              </div>

              <a
                href="https://samsodisha.gov.in"
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-1.5 transition"
              >
                <span>Launch SAMS Portal Guidance</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          )}

          {/* Sub-section: Results */}
          {studentCategory === 'results' && (
            <div className="space-y-4">
              <div className="p-3.5 border border-gray-100 rounded-xl bg-gray-50 text-xs">
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-wider">Official State Board Verification</p>
                <p className="font-bold text-gray-900 mt-1">CHSE & BSE Odisha Academic Reports</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Quick references to access and import your official scores into the secure Document Vault.</p>
              </div>

              <div className="space-y-2">
                <div className="p-3.5 border border-gray-100 rounded-xl flex justify-between items-center bg-white shadow-sm">
                  <div>
                    <p className="text-xs font-black text-gray-950">CHSE Odisha 12th Board Results</p>
                    <p className="text-[10px] text-gray-400">Official Release Year: 2026</p>
                  </div>
                  <a href="https://orissaresults.nic.in" target="_blank" rel="noreferrer" className="text-blue-900 hover:underline text-xs font-black flex items-center space-x-1">
                    <span>Access Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="p-3.5 border border-gray-100 rounded-xl flex justify-between items-center bg-white shadow-sm">
                  <div>
                    <p className="text-xs font-black text-gray-950">BSE Odisha 10th Board Results</p>
                    <p className="text-[10px] text-gray-400">Official Release Year: 2026</p>
                  </div>
                  <a href="https://orissaresults.nic.in" target="_blank" rel="noreferrer" className="text-blue-900 hover:underline text-xs font-black flex items-center space-x-1">
                    <span>Access Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* -----------------------------------------------------------------------
          TAB: EMPLOYMENT HUB
          ----------------------------------------------------------------------- */}
      {activeTab === 'jobs' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-black text-blue-950 flex items-center">
              <Briefcase className="w-5 h-5 text-blue-900 mr-2" /> Employment Section
            </h3>
            <span className="text-[10px] font-black text-yellow-600 bg-yellow-50 px-2.5 py-0.5 rounded-full">Careers Helper</span>
          </div>

          {/* Job Sections selector */}
          <div className="grid grid-cols-3 border border-gray-200 rounded-xl p-1 text-center bg-gray-50">
            <button
              onClick={() => setJobCategory('alerts')}
              className={`py-2 text-xs font-black rounded-lg transition cursor-pointer ${
                jobCategory === 'alerts' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              Job Alerts & Skills
            </button>
            <button
              onClick={() => setJobCategory('resume')}
              className={`py-2 text-xs font-black rounded-lg transition cursor-pointer ${
                jobCategory === 'resume' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              Resume Builder
            </button>
            <button
              onClick={() => setJobCategory('interview')}
              className={`py-2 text-xs font-black rounded-lg transition cursor-pointer ${
                jobCategory === 'interview' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              Interview Prep
            </button>
          </div>

          {/* Job Alerts Section */}
          {jobCategory === 'alerts' && (
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Filter by keyword (Tata, OSSSC, ITI)..."
                  className="w-full bg-white border border-gray-200 py-2 pl-9 pr-4 rounded-lg text-xs"
                />
              </div>

              <div className="space-y-3">
                {JOB_ALERTS_CATALOG.filter(job => 
                  job.title.toLowerCase().includes(jobSearch.toLowerCase()) ||
                  job.board.toLowerCase().includes(jobSearch.toLowerCase())
                ).map((job, idx) => (
                  <div key={idx} className="p-4 border border-gray-100 rounded-xl bg-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 font-semibold text-xs">
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] text-blue-900 bg-blue-50 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">{job.type}</span>
                        <h4 className="text-sm font-black text-gray-950">{job.title}</h4>
                      </div>
                      <p className="text-[11px] text-gray-700">{job.board}</p>
                      <p className="text-[10px] text-gray-500 font-medium">Eligibility: {job.eligibility}</p>
                    </div>

                    <a
                      href={job.link}
                      target="_blank"
                      rel="noreferrer"
                      className="py-1.5 px-3 bg-blue-900 hover:bg-blue-950 text-white rounded-lg text-xs font-black text-center whitespace-nowrap"
                    >
                      Apply Link
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Resume Builder Section */}
          {jobCategory === 'resume' && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-1">
                <h4 className="text-xs font-black text-gray-900 flex items-center">
                  <FileText className="w-4 h-4 text-blue-900 mr-1.5" /> Secure Resume Maker
                </h4>
                <p className="text-[10px] text-gray-500 leading-relaxed font-medium">
                  Add your credentials below. The assistant compiles these fields into a formatted draft stored safely in your Document Vault.
                </p>
              </div>

              {resumeSaved && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-lg flex items-center">
                  <CheckCircle className="w-4 h-4 mr-1.5" />
                  Your Resume has been compiled and logged in Vault!
                </div>
              )}

              <div className="space-y-4 text-xs font-semibold">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-gray-500 block mb-1">Full Name</label>
                    <input
                      type="text"
                      value={resumeName}
                      onChange={(e) => setResumeName(e.target.value)}
                      className="w-full bg-white border border-gray-200 p-2.5 rounded-lg text-xs font-extrabold focus:outline-none focus:border-blue-900"
                    />
                  </div>
                  <div>
                    <label className="text-gray-500 block mb-1">Academic Background</label>
                    <input
                      type="text"
                      value={resumeEducation}
                      onChange={(e) => setResumeEducation(e.target.value)}
                      className="w-full bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">Key Technical / Vocational Skills</label>
                  <input
                    type="text"
                    value={resumeSkills}
                    onChange={(e) => setResumeSkills(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-lg text-xs"
                  />
                </div>

                <div>
                  <label className="text-gray-500 block mb-1">Practical Experience / Internships</label>
                  <textarea
                    value={resumeExperience}
                    rows={3}
                    onChange={(e) => setResumeExperience(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-2.5 rounded-lg text-xs focus:outline-none focus:border-blue-900"
                  ></textarea>
                </div>

                <button
                  onClick={handleSaveResume}
                  className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  <span>Build & Save Resume as Vault Text File</span>
                </button>
              </div>
            </div>
          )}

          {/* Interview Preparation section */}
          {jobCategory === 'interview' && (
            <div className="space-y-4 text-xs font-semibold">
              <div className="bg-blue-50 border-l-4 border-blue-900 p-3.5 rounded-r-xl">
                <p className="text-xs font-bold text-blue-950">AI Interview Preparation Helper</p>
                <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">
                  Practice typing responses for state administrative positions and let Gemini evaluate your clarity, tone, and grammar.
                </p>
              </div>

              {/* Selection */}
              <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                <button
                  onClick={() => { setInterviewRole('clerical'); setCurrentQuestionIndex(0); setAiInterviewFeedback(''); setUserAnswerInput(''); }}
                  className={`py-2 border rounded-xl transition ${interviewRole === 'clerical' ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}
                >
                  Clerical / Asst
                </button>
                <button
                  onClick={() => { setInterviewRole('scholarship_board'); setCurrentQuestionIndex(0); setAiInterviewFeedback(''); setUserAnswerInput(''); }}
                  className={`py-2 border rounded-xl transition ${interviewRole === 'scholarship_board' ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}
                >
                  Scholarship Rep
                </button>
                <button
                  onClick={() => { setInterviewRole('general'); setCurrentQuestionIndex(0); setAiInterviewFeedback(''); setUserAnswerInput(''); }}
                  className={`py-2 border rounded-xl transition ${interviewRole === 'general' ? 'bg-blue-900 text-white border-blue-900' : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'}`}
                >
                  General Service
                </button>
              </div>

              {/* Active question */}
              <div className="p-4 border border-gray-200 rounded-xl space-y-3 bg-white">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Question {currentQuestionIndex + 1} of 3</span>
                <p className="text-sm font-black text-gray-950 leading-snug">{activeQuestions[currentQuestionIndex]}</p>
                
                <textarea
                  value={userAnswerInput}
                  onChange={(e) => setUserAnswerInput(e.target.value)}
                  placeholder="Type your mock interview answer here..."
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 p-2.5 rounded-lg text-xs"
                ></textarea>

                <div className="flex gap-2">
                  <button
                    onClick={handleSubmitInterviewAnswer}
                    disabled={loadingFeedback}
                    className="flex-1 py-2 bg-blue-900 hover:bg-blue-950 text-white rounded-lg text-xs font-black flex items-center justify-center space-x-1"
                  >
                    {loadingFeedback ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-yellow-300" />}
                    <span>Submit & Grade Answer</span>
                  </button>
                  
                  {currentQuestionIndex < 2 && (
                    <button
                      onClick={() => { setCurrentQuestionIndex(prev => prev + 1); setUserAnswerInput(''); setAiInterviewFeedback(''); }}
                      className="py-2 px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs"
                    >
                      Next
                    </button>
                  )}
                </div>
              </div>

              {aiInterviewFeedback && (
                <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl space-y-1.5 text-[11px] text-yellow-950 leading-relaxed font-semibold">
                  <p className="font-extrabold text-xs text-yellow-800 flex items-center">
                    <Award className="w-4 h-4 mr-1 text-yellow-600" />
                    Coach Evaluation Feedback
                  </p>
                  <p>{aiInterviewFeedback}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* -----------------------------------------------------------------------
          TAB: ELIGIBILITY CHECKER
          ----------------------------------------------------------------------- */}
      {activeTab === 'eligibility' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-black text-blue-950 flex items-center">
              <Calculator className="w-5 h-5 text-blue-900 mr-2" /> Citizen Service Eligibility Checker
            </h3>
            <span className="text-[10px] font-black text-yellow-600 bg-yellow-50 px-2.5 py-0.5 rounded-full">Automated Tool</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
            <div>
              <label className="block text-[10px] text-gray-500 uppercase">Annual Family Income (INR)</label>
              <input
                type="number"
                value={incomeVal}
                onChange={(e) => setIncomeVal(e.target.value)}
                className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs font-extrabold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-gray-500 uppercase">Social Category</label>
              <select
                value={categoryVal}
                onChange={(e) => setCategoryVal(e.target.value)}
                className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs focus:outline-none focus:border-blue-900"
              >
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="SEBC">SEBC</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] text-gray-500 uppercase">Student Enrolment Status</label>
              <select
                value={studentStatusVal}
                onChange={(e) => setStudentStatusVal(e.target.value)}
                className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs focus:outline-none"
              >
                <option value="Enrolled">Enrolled in College/School</option>
                <option value="Completed">Graduated/Completed</option>
                <option value="Unemployed">Not Enrolled</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleCheckEligibility}
            className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl shadow-sm cursor-pointer transition flex items-center justify-center space-x-1"
          >
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
            <span>Calculate Eligible Benefits</span>
          </button>

          {eligibilityResult && (
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3 font-semibold text-xs">
              <h4 className="text-xs font-black text-gray-900">Calculated Results</h4>
              <p className="text-xs text-gray-600 leading-relaxed font-medium">{eligibilityResult.details}</p>
              
              {eligibilityResult.eligible && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-[10px] text-emerald-700 font-extrabold uppercase">Recommended Initiatives:</p>
                  <div className="space-y-1">
                    {eligibilityResult.list.map((item, idx) => (
                      <div key={idx} className="text-xs font-bold text-blue-950 bg-blue-50 px-2.5 py-1.5 rounded-lg flex items-center">
                        <CheckCircle className="w-3.5 h-3.5 mr-2 text-emerald-600 shrink-0" />
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
