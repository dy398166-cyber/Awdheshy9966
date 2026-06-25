import { ServiceDetail } from '../types';

export const SERVICES: ServiceDetail[] = [
  {
    id: 'income-cert',
    name: 'Income Certificate',
    category: 'Certificates',
    description: 'Apply for official certification of your annual family income for educational, scholarship, or welfare benefits.',
    requiredDocuments: ['Aadhaar Card', 'Salary Slip or Land Revenue Receipt', 'Self-Declaration Form', 'Passport Size Photo'],
    eligibilityInfo: 'Any citizen of the state who needs to certify their annual household income. No specific income limit to apply.',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'residence-cert',
    name: 'Residence Certificate',
    category: 'Certificates',
    description: 'Obtain proof of local residence within the state, essential for state admissions, jobs, and regional schemes.',
    requiredDocuments: ['Aadhaar Card', 'Ration Card or Voter ID', 'Land Deed (Patta) or Electricity Bill', 'School Leaving Certificate'],
    eligibilityInfo: 'Must be a continuous resident of the state for at least 1 year (or as specified by state rules).',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'caste-cert',
    name: 'Caste Certificate',
    category: 'Certificates',
    description: 'Official certification verifying belonging to specific categories (SC/ST/OBC/SEBC) for reserved benefits.',
    requiredDocuments: ['Aadhaar Card', 'Caste details of father/relatives', 'Land Revenue Copy', 'Self-Declaration of Caste status'],
    eligibilityInfo: 'Must belong to SC, ST, OBC, or SEBC list as recognized by the state guidelines.',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'scholarship-apply',
    name: 'State Scholarship',
    category: 'Student Services',
    description: 'Apply for Post-Matric, Pre-Matric, and Merit-based scholarship programs offered by different state departments.',
    requiredDocuments: ['Aadhaar Card', 'Income Certificate', 'Caste Certificate', 'Previous Academic Marksheet', 'Bank Passbook Front Page'],
    eligibilityInfo: 'Must be enrolled in a recognized institution, hold a valid income certificate below threshold (e.g., 2.5 LPA), and have appropriate caste/merit eligibility.',
    externalLink: 'https://scholarship.odisha.gov.in'
  },
  {
    id: 'birth-cert',
    name: 'Birth Certificate',
    category: 'Certificates',
    description: 'Register and request a verified copy of Birth Certificate for proof of age and registration.',
    requiredDocuments: ['Hospital Discharge Summary', 'Aadhaar Card of Parents', 'Verification Report from Local Authority'],
    eligibilityInfo: 'Parents of the newborn or person seeking late birth registration (requires magistrate order for >1 year delay).',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'death-cert',
    name: 'Death Certificate',
    category: 'Certificates',
    description: 'Register and request a verified copy of Death Certificate for legal and pension-related processes.',
    requiredDocuments: ['Hospital Death Summary', 'Aadhaar Card of Deceased', 'Voter ID of Applicant', 'Local Authority Consent'],
    eligibilityInfo: 'Immediate relative or legal heir of the deceased person.',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'pension-services',
    name: 'Pension Scheme Benefit',
    category: 'Pension Services',
    description: 'Submit forms for old age pension, widow pension, or disability pension benefits.',
    requiredDocuments: ['Aadhaar Card', 'Age Proof Certificate', 'Income Certificate (under 50k annual)', 'Disability Certificate (if applicable)', 'Bank Details'],
    eligibilityInfo: 'Aged 60+ for Old Age, or widows 18+, or individuals with 40%+ certified disability, residing in state, living below poverty line.',
    externalLink: 'https://edistrict.odisha.gov.in/loginWindow.do'
  },
  {
    id: 'student-portal',
    name: 'Higher Education Hub',
    category: 'Student Services',
    description: 'Access student-specific details, college admissions portals, result links, and exam dates.',
    requiredDocuments: ['Aadhaar Card', '10th & 12th Marksheets', 'Migration Certificate', 'Transfer Certificate'],
    eligibilityInfo: 'Students seeking higher secondary, graduation, or professional courses inside the state.',
    externalLink: 'https://scholarship.odisha.gov.in'
  }
];

export const CATEGORIES = [
  'All Services',
  'Certificates',
  'Student Services',
  'Pension Services'
];
