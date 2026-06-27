import { useState, useEffect } from 'react';
import { 
  GraduationCap, HeartPulse, HelpCircle, Briefcase, ArrowLeft, 
  CheckCircle, ShieldCheck, Upload, FileText, AlertCircle, 
  Lock, ArrowRight, FolderOpen, Send, Check, RefreshCw, ExternalLink
} from 'lucide-react';
import { UserProfile, ServiceDetail, DocumentMeta } from '../types';
import { SERVICES } from '../data/services';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import DocumentScanner from './DocumentScanner';

interface HomeDashboardProps {
  userProfile: UserProfile;
  onNavigateToTab: (tab: string) => void;
  documents: DocumentMeta[];
  onUploadDocument: (doc: Omit<DocumentMeta, 'id' | 'createdAt'>) => void;
  onOpenWebView: (service: ServiceDetail) => void;
}

export default function HomeDashboard({
  userProfile,
  onNavigateToTab,
  documents,
  onUploadDocument,
  onOpenWebView
}: HomeDashboardProps) {
  // Navigation: null means main 4 buttons screen; other values represent sub-service views
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  // Selected Service Form flow
  const [selectedService, setSelectedService] = useState<ServiceDetail | null>(null);
  
  // Scanner state
  const [activeScannerDoc, setActiveScannerDoc] = useState<string | null>(null);
  
  // Form flow states
  const [currentStep, setCurrentStep] = useState<'checklist' | 'chat' | 'success'>('checklist');
  const [uploadedServiceDocs, setUploadedServiceDocs] = useState<Record<string, { name: string; size: string; date: string }>>({});
  const [isUploadingMap, setIsUploadingMap] = useState<Record<string, boolean>>({});

  // Form responses
  const [formResponses, setFormResponses] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedAppNo, setGeneratedAppNo] = useState('');

  // Filter services based on category selection
  const currentServices = SERVICES.filter(s => s.category === activeCategory);

  // Match existing documents in vault with service requirements
  const checkDocStatusInVault = (reqDocName: string) => {
    // Normalizes name match
    const found = documents.find(d => 
      d.name.toLowerCase().includes(reqDocName.toLowerCase()) || 
      d.category.toLowerCase().includes(reqDocName.toLowerCase()) ||
      (reqDocName.toLowerCase().includes('photo') && d.category === 'Passport Photo') ||
      (reqDocName.toLowerCase().includes('aadhar') && d.category === 'Aadhaar') ||
      (reqDocName.toLowerCase().includes('pan') && d.category === 'PAN')
    );
    return found ? { status: 'ready', name: found.name } : null;
  };

  const handleSimulatedUpload = (reqDocName: string) => {
    setIsUploadingMap(prev => ({ ...prev, [reqDocName]: true }));
    
    setTimeout(() => {
      // Call prop to store in user's profile documents
      onUploadDocument({
        userId: userProfile.uid,
        name: `${reqDocName} (${userProfile.fullName.split(' ')[0]})`,
        category: reqDocName.toLowerCase().includes('photo') ? 'Passport Photo' : 
                  reqDocName.toLowerCase().includes('signature') ? 'Signature' : 'Other',
        url: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400',
        isFavorite: false
      });

      setUploadedServiceDocs(prev => ({
        ...prev,
        [reqDocName]: {
          name: `${reqDocName}_Uploaded.pdf`,
          size: '1.4 MB',
          date: new Date().toLocaleDateString()
        }
      }));

      setIsUploadingMap(prev => ({ ...prev, [reqDocName]: false }));
    }, 1000);
  };

  const handleScannerCompleted = (scannedData: {
    documentMeta: Omit<DocumentMeta, 'id' | 'createdAt'>;
    extractedFields: Record<string, string>;
  }) => {
    // 1. Add the document to profile vault
    onUploadDocument(scannedData.documentMeta);

    // 2. Add to uploaded list for current service
    const reqDocName = activeScannerDoc || scannedData.documentMeta.name;
    setUploadedServiceDocs(prev => ({
      ...prev,
      [reqDocName]: {
        name: scannedData.documentMeta.name,
        size: '148 KB',
        date: new Date().toLocaleDateString()
      }
    }));

    // 3. OCR Autofill extraction!
    const extracted = scannedData.extractedFields;
    const newResponses = { ...formResponses };
    let hasAutofilled = false;

    if (extracted['Address Area']) {
      newResponses.address = extracted['Address Area'];
      hasAutofilled = true;
    }
    if (extracted['Candidate Name']) {
      hasAutofilled = true;
    }

    if (hasAutofilled) {
      setFormResponses(prev => ({
        ...prev,
        ...newResponses
      }));
    }

    setActiveScannerDoc(null);
  };

  // Determine if all required documents are met
  const allDocsReady = selectedService?.requiredDocuments.every(reqDoc => {
    return checkDocStatusInVault(reqDoc) || uploadedServiceDocs[reqDoc];
  });

  // Start form compilation once documents are ready
  const handleProceedToFormChat = () => {
    if (!allDocsReady) return;
    setCurrentStep('chat');
    setFormResponses({
      address: userProfile.address || '',
      occupation: userProfile.occupation || '',
      concession: userProfile.category || 'General'
    });
  };

  // Final Form Submit Simulation
  const handleFinalSubmit = async () => {
    if (!selectedService) return;
    setIsSubmitting(true);

    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const refNo = `SFF/${selectedService.id.toUpperCase()}/${randomNum}`;

    try {
      await addDoc(collection(db, 'applications'), {
        userId: userProfile.uid,
        applicationNumber: refNo,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        notes: `AI Form Filled. Address: ${formResponses.address || 'Standard'}. Occupation: ${formResponses.occupation || 'Standard'}. Concessions: ${formResponses.concession || 'Standard'}.`,
        status: 'Applied',
        updatedAt: new Date().toISOString()
      });

      await addDoc(collection(db, 'notifications'), {
        userId: userProfile.uid,
        title: `Service Form Prepared: ${selectedService.name}`,
        message: `Your application number is ${refNo}. Form credentials are fully logged.`,
        read: false,
        createdAt: new Date().toISOString(),
        type: 'system'
      });

      setGeneratedAppNo(refNo);
      setCurrentStep('success');
    } catch (e) {
      console.error(e);
      setGeneratedAppNo(refNo);
      setCurrentStep('success');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pb-24 px-4 pt-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* -----------------------------------------------------------------------
          MAIN HEADER BANNER
          ----------------------------------------------------------------------- */}
      {activeCategory === null && !selectedService && (
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl text-white relative overflow-hidden shadow-md border border-slate-800">
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center space-x-1 bg-indigo-900/50 text-yellow-300 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
              <FileText className="w-3.5 h-3.5" />
              <span>Self Fill Forms &bull; Secure Filing Portal</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight">Smart Service Portal</h1>
            <p className="text-xs text-indigo-100 max-w-lg font-semibold leading-relaxed">
              Your personal document and filing companion. Select an option below to securely process forms, compile required documents, and fill details quickly.
            </p>
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          MAIN VIEW: 4 BIG CATEGORIES
          ----------------------------------------------------------------------- */}
      {activeCategory === null && !selectedService && (
        <div className="space-y-4">
          <h2 className="text-xs font-black text-gray-500 uppercase tracking-widest text-center sm:text-left">
            Select Service Category
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* 1. Education Related */}
            <button
              onClick={() => setActiveCategory('Education Related')}
              className="p-6 bg-white hover:bg-indigo-50/50 border border-gray-150 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 shadow-sm hover:shadow transition-all duration-200 cursor-pointer h-44 group"
            >
              <div className="p-3.5 bg-indigo-50 rounded-2xl text-indigo-900 group-hover:bg-indigo-100 transition duration-200">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Education Related</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Admissions & Loans</p>
              </div>
            </button>

            {/* 2. Hospital Related */}
            <button
              onClick={() => setActiveCategory('Hospital Related')}
              className="p-6 bg-white hover:bg-emerald-50/50 border border-gray-150 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 shadow-sm hover:shadow transition-all duration-200 cursor-pointer h-44 group"
            >
              <div className="p-3.5 bg-emerald-50 rounded-2xl text-emerald-900 group-hover:bg-emerald-100 transition duration-200">
                <HeartPulse className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Hospital Related</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Registry & Records</p>
              </div>
            </button>

            {/* 3. Other Services */}
            <button
              onClick={() => setActiveCategory('Other Services')}
              className="p-6 bg-white hover:bg-blue-50/50 border border-gray-150 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 shadow-sm hover:shadow transition-all duration-200 cursor-pointer h-44 group"
            >
              <div className="p-3.5 bg-blue-50 rounded-2xl text-blue-900 group-hover:bg-blue-100 transition duration-200">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">Other Services</h3>
                <p className="text-[10px] text-gray-400 font-semibold mt-1">Permits & Verifications</p>
              </div>
            </button>

            {/* 4. Job Related (SEPARATE MODULE SCREEN) */}
            <button
              onClick={() => onNavigateToTab('jobs')}
              className="p-6 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 shadow-md hover:scale-102 transition-all duration-200 cursor-pointer h-44 group text-white"
            >
              <div className="p-3.5 bg-yellow-400 text-slate-950 rounded-2xl">
                <Briefcase className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white">Job Related</h3>
                <p className="text-[10px] text-yellow-300 font-semibold mt-1">Separate Careers Hub</p>
              </div>
            </button>

          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          SUB-SERVICES SCREEN (IF CATEGORY IS OPEN)
          ----------------------------------------------------------------------- */}
      {activeCategory !== null && !selectedService && (
        <div className="space-y-4">
          
          <button
            onClick={() => setActiveCategory(null)}
            className="inline-flex items-center space-x-1 text-xs text-slate-600 font-bold hover:text-slate-900 cursor-pointer transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Categories</span>
          </button>

          <div className="bg-slate-50 border border-gray-200/60 p-4 rounded-xl">
            <h2 className="text-sm font-black text-slate-950">
              {activeCategory} Portal
            </h2>
            <p className="text-[11px] text-gray-500 font-semibold">
              Select any sub-service system below to launch the assistant.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {currentServices.map(service => (
              <button
                key={service.id}
                onClick={() => {
                  setSelectedService(service);
                  setCurrentStep('checklist');
                  setUploadedServiceDocs({});
                }}
                className="text-left p-5 bg-white hover:bg-slate-50/50 border border-gray-150 rounded-2xl transition shadow-xs flex flex-col justify-between h-40 group cursor-pointer hover:border-slate-300"
              >
                <div className="space-y-1.5 w-full">
                  <h3 className="text-sm font-black text-slate-950 group-hover:text-indigo-900 transition">
                    {service.name}
                  </h3>
                  <p className="text-[11px] text-gray-500 font-medium line-clamp-3 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                <div className="w-full pt-2 border-t border-gray-50 flex items-center justify-between text-[10px] font-black text-slate-900 uppercase">
                  <span>Required files: {service.requiredDocuments.length}</span>
                  <span className="text-indigo-800 underline">Start Flow &rarr;</span>
                </div>
              </button>
            ))}
          </div>

        </div>
      )}

      {/* -----------------------------------------------------------------------
          INTEGRATED STEP-BY-STEP SERVICE ASSISTANT FLOW
          ----------------------------------------------------------------------- */}
      {selectedService && (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          
          {/* Assistant Header */}
          <div className="bg-slate-900 text-white p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-800 gap-3">
            <div className="space-y-1">
              <button
                onClick={() => setSelectedService(null)}
                className="inline-flex items-center space-x-1 text-[10px] text-slate-400 hover:text-white uppercase font-black cursor-pointer transition mb-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Catalog</span>
              </button>
              <h3 className="text-base font-black text-white">{selectedService.name} Assistance</h3>
              <p className="text-[10px] text-yellow-300 font-semibold uppercase tracking-wider">
                Private AI Companion Session
              </p>
            </div>

            {/* Step Indicators */}
            <div className="flex items-center space-x-2 text-[10px] font-black uppercase">
              <span className={`px-2.5 py-1 rounded ${currentStep === 'checklist' ? 'bg-yellow-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                1. Docs Vault
              </span>
              <span className={`px-2.5 py-1 rounded ${currentStep === 'chat' ? 'bg-yellow-400 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>
                2. AI Form Fill
              </span>
            </div>
          </div>

          <div className="p-6">
            {/* =================================================================
                STEP 1: SECURE DOCUMENT CHECKLIST & UPLOAD BASE
                ================================================================= */}
            {currentStep === 'checklist' && (
              activeScannerDoc ? (
                <DocumentScanner
                  userProfile={userProfile}
                  documentCategory={activeScannerDoc}
                  onScanCompleted={handleScannerCompleted}
                  onCancel={() => setActiveScannerDoc(null)}
                />
              ) : (
                <div className="space-y-6">
                  
                  <div className="bg-indigo-50 border-l-4 border-indigo-900 p-4 rounded-r-xl space-y-1 text-xs text-indigo-950 font-semibold">
                    <div className="flex items-center space-x-1.5 text-indigo-900">
                      <Lock className="w-4 h-4" />
                      <span>Secure Verification Protocol</span>
                    </div>
                    <p className="text-[10px] text-gray-600 font-medium leading-relaxed">
                      Under strict identity privacy protocols, AI cannot submit or proceed with details until mandatory documents are present. Upload new records below or map from your pre-secured profile storage.
                    </p>
                  </div>

                  <div className="space-y-3.5">
                    <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest border-b pb-2">
                      Required Document Verification
                    </h4>

                    <div className="space-y-2">
                      {selectedService.requiredDocuments.map((reqDoc, idx) => {
                        const vaultStatus = checkDocStatusInVault(reqDoc);
                        const isUploaded = uploadedServiceDocs[reqDoc] !== undefined;
                        const isUploading = isUploadingMap[reqDoc] || false;

                        return (
                          <div key={idx} className="p-4 bg-slate-50 border border-gray-200/60 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                            <div className="space-y-1">
                              <p className="text-xs font-black text-slate-900">{reqDoc}</p>
                              
                              <div className="flex items-center space-x-2">
                                {vaultStatus ? (
                                  <span className="inline-flex items-center space-x-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                    <Check className="w-3 h-3" />
                                    <span>Pre-Linked from Profile: {vaultStatus.name}</span>
                                  </span>
                                ) : isUploaded ? (
                                  <span className="inline-flex items-center space-x-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                    <Check className="w-3 h-3" />
                                    <span>Ready: {uploadedServiceDocs[reqDoc].name}</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center space-x-1 text-[9px] font-bold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                                    <AlertCircle className="w-3 h-3" />
                                    <span>Missing File</span>
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="shrink-0">
                              {vaultStatus || isUploaded ? (
                                <button disabled className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center space-x-1">
                                  <span>Verified</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => setActiveScannerDoc(reqDoc)}
                                  disabled={isUploading}
                                  className="text-[10px] bg-indigo-900 hover:bg-slate-950 disabled:bg-slate-300 text-white font-black px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer transition shadow-xs"
                                >
                                  <Upload className={`w-3.5 h-3.5 ${isUploading ? 'animate-spin' : ''}`} />
                                  <span>{isUploading ? 'Securing...' : 'Secure File'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Optional Documents Section (Not Mandatory) */}
                  {selectedService.optionalDocuments && selectedService.optionalDocuments.length > 0 && (
                    <div className="space-y-3.5 mt-6 pt-4 border-t border-gray-150">
                      <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        <span>Optional Documents (Not Mandatory)</span>
                      </h4>
                      <div className="space-y-2">
                        {selectedService.optionalDocuments.map((optDoc, idx) => {
                          const vaultStatus = checkDocStatusInVault(optDoc);
                          const isUploaded = uploadedServiceDocs[optDoc] !== undefined;
                          const isUploading = isUploadingMap[optDoc] || false;

                          return (
                            <div key={idx} className="p-4 bg-slate-50/55 border border-dashed border-gray-200 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                              <div className="space-y-1">
                                <p className="text-xs font-black text-slate-700">{optDoc}</p>
                                <div className="flex items-center space-x-2">
                                  {vaultStatus ? (
                                    <span className="inline-flex items-center space-x-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                      <Check className="w-3 h-3" />
                                      <span>Pre-Linked: {vaultStatus.name}</span>
                                    </span>
                                  ) : isUploaded ? (
                                    <span className="inline-flex items-center space-x-1 text-[9px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                                      <Check className="w-3 h-3 text-white" />
                                      <span>Ready: {uploadedServiceDocs[optDoc].name}</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center space-x-1 text-[9px] font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded border border-gray-200">
                                      <span>Optional</span>
                                    </span>
                                  )}
                                </div>
                              </div>

                              <div className="shrink-0">
                                {vaultStatus || isUploaded ? (
                                  <button disabled className="text-[10px] bg-emerald-100 text-emerald-800 font-black px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center space-x-1">
                                    <span>Ready</span>
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => setActiveScannerDoc(optDoc)}
                                    disabled={isUploading}
                                    className="text-[10px] bg-gray-600 hover:bg-slate-900 disabled:bg-slate-300 text-white font-black px-3 py-1.5 rounded-lg flex items-center space-x-1 cursor-pointer transition shadow-xs"
                                  >
                                    <Upload className={`w-3.5 h-3.5 ${isUploading ? 'animate-spin' : ''}`} />
                                    <span>{isUploading ? 'Securing...' : 'Secure File'}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="text-xs text-gray-500 font-semibold">
                      {allDocsReady ? (
                        <span className="text-emerald-700">🟢 All documents successfully prepared!</span>
                      ) : (
                        <span className="text-red-600">🔴 Please secure all mandatory files before proceeding.</span>
                      )}
                    </div>

                    <button
                      onClick={handleProceedToFormChat}
                      disabled={!allDocsReady}
                      className="w-full sm:w-auto py-2.5 px-6 bg-indigo-900 disabled:bg-slate-200 disabled:text-gray-400 hover:bg-slate-950 text-white font-black rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer shadow transition"
                    >
                      <span>Proceed to Smart Form Assist</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              )
            )}

            {/* =================================================================
                STEP 2: MANUAL FORM EDITING & COMPILATION
                ================================================================= */}
            {currentStep === 'chat' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Form Input Panel */}
                <div className="lg:col-span-7 bg-slate-50 border border-gray-200 rounded-2xl p-6 space-y-4">
                  <h4 className="text-sm font-black text-slate-900 border-b pb-2 flex items-center justify-between">
                    <span>Fill Application Form</span>
                    <span className="text-[10px] text-indigo-900 bg-indigo-50 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Manual Fill</span>
                  </h4>
                  
                  <div className="space-y-4 text-xs font-semibold">
                    <div>
                      <label className="block text-gray-500 mb-1 uppercase text-[10px] tracking-wider">Applicant Name</label>
                      <input 
                        type="text" 
                        value={userProfile.fullName} 
                        disabled 
                        className="w-full p-2.5 bg-slate-100 border border-gray-200 rounded-xl text-slate-500 font-bold focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-500 mb-1 uppercase text-[10px] tracking-wider">DOB</label>
                        <input 
                          type="text" 
                          value={userProfile.dob || 'Automatic'} 
                          disabled 
                          className="w-full p-2.5 bg-slate-100 border border-gray-200 rounded-xl text-slate-500 font-bold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-500 mb-1 uppercase text-[10px] tracking-wider">Mobile Number</label>
                        <input 
                          type="text" 
                          value={userProfile.mobileNumber || 'Automatic'} 
                          disabled 
                          className="w-full p-2.5 bg-slate-100 border border-gray-200 rounded-xl text-slate-500 font-bold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 uppercase text-[10px] tracking-wider">Target Address / Domicile</label>
                      <input 
                        type="text" 
                        value={formResponses.address || ''} 
                        onChange={(e) => setFormResponses(prev => ({ ...prev, address: e.target.value }))}
                        placeholder="Enter target address/domicile"
                        className="w-full p-2.5 bg-white border border-gray-200 focus:border-indigo-900 rounded-xl text-slate-900 font-bold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 uppercase text-[10px] tracking-wider">Employment Designation</label>
                      <input 
                        type="text" 
                        value={formResponses.occupation || ''} 
                        onChange={(e) => setFormResponses(prev => ({ ...prev, occupation: e.target.value }))}
                        placeholder="Enter profession / occupation"
                        className="w-full p-2.5 bg-white border border-gray-200 focus:border-indigo-900 rounded-xl text-slate-900 font-bold focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 uppercase text-[10px] tracking-wider">Concessions Claimed / Category</label>
                      <input 
                        type="text" 
                        value={formResponses.concession || ''} 
                        onChange={(e) => setFormResponses(prev => ({ ...prev, concession: e.target.value }))}
                        placeholder="Enter specialized category concessions or 'General'"
                        className="w-full p-2.5 bg-white border border-gray-200 focus:border-indigo-900 rounded-xl text-slate-900 font-bold focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Compilation Preview */}
                <div className="lg:col-span-5 border border-gray-150 rounded-2xl p-4 space-y-4 bg-white flex flex-col justify-between">
                  <div>
                    <div className="border-b pb-2 flex items-center justify-between">
                      <h5 className="text-xs font-black text-slate-950 uppercase tracking-wider">
                        Compiled Form Summary
                      </h5>
                      <span className="text-[9px] bg-emerald-50 text-emerald-700 font-black px-2 py-0.5 rounded border border-emerald-100">
                        Ready
                      </span>
                    </div>

                    <div className="space-y-3.5 text-xs font-semibold mt-4">
                      <div>
                        <p className="text-[9px] text-gray-400 uppercase">Target Address</p>
                        <p className="p-2 bg-slate-50 border rounded-md text-slate-900">{formResponses.address || 'Not filled'}</p>
                      </div>

                      <div>
                        <p className="text-[9px] text-gray-400 uppercase">Occupation</p>
                        <p className="p-2 bg-slate-50 border rounded-md text-slate-900">{formResponses.occupation || 'Not filled'}</p>
                      </div>

                      <div>
                        <p className="text-[9px] text-gray-400 uppercase">Concession</p>
                        <p className="p-2 bg-slate-50 border rounded-md text-slate-900">{formResponses.concession || 'Not filled'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
                    <button
                      onClick={handleFinalSubmit}
                      disabled={isSubmitting || !formResponses.address || !formResponses.occupation}
                      className="w-full py-2.5 bg-indigo-900 hover:bg-slate-950 disabled:bg-slate-200 disabled:text-gray-400 text-white font-black rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer shadow"
                    >
                      <span>Synchronize and Submit</span>
                    </button>

                    <button
                      onClick={() => {
                        onOpenWebView(selectedService);
                        setSelectedService(null);
                      }}
                      className="w-full py-2 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center space-x-1 cursor-pointer transition shadow"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Fill In Secure Web View</span>
                    </button>
                  </div>

                </div>

              </div>
            )}

            {/* =================================================================
                STEP 3: SUCCESS AND IN-APP BROWSER SYNC
                ================================================================= */}
            {currentStep === 'success' && (
              <div className="py-12 max-w-md mx-auto text-center space-y-6">
                <div className="mx-auto w-16 h-16 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center shadow-xs">
                  <CheckCircle className="w-8 h-8" />
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-black text-slate-950">Application Logged Successfully!</h3>
                  <p className="text-xs text-gray-500 font-medium">
                    Your details and verified documents have been synchronized under record ledger:
                  </p>
                </div>

                <div className="bg-slate-50 border border-gray-150 rounded-xl p-4 text-xs space-y-1.5 font-semibold">
                  <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-400 uppercase text-[9px]">Submission Ref:</span>
                    <span className="font-mono font-bold text-indigo-900">{generatedAppNo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 uppercase text-[9px]">Filing Status:</span>
                    <span className="text-emerald-700 font-black uppercase">Prepared and Encrypted</span>
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
                  <button
                    onClick={() => {
                      onOpenWebView(selectedService);
                      setSelectedService(null);
                    }}
                    className="py-2.5 px-6 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer shadow"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open in In-App Browser</span>
                  </button>

                  <button
                    onClick={() => setSelectedService(null)}
                    className="py-2.5 px-6 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>

              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
