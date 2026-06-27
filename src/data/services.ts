import { ServiceDetail } from '../types';

export const SERVICES: ServiceDetail[] = [
  // 1. Education Related
  {
    id: 'higher-secondary-admission',
    name: 'Higher Secondary Admission',
    category: 'Education Related',
    description: 'Online Admission Portal for Higher Secondary school selection and enrollment.',
    requiredDocuments: ['Secondary School Certificate', 'School Leaving Certificate', 'Aadhaar Card', 'Passport Photo'],
    eligibilityInfo: 'Students who have passed Secondary Matriculation or any recognized equivalent board.',
    externalLink: 'https://example.com/admissions-hsc'
  },
  {
    id: 'undergraduate-admission',
    name: 'Undergraduate Admission',
    category: 'Education Related',
    description: 'Online Degree Admission Portal for graduation selections across science, commerce, and arts courses.',
    requiredDocuments: ['Higher Secondary Certificate', 'College Leaving Certificate', 'Aadhaar Card', 'Category Proof (if applicable)'],
    eligibilityInfo: 'Students who have completed Higher Secondary (+2) level exams or equivalent recognized boards.',
    externalLink: 'https://example.com/admissions-ug'
  },
  {
    id: 'medical-admission',
    name: 'Medical Admissions Counseling',
    category: 'Education Related',
    description: 'State medical counseling system for professional healthcare courses under state college quotas.',
    requiredDocuments: ['Entrance Admit Card', 'Entrance Score Card', 'Resident Proof Document', 'Secondary & HSC Certificates'],
    eligibilityInfo: 'Candidates who qualified the national level medical entrance exam with matching domicile prerequisites.',
    externalLink: 'https://example.com/medical-counseling'
  },
  {
    id: 'vocational-admission',
    name: 'Vocational Training Admission',
    category: 'Education Related',
    description: 'Technical education online admissions for Industrial & Vocational Training Institutes.',
    requiredDocuments: ['Secondary School Marksheet', 'School Leaving Certificate', 'Aadhaar Card'],
    eligibilityInfo: 'Applicants seeking practical trade credentials, minimum age requirement of 14 years.',
    externalLink: 'https://example.com/vocational-admissions'
  },
  {
    id: 'nursing-admission',
    name: 'Nursing Studies Enrollment',
    category: 'Education Related',
    description: 'Nursing counseling portal for healthcare diploma and bachelor courses selection.',
    requiredDocuments: ['Science Marksheet', 'Residency Proof', 'Aadhaar Card', 'Medical Fitness Certificate'],
    eligibilityInfo: 'Candidates passing qualifying Science exams meeting standard academic norms.',
    externalLink: 'https://example.com/nursing-portal'
  },
  {
    id: 'academic-scholarship',
    name: 'Academic Scholarship Portal',
    category: 'Education Related',
    description: 'Consolidated scholarship portal facilitating merit-based and category-based financial aid payouts.',
    requiredDocuments: ['Annual Income Proof', 'Category Proof', 'Previous Year Academic Record', 'Aadhaar Card', 'Bank Passbook'],
    eligibilityInfo: 'Active students belonging to valid categories studying in recognized educational institutions.',
    externalLink: 'https://example.com/scholarships'
  },
  {
    id: 'student-loan',
    name: 'Student Loan Gateway',
    category: 'Education Related',
    description: 'Single-window access to check student loans, educational credit assistance, and interest support options.',
    requiredDocuments: ['Admission Letter', 'Academic Fee Breakdown', 'Co-borrower Income Verification', 'Aadhaar Card'],
    eligibilityInfo: 'Admitted students pursuing professional higher education in recognized institutes.',
    externalLink: 'https://example.com/student-loans'
  },

  // 2. Hospital Related
  {
    id: 'birth-records',
    name: 'Birth Registration & Records',
    category: 'Hospital Related',
    description: 'Apply for official registration of birth and obtain verified record documents from municipal authorities.',
    requiredDocuments: ['Hospital Discharge Summary', 'Parent Identity Cards', 'Aadhaar Card', 'Address Proof'],
    eligibilityInfo: 'Parents of the child, or immediate legal guardians. Requests are reviewed by local registrar.',
    externalLink: 'https://example.com/birth-registry'
  },
  {
    id: 'death-records',
    name: 'Death Registry & Archives',
    category: 'Hospital Related',
    description: 'Submit registry requests for death entries and receive authenticated certification for legal heirs.',
    requiredDocuments: ['Hospital Certification of Death', 'Deceased Identity Proof', 'Applicant ID Proof', 'Local Verification Form'],
    eligibilityInfo: 'Immediate relatives or registered legal heirs of the deceased individual.',
    externalLink: 'https://example.com/death-registry'
  },
  {
    id: 'disability-records',
    name: 'Disability Card & Assessment',
    category: 'Hospital Related',
    description: 'Welfare assessment portal for standard medical board evaluation and permanent identity cards.',
    requiredDocuments: ['Medical Diagnosis Reports', 'Recent Portrait Photo', 'Aadhaar Card', 'Address Proof'],
    eligibilityInfo: 'Any individual seeking formal medical board evaluation for specific bodily conditions.',
    externalLink: 'https://example.com/disability-card'
  },

  // 3. Job Related
  {
    id: 'clerical-recruitment',
    name: 'Clerical Recruitment Board',
    category: 'Job Related',
    description: 'Official recruitment portal for group administrative posts, state cadres, and executive clerk positions.',
    requiredDocuments: ['Graduation Marksheet', 'Secondary Language Pass Certificate', 'Employment Registry Card'],
    eligibilityInfo: 'Aged 18-38 years with a recognized bachelor degree or academic equivalent.',
    externalLink: 'https://example.com/jobs-clerical'
  },
  {
    id: 'subordinate-jobs',
    name: 'Subordinate Careers Portal',
    category: 'Job Related',
    description: 'District level clerical, revenue, field work, and technical support job application board.',
    requiredDocuments: ['Secondary/Diploma Certificates', 'Language Eligibility Proof', 'Aadhaar Card'],
    eligibilityInfo: 'Candidates meeting local district-specific age and academic conditions.',
    externalLink: 'https://example.com/jobs-district'
  },
  {
    id: 'railway-careers',
    name: 'Railway Careers System',
    category: 'Job Related',
    description: 'Public logistics and railway transport career openings for technical, office, and logistics roles.',
    requiredDocuments: ['Class 10/12 Marksheet', 'ITI / Vocational Diploma (if applicable)', 'Aadhaar Card', 'Category Certificate'],
    eligibilityInfo: 'Adult citizens satisfying physical, medical, and technical standard guidelines.',
    externalLink: 'https://example.com/jobs-railway'
  },
  {
    id: 'security-forces',
    name: 'Security & Defence Selection',
    category: 'Job Related',
    description: 'National security services portal for selection into protective forces, defensive commissions, and corps.',
    requiredDocuments: ['HSC Marksheet & Board Proof', 'Physical Assessment Form', 'Domicile Certificate', 'Character Certificate'],
    eligibilityInfo: 'Candidates meeting required age brackets, physical fitness criteria, and medical screening criteria.',
    externalLink: 'https://example.com/jobs-defense'
  },
  {
    id: 'staff-selection',
    name: 'Staff Selection Services',
    category: 'Job Related',
    description: 'Consolidated staff recruitment services for office assistants, investigators, and inspectors.',
    requiredDocuments: ['Academic Certificates', 'Recent Portrait Photo', 'Aadhaar Card', 'Signature Verification'],
    eligibilityInfo: 'Candidates satisfying the academic eligibility (Secondary to Graduation) for targeted job notifications.',
    externalLink: 'https://example.com/jobs-ssc'
  },

  // 4. Other Services
  {
    id: 'income-cert-apply',
    name: 'Income Certificate Apply',
    category: 'Other Services',
    description: 'Apply for a standard family income certificate to certify annual household earnings.',
    requiredDocuments: ['Aadhar Card', 'Passport Size Photo', 'ROR (Land Record)'],
    optionalDocuments: ['Income Proof (not mandatory)', 'RI Report (not mandatory)'],
    eligibilityInfo: 'Individuals seeking formal verification of annual household income.',
    externalLink: 'https://example.com/apply-income'
  },
  {
    id: 'caste-cert-apply',
    name: 'Caste Certificate Apply',
    category: 'Other Services',
    description: 'Apply for caste category certification to verify community status.',
    requiredDocuments: ['Aadhar Card', 'Passport Size Photo', 'ROR (Land Record)', 'RI Report'],
    optionalDocuments: ['Caste supporting proof (not mandatory)'],
    eligibilityInfo: 'Qualified applicants residing in standard community limits.',
    externalLink: 'https://example.com/apply-caste'
  },
  {
    id: 'resident-cert-apply',
    name: 'Resident Certificate Apply',
    category: 'Other Services',
    description: 'Apply for a standard local resident certificate verifying permanent domicile.',
    requiredDocuments: ['Aadhar Card', 'Passport Size Photo', 'ROR (Land Record)', 'Electricity Bill'],
    optionalDocuments: ['Additional Address Proof (not mandatory)'],
    eligibilityInfo: 'Individuals verifying ongoing residence at their designated domicile address.',
    externalLink: 'https://example.com/apply-resident'
  },
  {
    id: 'voter-registration',
    name: 'Voter Registration Service',
    category: 'Other Services',
    description: 'Voter services interface to submit new voter enrollments, coordinate corrections, or request replacements.',
    requiredDocuments: ['Age Proof Document', 'Address Proof Document', 'Passport Size Photo'],
    eligibilityInfo: 'Resident citizens who have completed or will have completed 18 years of age.',
    externalLink: 'https://example.com/voter-portal'
  },
  {
    id: 'tax-id-apply',
    name: 'Tax Account ID Application',
    category: 'Other Services',
    description: 'Standard system to apply for a new Permanent Account Tax ID Card or execute name/address corrections.',
    requiredDocuments: ['Aadhaar Card', 'Recent Passport Photo', 'Address Proof'],
    eligibilityInfo: 'Any citizen, earner, or institutional representative seeking a designated tax identity ledger.',
    externalLink: 'https://example.com/tax-id'
  },
  {
    id: 'driving-license',
    name: 'Driving License Registration',
    category: 'Other Services',
    description: 'Apply for standard operator permits, schedule learning exam bookings, or request permit renewals.',
    requiredDocuments: ['Aadhaar Card', 'Identity Proof', 'Medical Self-Report Document', 'Passport Photo'],
    eligibilityInfo: 'Minimum age of 18 years for regular light vehicles, or 16 years for gearless light vehicles.',
    externalLink: 'https://example.com/driving-permits'
  }
];

export const CATEGORIES = [
  'Education Related',
  'Hospital Related',
  'Job Related',
  'Other Services'
];
