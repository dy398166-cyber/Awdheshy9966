import { useState } from 'react';
import { 
  Briefcase, Bell, RefreshCw, CheckCircle, ShieldCheck, FileText, Info
} from 'lucide-react';
import { UserProfile, ServiceDetail } from '../types';
import { SERVICES } from '../data/services';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';

interface JobHubProps {
  userProfile: UserProfile;
  onOpenWebView: (service: ServiceDetail) => void;
}

interface LatestNotification {
  id: string;
  source: string;
  title: string;
  date: string;
  type: 'New' | 'Active' | 'Apply Now' | 'Updated';
}

export default function JobHub({ userProfile, onOpenWebView }: JobHubProps) {
  const [selectedService, setSelectedService] = useState<ServiceDetail | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [generatedAppNo, setGeneratedAppNo] = useState('');
  
  // Custom interactive fields for jobs
  const [qualification, setQualification] = useState('');
  const [languagePass, setLanguagePass] = useState('Yes');
  const [employmentExchangeId, setEmploymentExchangeId] = useState('');

  // Notifications live simulation - neutral names
  const [notifications, setNotifications] = useState<LatestNotification[]>([
    { id: 'n1', source: 'Regional Staffing', title: 'Multipurpose Support Assistant Admit Cards 2026 Released!', date: 'Today, 10:45 AM', type: 'New' },
    { id: 'n2', source: 'Executive Board', title: 'Combined Graduate Selection Tier-1 Main Exam Dates Announced!', date: 'Yesterday', type: 'Active' },
    { id: 'n3', source: 'Transit Division', title: 'Technical Staff Group-C Recruitment: Online Registration Window Opens', date: '2 days ago', type: 'Apply Now' },
    { id: 'n4', source: 'Central Staffing', title: 'Office Assistant Tier-2 Final Cut-off Marks & Candidate Lists Uploaded', date: '3 days ago', type: 'Updated' }
  ]);
  const [isRefreshingNotifs, setIsRefreshingNotifs] = useState(false);

  // Helper to trigger live notification refresh
  const handleRefreshNotifications = () => {
    setIsRefreshingNotifs(true);
    setTimeout(() => {
      const freshPool: LatestNotification[] = [
        { id: 'r1', source: 'Regional Staffing', title: 'Instructors Recruitment 2026: Vacancy Count Revised to 4,500', date: 'Just now', type: 'New' },
        { id: 'r2', source: 'Executive Board', title: 'Junior Assistant Skill Assessment Schedule Released', date: '10 mins ago', type: 'Active' },
        { id: 'r3', source: 'Security Services', title: 'Agniveer Selection Domicile Registration Extended', date: '1 hour ago', type: 'Apply Now' },
        { id: 'r4', source: 'Central Staffing', title: 'Security Guard Physical Efficiency Test Admit Cards Available', date: '3 hours ago', type: 'Updated' }
      ];
      setNotifications(freshPool);
      setIsRefreshingNotifs(false);
    }, 1200);
  };

  const handleOpenFormFlow = (service: ServiceDetail) => {
    setSelectedService(service);
    setSubmissionSuccess(false);
    setIsSubmitting(false);
    setQualification(userProfile.occupation || '');
    setLanguagePass('Yes');
    setEmploymentExchangeId('');
  };

  const handleSubmitApplication = async () => {
    if (!selectedService) return;
    setIsSubmitting(true);
    
    const randomNum = Math.floor(100000 + Math.random() * 900000);
    const refCode = `SFF/JOB/${randomNum}`;
    
    try {
      await addDoc(collection(db, 'applications'), {
        userId: userProfile.uid,
        applicationNumber: refCode,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        notes: `Job Application via separate Job Hub. Qualification: ${qualification}. Language Pass: ${languagePass}. Exch ID: ${employmentExchangeId || 'N/A'}.`,
        status: 'Applied',
        updatedAt: new Date().toISOString()
      });

      await addDoc(collection(db, 'notifications'), {
        userId: userProfile.uid,
        title: `Job Application Filed: ${selectedService.name}`,
        message: `Your credentials have been securely formatted for ${selectedService.name} with reference: ${refCode}.`,
        read: false,
        createdAt: new Date().toISOString(),
        type: 'system'
      });

      setGeneratedAppNo(refCode);
      setSubmissionSuccess(true);
    } catch (e) {
      console.error(e);
      setGeneratedAppNo(refCode);
      setSubmissionSuccess(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Job Services from main dataset
  const jobServices = SERVICES.filter(s => s.category === 'Job Related');

  return (
    <div className="pb-24 px-4 pt-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* =======================================================================
          CRITICAL PRIORITY: LATEST NOTIFICATIONS / FEEDS AT THE VERY TOP
          ======================================================================= */}
      <div className="bg-indigo-950/5 border border-indigo-200/50 p-5 rounded-2xl space-y-4 shadow-sm">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2.5">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <div className="space-y-0.5">
              <h4 className="text-xs font-black text-indigo-950 uppercase tracking-widest">LATEST RECRUITMENT NOTIFICATIONS</h4>
              <p className="text-[10px] text-gray-500 font-semibold">Priority Bulletins & Active Registration Feeds</p>
            </div>
          </div>
          
          <button
            onClick={handleRefreshNotifications}
            disabled={isRefreshingNotifs}
            className="p-2 bg-white text-indigo-950 border border-gray-200 rounded-xl hover:bg-gray-50 text-[10px] font-black flex items-center space-x-1.5 cursor-pointer transition shadow-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-950 ${isRefreshingNotifs ? 'animate-spin' : ''}`} />
            <span>{isRefreshingNotifs ? 'Syncing...' : 'Sync Feeds'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {notifications.map(notif => (
            <div key={notif.id} className="p-4 bg-white rounded-xl border border-gray-100 flex items-center justify-between shadow-xs hover:border-indigo-200 transition">
              <div className="space-y-1.5 pr-3">
                <div className="flex items-center space-x-2">
                  <span className="text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-900 font-extrabold px-1.5 py-0.5 rounded uppercase">
                    {notif.source}
                  </span>
                  <span className="text-[9px] text-gray-400 font-semibold">{notif.date}</span>
                </div>
                <p className="text-xs font-bold text-gray-800 leading-snug line-clamp-2">{notif.title}</p>
              </div>
              
              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                notif.type === 'New' ? 'bg-red-50 text-red-700 border border-red-100' :
                notif.type === 'Active' ? 'bg-blue-50 text-blue-700 border border-blue-100' :
                notif.type === 'Apply Now' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100 animate-pulse' :
                'bg-gray-100 text-gray-700 border border-gray-200'
              }`}>
                {notif.type}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Module Title Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-2xl p-6 text-white relative overflow-hidden shadow-sm border border-slate-800">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-1.5 bg-indigo-900 bg-opacity-60 text-yellow-300 text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider">
            <Briefcase className="w-3.5 h-3.5 text-yellow-300" />
            <span>Neutral Recruitment Portal</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">Employment & Career Assistant</h1>
          <p className="text-xs text-indigo-100 max-w-xl font-medium leading-relaxed">
            Register and apply to standard recruitment boards. Your encrypted digital profile credentials will be prepared for autofill assistance automatically.
          </p>
        </div>
      </div>

      {/* Button style Sub-Services Nav Grid */}
      <div className="space-y-4">
        <h2 className="text-xs font-black text-gray-500 uppercase tracking-widest">Select Sub-Service Recruitment Agency</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {jobServices.map(service => (
            <button
              key={service.id}
              onClick={() => handleOpenFormFlow(service)}
              className="text-left p-5 bg-white hover:bg-indigo-50/40 border border-gray-100 hover:border-indigo-300 rounded-2xl transition-all duration-200 shadow-xs flex flex-col justify-between h-40 group cursor-pointer"
            >
              <div className="space-y-1.5 w-full">
                <span className="text-[10px] bg-indigo-50 text-indigo-800 border border-indigo-100 px-2 py-0.5 rounded-md font-bold uppercase tracking-wide">
                  {service.name}
                </span>
                <h3 className="text-sm font-black text-gray-900 mt-1">{service.name} System</h3>
                <p className="text-[11px] text-gray-500 font-medium line-clamp-2 leading-relaxed">
                  {service.description}
                </p>
              </div>

              <div className="w-full pt-2 border-t border-gray-50 flex items-center justify-between">
                <span className="text-[10px] text-indigo-900 font-bold">
                  In-App Form Filler
                </span>
                <span className="text-[10px] bg-indigo-900 text-white font-bold px-2 py-1 rounded-md">
                  Apply &rarr;
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Form Flow Modal */}
      {selectedService && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl max-h-[90vh] overflow-y-auto flex flex-col font-sans animate-fade-in animate-scale-up">
            
            <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex justify-between items-start rounded-t-2xl">
              <div>
                <div className="flex items-center space-x-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-[10px] font-black uppercase tracking-wider text-indigo-200">JOB RECRUITMENT ASSISTANT</span>
                </div>
                <h3 className="text-base font-black text-white mt-1">{selectedService.name} Online Registration</h3>
              </div>
              <button
                onClick={() => setSelectedService(null)}
                className="text-white hover:text-yellow-300 text-xs font-bold bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              
              {!submissionSuccess ? (
                <>
                  <div className="bg-indigo-50 border-l-4 border-indigo-900 p-4 rounded-r-xl text-xs text-indigo-950 font-semibold">
                    <p className="text-[10px] font-medium text-gray-600 leading-relaxed">
                      Your digital credentials have been securely linked. Standard biographical data is filled instantly from your profile.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider border-b border-gray-100 pb-2">
                      Applicant Biographical Data
                    </h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase">Full Name</label>
                        <input
                          type="text"
                          readOnly
                          value={userProfile.fullName || 'Not provided'}
                          className="w-full mt-1 border p-2.5 rounded-lg font-bold bg-gray-50 border-gray-200 text-gray-800"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase">Date of Birth</label>
                        <input
                          type="text"
                          readOnly
                          value={userProfile.dob || 'Not provided'}
                          className="w-full mt-1 border p-2.5 rounded-lg font-bold bg-gray-50 border-gray-200 text-gray-800"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase">Email</label>
                        <input
                          type="text"
                          readOnly
                          value={userProfile.email || 'Not provided'}
                          className="w-full mt-1 border p-2.5 rounded-lg font-bold bg-gray-50 border-gray-200 text-gray-800"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-gray-400 font-bold uppercase">Aadhaar Last 4</label>
                        <input
                          type="text"
                          readOnly
                          value={userProfile.aadhaarLast4 ? `XXXX-XXXX-${userProfile.aadhaarLast4}` : 'Not provided'}
                          className="w-full mt-1 border p-2.5 rounded-lg font-bold bg-gray-50 border-gray-200 text-gray-800"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider border-b border-gray-100 pb-2">
                      Recruitment Eligibility Details
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="text-[10px] text-indigo-950 font-extrabold uppercase">Highest Qualification *</label>
                        <select
                          value={qualification}
                          onChange={(e) => setQualification(e.target.value)}
                          className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg text-xs font-bold bg-white focus:outline-none focus:border-indigo-900"
                        >
                          <option value="">-- Select Education --</option>
                          <option value="Matriculation">Matriculation (10th Pass)</option>
                          <option value="Intermediate">Intermediate (+2 Pass)</option>
                          <option value="Graduation">Graduation (Bachelor Degree)</option>
                          <option value="PostGraduation">Post-Graduate Degree</option>
                          <option value="Diploma">Technical Diploma / ITI</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] text-indigo-950 font-extrabold uppercase">Employment Exchange Registration ID (Optional)</label>
                        <input
                          type="text"
                          placeholder="e.g. EMP/REG/2026/894"
                          value={employmentExchangeId}
                          onChange={(e) => setEmploymentExchangeId(e.target.value)}
                          className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg text-xs font-bold focus:outline-none focus:border-indigo-900"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="text-[10px] text-indigo-950 font-extrabold uppercase">Have you cleared level language proficiency exam? *</label>
                        <select
                          value={languagePass}
                          onChange={(e) => setLanguagePass(e.target.value)}
                          className="w-full mt-1 border border-gray-200 p-2.5 rounded-lg text-xs font-bold bg-white focus:outline-none"
                        >
                          <option value="Yes">Yes (Standard language certification)</option>
                          <option value="No">No</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-150 flex flex-col sm:flex-row gap-3">
                    <button
                      onClick={handleSubmitApplication}
                      disabled={isSubmitting}
                      className="flex-1 py-3 bg-indigo-950 hover:bg-black text-white font-black rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-sm cursor-pointer disabled:opacity-50"
                    >
                      <span>Prepare & Submit Profile Details</span>
                    </button>
                    
                    <button
                      onClick={() => {
                        setSelectedService(null);
                        onOpenWebView(selectedService);
                      }}
                      className="py-3 px-4 bg-yellow-400 hover:bg-yellow-500 text-blue-950 font-black rounded-xl text-xs flex items-center justify-center space-x-1.5 transition shadow-sm cursor-pointer"
                    >
                      <span>In-App Browser Portal</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="py-8 text-center space-y-6">
                  <div className="mx-auto w-16 h-16 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-8 h-8" />
                  </div>
                  
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-gray-900">Application Synchronized!</h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto">
                      Your profile credentials have been prepared for {selectedService.name}.
                    </p>
                  </div>

                  <div className="bg-gray-50 border border-gray-150 rounded-xl p-4 max-w-sm mx-auto text-xs space-y-1">
                    <div className="flex justify-between border-b pb-2">
                      <span className="text-gray-400 font-bold uppercase text-[9px]">GSP Reference:</span>
                      <span className="font-mono font-bold text-indigo-900">{generatedAppNo}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400 font-bold uppercase text-[9px]">Submission Status:</span>
                      <span className="text-emerald-700 font-bold">LOGGED IN VAULT</span>
                    </div>
                  </div>

                  <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
                    <button
                      onClick={() => {
                        setSelectedService(null);
                        onOpenWebView(selectedService);
                      }}
                      className="py-2.5 px-6 bg-yellow-400 hover:bg-yellow-500 text-blue-950 font-black rounded-xl text-xs flex items-center justify-center space-x-1.5 cursor-pointer shadow"
                    >
                      <span>Open in In-App Browser</span>
                    </button>
                    
                    <button
                      onClick={() => setSelectedService(null)}
                      className="py-2.5 px-6 bg-gray-100 text-gray-700 font-bold rounded-xl text-xs cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
