export interface TranslationSet {
  appName: string;
  tagline: string;
  disclaimer: string;
  welcome: string;
  home: string;
  services: string;
  studentHub: string;
  documents: string;
  tracker: string;
  profile: string;
  settings: string;
  citizenServices: string;
  employmentHub: string;
  resumeBuilder: string;
  interviewPrep: string;
  eligibilityChecker: string;
  pdfToolkit: string;
  smartScanner: string;
  notifications: string;
  completeness: string;
  missingDocuments: string;
  qrCard: string;
  saveSync: string;
  logout: string;
}

export const TRANSLATIONS: Record<'en' | 'hi' | 'or', TranslationSet> = {
  en: {
    appName: "Self Fill Forms",
    tagline: "Odisha Citizen & Student Service AI Platform",
    disclaimer: "Independent platform. Not affiliated with any official government portal.",
    welcome: "Namaskar",
    home: "Home",
    services: "Services",
    studentHub: "Student Hub",
    documents: "Vault & Tools",
    tracker: "Tracker",
    profile: "Profile & Settings",
    settings: "Settings",
    citizenServices: "Citizen Services",
    employmentHub: "Employment Hub",
    resumeBuilder: "Resume Builder",
    interviewPrep: "Interview Prep",
    eligibilityChecker: "Eligibility Checker",
    pdfToolkit: "PDF Toolkit",
    smartScanner: "Smart Scanner",
    notifications: "Notifications",
    completeness: "Completeness",
    missingDocuments: "Missing Documents",
    qrCard: "Citizen QR Card",
    saveSync: "Save & Sync Details",
    logout: "Sign Out"
  },
  hi: {
    appName: "सेल्फ फिल फॉर्म्स",
    tagline: "ओडिशा नागरिक और छात्र सेवा एआई प्लेटफार्म",
    disclaimer: "स्वतंत्र मंच। किसी भी आधिकारिक सरकारी पोर्टल से संबद्ध नहीं है।",
    welcome: "नमस्कार",
    home: "मुख्य पृष्ठ",
    services: "सेवाएं",
    studentHub: "छात्र केंद्र",
    documents: "दस्तावेज़ और उपकरण",
    tracker: "ट्रैकर",
    profile: "प्रोफ़ाइल और सेटिंग्स",
    settings: "सेटिंग्स",
    citizenServices: "नागरिक सेवाएं",
    employmentHub: "रोजगार केंद्र",
    resumeBuilder: "रेज्यूमे निर्माता",
    interviewPrep: "इंटरव्यू तैयारी",
    eligibilityChecker: "पात्रता जांचकर्ता",
    pdfToolkit: "पीडीएफ टूलकिट",
    smartScanner: "स्मार्ट स्कैनर",
    notifications: "सूचनाएं",
    completeness: "पूर्णता",
    missingDocuments: "लापता दस्तावेज़",
    qrCard: "नागरिक क्यूआर कार्ड",
    saveSync: "सहेजें और सिंक करें",
    logout: "लॉग आउट"
  },
  or: {
    appName: "ସେଲ୍ଫ ଫିଲ୍ ଫର୍ମସ",
    tagline: "ଓଡ଼ିଶା ନାଗରିକ ଓ ଛାତ୍ର ସେବା ଏଆଇ ପ୍ଲାଟଫର୍ମ",
    disclaimer: "ସ୍ୱତନ୍ତ୍ର ପ୍ଲାଟଫର୍ମ। କୌଣସି ସରକାରୀ ବିଭାଗ ସହିତ ଜଡିତ ନୁହେଁ।",
    welcome: "ନମସ୍କାର",
    home: "ମୁଖ୍ୟ ପୃଷ୍ଠା",
    services: "ସେବାସମୂହ",
    studentHub: "ଛାତ୍ର ହବ୍",
    documents: "ଦଲିଲ ଓ ଟୁଲ୍ସ",
    tracker: "ଟ୍ରାକର୍",
    profile: "ପ୍ରୋଫାଇଲ୍",
    settings: "ସେଟିଂସ",
    citizenServices: "ନାଗରିକ ସେବା",
    employmentHub: "ନିଯୁକ୍ତି ସେକ୍ସନ",
    resumeBuilder: "ରେଜ୍ୟୁମେ ବିଲ୍ଡର",
    interviewPrep: "ଇଣ୍ଟରଭ୍ୟୁ ପ୍ରସ୍ତୁତି",
    eligibilityChecker: "ଯୋଗ୍ୟତା ଯାଞ୍ଚ",
    pdfToolkit: "ପିଡିଏଫ୍ ଟୁଲକିଟ୍",
    smartScanner: "ସ୍ମାର୍ଟ ସ୍କାନର୍",
    notifications: "ନୋଟିଫିକେସନ୍",
    completeness: "ସମ୍ପୂର୍ଣ୍ଣତା",
    missingDocuments: "ଅନୁପସ୍ଥିତ ଦଲିଲ",
    qrCard: "ନାଗରିକ କ୍ୟୁଆର୍ କାର୍ଡ",
    saveSync: "ପ୍ରୋଫାଇଲ୍ ସଂରକ୍ଷଣ",
    logout: "ଲଗ୍ ଆଉଟ୍"
  }
};
