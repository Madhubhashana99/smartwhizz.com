import type { ProcessStage, ReasonItem, ServiceItem } from '../types/site';

export const SERVICES: ServiceItem[] = [
  {
    index: '01',
    title: 'Web Development',
    items: [
      'Custom website development',
      'Business and portfolio websites',
      'E-commerce solutions',
      'SEO and performance optimization',
      'Website maintenance and support',
    ],
  },
  {
    index: '02',
    title: 'Mobile & Software Development',
    items: [
      'Android applications',
      'Custom software solutions',
      'Full-stack application development',
      'API integration',
      'Business management systems',
    ],
  },
  {
    index: '03',
    title: 'Travel & Hospitality Solutions',
    items: [
      'Travel agency websites',
      'Tour booking platforms',
      'Hotel and resort websites',
      'Online reservation systems',
      'Travel management solutions',
    ],
  },
  {
    index: '04',
    title: 'Academic & Technical Support',
    items: [
      'Programming assistance',
      'SQL and database-related tasks',
      'Technical documentation',
      'Project guidance',
      'Reports and presentations',
    ],
    note: 'Support is provided for learning and project development.',
  },
  {
    index: '05',
    title: 'Digital & Creative Solutions',
    items: [
      'Graphic design',
      'Digital branding',
      'Business promotional materials',
      'Creative digital content',
      'Customized design solutions',
    ],
  },
];

export const WHY_CHOOSE_US: ReasonItem[] = [
  {
    index: '01',
    title: 'Customized Solutions',
    description: 'Every project is designed around your specific needs.',
  },
  {
    index: '02',
    title: 'Affordable Pricing',
    description: 'Quality digital services at competitive prices.',
  },
  {
    index: '03',
    title: 'Quality & Reliability',
    description: 'We focus on delivering dependable results.',
  },
  {
    index: '04',
    title: 'Modern Technology',
    description: 'Using modern tools and technologies to build effective solutions.',
  },
  {
    index: '05',
    title: 'Customer-Focused Approach',
    description: 'Your satisfaction is our priority.',
  },
  {
    index: '06',
    title: 'Dedicated Support',
    description: 'We are here to support you throughout your project.',
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    number: '01',
    title: 'Understanding Your Requirements',
    description: 'We discuss your ideas, goals, and project requirements.',
  },
  {
    number: '02',
    title: 'Planning & Design',
    description: 'We prepare a suitable solution, project structure, and design.',
  },
  {
    number: '03',
    title: 'Development & Implementation',
    description: 'We turn the approved concept into a functional solution.',
  },
  {
    number: '04',
    title: 'Testing & Delivery',
    description: 'We test the solution to ensure quality and reliability before delivery.',
  },
  {
    number: '05',
    title: 'Support & Maintenance',
    description: 'We provide ongoing assistance and improvements when required.',
  },
];

export const CONTACT_INFO = {
  // Replace with your official SmartWhizz email address to receive form inquiries
  email: 'madhubhashana99@gmail.com',
  phoneDisplay: '+94 77 875 9767',
  phoneHref: 'tel:+94778759767',
  whatsappDisplay: '+94 78 751 3020',
  whatsappHref: 'https://wa.me/94787513020',
  location: 'Colombo, Sri Lanka',
  facebookLabel: 'SmartWhizz Solutions',
  facebookHref: 'https://www.facebook.com/groups/1396411244559836/user/61574850454863/',
} as const;
