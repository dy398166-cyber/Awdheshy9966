import { useState, useRef, useEffect } from 'react';
import { X, Sparkles, Send, Info, Loader2, ClipboardList, GraduationCap, ShieldCheck } from 'lucide-react';
import { UserProfile } from '../types';

interface AIChatAssistantProps {
  userProfile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  assistantType: 'citizen' | 'student' | 'form_guide' | 'checklist' | 'eligibility' | 'recommendation';
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIChatAssistant({ userProfile, isOpen, onClose, assistantType }: AIChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Map assistant types to greetings & title
  const assistantConfig = {
    citizen: {
      title: "AI Citizen Assistant",
      tagline: "Odisha Citizen Forms & Rules Advisor",
      intro: "Hello! I am your **AI Citizen Assistant**. I can help you with caste, residence, income certificates, pensions, driving license guidelines, and ration card steps. What are you preparing today?"
    },
    student: {
      title: "AI Student Assistant",
      tagline: "Odisha State Scholarship Advisor",
      intro: "Namaskar! I am your **AI Student Assistant**. I will help you research Odisha state scholarships (Post-Matric, Pre-Matric, SAMS), SAMS college admissions, skill development training programs, and education alerts. How can I help you today?"
    },
    form_guide: {
      title: "AI Form Guide",
      tagline: "Form Fields & Terminology Explainer",
      intro: "Hello! I am your **AI Form Guide**. Let's go through complex certificate forms step-by-step. I can clarify land-revenue terminology like 'RoR', 'Hal & Sabik', 'Patta', or explain what mandatory fields mean. Which form are you filling?"
    },
    checklist: {
      title: "AI Document Checklist",
      tagline: "Odisha e-District Requirements List",
      intro: "Welcome! I am your **AI Document Checklist** assistant. Tell me which Odisha One or e-District service you are applying for, and I will list exactly which certificates, affidavits, and size specs you need."
    },
    eligibility: {
      title: "AI Eligibility Checker",
      tagline: "Welfare Scheme & Pension Validator",
      intro: "Hello! I am your **AI Eligibility Checker**. Provide your basic details (age, household income, category, residency) and I'll analyze if you meet the state eligibility rules for pensions, laptop distribution, or scholarships."
    },
    recommendation: {
      title: "AI Service Recommendation",
      tagline: "Profile-Based Scheme Finder",
      intro: "Namaskar! I am your **Service Recommendation Engine**. Based on your profile coordinates, I am scanning state-wide schemes. Tell me a bit about your current profession or educational level to optimize matching."
    }
  };

  const config = assistantConfig[assistantType] || assistantConfig.citizen;

  // Reset messages when assistant type changes
  useEffect(() => {
    setMessages([
      {
        role: 'assistant',
        content: config.intro
      }
    ]);
  }, [assistantType]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!isOpen) return null;

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMessage }],
          userProfile,
          assistantType
        })
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: "I apologize, but I had trouble reaching the AI server. Please verify your internet connection or check your **GEMINI_API_KEY** setup."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = {
    citizen: [
      "Income certificate document checklist",
      "Madhubabu pension eligibility rules",
      "Steps to apply for driving license"
    ],
    student: [
      "Odisha state scholarship dates",
      "What is SAMS Odisha admission process?",
      "Free laptop scheme requirements"
    ],
    form_guide: [
      "What does 'RoR / Patta' mean?",
      "How to fill 'hal and sabik' fields?",
      "List of mandatory fields for OBC certificate"
    ],
    checklist: [
      "Checklist for Residence Certificate",
      "Required proofs for Pension MBPY",
      "Do I need physical signature for e-District?"
    ],
    eligibility: [
      "Am I eligible for Gopabandhu scholarship?",
      "Is family income below 2.5 LPA mandatory?",
      "Old age pension age rules"
    ],
    recommendation: [
      "Recommend schemes for SC student",
      "Best certificates for job seekers",
      "Top citizen tools available"
    ]
  };

  const activePrompts = quickPrompts[assistantType] || quickPrompts.citizen;

  return (
    <div className="fixed inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl z-50 flex flex-col font-sans border-l border-gray-200">
      
      {/* Header bar */}
      <div className="bg-blue-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-yellow-400 text-blue-950 p-1.5 rounded-lg">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black">{config.title}</h3>
            <p className="text-[10px] text-yellow-300 font-semibold">{config.tagline} &bull; Text Mode Only</p>
          </div>
        </div>
        
        <button
          onClick={onClose}
          className="p-1 hover:bg-blue-800 rounded-full cursor-pointer transition text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Advisory Notice */}
      <div className="bg-amber-50 p-2.5 border-b border-amber-100 flex items-start space-x-1.5 text-[10px] text-amber-900 font-bold leading-normal">
        <Info className="w-4 h-4 text-amber-600 shrink-0" />
        <span>Independent companion platform. Not affiliated with, endorsed by, or operated by any government department.</span>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl p-3.5 text-xs shadow-sm font-medium leading-relaxed ${
                m.role === 'user'
                  ? 'bg-blue-900 text-white rounded-br-none'
                  : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none whitespace-pre-wrap'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-100 rounded-2xl p-3.5 text-xs text-gray-500 font-bold flex items-center space-x-2">
              <Loader2 className="w-4 h-4 animate-spin text-blue-900" />
              <span>Form Assistant is writing response...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef}></div>
      </div>

      {/* Quick suggest prompts */}
      <div className="p-2 border-t border-gray-100 flex gap-1.5 overflow-x-auto bg-white shrink-0">
        {activePrompts.map((pText, i) => (
          <button
            key={i}
            onClick={() => setInput(pText)}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-black py-1.5 px-3 rounded-full whitespace-nowrap cursor-pointer transition"
          >
            {pText}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div className="p-3 border-t border-gray-100 flex items-center space-x-2 bg-white shrink-0">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type your message here..."
          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl py-2 px-3.5 text-xs focus:outline-none focus:border-blue-900 font-semibold"
        />

        <button
          onClick={handleSend}
          className="p-2.5 bg-blue-900 text-white rounded-xl hover:bg-blue-950 transition cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
