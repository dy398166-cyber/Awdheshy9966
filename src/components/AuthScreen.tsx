import React, { useState } from 'react';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithPopup, signInAnonymously } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Shield, Key, Mail, User, Phone, CheckCircle, ArrowRight, Loader2, Sparkles, HelpCircle } from 'lucide-react';

interface AuthScreenProps {
  onAuthSuccess: (user: any) => void;
}

export default function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      if (isForgot) {
        await sendPasswordResetEmail(auth, email);
        setMessage('Password reset email sent! Please check your inbox.');
        setIsForgot(false);
      } else if (isSignUp) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Initialize user profile in Firestore
        const userDoc = {
          uid: user.uid,
          fullName: fullName || 'New Assistant User',
          mobileNumber: mobileNumber || '',
          email: user.email || '',
          address: '',
          state: 'Odisha',
          district: '',
          dob: '',
          gender: '',
          occupation: '',
          photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`,
          profileCompleteness: 30,
          createdAt: new Date().toISOString()
        };

        try {
          await setDoc(doc(db, 'users', user.uid), userDoc);
        } catch (dbErr) {
          handleFirestoreError(dbErr, OperationType.WRITE, `users/${user.uid}`);
        }
        onAuthSuccess(userDoc);
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Fetch or create profile
        const docRef = doc(db, 'users', user.uid);
        let docSnap;
        try {
          docSnap = await getDoc(docRef);
        } catch (dbErr) {
          handleFirestoreError(dbErr, OperationType.GET, `users/${user.uid}`);
        }

        if (docSnap && docSnap.exists()) {
          onAuthSuccess(docSnap.data());
        } else {
          const userDoc = {
            uid: user.uid,
            fullName: user.displayName || 'Assistant User',
            mobileNumber: '',
            email: user.email || '',
            address: '',
            state: 'Odisha',
            district: '',
            dob: '',
            gender: '',
            occupation: '',
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`,
            profileCompleteness: 30,
            createdAt: new Date().toISOString()
          };
          try {
            await setDoc(docRef, userDoc);
          } catch (dbErr) {
            handleFirestoreError(dbErr, OperationType.WRITE, `users/${user.uid}`);
          }
          onAuthSuccess(userDoc);
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/admin-restricted-operation' || String(err.message).includes('admin-restricted-operation')) {
        setError(
          'Email/Password login and Sign-Up are currently disabled in your Firebase console. To enable them:\n' +
          '1. Go to Firebase Console > Build > Authentication > Sign-in method\n' +
          '2. Click "Add new provider" -> Enable "Email/Password".\n' +
          '3. Save changes and reload!'
        );
      } else {
        setError(err.message || 'An error occurred during authentication.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      const docRef = doc(db, 'users', user.uid);
      let docSnap;
      try {
        docSnap = await getDoc(docRef);
      } catch (dbErr) {
        handleFirestoreError(dbErr, OperationType.GET, `users/${user.uid}`);
      }

      let profile;
      if (docSnap && docSnap.exists()) {
        profile = docSnap.data();
      } else {
        profile = {
          uid: user.uid,
          fullName: user.displayName || 'Google User',
          mobileNumber: user.phoneNumber || '',
          email: user.email || '',
          address: '',
          state: 'Odisha',
          district: '',
          dob: '',
          gender: '',
          occupation: '',
          photoURL: user.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${user.uid}`,
          profileCompleteness: 35,
          createdAt: new Date().toISOString()
        };
        try {
          await setDoc(docRef, profile);
        } catch (dbErr) {
          handleFirestoreError(dbErr, OperationType.WRITE, `users/${user.uid}`);
        }
      }
      onAuthSuccess(profile);
    } catch (err: any) {
      console.error(err);
      setError('Google popup experience an issue. Ensure Google Sign-in provider is enabled in Firebase Console.');
    } finally {
      setLoading(false);
    }
  };

  // Quick Demo Access for hassle-free evaluation
  const handleDemoSignIn = async (role: 'user' | 'admin') => {
    setError('');
    setLoading(true);
    try {
      // Sign in anonymously via Firebase or simulate local sync
      const result = await signInAnonymously(auth);
      const user = result.user;

      const uid = role === 'admin' ? 'demo_admin_id' : `demo_user_${user.uid.slice(0, 5)}`;
      const docRef = doc(db, 'users', uid);
      let docSnap;
      try {
        docSnap = await getDoc(docRef);
      } catch (dbErr) {
        handleFirestoreError(dbErr, OperationType.GET, `users/${uid}`);
      }

      let profile;
      if (docSnap && docSnap.exists()) {
        profile = docSnap.data();
      } else {
        profile = {
          uid: uid,
          fullName: role === 'admin' ? 'Demo Admin Officer' : 'Awdhesh Kumar',
          mobileNumber: '9876543210',
          email: role === 'admin' ? 'admin@selffillforms.org' : 'awdheshy9966@gmail.com',
          address: 'Plot No. 124, Nayapalli, Bhubaneswar',
          state: 'Odisha',
          district: 'Khurda',
          dob: '1995-08-15',
          gender: 'Male',
          occupation: 'Student / Freelancer',
          photoURL: role === 'admin' 
            ? 'https://api.dicebear.com/7.x/adventurer/svg?seed=admin' 
            : 'https://api.dicebear.com/7.x/adventurer/svg?seed=awdhesh',
          profileCompleteness: 85,
          createdAt: new Date().toISOString()
        };
        try {
          await setDoc(docRef, profile);
        } catch (dbErr) {
          handleFirestoreError(dbErr, OperationType.WRITE, `users/${uid}`);
        }

        // If admin, create admin identifier record in /admins
        if (role === 'admin') {
          try {
            await setDoc(doc(db, 'admins', uid), { email: profile.email });
          } catch (dbErr) {
            handleFirestoreError(dbErr, OperationType.WRITE, `admins/${uid}`);
          }
        }
      }
      onAuthSuccess(profile);
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/admin-restricted-operation' || String(err.message).includes('admin-restricted-operation')) {
        setError(
          'Anonymous Auth (used for Demo Mode) is currently disabled in your Firebase console. To enable it:\n' +
          '1. Go to Firebase Console > Build > Authentication > Sign-in method\n' +
          '2. Click "Add new provider" -> Enable "Anonymous" and "Email/Password".\n' +
          '3. Click Save and try again!'
        );
      } else {
        setError('Failed to log in with Demo mode: ' + (err.message || err));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-md w-full mx-auto space-y-8 bg-white p-8 rounded-2xl shadow-md border border-gray-100">
        
        {/* Branding & Logo */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-900 text-yellow-400 mb-4 shadow-sm">
            <Shield className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-extrabold text-blue-900 tracking-tight">Self Fill Forms</h2>
          <p className="mt-2 text-sm text-gray-500 font-medium">
            Smart Form Assistant &bull; Citizen Service Helper
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center font-medium">
            {error}
          </div>
        )}

        {message && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 rounded-lg text-sm text-center font-medium">
            {message}
          </div>
        )}

        <form className="mt-8 space-y-4" onSubmit={handleAuth}>
          {isSignUp && (
            <>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase">Full Name</label>
                <div className="mt-1 relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10 block w-full rounded-lg border border-gray-200 py-2 px-3 text-sm focus:outline-none focus:border-blue-900"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase">Mobile Number</label>
                <div className="mt-1 relative">
                  <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="tel"
                    required
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className="pl-10 block w-full rounded-lg border border-gray-200 py-2 px-3 text-sm focus:outline-none focus:border-blue-900"
                    placeholder="10 digit mobile"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase">Email Address</label>
            <div className="mt-1 relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 block w-full rounded-lg border border-gray-200 py-2 px-3 text-sm focus:outline-none focus:border-blue-900"
                placeholder="you@domain.com"
              />
            </div>
          </div>

          {!isForgot && (
            <div>
              <label className="block text-xs font-semibold text-gray-600 uppercase">Password</label>
              <div className="mt-1 relative">
                <Key className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 block w-full rounded-lg border border-gray-200 py-2 px-3 text-sm focus:outline-none focus:border-blue-900"
                  placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                />
              </div>
            </div>
          )}

          {!isSignUp && !isForgot && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => setIsForgot(true)}
                className="text-xs text-blue-900 font-semibold hover:underline"
              >
                Forgot Password?
              </button>
            </div>
          )}

          {isForgot && (
            <div className="text-right">
              <button
                type="button"
                onClick={() => setIsForgot(false)}
                className="text-xs text-blue-900 font-semibold hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center items-center py-2 px-4 border border-transparent rounded-lg text-sm font-semibold text-white bg-blue-900 hover:bg-blue-800 focus:outline-none cursor-pointer shadow-sm transition"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : isForgot ? (
              'Reset Password'
            ) : isSignUp ? (
              'Create Account'
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-gray-400 font-semibold">Or Continue With</span>
          </div>
        </div>

        {/* Auth alternatives & Quick Demo Login */}
        <div className="space-y-3">
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full flex justify-center items-center py-2 px-4 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none cursor-pointer transition shadow-sm"
          >
            <svg className="h-5 w-5 mr-2" viewBox="0 0 24 24">
              <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.11C18.281 1.09 15.42 0 12.24 0 5.58 0 0 5.37 0 12s5.58 12 12.24 12c6.96 0 11.57-4.89 11.57-11.79 0-.79-.085-1.4-.19-1.925H12.24z"/>
            </svg>
            Sign In with Google
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleDemoSignIn('user')}
              className="flex justify-center items-center py-2 px-3 border border-yellow-400 rounded-lg text-xs font-semibold text-blue-950 bg-yellow-400 hover:bg-yellow-500 cursor-pointer transition shadow-sm"
            >
              <Sparkles className="w-4 h-4 mr-1 text-blue-900" />
              Demo Citizen
            </button>
            <button
              onClick={() => handleDemoSignIn('admin')}
              className="flex justify-center items-center py-2 px-3 border border-blue-900 rounded-lg text-xs font-semibold text-white bg-blue-900 hover:bg-blue-950 cursor-pointer transition shadow-sm"
            >
              <Shield className="w-4 h-4 mr-1 text-yellow-400" />
              Demo Admin
            </button>
          </div>
        </div>

        <div className="text-center mt-6">
          <button
            type="button"
            onClick={() => setIsSignUp(!isSignUp)}
            className="text-xs text-blue-900 font-bold hover:underline"
          >
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </button>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 pt-4 border-t border-gray-100 text-center">
          <p className="text-[10px] leading-relaxed text-gray-400 font-medium">
            <strong>Disclaimer:</strong> This application is an independent form assistance platform and is not affiliated with, endorsed by, or operated by any government department.
          </p>
        </div>

      </div>
    </div>
  );
}
