import { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot, addDoc, doc, updateDoc, deleteDoc, setDoc, getDocs, limit, orderBy } from 'firebase/firestore';
import { Shield, Sparkles, Loader2, Mic } from 'lucide-react';

// Types
import { UserProfile, DocumentMeta, FormDraft, AccessHistory, ApplicationTrack, SupportTicket, Announcement, NotificationItem, ServiceDetail } from './types';

// Components
import AuthScreen from './components/AuthScreen';
import TopHeader from './components/TopHeader';
import BottomNavigation from './components/BottomNavigation';
import HomeDashboard from './components/HomeDashboard';
import ServicesCenter from './components/ServicesCenter';
import WebViewCenter from './components/WebViewCenter';
import DocumentVault from './components/DocumentVault';
import FormHistory from './components/FormHistory';
import ProfileTab from './components/ProfileTab';
import AIChatAssistant from './components/AIChatAssistant';
import NotificationCenter from './components/NotificationCenter';
import SupportCenter from './components/SupportCenter';
import AdminPanel from './components/AdminPanel';
import AIDesk, { FormTemplate } from './components/AIDesk';
import AIVoiceAssistant from './components/AIVoiceAssistant';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Layout tabs & Overlay toggles
  const [currentTab, setCurrentTab] = useState('home');
  const [activeWebViewService, setActiveWebViewService] = useState<ServiceDetail | null>(null);
  const [showAIChat, setShowAIChat] = useState(false);
  const [showVoiceAssistant, setShowVoiceAssistant] = useState(false);
  const [activeVoiceForm, setActiveVoiceForm] = useState<FormTemplate | null>(null);
  const [aiAssistantType, setAiAssistantType] = useState<'citizen' | 'student' | 'form_guide' | 'checklist' | 'eligibility' | 'recommendation'>('citizen');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  const handleToggleAIChat = (type?: any) => {
    if (type && typeof type === 'string') {
      setAiAssistantType(type as any);
    } else {
      setAiAssistantType('citizen');
    }
    setShowAIChat(true);
  };

  // Firestore Collections States
  const [documents, setDocuments] = useState<DocumentMeta[]>([]);
  const [drafts, setDrafts] = useState<FormDraft[]>([]);
  const [history, setHistory] = useState<AccessHistory[]>([]);
  const [applications, setApplications] = useState<ApplicationTrack[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [favoritesList, setFavoritesList] = useState<string[]>([]);
  const [isAdminUser, setIsAdminUser] = useState(false);

  // 1. Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthLoading(true);
      if (firebaseUser) {
        // Fetch profile from Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        
        // Listen to User Profile changes
        const unsubProfile = onSnapshot(userRef, (snapshot) => {
          if (snapshot.exists()) {
            const profileData = snapshot.data() as UserProfile;
            setCurrentUser(profileData);
            
            // If the user email matches our demo admin, activate Admin Mode
            setIsAdminUser(profileData.email.includes('admin@') || profileData.uid === 'demo_admin_id');
          } else {
            // Backup initial profile creation
            const newProfile: UserProfile = {
              uid: firebaseUser.uid,
              fullName: firebaseUser.displayName || 'Citizen Assistant',
              mobileNumber: '',
              email: firebaseUser.email || '',
              address: '',
              state: 'Odisha',
              district: '',
              dob: '',
              gender: '',
              occupation: '',
              photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${firebaseUser.uid}`,
              profileCompleteness: 35,
              createdAt: new Date().toISOString()
            };
            setDoc(userRef, newProfile).then(() => {
              setCurrentUser(newProfile);
            }).catch((err) => {
              handleFirestoreError(err, OperationType.WRITE, `users/${firebaseUser.uid}`);
            });
          }
          setAuthLoading(false);
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, `users/${firebaseUser.uid}`);
          setAuthLoading(false);
        });

        return () => unsubProfile();
      } else {
        setCurrentUser(null);
        setIsAdminUser(false);
        setAuthLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // 2. Real-time Firestore Subscriptions for authenticated users
  useEffect(() => {
    if (!currentUser) return;

    const uid = currentUser.uid;

    // Sub: Documents Vault
    const qDocs = query(collection(db, 'documents'), where('userId', '==', uid));
    const unsubDocs = onSnapshot(qDocs, (snap) => {
      const list: DocumentMeta[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as DocumentMeta));
      setDocuments(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'documents');
    });

    // Sub: Form Drafts
    const qDrafts = query(collection(db, 'drafts'), where('userId', '==', uid));
    const unsubDrafts = onSnapshot(qDrafts, (snap) => {
      const list: FormDraft[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as FormDraft));
      setDrafts(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'drafts');
    });

    // Sub: History logs
    const qHistory = query(collection(db, 'history'), where('userId', '==', uid), orderBy('openedAt', 'desc'), limit(15));
    const unsubHistory = onSnapshot(qHistory, (snap) => {
      const list: AccessHistory[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as AccessHistory));
      setHistory(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'history');
    });

    // Sub: Applications
    const qApps = query(collection(db, 'applications'), where('userId', '==', uid));
    const unsubApps = onSnapshot(qApps, (snap) => {
      const list: ApplicationTrack[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as ApplicationTrack));
      setApplications(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'applications');
    });

    // Sub: Support Tickets
    const qTickets = isAdminUser 
      ? query(collection(db, 'tickets'), limit(40)) // Admin sees all tickets
      : query(collection(db, 'tickets'), where('userId', '==', uid));
    const unsubTickets = onSnapshot(qTickets, (snap) => {
      const list: SupportTicket[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as SupportTicket));
      setTickets(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tickets');
    });

    // Sub: Favorites mapping
    const qFavs = query(collection(db, 'favorites'), where('userId', '==', uid));
    const unsubFavs = onSnapshot(qFavs, (snap) => {
      const list: string[] = [];
      snap.forEach(d => list.push(d.data().serviceId));
      setFavoritesList(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'favorites');
    });

    // Sub: Global Announcements
    const qAnn = query(collection(db, 'announcements'), limit(10));
    const unsubAnn = onSnapshot(qAnn, (snap) => {
      const list: Announcement[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as Announcement));
      setAnnouncements(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'announcements');
    });

    // Sub: Notifications
    const qNotif = query(collection(db, 'notifications'), where('userId', '==', uid), orderBy('createdAt', 'desc'), limit(25));
    const unsubNotif = onSnapshot(qNotif, (snap) => {
      const list: NotificationItem[] = [];
      snap.forEach(d => list.push({ id: d.id, ...d.data() } as NotificationItem));
      setNotifications(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'notifications');
    });

    return () => {
      unsubDocs();
      unsubDrafts();
      unsubHistory();
      unsubApps();
      unsubTickets();
      unsubFavs();
      unsubAnn();
      unsubNotif();
    };
  }, [currentUser, isAdminUser]);

  // 3. Database Mutator operations

  // Toggle Favorite services
  const handleToggleFavoriteService = async (serviceId: string) => {
    if (!currentUser) return;
    try {
      const qFav = query(collection(db, 'favorites'), where('userId', '==', currentUser.uid), where('serviceId', '==', serviceId));
      const snap = await getDocs(qFav);
      if (!snap.empty) {
        snap.forEach(async (d) => await deleteDoc(doc(db, 'favorites', d.id)));
      } else {
        await addDoc(collection(db, 'favorites'), { userId: currentUser.uid, serviceId });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Upload document
  const handleUploadDocument = async (docData: Omit<DocumentMeta, 'id' | 'createdAt'>) => {
    if (!currentUser) return;
    try {
      await addDoc(collection(db, 'documents'), {
        ...docData,
        userId: currentUser.uid,
        createdAt: new Date().toISOString()
      });

      // Spawn internal notification for expiry warning if provided
      if (docData.expiryDate) {
        await addDoc(collection(db, 'notifications'), {
          userId: currentUser.uid,
          title: `Document expiry set: ${docData.name}`,
          message: `Assistant will trigger alerts approaching ${docData.expiryDate} to prevent applications interruption.`,
          read: false,
          createdAt: new Date().toISOString(),
          type: 'expiry'
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteDocument = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'documents', id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFavoriteDocument = async (id: string) => {
    const targetDoc = documents.find(d => d.id === id);
    if (!targetDoc) return;
    try {
      await updateDoc(doc(db, 'documents', id), { isFavorite: !targetDoc.isFavorite });
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateDocumentExpiry = async (id: string, date: string) => {
    try {
      await updateDoc(doc(db, 'documents', id), { expiryDate: date });
    } catch (err) {
      console.error(err);
    }
  };

  // Save drafts
  const handleSaveDraft = async (serviceId: string, formData: Record<string, string>) => {
    if (!currentUser) return;
    try {
      // Check if draft already exists
      const qDraft = query(collection(db, 'drafts'), where('userId', '==', currentUser.uid), where('serviceId', '==', serviceId));
      const snap = await getDocs(qDraft);
      if (!snap.empty) {
        const docId = snap.docs[0].id;
        await updateDoc(doc(db, 'drafts', docId), { formData, updatedAt: new Date().toISOString() });
      } else {
        await addDoc(collection(db, 'drafts'), {
          userId: currentUser.uid,
          serviceId,
          formData,
          updatedAt: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // History Logger
  const handleRecordHistory = async (serviceId: string, serviceName: string, isSubmitted: boolean) => {
    if (!currentUser) return;
    try {
      await addDoc(collection(db, 'history'), {
        userId: currentUser.uid,
        serviceId,
        serviceName,
        openedAt: new Date().toISOString(),
        isSubmitted
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Applications Tracker
  const handleAddApplication = async (app: Omit<ApplicationTrack, 'id' | 'updatedAt'>) => {
    if (!currentUser) return;
    try {
      await addDoc(collection(db, 'applications'), {
        ...app,
        userId: currentUser.uid,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteApplication = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'applications', id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateApplicationStatus = async (id: string, status: ApplicationTrack['status']) => {
    try {
      await updateDoc(doc(db, 'applications', id), { status, updatedAt: new Date().toISOString() });
      
      // Notify user of update
      const target = applications.find(a => a.id === id);
      if (target && currentUser) {
        await addDoc(collection(db, 'notifications'), {
          userId: currentUser.uid,
          title: `Application update: ${target.serviceName}`,
          message: `The status of application number ${target.applicationNumber} is now: ${status}.`,
          read: false,
          createdAt: new Date().toISOString(),
          type: 'system'
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Support Tickets
  const handleCreateTicket = async (subject: string, message: string) => {
    if (!currentUser) return;
    try {
      await addDoc(collection(db, 'tickets'), {
        userId: currentUser.uid,
        userName: currentUser.fullName,
        userEmail: currentUser.email,
        subject,
        message,
        status: 'Open',
        createdAt: new Date().toISOString(),
        replies: []
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddTicketReply = async (ticketId: string, message: string) => {
    if (!currentUser) return;
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const newReply = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'user' as const,
      message,
      createdAt: new Date().toISOString()
    };

    try {
      await updateDoc(doc(db, 'tickets', ticketId), {
        replies: [...(ticket.replies || []), newReply],
        status: 'Open'
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Profile modifier
  const handleUpdateProfile = async (profileData: Partial<UserProfile>) => {
    if (!currentUser) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid), profileData);
    } catch (err) {
      console.error(err);
    }
  };

  // Clear/Mark notifications
  const handleMarkAsRead = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { read: true });
    } catch (err) {
      console.error(err);
    }
  };

  const handleClearAllNotifications = async () => {
    notifications.forEach(async (n) => {
      await deleteDoc(doc(db, 'notifications', n.id));
    });
  };

  // 4. Admin Panel callbacks
  const handleCreateAnnouncement = async (title: string, content: string) => {
    if (!currentUser) return;
    try {
      const annRef = await addDoc(collection(db, 'announcements'), {
        title,
        content,
        date: new Date().toISOString().split('T')[0]
      });

      // Also trigger a notification item in the system for all users
      // Normally done via cloud functions, we simulate it by adding to the current user's notify feed immediately
      await addDoc(collection(db, 'notifications'), {
        userId: currentUser.uid,
        title: `Bulletin: ${title}`,
        message: content,
        read: false,
        createdAt: new Date().toISOString(),
        type: 'announcement'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminReplyTicket = async (ticketId: string, replyMsg: string, resolve: boolean) => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    const newReply = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'support' as const,
      message: replyMsg,
      createdAt: new Date().toISOString()
    };

    try {
      await updateDoc(doc(db, 'tickets', ticketId), {
        replies: [...(ticket.replies || []), newReply],
        status: resolve ? 'Resolved' : 'In Progress'
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    setCurrentUser(null);
  };

  // Unread notifications count
  const unreadNotifsCount = notifications.filter(n => !n.read).length;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center space-y-4 font-sans">
        <Loader2 className="w-12 h-12 text-blue-900 animate-spin" />
        <p className="text-xs font-bold text-gray-500 tracking-wider uppercase">Loading Assistant Database...</p>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen onAuthSuccess={(profile) => setCurrentUser(profile)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans select-none pb-12">
      
      {/* Top sticky brand header shown on all tabs */}
      <TopHeader
        userProfile={currentUser}
        unreadNotifications={unreadNotifsCount}
        onNavigateToTab={(tab) => { setCurrentTab(tab); setShowSupport(false); }}
        onToggleAIChat={() => handleToggleAIChat('citizen')}
        onOpenNotifications={() => setShowNotifications(true)}
        onOpenSupport={() => { setShowSupport(true); setCurrentTab(''); }}
      />

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-5xl mx-auto">
        {showSupport ? (
          <SupportCenter
            tickets={tickets}
            onCreateTicket={handleCreateTicket}
            onAddReply={handleAddTicketReply}
          />
        ) : (
          <>
            {currentTab === 'home' && (
              <HomeDashboard
                userProfile={currentUser}
                announcements={announcements}
                applications={applications}
                documentsCount={documents.length}
                draftsCount={drafts.length}
                favoritesList={favoritesList}
                onNavigateToTab={setCurrentTab}
                onSelectService={(service) => { setActiveWebViewService(service); }}
                onToggleAIChat={handleToggleAIChat}
                onOpenNotifications={() => setShowNotifications(true)}
              />
            )}

            {currentTab === 'student' && (
              <ServicesCenter
                userProfile={currentUser}
                documents={documents}
                drafts={drafts}
                favoritesList={favoritesList}
                onToggleFavorite={handleToggleFavoriteService}
                onOpenWebView={(service) => { setActiveWebViewService(service); }}
                onSaveDraft={handleSaveDraft}
                onRecordHistory={handleRecordHistory}
              />
            )}

            {currentTab === 'tracker' && (
              <FormHistory
                history={history}
                applications={applications}
                onAddApplication={handleAddApplication}
                onDeleteApplication={handleDeleteApplication}
                onUpdateApplicationStatus={handleUpdateApplicationStatus}
              />
            )}

            {currentTab === 'ai-desk' && (
              <AIDesk
                userProfile={currentUser}
                documents={documents}
                drafts={drafts}
                onUpdateProfile={handleUpdateProfile}
                onSaveDraft={handleSaveDraft}
                onRecordHistory={handleRecordHistory}
                onNavigateToTab={setCurrentTab}
                onStartVoiceFilling={(template) => {
                  setActiveVoiceForm(template);
                  setShowVoiceAssistant(true);
                }}
              />
            )}

            {currentTab === 'profile' && (
              <ProfileTab
                userProfile={currentUser}
                onUpdateProfile={handleUpdateProfile}
                onLogout={handleLogout}
                documents={documents}
                onUploadDocument={handleUploadDocument}
                onDeleteDocument={handleDeleteDocument}
                onToggleFavorite={handleToggleFavoriteDocument}
                onUpdateExpiry={handleUpdateDocumentExpiry}
              />
            )}
          </>
        )}
      </main>

      {/* Floating Admin Entry Button for Demo Admins */}
      {isAdminUser && (
        <div className="fixed right-4 bottom-20 z-30">
          <button
            onClick={() => setShowAdminPanel(true)}
            className="flex items-center space-x-1.5 py-2 px-3 bg-blue-950 text-white border border-yellow-400 rounded-xl text-xs font-bold hover:bg-black transition shadow-lg cursor-pointer"
          >
            <Shield className="w-4 h-4 text-yellow-400" />
            <span>Admin Desk</span>
          </button>
        </div>
      )}

      {/* Floating Microphone Action Button */}
      <div className="fixed right-4 bottom-32 z-30">
        <button
          onClick={() => setShowVoiceAssistant(true)}
          className="p-3.5 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-blue-950 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition transform cursor-pointer border border-yellow-300 flex items-center justify-center animate-bounce"
          title="Open AI Voice Assistant"
        >
          <Mic className="w-5 h-5 stroke-[2.5px]" />
        </button>
      </div>

      {/* Bottom core Navigation bar */}
      <BottomNavigation currentTab={currentTab} onTabChange={(tab) => { setCurrentTab(tab); setShowSupport(false); }} />

      {/* -----------------------------------------------------------------------
          PANELS / PORTALS
          ----------------------------------------------------------------------- */}

      {/* 1. Secure state portal webview simulation */}
      {activeWebViewService && (
        <WebViewCenter
          userProfile={currentUser}
          selectedService={activeWebViewService}
          drafts={drafts}
          onClose={() => setActiveWebViewService(null)}
          onRecordHistory={handleRecordHistory}
        />
      )}

      {/* 2. Interactive AI Chat Assistant */}
      <AIChatAssistant
        userProfile={currentUser}
        isOpen={showAIChat}
        onClose={() => setShowAIChat(false)}
        assistantType={aiAssistantType}
      />

      {/* 2.5 Real-Time Conversational Voice Assistant */}
      <AIVoiceAssistant
        userProfile={currentUser}
        isOpen={showVoiceAssistant}
        onClose={() => setShowVoiceAssistant(false)}
        activeVoiceForm={activeVoiceForm}
        onCloseVoiceForm={() => setActiveVoiceForm(null)}
        onUpdateProfile={handleUpdateProfile}
        onSaveDraft={handleSaveDraft}
        documents={documents}
        onOpenWebView={setActiveWebViewService}
        onUploadDocument={handleUploadDocument}
      />

      {/* 3. Notifications alert slide-out */}
      <NotificationCenter
        notifications={notifications}
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        onMarkAsRead={handleMarkAsRead}
        onClearAll={handleClearAllNotifications}
      />

      {/* 4. Complete administrative control panel */}
      {showAdminPanel && (
        <AdminPanel
          tickets={tickets}
          announcements={announcements}
          onCreateAnnouncement={handleCreateAnnouncement}
          onAdminReplyTicket={handleAdminReplyTicket}
          onClose={() => setShowAdminPanel(false)}
        />
      )}

    </div>
  );
}
