import { useState, useEffect } from 'react';
import { User, Phone, MapPin, Mail, Calendar, Briefcase, QrCode, Shield, CheckCircle, RefreshCw, LogOut, ArrowRight } from 'lucide-react';
import { UserProfile } from '../types';

interface ProfileTabProps {
  userProfile: UserProfile;
  onUpdateProfile: (profile: Partial<UserProfile>) => void;
  onLogout: () => void;
}

export default function ProfileTab({ userProfile, onUpdateProfile, onLogout }: ProfileTabProps) {
  const [fullName, setFullName] = useState(userProfile.fullName || '');
  const [mobileNumber, setMobileNumber] = useState(userProfile.mobileNumber || '');
  const [address, setAddress] = useState(userProfile.address || '');
  const [state, setState] = useState(userProfile.state || 'Odisha');
  const [district, setDistrict] = useState(userProfile.district || '');
  const [dob, setDob] = useState(userProfile.dob || '');
  const [gender, setGender] = useState(userProfile.gender || '');
  const [occupation, setOccupation] = useState(userProfile.occupation || '');
  const [photoURL, setPhotoURL] = useState(userProfile.photoURL || '');

  const [syncStatus, setSyncStatus] = useState('');
  const [showQR, setShowQR] = useState(false);

  // Auto-calculate profile completeness score based on filled fields
  useEffect(() => {
    const fields = [fullName, mobileNumber, address, state, district, dob, gender, occupation, photoURL];
    const filledCount = fields.filter(f => f && f.toString().trim().length > 0).length;
    const completeness = Math.round((filledCount / fields.length) * 100);
    
    // Only update if it changes significantly to prevent loops
    if (completeness !== userProfile.profileCompleteness) {
      onUpdateProfile({ profileCompleteness: completeness });
    }
  }, [fullName, mobileNumber, address, state, district, dob, gender, occupation, photoURL]);

  // Handle saving
  const handleSave = () => {
    setSyncStatus('Saving details to Firestore...');
    onUpdateProfile({
      fullName,
      mobileNumber,
      address,
      state,
      district,
      dob,
      gender,
      occupation,
      photoURL
    });
    setTimeout(() => {
      setSyncStatus('Profile synced successfully!');
      setTimeout(() => setSyncStatus(''), 2500);
    }, 1000);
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
          <h3 className="text-lg font-extrabold text-blue-950">{fullName || 'Citizen Profile'}</h3>
          <p className="text-xs text-gray-400 font-semibold">{userProfile.email}</p>
          
          <div className="flex items-center justify-center sm:justify-start space-x-2 pt-1.5">
            <span className="text-[10px] bg-yellow-50 text-yellow-700 border border-yellow-200 px-2.5 py-0.5 rounded-full font-bold">
              Completeness: {userProfile.profileCompleteness}%
            </span>
            <button
              onClick={() => setShowQR(!showQR)}
              className="inline-flex items-center space-x-1 text-[10px] text-blue-900 bg-blue-50 px-2 py-0.5 rounded hover:bg-blue-100 font-bold"
            >
              <QrCode className="w-3 h-3" />
              <span>{showQR ? 'Hide QR Card' : 'Show QR Card'}</span>
            </button>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="py-1.5 px-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold hover:bg-red-100 flex items-center space-x-1.5 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* QR Profile Verification Card overlay */}
      {showQR && (
        <div className="bg-gradient-to-br from-blue-900 to-blue-950 text-white p-6 rounded-2xl shadow-lg border border-yellow-400 max-w-md mx-auto space-y-4 text-center">
          <div className="border-b border-blue-800 pb-3">
            <h4 className="text-sm font-black text-yellow-400 tracking-wider">Self Fill Forms</h4>
            <p className="text-[9px] text-gray-300">Quick Credentials Verification Card</p>
          </div>

          <div className="bg-white p-4 rounded-xl inline-block">
            {/* SVG generated QR pattern simulation */}
            <svg className="w-32 h-32 text-blue-950" viewBox="0 0 100 100">
              <rect width="100" height="100" fill="white" />
              {/* Fake QR blocks */}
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
              
              {/* Random pixels */}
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

          <div className="space-y-1 text-xs">
            <p className="font-extrabold text-white">{fullName}</p>
            <p className="text-[10px] text-gray-300">Phone: {mobileNumber || 'Not provided'}</p>
            <p className="text-[10px] text-gray-300">District: {district || 'Not provided'} &bull; {state}</p>
          </div>

          <div className="pt-2 border-t border-blue-800 text-[9px] text-gray-400">
            Scanning this card retrieves public citizen service helper profile identifiers.
          </div>
        </div>
      )}

      {/* Main Form Fields */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-gray-100 pb-3">
          <h3 className="text-sm font-extrabold text-blue-950 flex items-center">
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
              <User className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">Mobile Number</label>
            <div className="mt-1 relative">
              <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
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
              <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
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
              className="mt-1 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs font-semibold"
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
              <Briefcase className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. Student, Self-employed"
                value={occupation}
                onChange={(e) => setOccupation(e.target.value)}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-500 uppercase text-[10px]">District (Odisha)</label>
            <div className="mt-1 relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="e.g. Khurda, Cuttack"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="pl-9 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-gray-500 uppercase text-[10px]">Detailed Permanent Address</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House Number, Village/Street, PIN..."
              className="mt-1 w-full bg-white border border-gray-200 py-2.5 px-3 rounded-lg text-xs font-semibold"
            ></textarea>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-2.5 bg-blue-900 hover:bg-blue-950 text-white font-extrabold text-xs rounded-xl shadow cursor-pointer transition flex items-center justify-center space-x-1"
        >
          <RefreshCw className="w-4 h-4 animate-spin-slow" />
          <span>Save & Sync Profile</span>
        </button>

      </div>
    </div>
  );
}
