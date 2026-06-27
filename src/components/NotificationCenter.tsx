import { useState } from 'react';
import { X, Bell, Trash2, Megaphone, Calendar, AlertTriangle, ShieldCheck, Info, CheckCircle, Clock } from 'lucide-react';
import { NotificationItem } from '../types';

interface NotificationCenterProps {
  notifications: NotificationItem[];
  isOpen: boolean;
  onClose: () => void;
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationCenter({
  notifications,
  isOpen,
  onClose,
  onMarkAsRead,
  onClearAll
}: NotificationCenterProps) {
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(null);

  if (!isOpen) return null;

  // Auto-sort by newest first
  const sortedNotifications = [...notifications].sort((a, b) => {
    const timeA = new Date(a.createdAt || a.timestamp || 0).getTime();
    const timeB = new Date(b.createdAt || b.timestamp || 0).getTime();
    return timeB - timeA;
  });

  // Helper to format date/time nicely
  const formatDateTime = (isoString?: string) => {
    if (!isoString) return 'Just now';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return isoString;
      return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (e) {
      return isoString;
    }
  };

  // Helper to resolve notification type and icons
  const getNotificationConfig = (type?: string) => {
    const t = type?.toLowerCase() || 'info';
    switch (t) {
      case 'alert':
      case 'expiry':
        return {
          icon: AlertTriangle,
          colorClass: 'text-rose-600 bg-rose-50 border-rose-100',
          badgeClass: 'bg-rose-100 text-rose-800',
          label: 'Alert'
        };
      case 'success':
        return {
          icon: CheckCircle,
          colorClass: 'text-emerald-600 bg-emerald-50 border-emerald-100',
          badgeClass: 'bg-emerald-100 text-emerald-800',
          label: 'Success'
        };
      case 'update':
      case 'system':
        return {
          icon: ShieldCheck,
          colorClass: 'text-indigo-600 bg-indigo-50 border-indigo-100',
          badgeClass: 'bg-indigo-100 text-indigo-800',
          label: 'System Update'
        };
      case 'announcement':
        return {
          icon: Megaphone,
          colorClass: 'text-amber-600 bg-amber-50 border-amber-100',
          badgeClass: 'bg-amber-100 text-amber-800',
          label: 'Announcement'
        };
      case 'info':
      default:
        return {
          icon: Info,
          colorClass: 'text-blue-600 bg-blue-50 border-blue-100',
          badgeClass: 'bg-blue-100 text-blue-800',
          label: 'Information'
        };
    }
  };

  const handleNotificationClick = (notif: NotificationItem) => {
    onMarkAsRead(notif.id);
    setSelectedNotif(notif);
  };

  return (
    <div className="fixed inset-y-0 right-0 max-w-md w-full bg-slate-50 shadow-2xl z-50 flex flex-col font-sans border-l border-slate-200 animate-slide-in">
      
      {/* Header bar */}
      <div className="bg-slate-900 text-white p-4.5 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-2.5">
          <div className="p-1.5 bg-slate-800 rounded-lg">
            <Bell className="w-5 h-5 text-yellow-400 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black tracking-tight">Notification Hub</h3>
            <p className="text-[10px] text-slate-400 font-semibold">Real-time dynamic system updates</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-slate-800 rounded-lg cursor-pointer text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Clear all action */}
      <div className="px-4 py-3 bg-white border-b border-slate-150 flex justify-between items-center text-xs">
        <span className="font-extrabold text-slate-500">
          {notifications.length} {notifications.length === 1 ? 'Notification' : 'Notifications'}
        </span>
        {notifications.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-red-600 font-black hover:text-red-700 hover:underline cursor-pointer flex items-center space-x-1 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear All</span>
          </button>
        )}
      </div>

      {/* Notifications list feed container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        
        {/* Latest Notifications Section Header */}
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-black tracking-widest text-slate-400 uppercase">
            Latest Notifications
          </span>
          <span className="w-16 h-[1px] bg-slate-200 flex-1 ml-3"></span>
        </div>

