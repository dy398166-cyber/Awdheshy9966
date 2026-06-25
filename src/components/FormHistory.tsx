import React, { useState } from 'react';
import { ClipboardList, History, Bell, Calendar, Plus, Save, Trash2, ArrowUpRight, Search, ShieldCheck, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { AccessHistory, ApplicationTrack } from '../types';

interface FormHistoryProps {
  history: AccessHistory[];
  applications: ApplicationTrack[];
  onAddApplication: (app: Omit<ApplicationTrack, 'id' | 'updatedAt'>) => void;
  onDeleteApplication: (id: string) => void;
  onUpdateApplicationStatus: (id: string, status: ApplicationTrack['status']) => void;
}

export default function FormHistory({
  history,
  applications,
  onAddApplication,
  onDeleteApplication,
  onUpdateApplicationStatus
}: FormHistoryProps) {
  const [activeSubTab, setActiveSubTab] = useState<'tracker' | 'activity'>('tracker');
  const [appNumber, setAppNumber] = useState('');
  const [appServiceId, setAppServiceId] = useState('income-cert');
  const [appNotes, setAppNotes] = useState('');
  const [addStatus, setAddStatus] = useState('');

  const servicesList = [
    { id: 'income-cert', name: 'Income Certificate' },
    { id: 'residence-cert', name: 'Residence Certificate' },
    { id: 'caste-cert', name: 'Caste Certificate' },
    { id: 'scholarship-apply', name: 'State Scholarship' },
    { id: 'pension-services', name: 'Pension Scheme Benefit' }
  ];

  const handleAddTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appNumber) return;

    const selectedSvc = servicesList.find(s => s.id === appServiceId);

    onAddApplication({
      userId: 'current',
      applicationNumber: appNumber,
      serviceId: appServiceId,
      serviceName: selectedSvc ? selectedSvc.name : 'Other Service',
      notes: appNotes,
      status: 'Applied'
    });

    setAppNumber('');
    setAppNotes('');
    setAddStatus('Application added to Tracker successfully!');
    setTimeout(() => setAddStatus(''), 3000);
  };

  const getStatusColor = (status: ApplicationTrack['status']) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Under Processing':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Rejected':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="pb-24 pt-4 px-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Sub Tab Navigation */}
      <div className="flex bg-white rounded-xl p-1 border border-gray-200 shadow-sm overflow-x-auto">
        <button
          onClick={() => setActiveSubTab('tracker')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeSubTab === 'tracker' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <Bell className="w-4 h-4" />
          <span>Application Tracker</span>
        </button>

        <button
          onClick={() => setActiveSubTab('activity')}
          className={`flex-1 py-2 px-3 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer flex items-center justify-center space-x-1 ${
            activeSubTab === 'activity' ? 'bg-blue-900 text-white shadow-sm' : 'text-gray-500 hover:text-blue-900'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Access History</span>
        </button>
      </div>

      {/* -----------------------------------------------------------------------
          SUB-TAB: APPLICATION TRACKER
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'tracker' && (
        <div className="space-y-6">
          
          {/* Add application tracker card */}
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
              <Plus className="w-4 h-4 text-blue-900 mr-1.5" />
              Track New Application Number
            </h3>

            {addStatus && (
              <div className="p-2 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold rounded-lg text-center">
                {addStatus}
              </div>
            )}

            <form onSubmit={handleAddTrack} className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-semibold">
              <div>
                <label className="text-gray-500">Application Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ODISHA/2026/19482"
                  value={appNumber}
                  onChange={(e) => setAppNumber(e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="text-gray-500">Service Category</label>
                <select
                  value={appServiceId}
                  onChange={(e) => setAppServiceId(e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-medium"
                >
                  {servicesList.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-gray-500">Add Notes / Description</label>
                <input
                  type="text"
                  placeholder="e.g. Applied via kiosk in town"
                  value={appNotes}
                  onChange={(e) => setAppNotes(e.target.value)}
                  className="mt-1 w-full bg-white border border-gray-200 p-2 rounded-lg text-xs font-medium"
                />
              </div>

              <button
                type="submit"
                className="col-span-1 sm:col-span-3 py-2 px-4 bg-blue-900 hover:bg-blue-950 text-white font-extrabold rounded-xl text-xs cursor-pointer shadow mt-2 text-center"
              >
                Track Status & Log
              </button>
            </form>
          </div>

          {/* Applications list */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-gray-950 uppercase tracking-wide">
              Active Application Tracking
            </h4>

            {applications.length > 0 ? (
              applications.map(app => (
                <div
                  key={app.id}
                  className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm space-y-3 hover:border-blue-900 transition"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-extrabold text-blue-950">{app.serviceName}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">App No: <span className="font-bold text-gray-900">{app.applicationNumber}</span></p>
                    </div>
                    
                    <span className={`px-2.5 py-1 text-[10px] font-black rounded-full border ${getStatusColor(app.status)}`}>
                      {app.status}
                    </span>
                  </div>

                  {app.notes && (
                    <p className="text-xs text-gray-500 bg-gray-50 p-2.5 rounded-lg border">
                      <strong>Notes:</strong> {app.notes}
                    </p>
                  )}

                  {/* Actions to simulate status change easily for testing */}
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <div className="flex space-x-1 items-center">
                      <span className="text-[9px] text-gray-400 font-bold uppercase">Simulate Status:</span>
                      <select
                        value={app.status}
                        onChange={(e) => onUpdateApplicationStatus(app.id, e.target.value as any)}
                        className="bg-gray-100 p-1 rounded text-[10px] font-bold"
                      >
                        <option value="Applied">Applied</option>
                        <option value="Under Processing">Processing</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>

                    <button
                      onClick={() => onDeleteApplication(app.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                </div>
              ))
            ) : (
              <div className="bg-white p-12 text-center rounded-2xl border border-gray-100 shadow-sm space-y-3">
                <Clock className="w-12 h-12 text-gray-300 mx-auto" />
                <p className="text-xs text-gray-500 font-bold">No applications currently tracked. Add one above to begin.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* -----------------------------------------------------------------------
          SUB-TAB: ACCESS ACTIVITY HISTORY
          ----------------------------------------------------------------------- */}
      {activeSubTab === 'activity' && (
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
            <History className="w-5 h-5 text-blue-900 mr-2" />
            Recently Prepared / Opened Forms
          </h3>

          <div className="space-y-3">
            {history.length > 0 ? (
              history.map(item => (
                <div
                  key={item.id}
                  className="flex justify-between items-center p-3 border-b border-gray-100 last:border-none"
                >
                  <div className="space-y-0.5 text-xs">
                    <p className="font-extrabold text-gray-950">{item.serviceName}</p>
                    <p className="text-[10px] text-gray-400 font-medium">Opened on: {item.openedAt.split('T')[0]}</p>
                  </div>

                  <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                    item.isSubmitted 
                      ? 'bg-emerald-50 text-emerald-700' 
                      : 'bg-yellow-50 text-yellow-700'
                  }`}>
                    {item.isSubmitted ? 'Submitted' : 'Form Drafted'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500 text-center py-6">Your activity history is currently empty.</p>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
