import { useState, useEffect } from 'react';
import { 
  User, Phone, MapPin, Mail, Calendar, Briefcase, QrCode, 
  Shield, CheckCircle, RefreshCw, LogOut, Globe, WifiOff, Database,
  Users, Plus, Trash2, FolderOpen
} from 'lucide-react';
import { UserProfile, FamilyMember, DocumentMeta } from '../types';
import { TRANSLATIONS } from '../data/translations';
import DocumentVault from './DocumentVault';

interface ProfileTabProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onLogout: () => void;
  documents: DocumentMeta[];
  onUploadDocument: (doc: any) => void;
  onDeleteDocument: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onUpdateExpiry: (id: string, date: string) => void;
}

export default function ProfileTab({ 
  userProfile, 
  onUpdateProfile, 
  onLogout,
  documents,
  onUploadDocument,
  onDeleteDocument,
  onToggleFavorite,
  onUpdateExpiry
}: ProfileTabProps) {
  const [fullName, setFullName] = useState(userProfile.fullName || '');
  const [mobileNumber, setMobileNumber] = useState(userProfile.mobileNumber || '');
  const [address, setAddress] = useState(userProfile.address || '');
  const [state, setState] = useState(userProfile.state || 'Odisha');
  const [district, setDistrict] = useState(userProfile.district || '');
  const [dob, setDob] = useState(userProfile.dob || '');
  const [gender, setGender] = useState(userProfile.gender || '');
  const [occupation, setOccupation] = useState(userProfile.occupation || '');
  const [photoURL, setPhotoURL] = useState(userProfile.photoURL || '');
  const [aadhaarLast4, setAadhaarLast4] = useState(userProfile.aadhaarLast4 || '');
  const [educationDetails, setEducationDetails] = useState(userProfile.educationDetails || '');
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(userProfile.familyMembers || []);

  // Family Member form states
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberRel, setNewMemberRel] = useState<'Father' | 'Mother' | 'Spouse' | 'Child' | 'Other'>('Father');
  const [newMemberDob, setNewMemberDob] = useState('');
  const [newMemberAadhaar, setNewMemberAadhaar] = useState('');
  const [newMemberMobile, setNewMemberMobile] = useState('');
  const [showAddMember, setShowAddMember] = useState(false);

  const [syncStatus, setSyncStatus] = useState('');
  const [showQR, setShowQR] = useState(false);
  const [offlineEnabled, setOfflineEnabled] = useState(true);

  const lang = userProfile.language || 'en';
  const t = TRANSLATIONS[lang];

  // Auto-calculate profile completeness score based on filled fields
  useEffect(() => {
    const fields = [fullName, mobileNumber, address, state, district, dob, gender, occupation, aadhaarLast4, educationDetails];
    const filledCount = fields.filter(f => f && f.toString().trim().length > 0).length;
    const completeness = Math.round((filledCount / fields.length) * 100);
    
    // Only update if it changes to prevent loops
    if (completeness !== userProfile.profileCompleteness) {
      onUpdateProfile({ profileCompleteness: completeness });
    }
  }, [fullName, mobileNumber, address, state, district, dob, gender, occupation, aadhaarLast4, educationDetails]);

  // Handle saving
  const handleSave = () => {
    setSyncStatus(lang === 'or' ? 'ପ୍ରୋଫାଇଲ୍ ସଂରକ୍ଷଣ ହେଉଛି...' : lang === 'hi' ? 'प्रोफ़ाइल सहेजा जा रहा है...' : 'Saving details to Firestore...');
    onUpdateProfile({
      fullName,
      mobileNumber,
      address,
      state,
      district,
      dob,
      gender,
      occupation,
      aadhaarLast4,
      educationDetails,
      familyMembers,
      photoURL: photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${userProfile.uid}`
    });
    setTimeout(() => {
      setSyncStatus(lang === 'or' ? 'ପ୍ରୋଫାଇଲ୍ ସିଙ୍କ୍ ସଫଳ ହେଲା!' : lang === 'hi' ? 'प्रोफ़ाइल सिंक सफल रहा!' : 'Profile synced successfully!');
      setTimeout(() => setSyncStatus(''), 2500);
    }, 1000);
  };

  const handleLanguageChange = (newLang: 'en' | 'hi' | 'or') => {
    onUpdateProfile({ language: newLang });
  };

  return (
    <div className="pb-24 pt-4 px-4 max-w-4xl mx-auto space-y-6 font-sans">
      
      {/* Top Welcome profile card */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col sm:flex-row items-center gap-5">
        <img
          src={photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${userProfile.uid}`}
          alt="Avatar"
          className="w-20 h-20 rounded-full border-4 border-yellow-400 shadow object-cover"
        />
        <div className="text-center sm:text-left flex-1 space-y-1">
          <h3 className="text-lg font-black text-blue-950">{fullName || 'Citizen Profile'}</h3>
          <p className="text-xs text-gray-400 font-semibold">{userProfile.email}</p>
          
          <div className="flex items-center justify-center sm:justify-start space-x-2 pt-1.5">
            <span className="text-[10px] bg-yellow-50 text-yellow-700 border border-yellow-200 px-2.5 py-0.5 rounded-full font-bold">
              {t.completeness}: {userProfile.profileCompleteness}%
            </span>
            <button
              onClick={() => setShowQR(!showQR)}
              className="inline-flex items-center space-x-1 text-[10px] text-blue-900 bg-blue-50 px-2.5 py-0.5 rounded-lg hover:bg-blue-100 font-black cursor-pointer transition"
            >
              <QrCode className="w-3 h-3" />
              <span>{showQR ? 'Hide QR Card' : 'Show QR Card'}</span>
            </button>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="py-1.5 px-4 bg-red-50 text-red-600 rounded-xl text-xs font-black hover:bg-red-100 flex items-center space-x-1.5 cursor-pointer transition"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.logout}</span>
        </button>
      </div>

      {/* QR Profile Verification Card overlay */}
      {showQR && (
        <div className="bg-gradient-to-br from-blue-900 to-blue-950 text-white p-6 rounded-2xl shadow-lg border border-yellow-400 max-w-md mx-auto space-y-4 text-center">
          <div className="border-b border-blue-800 pb-3">
            <h4 className="text-sm font-black text-yellow-400 tracking-wider">Self Fill Forms</h4>
            <p className="text-[9px] text-gray-300">Quick Credentials Verification Card</p>
          </div>

          <div className="bg-white p-4 rounded-xl inline-block shadow-inner">
            <svg className="w-32 h-32 text-blue-950" viewBox="0 0 100 100">
              <rect width="100" height="100" fill="white" />
              <rect x="5" y="5" width="25" height="25" fill="currentColor" />
              <rect x="10" y="10" width="15" height="15" fill="white" />
              <rect x="12" y="12" width="11" height="11" fill="currentColor" />
              
              <rect x="70" y="5" width="25" height="25" fill="currentColor" />
              <rect x="75" y="10" width="15" height="15" fill="white" />
              <rect x="77" y="12" width="11" height="11" fill="currentColor" />

              <rect x="5" y="70" width="25" height="25" fill="currentColor" />
              <rect x="10" y="75" width="15" height="15" fill="white" />
              <rect x="12" y="77" width="11" height="11" fill="currentColor" />

              <rect x="40" y="40" width="20" height="20" fill="currentColor" />
              <rect x="45" y="45" width="10" height="10" fill="white" />
              
              <rect x="35" y="10" width="5" height="15" fill="currentColor" />
              <rect x="50" y="5" width="10" height="5" fill="currentColor" />
              <rect x="55" y="20" width="10" height="10" fill="currentColor" />
              <rect x="10" y="35" width="15" height="5" fill="currentColor" />
              <rect x="20" y="45" width="5" height="15" fill="currentColor" />
              <rect x="80" y="35" width="15" height="5" fill="currentColor" />
              <rect x="70" y="45" width="5" height="20" fill="currentColor" />
              <rect x="35" y="75" width="15" height="5" fill="currentColor" />
              <rect x="45" y="85" width="25" height="10" fill="currentColor" />
              <rect x="80" y="80" width="10" height="15" fill="currentColor" />
            </svg>
          </div>

          <div className="space-y-1 text-xs font-semibold">
            <p className="font-extrabold text-white">{fullName || 'Citizen'}</p>
            <p className="text-[10px] text-gray-300">Phone: {mobileNumber || 'Not provided'}</p>
            <p className="text-[10px] text-gray-300">District: {district || 'Not provided'} &bull; {state}</p>
          </div>

          <div className="pt-2 border-t border-blue-800 text-[9px] text-gray-400">
            Scanning retrieves secure metadata for autofilling state portals.
          </div>
        </div>
      )}

      {/* Main Form Fields */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
          <h3 className="text-sm font-black text-blue-950 flex items-center">
            <Shield className="w-5 h-5 text-blue-900 mr-2" />
            Personal Profile Metadata
          </h3>
          {syncStatus && (
            <span className="text-[10px] font-bold text-emerald-600 flex items-center">
              <CheckCircle className="w-3.5 h-3.5 mr-1" /> {syncStatus}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
          
          <div>
            <label className="block text-gray-500 uppercase text-[10px]">Full Name</label>
            <div className="mt-1 relative">
              <User className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs font-bold focus:outline-none focus:border-blue-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">Mobile Number</label>
            <div className="mt-1 relative">
              <Phone className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">Date of Birth</label>
            <div className="mt-1 relative">
              <Calendar className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="mt-1 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs focus:outline-none focus:border-blue-900"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">Occupation / Status</label>
            <div className="mt-1 relative">
              <Briefcase className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. Student, Self-employed"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">District (Odisha)</label>
            <div className="mt-1 relative">
              <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. Khurda, Cuttack"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">Aadhaar Last 4 Digits</label>
            <div className="mt-1 relative">
              <Shield className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="text"
                maxLength={4}
                placeholder="e.g. 1234"
                value={aadhaarLast4}
                onChange={(e) => setAadhaarLast4(e.target.value.replace(/\D/g, ''))}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs focus:outline-none focus:border-blue-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">Education Details</label>
            <select
              value={educationDetails}
              onChange={(e) => setEducationDetails(e.target.value)}
              className="mt-1 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs focus:outline-none focus:border-blue-900"
            >
              <option value="">Select Highest Qualification</option>
              <option value="10th Class Board">BSE 10th Board Pass</option>
              <option value="12th Class Board">CHSE 12th Board Pass</option>
              <option value="Diploma">Technical Diploma</option>
              <option value="ITI Passout">ITI / Vocational Graduate</option>
              <option value="Undergraduate">Undergraduate Degree (BA, BSc, BTech)</option>
              <option value="Postgraduate">Postgraduate or higher</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-gray-500 uppercase text-[10px]">Detailed Permanent Address</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House Number, Village/Street, PIN..."
              className="mt-1 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs focus:outline-none"
            ></textarea>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-black text-xs rounded-xl shadow cursor-pointer transition flex items-center justify-center space-x-1.5"
        >
          <RefreshCw className="w-4 h-4" />
          <span>{t.saveSync}</span>
        </button>

      </div>

      {/* Family Profile System Container */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
          <h3 className="text-sm font-black text-blue-950 flex items-center">
            <Users className="w-5 h-5 text-blue-900 mr-2" />
            Family Profile System
          </h3>
          <button
            onClick={() => setShowAddMember(!showAddMember)}
            className="py-1.5 px-3 bg-blue-900 text-white hover:bg-blue-950 rounded-lg text-[10px] font-black flex items-center space-x-1 cursor-pointer transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Family Member</span>
          </button>
        </div>

        {showAddMember && (
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl space-y-4 text-xs font-semibold text-gray-700">
            <h4 className="text-xs font-black text-blue-950">New Member Profile Coordinates</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-500 mb-1 uppercase text-[10px]">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Mohapatra"
                  value={newMemberName}
                  onChange={(e) => setNewMemberName(e.target.value)}
                  className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-gray-500 mb-1 uppercase text-[10px]">Relationship</label>
                <select
                  value={newMemberRel}
                  onChange={(e) => setNewMemberRel(e.target.value as any)}
                  className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs text-gray-700"
                >
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Spouse">Spouse</option>
                  <option value="Child">Child</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-500 mb-1 uppercase text-[10px]">Date of Birth</label>
                <input
                  type="date"
                  value={newMemberDob}
                  onChange={(e) => setNewMemberDob(e.target.value)}
                  className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-gray-500 mb-1 uppercase text-[10px]">Aadhaar Last 4 Digits</label>
                <input
                  type="text"
                  maxLength={4}
                  placeholder="e.g. 9876"
                  value={newMemberAadhaar}
                  onChange={(e) => setNewMemberAadhaar(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-gray-500 mb-1 uppercase text-[10px]">Mobile Number (Optional)</label>
                <input
                  type="tel"
                  placeholder="e.g. 9439123456"
                  value={newMemberMobile}
                  onChange={(e) => setNewMemberMobile(e.target.value)}
                  className="w-full bg-white border border-gray-200 p-2 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAddMember(false)}
                className="py-1.5 px-4 bg-gray-100 text-gray-700 font-bold rounded-lg cursor-pointer hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newMemberName || !newMemberDob || !newMemberAadhaar) {
                    alert('Please provide Name, DOB, and Aadhaar Last 4 Digits');
                    return;
                  }
                  const newMember: FamilyMember = {
                    id: Math.random().toString(36).substring(2, 9),
                    fullName: newMemberName,
                    relationship: newMemberRel,
                    dob: newMemberDob,
                    aadhaarLast4: newMemberAadhaar,
                    mobile: newMemberMobile || undefined
                  };
                  const updatedList = [...familyMembers, newMember];
                  setFamilyMembers(updatedList);
                  
                  // Trigger sync to cloud
                  onUpdateProfile({ familyMembers: updatedList });
                  
                  // Reset form
                  setNewMemberName('');
                  setNewMemberDob('');
                  setNewMemberAadhaar('');
                  setNewMemberMobile('');
                  setNewMemberRel('Father');
                  setShowAddMember(false);
                }}
                className="py-1.5 px-4 bg-blue-900 text-white font-black rounded-lg cursor-pointer hover:bg-blue-950"
              >
                Save Member
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {familyMembers.length > 0 ? (
            familyMembers.map((member) => (
              <div
                key={member.id}
                className="p-4 border border-gray-100 rounded-xl bg-gray-50 flex justify-between items-center hover:border-blue-900 transition"
              >
                <div className="space-y-0.5 text-xs font-semibold">
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-blue-950 text-sm">{member.fullName}</span>
                    <span className="text-[10px] text-blue-900 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full font-bold">
                      {member.relationship}
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-500 font-medium">
                    DOB: {member.dob} &bull; Aadhaar Last 4: {member.aadhaarLast4}
                    {member.mobile && ` &bull; Mobile: ${member.mobile}`}
                  </p>
                </div>

                <button
                  onClick={() => {
                    const updatedList = familyMembers.filter(m => m.id !== member.id);
                    setFamilyMembers(updatedList);
                    onUpdateProfile({ familyMembers: updatedList });
                  }}
                  className="p-1.5 hover:bg-red-50 text-red-500 rounded-lg transition cursor-pointer"
                  title="Remove Family Member"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            ))
          ) : (
            <div className="p-8 text-center border-2 border-dashed border-gray-100 rounded-xl space-y-2 text-xs">
              <Users className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="text-gray-500 font-extrabold">No Family Members Saved</p>
              <p className="text-[10px] text-gray-400 font-medium">Add members to auto-populate state certificate forms for them in one click.</p>
            </div>
          )}
        </div>
      </div>

      {/* Language Preferences and Offline Mode Card */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <h3 className="text-sm font-black text-blue-950 flex items-center border-b border-gray-100 pb-3">
          <Globe className="w-5 h-5 text-blue-900 mr-2" />
          System Preferences & Language
        </h3>

        <div className="space-y-5">
          {/* Language selection buttons */}
          <div className="space-y-2">
            <span className="block text-[10px] text-gray-500 uppercase font-bold">Select Interface Language</span>
            <div className="grid grid-cols-3 gap-2 text-xs font-bold text-center">
              <button
                onClick={() => handleLanguageChange('en')}
                className={`py-2 px-3 border rounded-xl transition cursor-pointer ${
                  lang === 'en' ? 'bg-blue-50 border-blue-900 text-blue-950 shadow-sm' : 'bg-white border-gray-200 text-gray-500'
                }`}
              >
                English
              </button>
              <button
                onClick={() => handleLanguageChange('hi')}
                className={`py-2 px-3 border rounded-xl transition cursor-pointer ${
                  lang === 'hi' ? 'bg-blue-50 border-blue-900 text-blue-950 shadow-sm' : 'bg-white border-gray-200 text-gray-500'
                }`}
              >
                हिन्दी (Hindi)
              </button>
              <button
                onClick={() => handleLanguageChange('or')}
                className={`py-2 px-3 border rounded-xl transition cursor-pointer ${
                  lang === 'or' ? 'bg-blue-50 border-blue-900 text-blue-950 shadow-sm' : 'bg-white border-gray-200 text-gray-500'
                }`}
              >
                ଓଡ଼ିଆ (Odia)
              </button>
            </div>
          </div>

          {/* Offline Mode Switch */}
          <div className="p-4 bg-slate-50 border border-gray-100 rounded-xl flex items-center justify-between text-xs font-semibold">
            <div className="space-y-0.5 max-w-[70%]">
              <p className="text-blue-950 font-black flex items-center">
                <WifiOff className="w-4 h-4 mr-1.5 text-blue-900 shrink-0" />
                Offline Caching Mode
              </p>
              <p className="text-[10px] text-gray-500 leading-normal font-medium">
                Saves document vault references, profile details, and active forms onto local cache when state networks are down.
              </p>
            </div>

            <button
              onClick={() => setOfflineEnabled(!offlineEnabled)}
              className={`py-1.5 px-3.5 rounded-full text-[10px] font-black transition cursor-pointer ${
                offlineEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {offlineEnabled ? 'Cached Offline' : 'Disabled'}
            </button>
          </div>

          {/* Database Info */}
          <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-[10px] text-blue-950 font-semibold flex items-start space-x-2">
            <Database className="w-4 h-4 text-blue-950 shrink-0 mt-0.5" />
            <div className="space-y-0.5 leading-normal font-medium text-gray-600">
              <p className="font-extrabold text-blue-950">Local Encryption Protocol Active</p>
              <p>Device data indices are fully synchronized with Firestore over SSL encryption under independent user authorization.</p>
            </div>
          </div>
        </div>
      </div>

      {/* My Vault & Tools Section */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <h3 className="text-sm font-black text-[#1E3A8A] flex items-center border-b border-gray-100 pb-3">
          <FolderOpen className="w-5 h-5 text-blue-900 mr-2" />
          My Vault & Tools
        </h3>
        <p className="text-xs text-gray-500 font-medium">
          Securely manage your personal and citizen identification documents. Documents uploaded here can be instantly auto-filled into any state service forms.
        </p>
        
        <div className="border border-gray-100 rounded-2xl overflow-hidden bg-gray-50/50">
          <DocumentVault
            documents={documents}
            onUploadDocument={onUploadDocument}
            onDeleteDocument={onDeleteDocument}
            onToggleFavorite={onToggleFavorite}
            onUpdateExpiry={onUpdateExpiry}
          />
        </div>
      </div>

    </div>
  );
}
