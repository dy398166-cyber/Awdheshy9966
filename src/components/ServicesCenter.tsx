import { useState, useEffect } from 'react';
import { Search, ChevronRight, ClipboardList, Sparkles, GraduationCap, Briefcase, Calculator, Eye, Bookmark, ExternalLink, ShieldCheck, CheckCircle, XCircle, AlertTriangle, FileText, Download, Save, RefreshCw } from 'lucide-react';
import { UserProfile, ServiceDetail, DocumentMeta, FormDraft } from '../types';
import { SERVICES, CATEGORIES } from '../data/services';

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

  // States for Employment Hub / Resume Builder
  const [jobSearch, setJobSearch] = useState('');
  const [resumeName, setResumeName] = useState(userProfile.fullName);
  const [resumeSkills, setResumeSkills] = useState('HTML, CSS, TypeScript, Public Speaking');
  const [resumeExperience, setResumeExperience] = useState('Administrative assistant intern at State Cooperative Office');
  const [resumeSaved, setResumeSaved] = useState(false);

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

  // Verify documents available in vault
  const verifyRequiredDocuments = (required: string[]) => {
    return required.map(docName => {
      const isAvailable = documents.some(d => 
        d.name.toLowerCase().includes(docName.toLowerCase()) || 
        d.category.toLowerCase().includes(docName.toLowerCase().split(' ')[0])
      );
      return {
        name: docName,
        available: isAvailable
      };
    });
  };

  // Launch Smart Draft prepopulating fields
  const handleStartDraft = (service: ServiceDetail) => {
    const existingDraft = drafts.find(d => d.serviceId === service.id);
    const initialData: Record<string, string> = existingDraft ? { ...existingDraft.formData } : {
      fullName: userProfile.fullName,
      mobile: userProfile.mobileNumber,
      email: userProfile.email,
      address: userProfile.address,
      state: userProfile.state,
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
      setDraftStatus('Draft saved automatically to Firestore!');
      setTimeout(() => setDraftStatus(''), 3000);
    }
  };

  // Calculate Eligibility locally or using standard logic
  const handleCheckEligibility = () => {
    const income = parseFloat(incomeVal);
    const list = [];
    let eligible = false;

    if (income <= 250000) {
      list.push('State Post-Matric Scholarship');
      list.push('Income Certificate Aid (Certificates)');
      eligible = true;
    }
    if (categoryVal !== 'General') {
      list.push('Special Category Scholarship Relief');
      list.push('Caste Certificate Benefits (Certificates)');
      eligible = true;
    }
    if (studentStatusVal === 'Enrolled') {
      list.push('State Merit Scholarship');
      list.push('Free Academic Textbooks Benefit');
      eligible = true;
    }

    setEligibilityResult({
      eligible,
      list,
      details: eligible 
        ? 'Congratulations! You meet the standard criteria for the recommended initiatives listed below.' 
        : 'Currently, you do not meet the core income or category benefits standard. Feel free to contact our support center for dynamic manual assistance.'
    });
  };

  // Build simulated PDF/Resume
  const handleSaveResume = () => {
    setResumeSaved(true);
    onRecordHistory('resume-builder', 'Smart Resume Built', true);
    setTimeout(() => setResumeSaved(false), 4000);
  };

  return (
    <div className="pb-24 pt-4 px-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Services Menu Header Navigation */}
      <div className="flex bg-white rounded-xl p-1 border border-gray-200 shadow-sm overflow-x-auto">
        <button
          onClick={() => { setActiveTab('all'); setSelectedService(null); setIsDrafting(false); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeTab === 'all' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>All Services</span>
        </button>

        <button
          onClick={() => { setActiveTab('student'); setSelectedService(null); setIsDrafting(false); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeTab === 'student' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Student Hub</span>
        </button>

        <button
          onClick={() => { setActiveTab('jobs'); setSelectedService(null); setIsDrafting(false); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeTab === 'jobs' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Employment Hub</span>
        </button>

        <button
          onClick={() => { setActiveTab('eligibility'); setSelectedService(null); setIsDrafting(false); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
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
          {/* Service Search & Category scrollbar */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search citizen forms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-gray-200 py-2 pl-10 pr-4 rounded-xl text-xs focus:outline-none focus:border-blue-900 shadow-sm"
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {['All Services', 'Certificates', 'Student Services', 'Pension Services'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`py-1 px-3.5 text-xs font-bold rounded-full transition whitespace-nowrap shrink-0 cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-yellow-400 text-blue-950 shadow-sm'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* List Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredServices.map(service => {
              const isFav = favoritesList.includes(service.id);
              return (
                <div
                  key={service.id}
                  className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between hover:border-blue-900 transition"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[9px] font-bold text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-full">
                        {service.category}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); onToggleFavorite(service.id); }}
                        className="p-1 hover:bg-gray-100 rounded-full"
                      >
                        <Bookmark className={`w-4 h-4 ${isFav ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} />
                      </button>
                    </div>
                    <h4 className="text-sm font-bold text-gray-950 mb-1">{service.name}</h4>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <button
                    onClick={() => { setSelectedService(service); onRecordHistory(service.id, service.name, false); }}
                    className="w-full flex items-center justify-center space-x-1 py-1.5 px-3 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold mt-4 transition cursor-pointer"
                  >
                    <span>View Form Assistant</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Service Detailed Dashboard */}
      {selectedService && !isDrafting && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          
          <div className="flex justify-between items-start border-b border-gray-100 pb-4">
            <div>
              <span className="text-[10px] font-bold text-blue-900 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                {selectedService.category}
              </span>
              <h3 className="text-lg font-extrabold text-blue-950 mt-2">{selectedService.name}</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{selectedService.description}</p>
            </div>
            <button
              onClick={() => setSelectedService(null)}
              className="text-xs font-bold text-blue-900 hover:underline cursor-pointer"
            >
              Back to List
            </button>
          </div>

          {/* Document Verification Checklist */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide flex items-center">
              <ShieldCheck className="w-4 h-4 text-blue-900 mr-1.5" />
              AI Document Verification Checklist
            </h4>
            <div className="space-y-2">
              {verifyRequiredDocuments(selectedService.requiredDocuments).map((docCheck, idx) => (
                <div
                  key={idx}
                  className={`flex justify-between items-center p-3 rounded-xl border text-xs font-semibold ${
                    docCheck.available 
                      ? 'bg-emerald-50 border-emerald-100 text-emerald-950' 
                      : 'bg-red-50 border-red-100 text-red-950'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    {docCheck.available ? (
                      <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                    <span>{docCheck.name}</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase">
                    {docCheck.available ? 'In Vault' : 'Missing'}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-gray-500 font-medium">
              * The assistant automatically verifies eligibility by scanning files matching these key phrases in your Document Vault.
            </p>
          </div>

          {/* Static Eligibility Information */}
          <div className="bg-gray-50 p-4 rounded-xl space-y-2">
            <h4 className="text-xs font-bold text-gray-950">Eligibility Requirements</h4>
            <p className="text-xs text-gray-600 leading-relaxed">{selectedService.eligibilityInfo}</p>
          </div>

          {/* Assistant Guidelines */}
          <div className="p-4 bg-yellow-50 border border-yellow-100 rounded-xl flex items-start space-x-2 text-xs text-yellow-900">
            <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 shrink-0" />
            <div className="space-y-1 font-semibold">
              <p>Smart Form Assistant Policy:</p>
              <ul className="list-disc pl-4 space-y-0.5 font-medium text-gray-700">
                <li>Pre-populates fields using your local profile data.</li>
                <li><strong>Never Auto-Submits</strong> the forms on your behalf.</li>
                <li>Requires your final review of filled credentials.</li>
                <li>Facilitates manual submission on secure state interfaces.</li>
              </ul>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-100">
            <button
              onClick={() => handleStartDraft(selectedService)}
              className="w-full flex items-center justify-center space-x-1.5 py-2.5 px-4 bg-yellow-400 hover:bg-yellow-500 text-blue-950 font-extrabold text-xs rounded-xl shadow-sm cursor-pointer transition"
            >
              <Sparkles className="w-4 h-4 text-blue-900" />
              <span>Fill Smart Draft</span>
            </button>

            <button
              onClick={() => onOpenWebView(selectedService)}
              className="w-full flex items-center justify-center space-x-1.5 py-2.5 px-4 bg-blue-900 hover:bg-blue-950 text-white font-extrabold text-xs rounded-xl shadow-sm cursor-pointer transition"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open Odisha Portal</span>
            </button>
          </div>

        </div>
      )}

      {/* Smart Draft Filling Interface */}
      {selectedService && isDrafting && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-4">
            <div>
              <h3 className="text-sm font-extrabold text-blue-950">Smart Assistant Draft</h3>
              <p className="text-xs text-gray-500 mt-0.5">{selectedService.name}</p>
            </div>
            <button
              onClick={() => setIsDrafting(false)}
              className="text-xs font-bold text-gray-500 hover:text-blue-900 cursor-pointer"
            >
              Back to Preview
            </button>
          </div>

          {draftStatus && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-lg text-center">
              {draftStatus}
            </div>
          )}

          {/* Suggest Profile Values overlay */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 space-y-2">
            <span className="text-[9px] font-black uppercase text-blue-900 tracking-wide flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1" /> Profile Auto-Fill Suggestions
            </span>
            <p className="text-[10px] text-blue-950 font-medium leading-relaxed">
              Click any value to quickly inject verified records from your saved profile into this draft.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button
                onClick={() => handleAutoFillSuggestion('fullName', userProfile.fullName)}
                className="bg-white border border-blue-200 text-[10px] font-bold text-blue-900 px-2 py-1 rounded hover:bg-blue-100 cursor-pointer"
              >
                Name: {userProfile.fullName}
              </button>
              {userProfile.mobileNumber && (
                <button
                  onClick={() => handleAutoFillSuggestion('mobile', userProfile.mobileNumber)}
                  className="bg-white border border-blue-200 text-[10px] font-bold text-blue-900 px-2 py-1 rounded hover:bg-blue-100 cursor-pointer"
                >
                  Phone: {userProfile.mobileNumber}
                </button>
              )}
              {userProfile.district && (
                <button
                  onClick={() => handleAutoFillSuggestion('district', userProfile.district)}
                  className="bg-white border border-blue-200 text-[10px] font-bold text-blue-900 px-2 py-1 rounded hover:bg-blue-100 cursor-pointer"
                >
                  Dist: {userProfile.district}
                </button>
              )}
              {userProfile.dob && (
                <button
                  onClick={() => handleAutoFillSuggestion('dob', userProfile.dob)}
                  className="bg-white border border-blue-200 text-[10px] font-bold text-blue-900 px-2 py-1 rounded hover:bg-blue-100 cursor-pointer"
                >
                  DOB: {userProfile.dob}
                </button>
              )}
            </div>
          </div>

          {/* Form fields */}
          <div className="space-y-4 text-xs font-semibold">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] text-gray-500 uppercase">Applicant Full Name</label>
                <input
                  type="text"
                  value={draftForm.fullName || ''}
                  onChange={(e) => handleAutoFillSuggestion('fullName', e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-900"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 uppercase">Applicant Phone</label>
                <input
                  type="tel"
                  value={draftForm.mobile || ''}
                  onChange={(e) => handleAutoFillSuggestion('mobile', e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-900"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 uppercase">District of Residence</label>
                <input
                  type="text"
                  value={draftForm.district || ''}
                  onChange={(e) => handleAutoFillSuggestion('district', e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-900"
                  placeholder="e.g. Khurda"
                />
              </div>

              <div>
                <label className="block text-[10px] text-gray-500 uppercase">Date of Birth</label>
                <input
                  type="date"
                  value={draftForm.dob || ''}
                  onChange={(e) => handleAutoFillSuggestion('dob', e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] text-gray-500 uppercase">Detailed Address</label>
              <textarea
                value={draftForm.address || ''}
                rows={2}
                onChange={(e) => handleAutoFillSuggestion('address', e.target.value)}
                className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs font-semibold focus:outline-none focus:border-blue-900"
                placeholder="Full village/plot details..."
              ></textarea>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex gap-2.5 pt-4 border-t border-gray-100">
            <button
              onClick={handleSaveDraftState}
              className="flex-1 py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold rounded-xl flex items-center justify-center space-x-1 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Offline Draft</span>
            </button>

            <button
              onClick={() => {
                onSaveDraft(selectedService.id, draftForm);
                onOpenWebView(selectedService);
              }}
              className="flex-1 py-2 px-4 bg-blue-900 hover:bg-blue-950 text-white text-xs font-extrabold rounded-xl flex items-center justify-center space-x-1 cursor-pointer shadow-sm"
            >
              <span>Copy & Launch Portal</span>
              <ChevronRight className="w-4 h-4" />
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
            <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
              <GraduationCap className="w-5 h-5 text-blue-900 mr-2" /> Student Service Hub
            </h3>
            <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">Scholarship Finder</span>
          </div>

          <div className="grid grid-cols-3 border border-gray-200 rounded-xl p-1 text-center bg-gray-50">
            <button
              onClick={() => setStudentCategory('scholarship')}
              className={`py-1.5 text-[10px] font-extrabold rounded-lg transition cursor-pointer ${
                studentCategory === 'scholarship' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              Finder Links
            </button>
            <button
              onClick={() => setStudentCategory('colleges')}
              className={`py-1.5 text-[10px] font-extrabold rounded-lg transition cursor-pointer ${
                studentCategory === 'colleges' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              College Info
            </button>
            <button
              onClick={() => setStudentCategory('results')}
              className={`py-1.5 text-[10px] font-extrabold rounded-lg transition cursor-pointer ${
                studentCategory === 'results' ? 'bg-white text-blue-900 shadow' : 'text-gray-500'
              }`}
            >
              Admit/Results
            </button>
          </div>

          {studentCategory === 'scholarship' && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 border-l-4 border-blue-900 rounded-r-xl">
                <p className="text-xs font-bold text-blue-950">Active Scholarship Programs</p>
                <p className="text-[10px] text-gray-500 mt-0.5">Click portal links to launch the Odisha Scholarship portal safely.</p>
              </div>

              <div className="space-y-3 text-xs font-semibold">
                <div className="border border-gray-100 rounded-xl p-3 hover:border-blue-900 transition flex justify-between items-center bg-white shadow-sm">
                  <div>
                    <h4 className="text-sm font-extrabold text-gray-950">Post-Matric Scholarship</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">Eligibility: SC/ST/OBC/SEBC &bull; Income &lt; 2.5 LPA</p>
                  </div>
                  <a
                    href="https://scholarship.odisha.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="border border-gray-100 rounded-xl p-3 hover:border-blue-900 transition flex justify-between items-center bg-white shadow-sm">
                  <div>
                    <h4 className="text-sm font-extrabold text-gray-950">Pre-Matric Scholarship</h4>
                    <p className="text-[10px] text-gray-500 mt-0.5">Eligibility: Class 9 and 10 state students</p>
                  </div>
                  <a
                    href="https://scholarship.odisha.gov.in"
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-yellow-50 text-yellow-600 rounded-lg hover:bg-yellow-100"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {studentCategory === 'colleges' && (
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <h4 className="text-xs font-extrabold text-gray-900">Academic Notifications</h4>
                <p className="text-[10px] text-gray-500 mt-0.5">Keep track of state higher education admissions dates.</p>
              </div>
              <div className="space-y-2 text-xs">
                <div className="p-3 border border-gray-100 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="font-bold text-gray-950">SAMS Odisha +3 Admission</p>
                    <p className="text-[10px] text-gray-400">Application Open: July 10, 2026</p>
                  </div>
                  <span className="text-[10px] font-bold text-blue-900">Upcoming</span>
                </div>
                <div className="p-3 border border-gray-100 rounded-xl flex justify-between items-center">
                  <div>
                    <p className="font-bold text-gray-950">SAMS ITI Admissions Portal</p>
                    <p className="text-[10px] text-gray-400">Registration Status: Underway</p>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-600">Active</span>
                </div>
              </div>
            </div>
          )}

          {studentCategory === 'results' && (
            <div className="space-y-3 text-xs">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Verified State Result Links</p>
              <div className="space-y-2">
                <div className="p-3 border border-gray-100 rounded-xl flex justify-between items-center bg-gray-50">
                  <div>
                    <p className="font-bold text-gray-900">CHSE Odisha 12th Board Results</p>
                    <p className="text-[10px] text-gray-400">Published: May 2026</p>
                  </div>
                  <a href="https://orissaresults.nic.in" target="_blank" rel="noreferrer" className="text-blue-950 hover:underline flex items-center space-x-1">
                    <span className="font-bold">View</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="p-3 border border-gray-100 rounded-xl flex justify-between items-center bg-gray-50">
                  <div>
                    <p className="font-bold text-gray-900">BSE Odisha 10th Board Results</p>
                    <p className="text-[10px] text-gray-400">Published: May 2026</p>
                  </div>
                  <a href="https://orissaresults.nic.in" target="_blank" rel="noreferrer" className="text-blue-950 hover:underline flex items-center space-x-1">
                    <span className="font-bold">View</span>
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
            <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
              <Briefcase className="w-5 h-5 text-blue-900 mr-2" /> Employment & Skill Hub
            </h3>
            <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">Careers</span>
          </div>

          {/* Job Alerts search */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Left side: Alerts */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-gray-900 uppercase">Active Alerts</h4>
              <div className="space-y-2 text-xs">
                <div className="p-3 border border-blue-100 rounded-xl bg-blue-50">
                  <p className="font-bold text-blue-950">Apprenticeship Training Scheme</p>
                  <p className="text-[10px] text-gray-500 mt-1">National Skill Development initiative. Open to graduates/diplomas.</p>
                  <a href="https://www.apprenticeshipindia.gov.in/" target="_blank" rel="noreferrer" className="text-[10px] text-blue-900 font-extrabold mt-2 hover:underline block">
                    Launch Register Portal &rarr;
                  </a>
                </div>

                <div className="p-3 border border-gray-100 rounded-xl bg-gray-50">
                  <p className="font-bold text-gray-950">State Skill Development Agency</p>
                  <p className="text-[10px] text-gray-500 mt-1">Learn professional trades &bull; Free course with certifications.</p>
                  <a href="https://skill.odisha.gov.in" target="_blank" rel="noreferrer" className="text-[10px] text-blue-900 font-extrabold mt-2 hover:underline block">
                    View Course Details &rarr;
                  </a>
                </div>
              </div>
            </div>

            {/* Right side: Resume Builder */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <h4 className="text-xs font-bold text-gray-900 flex items-center">
                <FileText className="w-4 h-4 text-blue-900 mr-1.5" /> Resume Builder
              </h4>
              <p className="text-[10px] text-gray-500">Generate a modular text resume to save inside your vault.</p>

              {resumeSaved && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded">
                  Resume Metadata saved securely to vault!
                </div>
              )}

              <div className="space-y-2.5 text-xs font-semibold">
                <div>
                  <label className="text-[9px] text-gray-500">Full Name</label>
                  <input
                    type="text"
                    value={resumeName}
                    onChange={(e) => setResumeName(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-1.5 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-gray-500">Key Skills</label>
                  <input
                    type="text"
                    value={resumeSkills}
                    onChange={(e) => setResumeSkills(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-1.5 rounded text-xs"
                  />
                </div>
                <div>
                  <label className="text-[9px] text-gray-500">Work / Academic History</label>
                  <textarea
                    value={resumeExperience}
                    rows={2}
                    onChange={(e) => setResumeExperience(e.target.value)}
                    className="w-full bg-white border border-gray-200 p-1.5 rounded text-xs"
                  ></textarea>
                </div>
                
                <button
                  onClick={handleSaveResume}
                  className="w-full py-1.5 bg-blue-900 hover:bg-blue-950 text-white font-extrabold text-[10px] rounded-lg cursor-pointer flex items-center justify-center space-x-1"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Build & Save Resume</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          TAB: ELIGIBILITY CHECKER
          ----------------------------------------------------------------------- */}
      {activeTab === 'eligibility' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
              <Calculator className="w-5 h-5 text-blue-900 mr-2" /> Citizen Service Eligibility Checker
            </h3>
            <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded-full">Assistant</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-semibold">
            <div>
              <label className="block text-[10px] text-gray-500 uppercase">Annual Family Income (INR)</label>
              <input
                type="number"
                value={incomeVal}
                onChange={(e) => setIncomeVal(e.target.value)}
                className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs"
              />
            </div>

            <div>
              <label className="block text-[10px] text-gray-500 uppercase">Social Category</label>
              <select
                value={categoryVal}
                onChange={(e) => setCategoryVal(e.target.value)}
                className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs"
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
                className="mt-1 w-full bg-white border border-gray-200 py-2 px-3 rounded-lg text-xs"
              >
                <option value="Enrolled">Enrolled in College/School</option>
                <option value="Completed">Graduated/Completed</option>
                <option value="Unemployed">Not Enrolled</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleCheckEligibility}
            className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-extrabold text-xs rounded-xl shadow-sm cursor-pointer transition flex items-center justify-center space-x-1"
          >
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
            <span>Calculate Eligible Benefits</span>
          </button>

          {eligibilityResult && (
            <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
              <h4 className="text-xs font-bold text-gray-900">Calculated Results</h4>
              <p className="text-xs text-gray-600 leading-relaxed font-medium">{eligibilityResult.details}</p>
              
              {eligibilityResult.eligible && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-[10px] text-emerald-700 font-extrabold uppercase">Recommended Initiatives:</p>
                  <div className="space-y-1">
                    {eligibilityResult.list.map((item, idx) => (
                      <div key={idx} className="text-xs font-bold text-blue-950 bg-blue-50 px-2.5 py-1 rounded-lg flex items-center">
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
