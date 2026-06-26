import { useState, useEffect, useRef } from 'react';
import { 
  Mic, X, Volume2, VolumeX, Sparkles, RefreshCw, CheckCircle, 
  ChevronRight, ArrowRight, HelpCircle, MessageSquare, AlertCircle, 
  Play, Square, Settings, Send, FileText, Upload, Eye, Save, ExternalLink, Award, ShieldAlert
} from 'lucide-react';
import { UserProfile, DocumentMeta, ServiceDetail } from '../types';
import { FormTemplate, FORM_TEMPLATES } from './AIDesk';
import { SERVICES } from '../data/services';

interface AIVoiceAssistantProps {
  userProfile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  activeVoiceForm: FormTemplate | null;
  onCloseVoiceForm: () => void;
  onUpdateProfile: (profileData: Partial<UserProfile>) => void;
  onSaveDraft: (serviceId: string, data: Record<string, string>) => void;
  documents: DocumentMeta[];
  onOpenWebView: (service: ServiceDetail) => void;
  onUploadDocument: (doc: Omit<DocumentMeta, 'id'>) => void;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIVoiceAssistant({
  userProfile,
  isOpen,
  onClose,
  activeVoiceForm,
  onCloseVoiceForm,
  onUpdateProfile,
  onSaveDraft,
  documents,
  onOpenWebView,
  onUploadDocument
}: AIVoiceAssistantProps) {
  const [language, setLanguage] = useState<'en' | 'hi' | 'or'>('en');
  const [flowStep, setFlowStep] = useState<'welcome' | 'select_service' | 'guidance' | 'completion'>('welcome');
  const [selectedTemplate, setSelectedTemplate] = useState<FormTemplate | null>(null);
  
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceLog, setVoiceLog] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [speechVolume, setSpeechVolume] = useState(true);
  const [continuousMode, setContinuousMode] = useState(true);
  const [textInput, setTextInput] = useState('');

  // Voice Form Filling State Machine
  const [voiceFormDraft, setVoiceFormDraft] = useState<Record<string, string>>({});
  const [currentFieldIdx, setCurrentFieldIdx] = useState<number>(-1);
  const [guideComplete, setGuideComplete] = useState(false);
  const [showReviewTable, setShowReviewTable] = useState(false);
  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState(false);

  const recognitionRef = useRef<any>(null);
  const synthesisUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Mapping languages to SpeechRecognition lang tags
  const getRecognitionLang = () => {
    if (language === 'hi') return 'hi-IN';
    if (language === 'or') return 'or-IN';
    return 'en-IN';
  };

