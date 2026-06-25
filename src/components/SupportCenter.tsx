import React, { useState } from 'react';
import { HelpCircle, MessageSquare, Plus, Save, ChevronDown, ChevronUp, CheckCircle, Clock, ShieldCheck, ArrowRight } from 'lucide-react';
import { SupportTicket, TicketReply } from '../types';

interface SupportCenterProps {
  tickets: SupportTicket[];
  onCreateTicket: (subject: string, message: string) => void;
  onAddReply: (ticketId: string, reply: string) => void;
}

export default function SupportCenter({ tickets, onCreateTicket, onAddReply }: SupportCenterProps) {
  const [activeTab, setActiveTab] = useState<'faq' | 'tickets' | 'contact'>('faq');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // New Ticket States
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketStatusMsg, setTicketStatusMsg] = useState('');

  // Ticket chat thread state
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const faqs = [
    {
      q: "Is this an official government application?",
      a: "No. Self Fill Forms is an independent citizen-helper platform. It acts as an offline preparation companion to organize documents, drafts, and eligibility checks, which are then used to manually complete state portal forms securely."
    },
    {
      q: "Does this application save my Aadhaar or private passwords?",
      a: "Absolutely not. To preserve zero-trust integrity, all sensitive credentials like Aadhaar card information remain local on your browser or in secure private Firebase Firestore silos. We never auto-submit forms, ensuring you review every input."
    },
    {
      q: "How does the Smart Form Assistant work?",
      a: "When you prepare to open a portal like the Odisha e-District certificate login, you can trigger 'Fill Smart Draft'. The assistant formats your saved profile data and offers rapid auto-fill suggestions. You then copy-paste or verify and fill values securely."
    },
    {
      q: "What should I do if a government link is broken?",
      a: "Digital links fluctuate under heavy loads. Check your network or click the 'Retry' button in our WebView center. You can also contact support or verify direct links using our browser bypass button."
    }
  ];

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject || !ticketMessage) return;

    onCreateTicket(ticketSubject, ticketMessage);
    setTicketSubject('');
    setTicketMessage('');
    setTicketStatusMsg('Ticket created successfully! Staff will respond within 24 hours.');
    setTimeout(() => setTicketStatusMsg(''), 4000);
  };

  const handleSendReply = () => {
    if (!selectedTicketId || !replyText.trim()) return;
    onAddReply(selectedTicketId, replyText.trim());
    setReplyText('');
  };

  const activeTicketObj = tickets.find(t => t.id === selectedTicketId);

  return (
    <div className="pb-24 pt-4 px-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Tab selectors */}
      <div className="flex bg-white rounded-xl p-1 border border-gray-200 shadow-sm overflow-x-auto">
        <button
          onClick={() => { setActiveTab('faq'); setSelectedTicketId(null); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeTab === 'faq' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Help FAQs</span>
        </button>

        <button
          onClick={() => { setActiveTab('tickets'); setSelectedTicketId(null); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeTab === 'tickets' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Support Tickets</span>
        </button>

        <button
          onClick={() => { setActiveTab('contact'); setSelectedTicketId(null); }}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeTab === 'contact' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Contact Kiosk</span>
        </button>
      </div>

      {/* -----------------------------------------------------------------------
          TAB: INTERACTIVE FAQS
          ----------------------------------------------------------------------- */}
      {activeTab === 'faq' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-blue-950">Help Frequently Asked Questions</h3>
          
          <div className="space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={idx} className="border border-gray-100 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full flex justify-between items-center p-4 bg-gray-50 hover:bg-gray-100 text-left cursor-pointer transition text-xs font-bold text-gray-950"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {isOpen && (
                    <div className="p-4 bg-white text-xs font-semibold leading-relaxed text-gray-600 border-t border-gray-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          TAB: SUPPORT TICKETS (MESSAGES)
          ----------------------------------------------------------------------- */}
      {activeTab === 'tickets' && !selectedTicketId && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Create New Ticket */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
                <Plus className="w-4 h-4 text-blue-900 mr-1.5" />
                Submit support ticket inquiry
              </h3>

              {ticketStatusMsg && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded">
                  {ticketStatusMsg}
                </div>
              )}

              <form onSubmit={handleCreateTicket} className="space-y-3 text-xs font-semibold pt-2">
                <div>
                  <label className="text-gray-500">Inquiry Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Income draft is missing gender option"
                    value={ticketSubject}
                    onChange={(e) => setTicketSubject(e.target.value)}
                    className="mt-1 w-full bg-white border border-gray-200 p-2.5 rounded-lg"
                  />
                </div>

                <div>
                  <label className="text-gray-500">Detailed Message / Problem</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe what help is needed..."
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    className="mt-1 w-full bg-white border border-gray-200 p-2.5 rounded-lg"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-blue-900 hover:bg-blue-950 text-white font-extrabold rounded-lg shadow cursor-pointer text-center"
                >
                  Create Support Ticket
                </button>
              </form>
            </div>
          </div>

          {/* Existing tickets list */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h4 className="text-xs font-bold text-gray-950 uppercase tracking-wide">
              Your Tickets
            </h4>

            <div className="space-y-3">
              {tickets.length > 0 ? (
                tickets.map(t => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicketId(t.id)}
                    className="p-3.5 border border-gray-100 rounded-xl hover:border-blue-900 transition cursor-pointer bg-gray-50/50 flex justify-between items-center"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-extrabold text-blue-950 line-clamp-1">{t.subject}</p>
                      <p className="text-[10px] text-gray-400 font-bold">Created: {t.createdAt.split('T')[0]}</p>
                    </div>

                    <span className={`px-2.5 py-0.5 text-[9px] font-black rounded-full border ${
                      t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      t.status === 'In Progress' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 space-y-2">
                  <Clock className="w-8 h-8 text-gray-300 mx-auto" />
                  <p className="text-xs text-gray-400 font-bold">No tickets logged.</p>
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* Ticket Reply Chat Thread View */}
      {selectedTicketId && activeTicketObj && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3">
            <div>
              <p className="text-[9px] font-bold text-blue-900 uppercase">Ticket ID: #{activeTicketObj.id.slice(0, 5)}</p>
              <h3 className="text-sm font-extrabold text-blue-950 mt-0.5">{activeTicketObj.subject}</h3>
            </div>
            <button
              onClick={() => setSelectedTicketId(null)}
              className="text-xs font-bold text-gray-500 hover:text-blue-950 cursor-pointer"
            >
              Back to Tickets
            </button>
          </div>

          <p className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg border italic font-medium">
            "{activeTicketObj.message}"
          </p>

          {/* Ticket Replies Thread */}
          <div className="space-y-3 pt-2">
            <h4 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Messages Log</h4>
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {activeTicketObj.replies && activeTicketObj.replies.map(r => (
                <div
                  key={r.id}
                  className={`flex ${r.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`p-3 rounded-xl max-w-[85%] text-xs font-semibold ${
                    r.sender === 'user' 
                      ? 'bg-blue-900 text-white rounded-br-none' 
                      : 'bg-yellow-50 border border-yellow-100 text-yellow-950 rounded-bl-none'
                  }`}>
                    <p className="text-[9px] uppercase font-bold opacity-75">{r.sender === 'user' ? 'You' : 'Officer Agent'}</p>
                    <p className="mt-0.5 leading-relaxed font-medium">{r.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reply input */}
          <div className="flex items-center space-x-2 pt-4 border-t border-gray-100">
            <input
              type="text"
              placeholder="Send message back to officer..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendReply()}
              className="flex-1 bg-gray-50 border border-gray-200 py-2 px-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-900"
            />
            <button
              onClick={handleSendReply}
              className="py-2 px-4 bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              Send
            </button>
          </div>

        </div>
      )}

      {/* -----------------------------------------------------------------------
          TAB: CONTACT / WHATSAPP KIOSK
          ----------------------------------------------------------------------- */}
      {activeTab === 'contact' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <h3 className="text-sm font-extrabold text-blue-950">Direct Contact Hub</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
            
            <div className="p-4 border border-emerald-100 bg-emerald-50 rounded-2xl space-y-2">
              <span className="text-[10px] font-black uppercase text-emerald-700 tracking-wide">Instant WhatsApp Help</span>
              <p className="text-xs text-emerald-950 leading-relaxed font-semibold">
                Initiate a fast WhatsApp chat with our verification desk to check your document status manually.
              </p>
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-xl transition shadow cursor-pointer mt-2"
              >
                <span>Launch WhatsApp Kiosk</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="p-4 border border-blue-100 bg-blue-50 rounded-2xl space-y-2">
              <span className="text-[10px] font-black uppercase text-blue-900 tracking-wide">Local Citizen Center</span>
              <p className="text-xs text-blue-950 leading-relaxed">
                Connect with local neighborhood citizen service facilitators to assist offline.
              </p>
              <div className="text-[10px] text-gray-500 font-bold space-y-0.5 mt-2">
                <p>Facilitator Address: Unit 8, Nayapalli, Bhubaneswar</p>
                <p>Support Hours: 10:00 AM to 05:00 PM</p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
