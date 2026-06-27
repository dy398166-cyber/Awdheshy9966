import { Bell, HelpCircle, ShieldAlert, FileText } from 'lucide-react';
import { UserProfile } from '../types';

interface TopHeaderProps {
  userProfile: UserProfile;
  unreadNotifications: number;
  onNavigateToTab: (tab: string) => void;
  onOpenNotifications: () => void;
  onOpenSupport: () => void;
}

export default function TopHeader({
  userProfile,
  unreadNotifications,
  onNavigateToTab,
  onOpenNotifications,
  onOpenSupport
}: TopHeaderProps) {
  const completenessColor = 
    userProfile.profileCompleteness >= 80 ? 'bg-emerald-500' :
    userProfile.profileCompleteness >= 50 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <header className="sticky top-0 z-40 bg-slate-900 text-white shadow-md px-4 py-3 font-sans">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        
        {/* App Title & Tagline */}
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onNavigateToTab('home')}>
          <div className="bg-yellow-400 text-slate-900 p-1.5 rounded-xl font-bold shadow-sm">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white">Self Fill Forms</h1>
            <p className="text-[10px] text-yellow-300 font-semibold tracking-wide">Secure Private Service Portal</p>
          </div>
        </div>

        {/* Dynamic Actions */}
        <div className="flex items-center space-x-2">

          {/* Help Center */}
          <button
            onClick={onOpenSupport}
            title="Support Center"
            className="p-2 rounded-full hover:bg-slate-800 transition text-slate-100 cursor-pointer"
            id="btn-header-help"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* Notifications Trigger */}
          <button
            onClick={onOpenNotifications}
            title="Notification Center"
            className="relative p-2 rounded-full hover:bg-slate-800 transition text-slate-100 cursor-pointer"
            id="btn-header-bell"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
            )}
          </button>

          {/* Mini Profile Indicator */}
          <div
            onClick={() => onNavigateToTab('profile')}
            className="flex items-center space-x-2 pl-2 border-l border-slate-800 cursor-pointer hover:opacity-90"
            id="btn-header-profile"
          >
            <img
              src={userProfile.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${userProfile.uid}`}
              alt="Profile"
              className="w-8 h-8 rounded-full border border-yellow-400 object-cover"
            />
            <div className="hidden md:block text-left">
              <p className="text-xs font-bold leading-none">{userProfile.fullName.split(' ')[0]}</p>
              <div className="flex items-center space-x-1 mt-0.5">
                <div className="w-12 bg-slate-950 rounded-full h-1">
                  <div className={`h-1 rounded-full ${completenessColor}`} style={{ width: `${userProfile.profileCompleteness}%` }}></div>
                </div>
                <span className="text-[8px] font-semibold text-yellow-300">{userProfile.profileCompleteness}%</span>
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* Disclaimer Bar */}
      <div className="bg-slate-950 text-center py-1.5 px-2 mt-2 -mx-4 -mb-3 flex items-center justify-center space-x-1.5">
        <ShieldAlert className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
        <span className="text-[9px] font-semibold text-gray-300">
          Encrypted Secure Session Active &bull; All data compiled and locked in private profile storage.
        </span>
      </div>
    </header>
  );
}
