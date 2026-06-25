import { useState, useRef, useEffect } from 'react';
import { X, Sparkles, Send, Mic, MicOff, Info, HelpCircle, Loader2 } from 'lucide-react';
import { UserProfile } from '../types';

interface AIChatAssistantProps {
  userProfile: UserProfile;
  isOpen: boolean;
  onClose: () => void;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function AIChatAssistant({ userProfile, isOpen, onClose }: AIChatAssistantProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hello! I am your **Smart Form Assistant**. I can help you with: \n\n1. Required documents for Caste, Residence, or Income certificates. \n2. Eligibility requirements for State Scholarships and pensions.\n3. Dynamic suggestions to complete your form drafts.\n\nHow can I guide you today?"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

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
          userProfile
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
          content: "I apologize, but I had trouble reaching the AI brain. Please ensure your **GEMINI_API_KEY** is configured correctly in your project settings, or check your internet connection."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Simulated Speech-to-Text input
  const handleToggleListening = () => {
    if (isListening) {
      setIsListening(false);
    } else {
      setIsListening(true);
      setInput('Listening...');
      setTimeout(() => {
        setInput('What are the documents needed for an Income Certificate?');
        setIsListening(false);
      }, 2000);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl z-50 flex flex-col font-sans border-l border-gray-200">
      
      {/* Header bar */}
      <div className="bg-blue-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-yellow-400 text-blue-950 p-1 rounded-lg">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black">Smart Form AI Guide</h3>
            <p className="text-[10px] text-yellow-300 font-semibold">Citizen Chatbot &bull; Text Only Mode</p>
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
      <div className="bg-amber-50 p-2.5 border-b border-amber-100 flex items-center space-x-1.5 text-[10px] text-amber-900 font-semibold">
        <Info className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        <span>Independent assistant. Not affiliated with any official government portal.</span>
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
              <span>Analyzing certificate rules...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef}></div>
      </div>

      {/* Quick suggest prompts */}
      <div className="p-2 border-t border-gray-100 flex gap-1.5 overflow-x-auto bg-white">
        <button
          onClick={() => setInput('What documents are required for caste certificate?')}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-bold py-1 px-2.5 rounded-full whitespace-nowrap cursor-pointer"
        >
          Caste Certificate Docs
        </button>
        <button
          onClick={() => setInput('Who is eligible for Post-Matric Scholarship?')}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-bold py-1 px-2.5 rounded-full whitespace-nowrap cursor-pointer"
        >
          Scholarship Eligibility
        </button>
        <button
          onClick={() => setInput('FAQ on Pension Services')}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-[10px] font-bold py-1 px-2.5 rounded-full whitespace-nowrap cursor-pointer"
        >
          Pension Help
        </button>
      </div>

      {/* Input row */}
      <div className="p-3 border-t border-gray-100 flex items-center space-x-2 bg-white">
        {/* Optional Speech-to-Text helper */}
        <button
          onClick={handleToggleListening}
          className={`p-2 rounded-xl border transition cursor-pointer ${
            isListening ? 'bg-red-50 text-red-600 border-red-200 animate-pulse' : 'bg-gray-50 hover:bg-gray-100 text-gray-400'
          }`}
          title="Simulate Speech Input (Text Output only)"
        >
          {isListening ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
        </button>

        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask form checklist, FAQs..."
          className="flex-1 bg-gray-50 border border-gray-200 rounded-xl py-2 px-3.5 text-xs focus:outline-none focus:border-blue-900 font-semibold"
        />

        <button
          onClick={handleSend}
          className="p-2 bg-blue-900 text-white rounded-xl hover:bg-blue-950 transition cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
