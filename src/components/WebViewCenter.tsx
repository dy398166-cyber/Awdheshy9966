import { useState, useEffect } from 'react';
import { ArrowLeft, RefreshCw, AlertCircle, ShieldCheck, Check, Info, Loader2 } from 'lucide-react';
import { UserProfile, ServiceDetail, FormDraft } from '../types';

interface WebViewCenterProps {
  userProfile: UserProfile;
  selectedService: ServiceDetail;
  drafts: FormDraft[];
  onClose: () => void;
  onRecordHistory: (serviceId: string, serviceName: string, isSubmitted: boolean) => void;
}

export default function WebViewCenter({
  userProfile,
  selectedService,
  drafts,
  onClose,
  onRecordHistory
}: WebViewCenterProps) {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(10);
  const [errorOccurred, setErrorOccurred] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Simulation of autofill values
  const [appliedFields, setAppliedFields] = useState<string[]>([]);
  const [showAutoFillAlert, setShowAutoFillAlert] = useState(true);

  // Load animation simulation
  useEffect(() => {
    let timer: any;
    if (loading) {
      timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            setLoading(false);
            return 100;
          }
          return prev + 15;
        });
      }, 250);
    }
    return () => clearInterval(timer);
  }, [loading]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setLoading(true);
    setProgress(10);
    setErrorOccurred(false);
    setAppliedFields([]);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 1500);
  };

  const handleRetry = () => {
    handleRefresh();
  };

  const handleTriggerAutoFill = () => {
    setAppliedFields(['Full Name', 'Mobile Number', 'Email Address', 'Residency', 'District', 'Date of Birth']);
    setShowAutoFillAlert(false);
  };

  const handleConfirmManualSubmission = () => {
    // Record history of submission
    onRecordHistory(selectedService.id, selectedService.name, true);
    alert("Form submission simulated! This action is logged under your secure vault records.");
  };

  return (
    <div className="fixed inset-0 bg-gray-100 z-50 flex flex-col font-sans">
      
      {/* Top Secure Header Control Bar */}
      <div className="bg-slate-900 text-white p-3 shadow flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-800 rounded-full transition cursor-pointer"
            title="Back to App"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-extrabold tracking-wide text-gray-100 uppercase">
                Secure In-App Browser
              </h4>
            </div>
            <p className="text-[10px] text-gray-300 font-medium">
              Form Assist Session: {selectedService.name}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleRefresh}
            className={`p-2 hover:bg-slate-800 rounded-lg transition text-yellow-300 cursor-pointer ${isRefreshing ? 'animate-spin' : ''}`}
            title="Reload Portal"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      {loading && (
        <div className="w-full bg-slate-950 h-1">
          <div className="bg-yellow-400 h-1 transition-all duration-300" style={{ width: `${progress}%` }}></div>
        </div>
      )}

      {/* WebView Body Simulation */}
      <div className="flex-1 overflow-y-auto relative p-4 flex flex-col">
        
        {/* Safe Browsing Advisory warning */}
        <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3.5 rounded-r-xl mb-4 flex items-start space-x-2 text-xs text-yellow-950 shadow-sm shrink-0">
          <Info className="w-4 h-4 text-yellow-600 mt-0.5 shrink-0" />
          <div className="font-semibold space-y-1">
            <p>Self Fill Forms Secure Sandboxed Web View</p>
            <p className="text-[10px] font-medium text-gray-700 leading-relaxed">
              We never save or transmit passwords. Due to external framing security, some authentic domains block standard iframe tags. We have activated an intelligent virtual layout of <strong>{selectedService.name}</strong> so you can safely use our AI Autofill Companion.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex flex-col justify-center items-center space-y-3">
            <Loader2 className="w-10 h-10 text-slate-900 animate-spin" />
            <p className="text-xs text-gray-500 font-bold">Securely connecting to portal environment...</p>
          </div>
        ) : errorOccurred ? (
          <div className="flex-1 flex flex-col justify-center items-center p-6 text-center space-y-4">
            <AlertCircle className="w-12 h-12 text-red-600" />
            <div className="space-y-1">
              <p className="text-sm font-extrabold text-gray-900">Connection Interrupted</p>
              <p className="text-xs text-gray-500 max-w-sm">The digital certificate portal timed out. Please try reloading the form page.</p>
            </div>
            <button
              onClick={handleRetry}
              className="py-2 px-5 bg-slate-900 text-white rounded-xl text-xs font-bold shadow hover:bg-slate-950"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="flex-1 bg-white border border-gray-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between max-w-2xl mx-auto w-full">
            <div className="space-y-6">
              
              {/* Fake Portal Form Interface */}
              <div className="border-b border-gray-100 pb-4 text-center">
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Simulated Authentic Portal Application View</p>
                <h3 className="text-sm font-black text-slate-950 mt-1">{selectedService.name} - Online Form</h3>
                <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">SSL Secured &bull; 256-bit Encryption Active</p>
              </div>

              {/* Form Input fields showing autofill states */}
              <div className="space-y-3 text-xs font-semibold">
                <div>
                  <label className="text-gray-400 uppercase text-[9px]">Portal Input Field 1: Applicant Name</label>
                  <div className="mt-1 relative">
                    <input
                      type="text"
                      readOnly
                      value={appliedFields.includes('Full Name') ? userProfile.fullName : ''}
                      placeholder="Empty - Trigger Assistant Autofill below"
                      className={`w-full border p-2 rounded-lg text-xs font-bold ${appliedFields.includes('Full Name') ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-gray-50 border-gray-200'}`}
                    />
                    {appliedFields.includes('Full Name') && <span className="absolute right-3 top-2.5 text-[9px] font-bold text-emerald-600">Auto Filled</span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-400 uppercase text-[9px]">Portal Input Field 2: Mobile</label>
                    <input
                      type="text"
                      readOnly
                      value={appliedFields.includes('Mobile Number') ? userProfile.mobileNumber : ''}
                      placeholder="Waiting..."
                      className={`w-full border p-2 rounded-lg text-xs font-bold ${appliedFields.includes('Mobile Number') ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-gray-50 border-gray-200'}`}
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 uppercase text-[9px]">Portal Input Field 3: Address Area</label>
                    <input
                      type="text"
                      readOnly
                      value={appliedFields.includes('Residency') ? userProfile.address || 'Verified Domicile' : ''}
                      placeholder="Waiting..."
                      className={`w-full border p-2 rounded-lg text-xs font-bold ${appliedFields.includes('Residency') ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-gray-50 border-gray-200'}`}
                    />
                  </div>
                </div>
              </div>

              {/* Policy alert about Never Auto Submit */}
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl space-y-1.5 text-xs text-emerald-950 font-semibold">
                <div className="flex items-center space-x-1.5 text-emerald-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Verified Auto-Fill Ready</span>
                </div>
                <p className="text-[10px] text-gray-600 font-medium leading-relaxed">
                  The assistant has formatted your profile credentials into standard fields. Click <strong>Verify & Fill</strong> below. You must manually submit the form on the official server to protect private identities.
                </p>
              </div>

            </div>

            {/* Bottom Form Actions */}
            <div className="pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-2.5 text-xs">
              {showAutoFillAlert ? (
                <button
                  onClick={handleTriggerAutoFill}
                  className="flex-1 py-2.5 bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-extrabold rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer shadow"
                >
                  <ShieldCheck className="w-4 h-4 text-slate-900" />
                  <span>Verify & Fill Fields</span>
                </button>
              ) : (
                <div className="flex-1 py-2 px-4 bg-emerald-50 border border-emerald-100 text-emerald-800 font-bold rounded-xl flex items-center justify-center space-x-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Fields Prepared successfully!</span>
                </div>
              )}

              <button
                onClick={handleConfirmManualSubmission}
                className="py-2.5 px-4 bg-slate-900 hover:bg-slate-950 text-white font-extrabold rounded-xl cursor-pointer shadow"
              >
                Log Form Submission
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
