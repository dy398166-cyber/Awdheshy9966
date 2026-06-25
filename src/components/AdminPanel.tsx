import React, { useState } from 'react';
import { Shield, Plus, Megaphone, MessageSquare, BarChart3, Users, CheckCircle, Clock, Trash2 } from 'lucide-react';
import { SupportTicket, Announcement } from '../types';

interface AdminPanelProps {
  tickets: SupportTicket[];
  announcements: Announcement[];
  onCreateAnnouncement: (title: string, content: string) => void;
  onAdminReplyTicket: (ticketId: string, reply: string, resolve: boolean) => void;
  onClose: () => void;
}

export default function AdminPanel({
  tickets,
  announcements,
  onCreateAnnouncement,
  onAdminReplyTicket,
  onClose
}: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'stats' | 'announcements' | 'tickets'>('stats');

  // Announcement creator states
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // Ticket replying states
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  const handlePostAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;

    onCreateAnnouncement(annTitle, annContent);
    setAnnTitle('');
    setAnnContent('');
    setStatusMsg('Global announcement dispatched to all citizen feeds successfully!');
    setTimeout(() => setStatusMsg(''), 4500);
  };

  const handleSendAdminReply = (resolve: boolean) => {
    if (!selectedTicketId || !replyText.trim()) return;
    onAdminReplyTicket(selectedTicketId, replyText.trim(), resolve);
    setReplyText('');
  };

  const openTickets = tickets.filter(t => t.status !== 'Resolved');
  const resolvedTickets = tickets.filter(t => t.status === 'Resolved');
  const selectedTicketObj = tickets.find(t => t.id === selectedTicketId);

  return (
    <div className="fixed inset-0 bg-gray-50 z-50 flex flex-col font-sans overflow-y-auto">
      
      {/* Top Admin Bar */}
      <div className="bg-blue-950 text-white p-4 shadow flex justify-between items-center shrink-0">
        <div className="flex items-center space-x-2">
          <Shield className="w-5 h-5 text-yellow-400" />
          <div>
            <h3 className="text-sm font-black">Admin Management Panel</h3>
            <p className="text-[10px] text-gray-400">Manage Citizen Tickets & bulletins</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="py-1 px-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg cursor-pointer"
        >
          Exit Admin Mode
        </button>
      </div>

      {/* Admin Tab buttons */}
      <div className="p-3 bg-white border-b border-gray-200 flex gap-2 overflow-x-auto shrink-0">
        <button
          onClick={() => { setActiveSubTab('stats'); setSelectedTicketId(null); }}
          className={`py-1.5 px-4 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center space-x-1 ${
            activeSubTab === 'stats' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Usage Statistics</span>
        </button>

        <button
          onClick={() => { setActiveSubTab('announcements'); setSelectedTicketId(null); }}
          className={`py-1.5 px-4 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center space-x-1 ${
            activeSubTab === 'announcements' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          <span>Announcements ({announcements.length})</span>
        </button>

        <button
          onClick={() => { setActiveSubTab('tickets'); setSelectedTicketId(null); }}
          className={`py-1.5 px-4 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center space-x-1 ${
            activeSubTab === 'tickets' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>User Tickets ({openTickets.length} Open)</span>
        </button>
      </div>

      {/* Main Admin Contents */}
      <div className="flex-1 p-4 max-w-4xl mx-auto w-full space-y-6">

        {/* ---------------------------------------------------------------------
            SUB-TAB: STATS
            ----------------------------------------------------------------------- */}
        {activeSubTab === 'stats' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center text-xs font-semibold">
              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
                <Users className="w-6 h-6 text-blue-900 mx-auto" />
                <p className="text-2xl font-black text-gray-900">482</p>
                <p className="text-[10px] text-gray-400 font-bold">Active Citizens</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
                <Shield className="w-6 h-6 text-yellow-600 mx-auto" />
                <p className="text-2xl font-black text-gray-900">1,942</p>
                <p className="text-[10px] text-gray-400 font-bold">Documents Vaulted</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
                <Clock className="w-6 h-6 text-emerald-600 mx-auto" />
                <p className="text-2xl font-black text-gray-900">38</p>
                <p className="text-[10px] text-gray-400 font-bold">Applications Tracked</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-1">
                <MessageSquare className="w-6 h-6 text-purple-600 mx-auto" />
                <p className="text-2xl font-black text-gray-900">{openTickets.length}</p>
                <p className="text-[10px] text-gray-400 font-bold">Open Help Tickets</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
              <h4 className="text-xs font-bold text-gray-950 uppercase mb-3">Recent Platform Audit Log</h4>
              <div className="space-y-2 text-xs font-semibold">
                <div className="p-3 bg-gray-50 rounded-xl flex justify-between items-center">
                  <span>System Auto Edge detection calibrated</span>
                  <span className="text-[10px] text-gray-400">Just Now</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl flex justify-between items-center">
                  <span>Gemini Model Chat endpoint: HEALTHY (100% success)</span>
                  <span className="text-[10px] text-gray-400">10 mins ago</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl flex justify-between items-center">
                  <span>New Admin Session authorized for: demo_admin_id</span>
                  <span className="text-[10px] text-gray-400">30 mins ago</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------------
            SUB-TAB: BULLETINS & ANNOUNCEMENTS
            ----------------------------------------------------------------------- */}
        {activeSubTab === 'announcements' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Creator form */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
                <Plus className="w-4 h-4 text-blue-900 mr-1.5" />
                Dispatch New Bulletin Alert
              </h3>

              {statusMsg && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold rounded">
                  {statusMsg}
                </div>
              )}

              <form onSubmit={handlePostAnnouncement} className="space-y-3 text-xs font-semibold pt-1">
                <div>
                  <label className="text-gray-500">Announcement Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. State Scholarship Deadline Extended"
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    className="mt-1 w-full bg-white border border-gray-200 p-2.5 rounded-lg"
                  />
                </div>

                <div>
                  <label className="text-gray-500">Detailed Message Contents</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Provide full description of the announcement..."
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    className="mt-1 w-full bg-white border border-gray-200 p-2.5 rounded-lg"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-blue-900 hover:bg-blue-950 text-white font-extrabold rounded-lg shadow cursor-pointer text-center"
                >
                  Post Global Announcement
                </button>
              </form>
            </div>

            {/* List bulletins */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
              <h4 className="text-xs font-bold text-gray-950 uppercase tracking-wide">
                Live Bulletins List
              </h4>

              <div className="space-y-3">
                {announcements.map(ann => (
                  <div key={ann.id} className="p-3.5 border border-gray-150 bg-gray-50 rounded-xl space-y-1 text-xs">
                    <div className="flex justify-between items-center">
                      <p className="font-extrabold text-blue-950">{ann.title}</p>
                      <span className="text-[9px] text-gray-400">{ann.date}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-medium">{ann.content}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ---------------------------------------------------------------------
            SUB-TAB: MANAGE USER TICKETS
            ----------------------------------------------------------------------- */}
        {activeSubTab === 'tickets' && !selectedTicketId && (
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-blue-950">Inbound citizen tickets</h3>

            <div className="space-y-3">
              {tickets.length > 0 ? (
                tickets.map(t => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTicketId(t.id)}
                    className="p-3.5 border border-gray-150 rounded-xl bg-gray-50/50 flex justify-between items-center cursor-pointer hover:border-blue-900 transition text-xs"
                  >
                    <div>
                      <p className="font-extrabold text-blue-950">{t.subject}</p>
                      <p className="text-[10px] text-gray-400 font-bold">
                        Submitted by: {t.userName} ({t.userEmail}) &bull; Date: {t.createdAt.split('T')[0]}
                      </p>
                    </div>

                    <span className={`px-2 py-0.5 text-[9px] font-black rounded-full border ${
                      t.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                    }`}>
                      {t.status}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-gray-500 text-center py-6">No user support tickets logged currently.</p>
              )}
            </div>
          </div>
        )}

        {/* Ticket Replying Panel */}
        {activeSubTab === 'tickets' && selectedTicketId && selectedTicketObj && (
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <div>
                <p className="text-[10px] font-bold text-gray-400">Citizen: {selectedTicketObj.userName} ({selectedTicketObj.userEmail})</p>
                <h4 className="text-sm font-extrabold text-blue-950 mt-0.5">{selectedTicketObj.subject}</h4>
              </div>
              <button
                onClick={() => setSelectedTicketId(null)}
                className="text-xs font-bold text-gray-500 hover:text-blue-950 cursor-pointer"
              >
                Back to Inbox
              </button>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-xl border text-xs font-semibold">
              <p className="text-[9px] uppercase text-gray-400">Inquiry message:</p>
              <p className="mt-1 leading-relaxed text-gray-700 font-medium italic">"{selectedTicketObj.message}"</p>
            </div>

            {/* Replies log */}
            <div className="space-y-3">
              <h5 className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Conversation Log</h5>
              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {selectedTicketObj.replies && selectedTicketObj.replies.map(rep => (
                  <div
                    key={rep.id}
                    className={`flex ${rep.sender === 'support' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`p-3 rounded-xl max-w-[85%] text-xs font-semibold ${
                      rep.sender === 'support'
                        ? 'bg-blue-950 text-white rounded-br-none'
                        : 'bg-gray-100 text-gray-800 rounded-bl-none'
                    }`}>
                      <p className="text-[9px] uppercase font-bold opacity-75">{rep.sender === 'support' ? 'Support Desk Officer' : 'Citizen'}</p>
                      <p className="mt-0.5 leading-relaxed font-medium">{rep.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Admin input replying */}
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <input
                type="text"
                placeholder="Type official reply text..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 py-2.5 px-3 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-950"
              />

              <div className="flex gap-2 text-xs">
                <button
                  onClick={() => handleSendAdminReply(false)}
                  className="flex-1 py-2 bg-blue-900 hover:bg-blue-950 text-white font-extrabold rounded-lg cursor-pointer text-center"
                >
                  Send Reply & Keep Open
                </button>
                <button
                  onClick={() => handleSendAdminReply(true)}
                  className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg cursor-pointer text-center"
                >
                  Send Reply & Mark Resolved
                </button>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
