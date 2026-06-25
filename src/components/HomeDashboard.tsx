import { useState } from 'react';
import { 
  Search, ArrowRight, Sparkles, FolderOpen, ClipboardList, 
  CheckCircle2, ChevronRight, AlertCircle, Bookmark, Megaphone, 
  Plus, Clock, GraduationCap, Briefcase, Bell, User, Settings, ShieldCheck 
} from 'lucide-react';
import { UserProfile, ServiceDetail, Announcement, ApplicationTrack } from '../types';
import { SERVICES } from '../data/services';
import { TRANSLATIONS } from '../data/translations';

interface HomeDashboardProps {
  userProfile: UserProfile;
  announcements: Announcement[];
  applications: ApplicationTrack[];
  documentsCount: number;
  draftsCount: number;
  favoritesList: string[];
  onNavigateToTab: (tab: string) => void;
  onSelectService: (service: ServiceDetail) => void;
  onToggleAIChat: (assistantType?: string) => void;
  onOpenNotifications: () => void;
}

export default function HomeDashboard({
  userProfile,
  announcements,
  applications,
  documentsCount,
  draftsCount,
  favoritesList,
  onNavigateToTab,
  onSelectService,
  onToggleAIChat,
  onOpenNotifications
}: HomeDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const lang = userProfile.language || 'en';
  const t = TRANSLATIONS[lang];

  // Filtered popular services
  const popularServices = SERVICES.filter(s => 
    s.id === 'income-cert' || s.id === 'residence-cert' || s.id === 'odisha-one' || s.id === 'pension-services'
  );

  const filteredServicesBySearch = SERVICES.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const favoriteServices = SERVICES.filter(s => favoritesList.includes(s.id));

  // Profile missing items advice
  const getProfileAdvice = () => {
    const missing = [];
    if (!userProfile.mobileNumber) missing.push('Mobile Number');
    if (!userProfile.address) missing.push('Full Address');
    if (!userProfile.district) missing.push('District');
    if (!userProfile.dob) missing.push('Date of Birth');
    if (!userProfile.gender) missing.push('Gender');
    if (!userProfile.occupation) missing.push('Occupation');
    return missing;
  };

  const missingFields = getProfileAdvice();

  // 9 Core Modules on Dashboard
  const dashboardModules = [
    {
      id: 'citizen-services',
      title: lang === 'or' ? 'ନାଗରିକ ସେବା' : lang === 'hi' ? 'नागरिक सेवाएं' : 'Citizen Services',
      desc: lang === 'or' ? 'ଆୟ, ବାସସ୍ଥାନ ଓ ଜାତି ପ୍ରମାଣପତ୍ର' : lang === 'hi' ? 'आय, निवास और जाति प्रमाण पत्र' : 'Income, Residence, Caste certificates',
      icon: ClipboardList,
      color: 'bg-blue-50 text-blue-900 border-blue-100 hover:border-blue-300',
      action: () => { onNavigateToTab('home'); }
    },
    {
      id: 'student-hub',
      title: lang === 'or' ? 'ଛାତ୍ର ସେବା ହବ୍' : lang === 'hi' ? 'छात्र सेवा हब' : 'Student Service Hub',
      desc: lang === 'or' ? 'ଛାତ୍ରବୃତ୍ତି, ଆଡମିଶନ ଓ ଶିକ୍ଷା ଆଲର୍ଟ' : lang === 'hi' ? 'छात्रवृत्ति, प्रवेश और शिक्षा अलर्ट' : 'Scholarships, Admissions, and Alerts',
      icon: GraduationCap,
      color: 'bg-indigo-50 text-indigo-900 border-indigo-100 hover:border-indigo-300',
      action: () => { onNavigateToTab('student'); }
    },
    {
      id: 'employment',
      title: lang === 'or' ? 'ନିଯୁକ୍ତି ସେକ୍ସନ' : lang === 'hi' ? 'रोजगार अनुभाग' : 'Employment Section',
      desc: lang === 'or' ? 'ସରକାରୀ ଚାକିରି, ରେଜ୍ୟୁମେ ଓ ଇଣ୍ଟରଭ୍ୟୁ' : lang === 'hi' ? 'सरकारी नौकरियां, रेज्यूमे और इंटरव्यू' : 'Government/Private Jobs & Resumes',
      icon: Briefcase,
      color: 'bg-amber-50 text-amber-900 border-amber-100 hover:border-amber-300',
      action: () => { onNavigateToTab('student'); }
    },
    {
      id: 'ai-guide',
      title: lang === 'or' ? 'AI ଫର୍ମ ଗାଇଡ୍' : lang === 'hi' ? 'AI फॉर्म गाइड' : 'AI Form Guide',
      desc: lang === 'or' ? 'ଏଆଇ ଦ୍ୱାରା ଯୋଗ୍ୟତା ଓ ଦଲିଲ ଯାଞ୍ଚ' : lang === 'hi' ? 'एआई द्वारा पात्रता और दस्तावेज़ जाँच' : 'Eligibility & documents checking',
      icon: Sparkles,
      color: 'bg-yellow-50 text-yellow-900 border-yellow-100 hover:border-yellow-300',
      action: () => { onToggleAIChat('form_guide'); }
    },
    {
      id: 'vault',
      title: lang === 'or' ? 'ଦଲିଲ ଭଲ୍ଟ' : lang === 'hi' ? 'दस्तावेज़ तिजोरी' : 'Document Vault',
      desc: lang === 'or' ? 'ସ୍କାନର୍ ଓ ପିଡିଏଫ୍ ଟୁଲକିଟ୍ ସହିତ' : lang === 'hi' ? 'स्कैनर और पीडीएफ टूलकिट के साथ' : 'Secure document vault & PDF toolkit',
      icon: FolderOpen,
      color: 'bg-emerald-50 text-emerald-900 border-emerald-100 hover:border-emerald-300',
      action: () => { onNavigateToTab('documents'); }
    },
    {
      id: 'tracker',
      title: lang === 'or' ? 'ଆପ୍ଲିକେସନ୍ ଟ୍ରାକର୍' : lang === 'hi' ? 'आवेदन ट्रैकर' : 'Application Tracker',
      desc: lang === 'or' ? 'ଆପଣଙ୍କ ଆବେଦନ ସ୍ଥିତି ଟ୍ରାକ୍ କରନ୍ତୁ' : lang === 'hi' ? 'अपनी आवेदन स्थिति को ट्रैक करें' : 'Track your application statuses',
      icon: Clock,
      color: 'bg-teal-50 text-teal-900 border-teal-100 hover:border-teal-300',
      action: () => { onNavigateToTab('tracker'); }
    },
    {
      id: 'notifications',
      title: lang === 'or' ? 'ନୋଟିଫିକେସନ୍' : lang === 'hi' ? 'सूचनाएं' : 'Notifications',
      desc: lang === 'or' ? 'ନୂତନ ଚାକିରି ଓ ଛାତ୍ରବୃତ୍ତି ଆଲର୍ଟ' : lang === 'hi' ? 'नई नौकरी और छात्रवृत्ति अलर्ट' : 'Scholarships and Job notifications',
      icon: Bell,
      color: 'bg-rose-50 text-rose-900 border-rose-100 hover:border-rose-300',
      action: () => { onOpenNotifications(); }
    },
    {
      id: 'profile',
      title: lang === 'or' ? 'ପ୍ରୋଫାଇଲ୍' : lang === 'hi' ? 'प्रोफ़ाइल' : 'Profile',
      desc: lang === 'or' ? 'ସୂଚନା ଏବଂ କ୍ୟୁଆର୍ କାର୍ଡ' : lang === 'hi' ? 'विवरण और क्यूआर कार्ड' : 'Personal information & QR card',
      icon: User,
      color: 'bg-purple-50 text-purple-900 border-purple-100 hover:border-purple-300',
      action: () => { onNavigateToTab('profile'); }
    },
    {
      id: 'settings',
      title: lang === 'or' ? 'ସେଟିଂସ' : lang === 'hi' ? 'सेटिंग्स' : 'Settings',
      desc: lang === 'or' ? 'ଭାଷା ବଦଳାନ୍ତୁ ଏବଂ ଅଫଲାଇନ୍ ମୋଡ୍' : lang === 'hi' ? 'भाषा बदलें और ऑफलाइन मोड' : 'Languages & Offline modes',
      icon: Settings,
      color: 'bg-gray-50 text-gray-900 border-gray-100 hover:border-gray-300',
      action: () => { onNavigateToTab('profile'); }
    }
  ];

  return (
    <div className="pb-24 px-4 pt-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Hero Welcome banner */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-950 rounded-2xl p-6 text-white relative overflow-hidden shadow-md">
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-48 h-48 bg-blue-800 opacity-20 rounded-full"></div>
        <div className="absolute left-1/3 top-2 w-12 h-12 bg-yellow-400 opacity-10 rounded-full blur-xl"></div>
        
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-1.5 bg-blue-800 bg-opacity-60 text-yellow-300 text-xs px-3 py-1 rounded-full font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Citizen & Student Guide is Active</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">{t.welcome}, {userProfile.fullName || 'Citizen'}!</h2>
          <p className="text-sm text-blue-100 max-w-md">
            Your comprehensive independent companion for Odisha certificates, scholarships, and employment helpers.
          </p>
        </div>
      </div>

      {/* Global Announcements */}
      {announcements.length > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 rounded-r-xl p-4 flex items-start space-x-3 shadow-sm">
          <Megaphone className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Latest Announcement</span>
            <h4 className="text-sm font-bold text-gray-900">{announcements[0].title}</h4>
            <p className="text-xs text-gray-600 mt-0.5">{announcements[0].content}</p>
          </div>
          <span className="text-[10px] text-gray-400 font-semibold">{announcements[0].date}</span>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search government certificate, scholarship, or helper forms..."
          className="w-full bg-white border border-gray-200 py-3 pl-12 pr-4 rounded-xl text-sm focus:outline-none focus:border-blue-900 shadow-sm font-medium"
        />
        {searchQuery && (
          <div className="absolute left-0 right-0 top-14 bg-white border border-gray-200 rounded-xl shadow-lg z-50 p-2 max-h-60 overflow-y-auto">
            {filteredServicesBySearch.length > 0 ? (
              filteredServicesBySearch.map(s => (
                <div
                  key={s.id}
                  onClick={() => { onSelectService(s); setSearchQuery(''); }}
                  className="p-3 hover:bg-gray-50 rounded-lg cursor-pointer flex justify-between items-center"
                >
                  <div>
                    <h5 className="text-sm font-bold text-gray-900">{s.name}</h5>
                    <p className="text-xs text-gray-500">{s.category}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-blue-900" />
                </div>
              ))
            ) : (
              <p className="text-xs text-gray-500 p-3 text-center">No matching services found.</p>
            )}
          </div>
        )}
      </div>

      {/* 9 Main Dashboard Sections Grid */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-blue-950 uppercase tracking-wider">
          {lang === 'or' ? 'ମୁଖ୍ୟ ମେନ୍ୟୁ' : lang === 'hi' ? 'मुख्य मेनू' : 'Main Dashboard'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {dashboardModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.id}
                onClick={mod.action}
                className={`p-5 rounded-2xl border text-left flex flex-col justify-between transition cursor-pointer shadow-sm ${mod.color}`}
              >
                <div className="p-2.5 bg-white bg-opacity-80 rounded-xl w-10 h-10 flex items-center justify-center shadow-sm">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="mt-4">
                  <h4 className="text-sm font-extrabold tracking-tight">{mod.title}</h4>
                  <p className="text-[10px] opacity-80 mt-1 font-medium leading-normal">{mod.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ProfileCompleteness & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Profile Completion Indicator */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-extrabold text-blue-950">Profile Analysis</h3>
              <span className="text-xs font-bold text-yellow-600 bg-yellow-50 px-2.5 py-0.5 rounded-full">
                {userProfile.profileCompleteness}% Complete
              </span>
            </div>
            
            {/* Progress line */}
            <div className="w-full bg-gray-100 h-2.5 rounded-full mb-3">
              <div 
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  userProfile.profileCompleteness >= 80 ? 'bg-emerald-500' :
                  userProfile.profileCompleteness >= 50 ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${userProfile.profileCompleteness}%` }}
              ></div>
            </div>

            {missingFields.length > 0 ? (
              <div className="space-y-1">
                <p className="text-[11px] text-gray-500 font-medium">Missing fields detected:</p>
                <div className="max-h-20 overflow-y-auto pr-1 space-y-1">
                  {missingFields.slice(0, 2).map((field, idx) => (
                    <div key={idx} className="flex items-center text-[10px] text-amber-700 font-semibold bg-amber-50 px-2 py-1 rounded">
                      <AlertCircle className="w-3 h-3 mr-1 shrink-0" />
                      {field}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1.5 rounded-lg mt-2">
                <CheckCircle2 className="w-4 h-4 mr-1 shrink-0" />
                Profile is 100% Complete!
              </div>
            )}
          </div>

          <button
            onClick={() => onNavigateToTab('profile')}
            className="w-full text-center text-xs font-bold text-blue-900 mt-4 pt-3 border-t border-gray-100 hover:underline flex items-center justify-center space-x-1 cursor-pointer"
          >
            <span>Update Profile Details</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bento Stats */}
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm md:col-span-2 grid grid-cols-3 gap-2 text-center">
          
          <div className="flex flex-col justify-between p-3 rounded-xl bg-blue-50 border border-blue-100">
            <div>
              <FolderOpen className="w-6 h-6 text-blue-900 mx-auto mb-1" />
              <p className="text-2xl font-black text-blue-950">{documentsCount}</p>
              <p className="text-[10px] font-semibold text-gray-500">Document Vault</p>
            </div>
            <button
              onClick={() => onNavigateToTab('documents')}
              className="text-[10px] text-blue-900 font-extrabold mt-2 hover:underline cursor-pointer"
            >
              Manage
            </button>
          </div>

          <div className="flex flex-col justify-between p-3 rounded-xl bg-yellow-50 border border-yellow-100">
            <div>
              <ClipboardList className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
              <p className="text-2xl font-black text-yellow-950">{draftsCount}</p>
              <p className="text-[10px] font-semibold text-gray-500">Saved Drafts</p>
            </div>
            <button
              onClick={() => onNavigateToTab('home')}
              className="text-[10px] text-yellow-700 font-extrabold mt-2 hover:underline cursor-pointer"
            >
              Resume
            </button>
          </div>

          <div className="flex flex-col justify-between p-3 rounded-xl bg-gray-50 border border-gray-100">
            <div>
              <Clock className="w-6 h-6 text-gray-600 mx-auto mb-1" />
              <p className="text-2xl font-black text-gray-900">{applications.length}</p>
              <p className="text-[10px] font-semibold text-gray-500">Applications</p>
            </div>
            <button
              onClick={() => onNavigateToTab('tracker')}
              className="text-[10px] text-gray-700 font-extrabold mt-2 hover:underline cursor-pointer"
            >
              View Log
            </button>
          </div>

        </div>
      </div>

      {/* Odisha & Popular Services Section */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-extrabold text-blue-950">Popular Odisha One Services</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {popularServices.map(service => {
            const isFav = favoritesList.includes(service.id);
            return (
              <div
                key={service.id}
                className="bg-white p-4 rounded-2xl border border-gray-100 hover:border-blue-900 transition shadow-sm hover:shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-[9px] font-bold text-blue-900 bg-blue-50 px-2 py-0.5 rounded-full">
                      {service.category}
                    </span>
                    {isFav && <Bookmark className="w-4 h-4 text-yellow-500 fill-current" />}
                  </div>
                  <h4 className="text-sm font-bold text-gray-950 mb-1">{service.name}</h4>
                  <p className="text-xs text-gray-500 leading-relaxed mb-3 line-clamp-2">
                    {service.description}
                  </p>
                </div>
                
                <button
                  onClick={() => onSelectService(service)}
                  className="w-full flex items-center justify-center space-x-1 py-1.5 px-3 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold cursor-pointer transition"
                >
                  <span>Prepare Details</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Favorites services widget */}
      {favoriteServices.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-blue-950">Favorite Services</h3>
          <div className="flex flex-wrap gap-2">
            {favoriteServices.map(fav => (
              <button
                key={fav.id}
                onClick={() => onSelectService(fav)}
                className="inline-flex items-center space-x-2 bg-yellow-50 border border-yellow-200 text-yellow-950 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer hover:bg-yellow-100"
              >
                <Bookmark className="w-3.5 h-3.5 text-yellow-600 fill-current" />
                <span>{fav.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
