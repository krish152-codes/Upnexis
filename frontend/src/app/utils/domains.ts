export interface DomainCategory {
  category: string;
  domains: string[];
}

export const DOMAIN_CATEGORIES: DomainCategory[] = [
  {
    category: 'Engineering & Technology',
    domains: [
      'Computer Science Engineering',
      'Artificial Intelligence & Machine Learning',
      'Data Science',
      'Information Technology',
      'Mechanical Engineering',
      'Civil Engineering',
      'Electrical Engineering',
      'Electronics & Communication',
      'Chemical Engineering',
      'Biotechnology Engineering',
      'Aerospace Engineering',
      'Robotics Engineering',
      'Mechatronics Engineering',
      'Automobile Engineering',
      'Industrial Engineering',
      'Production Engineering',
      'Instrumentation Engineering',
      'Metallurgical Engineering',
      'Mining Engineering',
      'Petroleum Engineering',
      'Agricultural Engineering',
      'Environmental Engineering',
      'Marine Engineering',
      'Biomedical Engineering',
      'Software Engineering',
      'Cybersecurity',
      'Cloud Computing',
      'DevOps Engineering',
      'Blockchain Technology',
      'IoT (Internet of Things)',
      'Quantum Computing',
    ],
  },
  {
    category: 'Sciences',
    domains: [
      'Physics',
      'Chemistry',
      'Biology',
      'Mathematics',
      'Statistics',
      'Environmental Science',
      'Zoology',
      'Botany',
      'Microbiology',
      'Biochemistry',
      'Biotechnology',
      'Geology',
      'Astronomy',
      'Astrophysics',
      'Neuroscience',
      'Genetics',
      'Marine Biology',
      'Forensic Science',
    ],
  },
  {
    category: 'Commerce & Business',
    domains: [
      'BBA (Business Administration)',
      'MBA',
      'B.Com (General)',
      'B.Com (Accounting & Finance)',
      'B.Com (Banking & Insurance)',
      'B.Com (Taxation)',
      'B.Com (E-Commerce)',
      'Finance',
      'Accounting',
      'Marketing',
      'Business Analytics',
      'Entrepreneurship',
      'Human Resources',
      'Operations Management',
      'Supply Chain Management',
      'International Business',
      'Investment Banking',
      'Financial Planning',
      'Digital Marketing',
      'Brand Management',
    ],
  },
  {
    category: 'Arts & Humanities',
    domains: [
      'Psychology',
      'Literature',
      'English',
      'Sociology',
      'Political Science',
      'History',
      'Philosophy',
      'Economics',
      'Geography',
      'Anthropology',
      'Journalism & Mass Communication',
      'Media Studies',
      'Film Studies',
      'Theatre Arts',
      'Music',
      'Fine Arts',
      'Creative Writing',
      'Linguistics',
      'Cultural Studies',
    ],
  },
  {
    category: 'Medical & Health',
    domains: [
      'MBBS (Medicine)',
      'BDS (Dental Surgery)',
      'Nursing',
      'Pharmacy',
      'Public Health',
      'BAMS (Ayurvedic Medicine)',
      'BHMS (Homeopathy)',
      'Physiotherapy',
      'Occupational Therapy',
      'Medical Lab Technology',
      'Radiology',
      'Veterinary Science',
      'Nutrition & Dietetics',
      'Clinical Psychology',
      'Sports Medicine',
    ],
  },
  {
    category: 'Law',
    domains: [
      'LLB (Law)',
      'BA LLB (Integrated)',
      'BBA LLB (Integrated)',
      'Corporate Law',
      'Criminal Law',
      'Constitutional Law',
      'International Law',
      'Intellectual Property Law',
      'Cyber Law',
      'Tax Law',
      'Environmental Law',
    ],
  },
  {
    category: 'Design & Creative',
    domains: [
      'B.Des (Design)',
      'B.Arch (Architecture)',
      'Interior Design',
      'Fashion Design',
      'Graphic Design',
      'UI/UX Design',
      'Product Design',
      'Game Design',
      'Animation',
      '3D Modeling',
      'Industrial Design',
      'Textile Design',
      'Jewelry Design',
    ],
  },
  {
    category: 'Agriculture & Food',
    domains: [
      'B.Sc Agriculture',
      'Horticulture',
      'Forestry',
      'Agricultural Engineering',
      'Food Technology',
      'Dairy Technology',
      'Fisheries Science',
      'Organic Farming',
    ],
  },
  {
    category: 'Hospitality & Tourism',
    domains: [
      'Hotel Management',
      'Culinary Arts',
      'Travel & Tourism Management',
      'Event Management',
      'Aviation & Hospitality',
    ],
  },
  {
    category: 'Education & Teaching',
    domains: [
      'B.Ed (Education)',
      'M.Ed',
      'D.El.Ed',
      'Early Childhood Education',
      'Special Education',
      'Physical Education',
    ],
  },
  {
    category: 'Social Sciences',
    domains: [
      'Social Work',
      'Development Studies',
      'Gender Studies',
      'Urban Planning',
      'Public Administration',
      'International Relations',
    ],
  },
  {
    category: 'Computer Applications',
    domains: [
      'BCA (Computer Applications)',
      'MCA',
      'Web Development',
      'Mobile App Development',
      'Full Stack Development',
      'Frontend Development',
      'Backend Development',
      'Database Administration',
    ],
  },
  {
    category: 'Others',
    domains: [
      'Library Science',
      'Photography',
      'Videography',
      'Sports Management',
      'Fashion Merchandising',
      'Cosmetology',
      'Acting',
    ],
  },
];

export const getAllDomains = (): string[] => {
  return DOMAIN_CATEGORIES.flatMap((cat) => cat.domains);
};

export const getDomainsByCategory = (category: string): string[] => {
  const cat = DOMAIN_CATEGORIES.find((c) => c.category === category);
  return cat ? cat.domains : [];
};

export const getCategoryForDomain = (domain: string): string | null => {
  for (const cat of DOMAIN_CATEGORIES) {
    if (cat.domains.includes(domain)) {
      return cat.category;
    }
  }
  return null;
};
