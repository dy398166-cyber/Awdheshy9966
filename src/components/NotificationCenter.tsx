import { X, Bell, Trash, Megaphone, Calendar, AlertTriangle, ShieldCheck } from 'lucide-react';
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
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 max-w-sm w-full bg-white shadow-2xl z-50 flex flex-col font-sans border-l border-gray-200">
      
      {/* Header bar */}
      <div className="bg-blue-900 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Bell className="w-5 h-5 text-yellow-300 animate-bounce" />
          <h3 className="text-sm font-black">Notification Hub</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-blue-800 rounded-full cursor-pointer text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Clear all action */}
      <div className="p-2.5 bg-gray-50 border-b border-gray-200 flex justify-between items-center text-xs">
        <span className="font-bold text-gray-500">
          {notifications.length} notifications found
        </span>
        {notifications.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-red-600 font-extrabold hover:underline cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Notifications list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 bg-gray-50">
        {notifications.length > 0 ? (
          notifications.map((notif) => {
            const isUnread = !notif.read;
            return (
              <div
                key={notif.id}
                onClick={() => onMarkAsRead(notif.id)}
                className={`p-3.5 rounded-xl border transition cursor-pointer flex items-start space-x-3 bg-white shadow-sm hover:border-blue-950 ${
                  isUnread ? 'border-blue-200 bg-blue-50/50' : 'border-gray-100'
                }`}
              >
                {/* Type icon selector */}
                <div className="mt-0.5 shrink-0">
                  {notif.type === 'announcement' ? (
                    <Megaphone className="w-4 h-4 text-yellow-600" />
                  ) : notif.type === 'expiry' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-600 animate-pulse" />
                  ) : (
                    <ShieldCheck className="w-4 h-4 text-blue-950" />
                  )}
                </div>

                <div className="flex-1 space-y-0.5">
                  <div className="flex justify-between items-center">
                    <h5 className="text-xs font-extrabold text-blue-950 leading-tight">
                      {notif.title}
                    </h5>
                    {isUnread && (
                      <span className="w-1.5 h-1.5 bg-blue-900 rounded-full shrink-0"></span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-500 font-medium leading-relaxed">
                    {notif.message}
                  </p>
                  <p className="text-[9px] text-gray-400 font-bold">
                    {notif.createdAt.split('T')[0]}
                  </p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center space-y-2">
            <Bell className="w-8 h-8 text-gray-300 mx-auto" />
            <p className="text-xs text-gray-400 font-bold">You are fully up to date!</p>
          </div>
        )}
      </div>

    </div>
  );
}