  // Sync flow states based on props
  useEffect(() => {
    if (isOpen) {
      if (activeVoiceForm) {
        setSelectedTemplate(activeVoiceForm);
        setFlowStep('guidance');
        setVoiceFormDraft({});
        setCurrentFieldIdx(0);
        setGuideComplete(false);
        setShowReviewTable(false);
        setIsSavedSuccessfully(false);
        
        const greeting = `Let's fill out the ${activeVoiceForm.name} together using voice. Please state your ${activeVoiceForm.fields[0].label}.`;
        setMessages([
          { role: 'assistant', content: greeting }
        ]);
        speakText(greeting);
      } else {
        setFlowStep('welcome');
        setVoiceFormDraft({});
        setCurrentFieldIdx(-1);
        setGuideComplete(false);
        setSelectedTemplate(null);
        setShowReviewTable(false);
        setIsSavedSuccessfully(false);
        setMessages([]);
      }
    } else {
      stopSpeaking();
      stopListening();
    }
  }, [isOpen, activeVoiceForm]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, interimTranscript, flowStep]);

  // Clean speech synthesis and recognition on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, []);

  // Initialize Speech Recognition
  const initSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceLog("Speech Recognition is not supported on this browser.");
      return null;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = getRecognitionLang();

    rec.onstart = () => {
      setIsListening(true);
      setInterimTranscript('');
      setVoiceLog("Listening...");
    };

    rec.onresult = (event: any) => {
      const result = event.results[event.results.length - 1];
      const trans = result[0].transcript;
      if (result.isFinal) {
        setInterimTranscript('');
        handleUserSpeechInput(trans);
      } else {
        setInterimTranscript(trans);
      }
    };

    rec.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      setIsListening(false);
      if (event.error !== 'no-speech') {
        setVoiceLog(`Status: ${event.error}`);
      }
    };

    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;
    return rec;
  };

  const startListening = () => {
    stopSpeaking();
    const rec = recognitionRef.current || initSpeechRecognition();
    if (rec) {
      rec.lang = getRecognitionLang();
      try {
        rec.start();
      } catch (err) {
        // Recognition already started
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.log("Stop recognition err:", err);
      }
    }
    setIsListening(false);
  };

  const speakText = (text: string) => {
    if (!speechVolume) return;
    stopSpeaking();

    const cleanText = text.replace(/\*\*/g, '').replace(/_/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    if (language === 'hi') {
      utterance.lang = 'hi-IN';
    } else if (language === 'or') {
      utterance.lang = 'hi-IN'; // Fallback phonetic approximation for Odia synthesis
    } else {
      utterance.lang = 'en-IN';
    }

    const voices = (typeof window !== 'undefined' && window.speechSynthesis) ? window.speechSynthesis.getVoices() : [];
    const matchingVoice = voices.find(v => v.lang.startsWith(utterance.lang));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.onstart = () => {
      setIsSpeaking(true);
      setVoiceLog("Assistant is speaking...");
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setVoiceLog("Idle");
      if (continuousMode && isOpen && flowStep === 'guidance' && !guideComplete) {
        setTimeout(() => {
          startListening();
        }, 600);
      }
    };

    utterance.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') {
        console.warn("Speech synthesis notice:", e.error || e);
      }
      setIsSpeaking(false);
    };

    synthesisUtteranceRef.current = utterance;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const handleStartConversation = () => {
    setFlowStep('select_service');
    const promptText = language === 'or' 
      ? "ଆପଣ ଆଜି କେଉଁ ସେବା ପାଇଁ ସାହାଯ୍ୟ ଚାହୁଁଛନ୍ତି?" 
      : language === 'hi' 
      ? "आप आज किस सेवा के लिए सहायता चाहते हैं?" 
      : "Which service would you like help with?";
    speakText(promptText);
  };

  const getServiceTemplate = (serviceId: string): FormTemplate => {
    const existing = FORM_TEMPLATES.find(t => t.id === serviceId);
    if (existing) return existing;

    switch (serviceId) {
      case 'residence-cert':
        return {
          id: 'residence-cert',
          name: 'e-District Residence Certificate',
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
            { key: 'residencePeriod', label: 'Period of Residence (years)', question: 'How many years have you been living in this residence?', type: 'number' }
          ]
        };
      case 'caste-cert':
        return {
          id: 'caste-cert',
          name: 'e-District Caste Certificate',
          category: 'Government',
          portalName: 'Odisha e-District',
          fields: [
            { key: 'fullName', label: 'Applicant Name', question: 'What is your full name?', type: 'text' },
            { key: 'dob', label: 'Date of Birth', question: 'What is your date of birth?', type: 'date' },
            { key: 'fathersName', label: 'Father / Guardian Name', question: 'What is your father or guardian name?', type: 'text' },
            { key: 'casteCategory', label: 'Caste Category', question: 'What is your caste category? SC, ST, OBC, or SEBC?', type: 'select', options: ['SC', 'ST', 'OBC', 'SEBC'] },
            { key: 'district', label: 'District (Odisha)', question: 'Which district of Odisha do you belong to?', type: 'text' },
            { key: 'mobile', label: 'Mobile Number', question: 'What is your mobile number?', type: 'number' },
            { key: 'aadhaarLast4', label: 'Aadhaar Last 4 Digits', question: 'What are the last 4 digits of your Aadhaar card?', type: 'number' }
          ]
        };
      case 'ews-cert':
        return {
          id: 'ews-cert',
          name: 'e-District EWS Certificate',
          category: 'Government',
          portalName: 'Odisha e-District',
          fields: [
            { key: 'fullName', label: 'Applicant Name', question: 'What is your full name?', type: 'text' },
            { key: 'dob', label: 'Date of Birth', question: 'What is your date of birth?', type: 'date' },
            { key: 'fathersName', label: 'Father / Guardian Name', question: 'What is your father or guardian name?', type: 'text' },
            { key: 'annualIncome', label: 'Family Annual Income (Rs)', question: 'What is your total annual family income in rupees?', type: 'number' },
            { key: 'district', label: 'District (Odisha)', question: 'Which district of Odisha do you belong to?', type: 'text' },
            { key: 'mobile', label: 'Mobile Number', question: 'What is your mobile number?', type: 'number' },
            { key: 'aadhaarLast4', label: 'Aadhaar Last 4 Digits', question: 'What are the last 4 digits of your Aadhaar card?', type: 'number' }
          ]
        };
      default:
        return {
          id: 'other-service',
          name: 'General Citizen Service Request',
          category: 'Government',
          portalName: 'Odisha State Portal',
          fields: [
            { key: 'fullName', label: 'Applicant Name', question: 'What is your full name?', type: 'text' },
            { key: 'dob', label: 'Date of Birth', question: 'What is your date of birth?', type: 'date' },
            { key: 'mobile', label: 'Mobile Number', question: 'What is your mobile number?', type: 'number' },
            { key: 'aadhaarLast4', label: 'Aadhaar Last 4 Digits', question: 'What are the last 4 digits of your Aadhaar card?', type: 'number' },
            { key: 'serviceRequired', label: 'Required Service', question: 'Please tell me which service you need today.', type: 'text' }
          ]
        };
    }
  };

  const handleSelectService = (serviceId: string) => {
    const template = getServiceTemplate(serviceId);
    setSelectedTemplate(template);
    setFlowStep('guidance');
    setVoiceFormDraft({});
    setCurrentFieldIdx(0);
    setGuideComplete(false);
    setShowReviewTable(false);
    setIsSavedSuccessfully(false);

    // See if some fields can be auto prefilled from Profile
    const updatedDraft: Record<string, string> = {};
    let prefilledFields = [];
    template.fields.forEach(f => {
      const pVal = userProfile[f.key as keyof UserProfile];
      if (pVal && typeof pVal === 'string' && pVal.trim()) {
        updatedDraft[f.key] = pVal;
        prefilledFields.push(f.label);
      } else if (f.key === 'mobile' && userProfile.mobileNumber) {
        updatedDraft[f.key] = userProfile.mobileNumber;
        prefilledFields.push(f.label);
      } else if (f.key === 'aadhaarLast4' && userProfile.aadhaarLast4) {
        updatedDraft[f.key] = userProfile.aadhaarLast4;
        prefilledFields.push(f.label);
      } else if (f.key === 'district' && userProfile.district) {
        updatedDraft[f.key] = userProfile.district;
        prefilledFields.push(f.label);
      } else if (f.key === 'address' && userProfile.address) {
        updatedDraft[f.key] = userProfile.address;
        prefilledFields.push(f.label);
      }
    });

    setVoiceFormDraft(updatedDraft);

    let intro = `Understood. Let's fill out the ${template.name} application.`;
    if (prefilledFields.length > 0) {
      intro += ` I have successfully auto-filled some fields like ${prefilledFields.slice(0, 3).join(', ')} from your profile metadata.`;
    }

    // Find first non-prefilled field or start at first
    let startIdx = 0;
    while (startIdx < template.fields.length && updatedDraft[template.fields[startIdx].key]) {
      startIdx++;
    }

    if (startIdx < template.fields.length) {
      setCurrentFieldIdx(startIdx);
      const firstQuestion = template.fields[startIdx].question;
      const fullReply = `${intro} Now, ${firstQuestion}`;
      setMessages([
        { role: 'assistant', content: fullReply }
      ]);
      speakText(fullReply);
    } else {
      // Everything was prefilled!
      setCurrentFieldIdx(template.fields.length - 1);
      setGuideComplete(true);
      setFlowStep('completion');
      const compPrompt = `Excellent. I have completed prepopulating the form draft using your profile. All details look complete!`;
      setMessages([
        { role: 'assistant', content: compPrompt }
      ]);
      speakText(compPrompt);
    }
  };

  // Helper to match documents in Vault
  const isDocumentDetected = (docName: string) => {
    const name = docName.toLowerCase();
    return documents.some(d => {
      const nameMatch = d.name.toLowerCase().includes(name);
      const catMatch = d.category.toLowerCase().includes(
        name.includes('aadhaar') ? 'aadhaar' :
        name.includes('pan') ? 'pan' :
        name.includes('photo') || name.includes('picture') ? 'passport' :
        name.includes('signature') ? 'signature' : 'certificates'
      );
      return nameMatch || catMatch;
    });
  };

  const getCategoryForDoc = (docName: string) => {
    const name = docName.toLowerCase();
    if (name.includes('aadhaar')) return 'Aadhaar';
    if (name.includes('pan')) return 'PAN';
    if (name.includes('photo') || name.includes('picture')) return 'Passport Photo';
    if (name.includes('signature') || name.includes('sign')) return 'Signature';
    return 'Certificates';
  };

  const handleSimulatedUpload = (docName: string) => {
    onUploadDocument({
      userId: 'current',
      name: docName,
      category: getCategoryForDoc(docName),
      url: docName.toLowerCase().includes('photo') 
        ? 'https://api.dicebear.com/7.x/adventurer/svg?seed=uploaded' 
        : 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400',
      isFavorite: false,
      status: 'Uploaded',
      createdAt: new Date().toISOString()
    });

    const ack = `I have received and securely uploaded your ${docName} to your citizen vault.`;
    setMessages(prev => [...prev, { role: 'assistant', content: `✓ ${docName} uploaded and verified successfully.` }]);
    speakText(ack);
  };

  // Handle transcribed speech or text input from user
  const handleUserSpeechInput = async (transcript: string) => {
    if (!transcript.trim()) return;

    const updatedMessages = [...messages, { role: 'user' as const, content: transcript }];
    setMessages(updatedMessages);

    if (selectedTemplate && currentFieldIdx >= 0 && !guideComplete) {
      try {
        setVoiceLog("Extracting detail...");
        const response = await fetch('/api/voice-chat-step', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: updatedMessages,
            activeForm: selectedTemplate,
            currentFieldIdx,
            draftForm: voiceFormDraft,
            userProfile,
            language: language === 'hi' ? 'Hindi' : language === 'or' ? 'Odia' : 'English'
          })
        });

        if (!response.ok) throw new Error("API failed");
        const data = await response.json();

        // 1. Update draft
        const updatedDraft = { ...voiceFormDraft };
        const activeField = selectedTemplate.fields[currentFieldIdx];
        if (data.extractedValue) {
          updatedDraft[activeField.key] = data.extractedValue;
          setVoiceFormDraft(updatedDraft);
        } else {
          // Fallback if AI couldn't extract, take the transcript directly
          updatedDraft[activeField.key] = transcript;
          setVoiceFormDraft(updatedDraft);
        }

        // 2. Advance
        // Find the next empty field
        let nextIdx = currentFieldIdx + 1;
        while (nextIdx < selectedTemplate.fields.length && updatedDraft[selectedTemplate.fields[nextIdx].key]) {
          nextIdx++;
        }

        if (nextIdx < selectedTemplate.fields.length) {
          setCurrentFieldIdx(nextIdx);
          setMessages(prev => [...prev, { role: 'assistant', content: data.replyVoiceText }]);
          speakText(data.replyVoiceText);
        } else {
          // Completed filling fields
          setGuideComplete(true);
          setFlowStep('completion');
          const finalPrompt = `Wonderful. I have successfully gathered all form values and completed preparation of your application draft. I will now perform required document matching.`;
          setMessages(prev => [...prev, { role: 'assistant', content: finalPrompt }]);
          speakText(finalPrompt);
        }
      } catch (err) {
        console.error(err);
        setVoiceLog("Error. Retrying step...");
        // Fallback progress
        const updatedDraft = { ...voiceFormDraft };
        updatedDraft[selectedTemplate.fields[currentFieldIdx].key] = transcript;
        setVoiceFormDraft(updatedDraft);

        if (currentFieldIdx < selectedTemplate.fields.length - 1) {
          const nextIdx = currentFieldIdx + 1;
          setCurrentFieldIdx(nextIdx);
          const nextQ = selectedTemplate.fields[nextIdx].question;
          setMessages(prev => [...prev, { role: 'assistant', content: nextQ }]);
          speakText(nextQ);
        } else {
          setGuideComplete(true);
          setFlowStep('completion');
          speakText("All details filled. Checking your document checklists.");
        }
      }
    } else {
      // General Conversational Chat fallback
      try {
        setVoiceLog("Analyzing...");
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: updatedMessages,
            userProfile,
            assistantType: 'citizen'
          })
        });

        if (!response.ok) throw new Error("API failed");
        const data = await response.json();
        
        setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
        speakText(data.reply);
      } catch (err) {
        console.error(err);
        const failMsg = "Apologies, I encountered a connection issue. Please make sure your server is online.";
        setMessages(prev => [...prev, { role: 'assistant', content: failMsg }]);
        speakText(failMsg);
      }
    }
  };

  const handleSendText = () => {
    if (!textInput.trim()) return;
    const input = textInput;
    setTextInput('');
    handleUserSpeechInput(input);
  };

  // Resolve service for portal redirect
  const getMappedServiceDetail = (): ServiceDetail => {
    if (!selectedTemplate) return SERVICES[0];
    const match = SERVICES.find(s => s.id === selectedTemplate.id || selectedTemplate.id.includes(s.id) || s.id.includes(selectedTemplate.id));
    return match || {
      id: selectedTemplate.id,
      name: selectedTemplate.name,
      category: 'Government',
      description: `Complete application portal simulation for ${selectedTemplate.name}`,
      requiredDocuments: ['Aadhaar Card'],
      eligibilityInfo: 'Residents of Odisha',
      externalLink: 'https://edistrict.odisha.gov.in/'
    };
  };

  if (!isOpen) return null;

  const currentServiceDetail = getMappedServiceDetail();

  return (
    <div className="fixed inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl z-50 flex flex-col font-sans border-l border-gray-200">
      
      {/* Top Header */}
      <div className="bg-blue-900 text-white p-4 flex items-center justify-between shadow">
        <div className="flex items-center space-x-2">
          <div className="bg-yellow-400 text-blue-950 p-2 rounded-xl">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black flex items-center">
              AI Voice Assistant
              <span className="ml-1.5 text-[9px] bg-yellow-400 text-blue-950 px-1.5 py-0.5 rounded-full font-bold">LIVE</span>
            </h3>
            <p className="text-[10px] text-yellow-300 font-bold">Interactive Conversational Guide</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSpeechVolume(!speechVolume)}
            className="p-1.5 hover:bg-blue-800 rounded-lg text-white"
            title={speechVolume ? "Mute speech" : "Unmute speech"}
          >
            {speechVolume ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-red-400" />}
          </button>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-blue-800 rounded-lg text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Language toolbar */}
      {flowStep !== 'welcome' && (
        <div className="bg-gray-50 border-b border-gray-100 p-3 flex justify-between items-center text-xs font-semibold">
          <div className="flex items-center space-x-1">
            <Settings className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-[10px] uppercase text-gray-500">Language:</span>
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value as any);
                speakText(e.target.value === 'or' ? 'ଓଡ଼ିଆ ଭାଷା ଚୟନ ହେଲା' : e.target.value === 'hi' ? 'हिंदी भाषा चुनी गई' : 'English language selected');
              }}
              className="bg-white border border-gray-200 px-2 py-1 rounded text-xs text-gray-700 font-extrabold focus:outline-none"
            >
              <option value="en">English (IN)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="or">ଓଡ଼ିଆ (Odia)</option>
            </select>
          </div>

          <label className="flex items-center space-x-1.5 cursor-pointer text-[10px] text-gray-500 font-extrabold">
            <input
              type="checkbox"
              checked={continuousMode}
              onChange={(e) => setContinuousMode(e.target.checked)}
              className="rounded border-gray-300 text-blue-900 focus:ring-blue-900 w-3.5 h-3.5"
            />
            <span>Continuous Mic</span>
          </label>
        </div>
      )}

      {/* Welcome Layout */}
      {flowStep === 'welcome' && (
        <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between bg-white text-gray-800">
          <div className="space-y-6">
            <div className="text-center space-y-2 py-4">
              <span className="inline-block p-4 bg-yellow-50 text-blue-900 rounded-full border border-yellow-200 text-3xl">
                🙏
              </span>
              <h3 className="text-lg font-black text-blue-950">Self Fill Forms</h3>
              <p className="text-xs text-blue-900 font-extrabold tracking-wide">Citizen Service Helper</p>
            </div>

            <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 space-y-4 shadow-sm">
              <p className="text-xs text-blue-950 font-black leading-relaxed">
                🙏 Namaste! Welcome to Self Fill Forms – Citizen Service Helper.
              </p>
              <p className="text-xs text-gray-700 font-semibold leading-relaxed font-bold">
                I am your AI Form Assistant.
              </p>
              <p className="text-xs text-gray-600 font-medium">
                I can help you:
              </p>
              <ul className="space-y-2 text-xs text-gray-600 font-semibold">
                <li className="flex items-center space-x-2">
                  <span className="text-blue-900 font-extrabold">•</span>
                  <span>Understand eligibility requirements</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-blue-900 font-extrabold">•</span>
                  <span>Check required documents</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-blue-900 font-extrabold">•</span>
                  <span>Fill application forms</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-blue-900 font-extrabold">•</span>
                  <span>Detect missing information</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-blue-900 font-extrabold">•</span>
                  <span>Guide you through official government portals</span>
                </li>
                <li className="flex items-center space-x-2">
                  <span className="text-blue-900 font-extrabold">•</span>
                  <span>Track application progress</span>
                </li>
              </ul>
              <p className="text-xs text-blue-950 font-extrabold leading-relaxed pt-2">
                Please tell me which service you need today.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-6 border-t border-gray-100">
            <button
              onClick={handleStartConversation}
              className="w-full py-3 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl shadow-md transition transform active:scale-95 flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Start Conversation</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={onClose}
              className="w-full py-3 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs rounded-xl border border-gray-200 transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Select Service Layout */}
      {flowStep === 'select_service' && (
        <div className="flex-1 overflow-y-auto p-5 flex flex-col justify-between bg-white text-gray-800">
          <div className="space-y-5">
            <div className="bg-blue-50 text-blue-950 p-4 rounded-xl border border-blue-100 text-xs font-semibold leading-relaxed shadow-sm">
              <p className="font-extrabold text-[#1E3A8A]">AI Form Assistant:</p>
              <p className="mt-1">
                {language === 'or' 
                  ? 'ଆପଣ ଆଜି କେଉଁ ସେବା ପାଇଁ ସାହାଯ୍ୟ ଚାହୁଁଛନ୍ତି? ଦୟାକରି ତଳେ ଥିବା ବିକଳ୍ପଗୁଡିକ ମଧ୍ୟରୁ ଗୋଟିଏ ବାଛନ୍ତୁ:' 
                  : language === 'hi' 
                  ? 'आप आज किस सेवा के लिए सहायता चाहते हैं? कृपया नीचे दिए गए विकल्पों में से एक चुनें:' 
                  : 'Which service would you like help with? Please select one of the options below:'}
              </p>
            </div>

            <div className="space-y-2.5">
              <span className="block text-[10px] text-gray-400 font-black uppercase tracking-wider">Select Citizen Service:</span>
              <div className="grid grid-cols-1 gap-2 overflow-y-auto max-h-[380px] pr-1">
                {[
                  { id: 'edistrict-income-cert', label: 'Income Certificate', icon: '💰' },
                  { id: 'residence-cert', label: 'Residence Certificate', icon: '🏠' },
                  { id: 'caste-cert', label: 'Caste Certificate', icon: '🏷️' },
                  { id: 'ews-cert', label: 'EWS Certificate', icon: '📄' },
                  { id: 'prerana-scholarship', label: 'Scholarship Application', icon: '🎓' },
                  { id: 'sams-odisha-admission', label: 'College Admission', icon: '🏫' },
                  { id: 'osssc-clerical-job', label: 'Employment Registration', icon: '💼' },
                  { id: 'other-service', label: 'Other Service', icon: '✨' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => handleSelectService(opt.id)}
                    className="w-full p-3 bg-gray-50 hover:bg-blue-50 hover:border-blue-300 border border-gray-100 rounded-xl text-left text-xs font-extrabold text-blue-950 transition flex items-center space-x-3 cursor-pointer shadow-sm"
                  >
                    <span className="text-base">{opt.icon}</span>
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex gap-2">
            <button
              onClick={() => setFlowStep('welcome')}
              className="w-full py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs rounded-xl border border-gray-200 transition cursor-pointer"
            >
              Back
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 & 4 Layouts */}
      {(flowStep === 'guidance' || flowStep === 'completion') && selectedTemplate && (
        <>
          {/* Active Guidance Header */}
          <div className="bg-blue-50/70 p-4 border-b border-blue-100 space-y-2 text-xs font-semibold shrink-0 shadow-inner">
            <div className="flex justify-between items-center">
              <span className="text-[9px] font-black uppercase text-blue-900 bg-blue-100 px-2.5 py-0.5 rounded-full">
                {selectedTemplate.portalName || 'Citizen Portal Guidance'}
              </span>
              <button
                onClick={() => {
                  stopSpeaking();
                  stopListening();
                  setFlowStep('select_service');
                }}
                className="text-[10px] text-red-600 hover:underline font-bold"
              >
                Change Service
              </button>
            </div>
            <h4 className="text-sm font-black text-blue-950 flex items-center">
              <FileText className="w-4 h-4 mr-1.5 text-blue-900" />
              {selectedTemplate.name}
            </h4>

            {/* Field visual steps bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-gray-500 font-bold">
                <span>Guidance Step: {guideComplete ? 'Form Completed' : `${currentFieldIdx + 1} of ${selectedTemplate.fields.length}`}</span>
                <span className="text-[#1E3A8A]">
                  {guideComplete ? 'Verifying Documents' : `Filling: ${selectedTemplate.fields[currentFieldIdx]?.label}`}
                </span>
              </div>
              <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden flex gap-0.5">
                {selectedTemplate.fields.map((f, idx) => (
                  <div
                    key={idx}
                    className={`flex-1 h-full transition-all duration-300 ${
                      idx < currentFieldIdx || guideComplete
                        ? 'bg-emerald-500'
                        : idx === currentFieldIdx
                        ? 'bg-blue-900 animate-pulse'
                        : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Guided Chat Panel */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
            
            {/* Show Chat Messages */}
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-sm font-medium leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-blue-900 text-white rounded-br-none font-bold'
                      : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}

            {interimTranscript && (
              <div className="flex justify-end">
                <div className="bg-yellow-100 text-yellow-900 rounded-2xl p-3 text-xs italic font-bold animate-pulse">
                  {interimTranscript}
                </div>
              </div>
            )}

            {/* Document Automatic Checking System */}
            {flowStep === 'completion' && (
              <div className="space-y-3.5 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <h4 className="text-xs font-black text-blue-950 flex items-center">
                  <Award className="w-4 h-4 mr-1.5 text-blue-900" />
                  Automatic Required Documents Verification
                </h4>
                
                <div className="space-y-2">
                  {currentServiceDetail.requiredDocuments.map((docName, idx) => {
                    const detected = isDocumentDetected(docName);
                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border flex items-center justify-between text-xs font-semibold ${
                          detected 
                            ? 'bg-emerald-50/40 border-emerald-100 text-emerald-950' 
                            : 'bg-amber-50/40 border-amber-100 text-amber-950'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          {detected ? (
                            <span className="p-1 bg-emerald-100 text-emerald-700 rounded-full font-extrabold text-[10px]">✓</span>
                          ) : (
                            <span className="p-1 bg-amber-100 text-amber-700 rounded-full font-extrabold text-[10px]">!</span>
                          )}
                          <span className={detected ? 'font-bold' : 'font-semibold text-gray-700'}>
                            {docName} {detected ? '(Detected in Vault)' : '(Missing)'}
                          </span>
                        </div>

                        {!detected && (
                          <button
                            onClick={() => handleSimulatedUpload(docName)}
                            className="py-1 px-2.5 bg-blue-900 hover:bg-blue-950 text-white font-bold text-[9px] rounded-lg shadow-sm flex items-center space-x-1 transition cursor-pointer"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Upload Now</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Checklist Summary */}
                <div className="border-t border-gray-100 pt-3 flex flex-col space-y-1.5 text-[11px] font-bold text-gray-700">
                  <div className="flex items-center text-emerald-700">
                    <span className="mr-1.5">✓</span> Form Draft Ready
                  </div>
                  <div className="flex items-center text-emerald-700">
                    <span className="mr-1.5">✓</span> Required Documents Checked
                  </div>
                  <div className="flex items-center text-emerald-700">
                    <span className="mr-1.5">✓</span> Missing Information Highlighted
                  </div>
                </div>

                {/* Form Draft Review Overlay/Block */}
                {showReviewTable && (
                  <div className="border border-gray-100 bg-gray-50 rounded-xl p-3 text-[10px] space-y-2 mt-4 animate-fade-in">
                    <div className="flex justify-between items-center border-b border-gray-200 pb-1.5">
                      <span className="font-black text-blue-950">Draft Data Summary</span>
                      <button 
                        onClick={() => setShowReviewTable(false)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        Close
                      </button>
                    </div>
                    <div className="space-y-1 max-h-40 overflow-y-auto">
                      {selectedTemplate.fields.map((f) => (
                        <div key={f.key} className="grid grid-cols-2 py-0.5 border-b border-gray-100/50">
                          <span className="text-gray-500 font-semibold">{f.label}:</span>
                          <span className="text-blue-950 font-black truncate">{voiceFormDraft[f.key] || 'Not specified'}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* State Saved Success Banner */}
                {isSavedSuccessfully && (
                  <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl text-[11px] text-emerald-800 font-extrabold flex items-center space-x-1.5 animate-bounce">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>Success! Form Draft synced to Firestore database.</span>
                  </div>
                )}

                {/* completion actions specified by user */}
                <div className="grid grid-cols-1 gap-2 pt-2 border-t border-gray-100">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowReviewTable(!showReviewTable)}
                      className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-xs rounded-xl border border-gray-200 transition flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Eye className="w-4 h-4 text-gray-600" />
                      <span>Review Draft</span>
                    </button>

                    <button
                      onClick={() => {
                        onSaveDraft(selectedTemplate.id, voiceFormDraft);
                        setIsSavedSuccessfully(true);
                        speakText("Draft successfully saved and locked into your cloud record.");
                        setTimeout(() => setIsSavedSuccessfully(false), 4000);
                      }}
                      className="flex-1 py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl shadow-md transition flex items-center justify-center space-x-1.5 cursor-pointer"
                    >
                      <Save className="w-4 h-4 text-yellow-400" />
                      <span>Save Draft</span>
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      stopSpeaking();
                      stopListening();
                      onClose();
                      onOpenWebView(currentServiceDetail);
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-blue-950 font-black text-xs rounded-xl shadow-md transition flex items-center justify-center space-x-1.5 cursor-pointer border border-yellow-300"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Open Official Portal</span>
                  </button>
                </div>
              </div>
            )}

            <div ref={chatEndRef}></div>
          </div>

          {/* Bottom Chat / Audio controls */}
          {flowStep === 'guidance' && (
            <div className="p-4 border-t border-gray-100 bg-white space-y-3 shrink-0">
              
              {/* Text Fallback Input Row */}
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendText()}
                  placeholder={`Type answer or talk to assistant...`}
                  className="flex-1 text-xs border border-gray-200 py-2.5 px-3.5 rounded-xl bg-gray-50 focus:bg-white focus:outline-none focus:border-blue-900 font-semibold"
                />
                <button
                  onClick={handleSendText}
                  className="p-2.5 bg-blue-900 hover:bg-blue-950 text-white rounded-xl transition cursor-pointer"
                  title="Send answer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Speech Controls row */}
              <div className="flex flex-col items-center space-y-2 pt-1.5">
                
                {/* Voice wave animations */}
                <div className="h-6 flex items-center justify-center space-x-1 w-full">
                  {isListening ? (
                    Array.from({ length: 9 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-yellow-400 w-1 rounded-full"
                        style={{
                          height: `${Math.max(6, Math.floor(Math.random() * 24))}px`,
                          animation: `pulse 0.5s infinite alternate`,
                          animationDelay: `${i * 0.05}s`
                        }}
                      />
                    ))
                  ) : isSpeaking ? (
                    Array.from({ length: 9 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-blue-900 w-1 rounded-full"
                        style={{
                          height: `${Math.max(8, Math.floor(Math.random() * 26))}px`,
                          animation: `pulse 0.6s infinite alternate`,
                          animationDelay: `${i * 0.04}s`
                        }}
                      />
                    ))
                  ) : (
                    Array.from({ length: 9 }).map((_, i) => (
                      <div
                        key={i}
                        className="bg-gray-200 w-1 h-1.5 rounded-full"
                      />
                    ))
                  )}
                </div>

                <div className="flex items-center justify-between w-full text-[10px] text-gray-400 font-extrabold px-1">
                  <span>{voiceLog || (isListening ? 'Listening...' : 'Click mic to talk')}</span>
                  
                  <div className="flex items-center space-x-3.5">
                    {isSpeaking && (
                      <button
                        onClick={stopSpeaking}
                        className="p-1 text-red-500 hover:bg-red-50 rounded"
                        title="Stop speech output"
                      >
                        <Square className="w-3.5 h-3.5 fill-red-500" />
                      </button>
                    )}

                    <button
                      onClick={isListening ? stopListening : startListening}
                      className={`p-3 rounded-full shadow-md transition transform active:scale-95 cursor-pointer ${
                        isListening 
                          ? 'bg-red-500 text-white animate-pulse' 
                          : 'bg-blue-900 hover:bg-blue-950 text-white'
                      }`}
                    >
                      <Mic className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>
              </div>

            </div>
          )}
        </>
      )}

    </div>
  );
}
