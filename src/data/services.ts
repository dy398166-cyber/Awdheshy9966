import { ServiceDetail } from '../types';

export const SERVICES: ServiceDetail[] = [
  {
    id: 'income-cert',
    name: 'Income Certificate Guidance',
    category: 'Citizen Services',
    description: 'Apply for official certification of your annual family income for educational, scholarship, or welfare benefits.',
    requiredDocuments: ['Aadhaar Card', 'Salary Slip or Land Revenue Receipt', 'Self-Declaration Form', 'Passport Size Photo'],
    eligibilityInfo: 'Any resident citizen of Odisha who needs to certify their annual family income. Income limits depend on specific scheme requirements.',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'residence-cert',
    name: 'Residence Certificate Guidance',
    category: 'Citizen Services',
    description: 'Obtain proof of local residence within the state of Odisha, essential for regional admissions, state jobs, and local government schemes.',
    requiredDocuments: ['Aadhaar Card', 'Ration Card or Voter ID', 'Land Deed (Patta) or Electricity Bill', 'School Leaving Certificate'],
    eligibilityInfo: 'Must be a continuous resident of Odisha for at least 1 year (or hold local land ownership records).',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'caste-cert',
    name: 'Caste Certificate Guidance',
    category: 'Citizen Services',
    description: 'Official certification verifying belonging to specific reserved categories (SC/ST/OBC/SEBC) for reservation benefits.',
    requiredDocuments: ['Aadhaar Card', 'Caste details of father/relatives', 'Land Revenue Copy (RoR)', 'Self-Declaration of Caste Status'],
    eligibilityInfo: 'Must belong to SC, ST, OBC, or SEBC communities as recognized in the state of Odisha.',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'birth-cert',
    name: 'Birth Certificate Guidance',
    category: 'Citizen Services',
    description: 'Guidelines to register a birth and obtain an official, verified Birth Certificate in Odisha.',
    requiredDocuments: ['Hospital Discharge Summary', 'Aadhaar Card of Parents', 'Verification Report from Local Block Authority'],
    eligibilityInfo: 'Parents of the newborn or person seeking delayed birth registration (requires magistrate order for delay exceeding 1 year).',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'death-cert',
    name: 'Death Certificate Guidance',
    category: 'Citizen Services',
    description: 'Official registration guidelines for requesting a verified copy of a Death Certificate for legal or insurance procedures.',
    requiredDocuments: ['Hospital Death Summary', 'Aadhaar Card of Deceased', 'Voter ID of Applicant', 'Local Authority Consent Form'],
    eligibilityInfo: 'Immediate relative or legal heir of the deceased individual residing in Odisha.',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'pension-services',
    name: 'Pension Services',
    category: 'Citizen Services',
    description: 'Access guidelines and submit forms for Madhu Babu Pension Yojana (MBPY), Old Age, Widow, or Disability pension benefits.',
    requiredDocuments: ['Aadhaar Card', 'Age Proof Certificate', 'Income Certificate (family income < Rs. 50,000/yr)', 'Disability Certificate (if applicable)', 'Bank Passbook'],
    eligibilityInfo: 'Aged 60+ for Old Age Pension, or widows 18+, or individuals with certified disability of 40% or more, living below poverty line in Odisha.',
    externalLink: 'https://ssepd.odisha.gov.in'
  },
  {
    id: 'ration-card',
    name: 'Ration Card Guidance',
    category: 'Citizen Services',
    description: 'Steps to apply for a new Ration Card, add/remove family members, or transfer cards under NFSA/SFSS.',
    requiredDocuments: ['Aadhaar Cards of All Family Members', 'Income Certificate', 'Residential Proof', 'Passport Size Photos of Head of Family'],
    eligibilityInfo: 'Citizen families in Odisha who meet NFSA/SFSS eligibility criteria (excluding taxpayers, government employees, or vehicle owners).',
    externalLink: 'http://pds.odisha.gov.in'
  },
  {
    id: 'voter-services',
    name: 'Voter Services',
    category: 'Citizen Services',
    description: 'Get details to register as a voter, apply for Voter ID, correct errors (Form 8), or change address (Form 8A).',
    requiredDocuments: ['Aadhaar Card', 'Age Proof (10th certificate or DOB)', 'Address Proof (Electricity/Water Bill)', 'Passport Size Photo'],
    eligibilityInfo: 'Indian Citizens residing in Odisha who have completed 18 years of age.',
    externalLink: 'https://voters.eci.gov.in'
  },
  {
    id: 'aadhaar-guidance',
    name: 'Aadhaar Guidance',
    category: 'Citizen Services',
    description: 'Locate Aadhaar enrollment centers, book appointments, or update biometric and demographic records (Name, Address, Phone).',
    requiredDocuments: ['Identity Proof (PAN/Voter/Passport)', 'Address Proof', 'Relationship Document (for children)'],
    eligibilityInfo: 'Any individual resident in India. Open to all age groups.',
    externalLink: 'https://myaadhaar.uidai.gov.in'
  },
  {
    id: 'driving-license',
    name: 'Driving License Guidance',
    category: 'Citizen Services',
    description: 'Complete guidelines for applying for a Learners License, Driving License, or DL renewal via Sarathi parivahan.',
    requiredDocuments: ['Aadhaar Card', 'Age Proof', 'Address Proof', 'Medical Certificate (Form 1A for 40+)', 'Passport Photos'],
    eligibilityInfo: 'Aged 16+ for gearless 2-wheelers, 18+ for light motor vehicles, and 20+ for transport/commercial vehicles.',
    externalLink: 'https://sarathi.parivahan.gov.in'
  },
  {
    id: 'rti-assistant',
    name: 'RTI Assistant',
    category: 'Citizen Services',
    description: 'Draft Right to Information (RTI) requests step-by-step to seek official public records from state departments.',
    requiredDocuments: ['Aadhaar Card / Citizen ID', 'Specific public department name', 'Structured queries list'],
    eligibilityInfo: 'Any citizen of India seeking public records from Odisha state authorities.',
    externalLink: 'https://rtionline.odisha.gov.in'
  },
  {
    id: 'scheme-finder',
    name: 'Government Scheme Finder',
    category: 'Citizen Services',
    description: 'AI-assisted state welfare scheme finder based on your age, category, income, and profession.',
    requiredDocuments: ['Income Proof', 'Caste Proof', 'Aadhaar Card'],
    eligibilityInfo: 'Citizens of Odisha looking to search and filter schemes they might be entitled to.',
    externalLink: 'https://odishaone.gov.in'
  },
  // ODISHA SERVICES
  {
    id: 'odisha-one',
    name: 'Odisha One Services',
    category: 'Odisha Services',
    description: 'Single-window access to multi-departmental citizen services, utilities, and municipal licenses.',
    requiredDocuments: ['Aadhaar Card', 'Voter Card', 'Mobile Number'],
    eligibilityInfo: 'All citizens, businesses, and entities operating or residing in Odisha.',
    externalLink: 'https://odishaone.gov.in'
  },
  {
    id: 'edistrict-services',
    name: 'e-District Services',
    category: 'Odisha Services',
    description: 'The core platform for issuing statutory certificates like Income, Caste, Resident, Guardianship, and Legal Heir.',
    requiredDocuments: ['Aadhaar Card', 'RoR Copy (Land Record)', 'Self-Declaration'],
    eligibilityInfo: 'Registered citizens of Odisha state.',
    externalLink: 'https://edistrict.odisha.gov.in'
  },
  {
    id: 'scholarship-services',
    name: 'Scholarship Services',
    category: 'Odisha Services',
    description: 'State Scholarship Portal of Odisha, automating merit and post-matric scholarship disbursements.',
    requiredDocuments: ['Aadhaar Card', 'Marksheet', 'Income Certificate', 'Caste Certificate'],
    eligibilityInfo: 'Odisha domicile students currently pursuing pre-matric, post-matric, or professional higher education.',
    externalLink: 'https://scholarship.odisha.gov.in'
  },
  {
    id: 'college-admission',
    name: 'College Admission Services',
    category: 'Odisha Services',
    description: 'SAMS Odisha (Student Academic Management System) for smooth online admissions in Higher Secondary (+2), Degree (+3), and ITI colleges.',
    requiredDocuments: ['10th/12th Marksheet', 'School/College Leaving Certificate', 'Aadhaar Card', 'Caste Certificate (if claiming reservation)'],
    eligibilityInfo: 'Students seeking academic admission within Odisha boards and universities.',
    externalLink: 'https://samsodisha.gov.in'
  },
  {
    id: 'student-welfare',
    name: 'Student Welfare Services',
    category: 'Odisha Services',
    description: 'Access welfare programs like free laptops, Biju Yuva Sashaktikaran, bicycle distribution, and hostel support schemes.',
    requiredDocuments: ['College Identity Card', 'Aadhaar Card', 'Academic Marksheet'],
    eligibilityInfo: 'Underprivileged, tribal, or top-merit students enrolled in Odisha government educational organizations.',
    externalLink: 'https://samsodisha.gov.in'
  },
  {
    id: 'gov-recruitment',
    name: 'Government Recruitment Information',
    category: 'Odisha Services',
    description: 'Access the latest recruitment notifications, eligibility requirements, and guidelines for OPSC, OSSC, and OSSSC boards.',
    requiredDocuments: ['Educational certificates', 'Caste Certificate', 'Employment Exchange Card'],
    eligibilityInfo: 'Job seekers who have completed Matric, Graduation, or professional diplomas and fit specific age criteria.',
    externalLink: 'https://ossc.gov.in'
  }
];

export const CATEGORIES = [
  'All Services',
  'Citizen Services',
  'Odisha Services'
];