        {sortedNotifications.length > 0 ? (
          <div className="space-y-3">
            {sortedNotifications.map((notif) => {
              const isUnread = notif.read === false || notif.isRead === false;
              const { icon: Icon, colorClass } = getNotificationConfig(notif.type);
              const notifTime = notif.createdAt || notif.timestamp;

              return (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex items-start space-x-3 bg-white shadow-xs hover:shadow-md hover:border-slate-400 ${
                    isUnread 
                      ? 'border-blue-200 bg-gradient-to-r from-blue-50/40 to-white ring-2 ring-blue-500/5' 
                      : 'border-slate-100 opacity-75 hover:opacity-100 bg-white'
                  }`}
                >
                  {/* Status Indicator Icon */}
                  <div className={`p-2 rounded-xl border shrink-0 ${colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h5 className={`text-xs leading-snug tracking-tight text-slate-900 ${
                        isUnread ? 'font-black' : 'font-bold'
                      }`}>
                        {notif.title}
                      </h5>
                      {isUnread && (
                        <span className="w-2.5 h-2.5 bg-blue-600 rounded-full shrink-0 shadow-xs animate-pulse mt-0.5" title="New notification"></span>
                      )}
                    </div>
                    
                    <p className="text-[11px] text-slate-500 font-medium leading-relaxed line-clamp-2">
                      {notif.message}
                    </p>

                    <div className="flex items-center space-x-1 pt-1 text-[9px] text-slate-400 font-bold">
                      <Clock className="w-3 h-3" />
                      <span>{formatDateTime(notifTime)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-16 text-center space-y-3 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs">
            <div className="p-3 bg-slate-50 rounded-full w-max mx-auto border border-slate-100">
              <Bell className="w-6 h-6 text-slate-300" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-black text-slate-700">Inbox is empty</p>
              <p className="text-[10px] text-slate-400 font-semibold">You have no system updates or alerts currently.</p>
            </div>
          </div>
        )}
      </div>

      {/* FULL DETAILS MODAL */}
      {selectedNotif && (() => {
        const { icon: ModalIcon, colorClass, badgeClass, label } = getNotificationConfig(selectedNotif.type);
        const selectedTime = selectedNotif.createdAt || selectedNotif.timestamp;

        return (
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-55 animate-fade-in">
            <div className="bg-white rounded-3xl shadow-2xl max-w-xs sm:max-w-sm w-full border border-slate-100 flex flex-col overflow-hidden animate-scale-up">
              
              {/* Modal Banner */}
              <div className="bg-slate-900 text-white p-5 flex items-start justify-between">
                <div className="space-y-1.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${badgeClass}`}>
                    {label}
                  </span>
                  <h4 className="text-sm font-black leading-tight">{selectedNotif.title}</h4>
                </div>
                <button
                  onClick={() => setSelectedNotif(null)}
                  className="p-1 hover:bg-slate-800 rounded-lg cursor-pointer text-slate-400 hover:text-white transition shrink-0 ml-4"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 space-y-4">
                <div className="flex items-start space-x-3.5">
                  <div className={`p-2.5 rounded-xl border shrink-0 ${colorClass}`}>
                    <ModalIcon className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block">Description</span>
                    <p className="text-xs text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
                      {selectedNotif.message}
                    </p>
                  </div>
                </div>

                {/* Additional Metadata */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-[10px]">
                  <div className="flex items-center space-x-1.5 text-slate-400 font-bold">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Received:</span>
                  </div>
                  <span className="text-slate-600 font-extrabold">{formatDateTime(selectedTime)}</span>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setSelectedNotif(null)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-black py-2.5 px-4 rounded-xl cursor-pointer shadow-xs transition"
                >
                  Acknowledge & Close
                </button>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
}
