export interface SampleScenario {
  id: string;
  label: string;
  category: string;
  request: string;
}

export const SAMPLE_SCENARIOS: SampleScenario[] = [
  {
    id: 'ecommerce',
    label: 'E-commerce Website',
    category: 'Retail',
    request:
      'Build a modern e-commerce website for my clothing business. It should be simple, attractive and mobile-friendly. Add payment integration and finish as soon as possible. I will provide product images.',
  },
  {
    id: 'portfolio',
    label: 'Portfolio Website',
    category: 'Personal Brand',
    request:
      'Build a 5-page portfolio website with Home, About, Projects, Services and Contact pages. It should look professional and clean, and load fast on phones.',
  },
  {
    id: 'mobile-app',
    label: 'Mobile Application',
    category: 'EdTech',
    request:
      'Create a beautiful, user-friendly mobile application for students to organize class notes and assignment reminders. Needs offline support and push notifications.',
  },
  {
    id: 'business-site',
    label: 'Business Website',
    category: 'Corporate',
    request:
      'We need a scalable business website for our accounting firm with a contact form, service overview pages, and client testimonial section. Launch target is next month.',
  },
  {
    id: 'saas-product',
    label: 'SaaS Product',
    category: 'B2B SaaS',
    request:
      'Build a SaaS dashboard MVP for small logistics teams to track shipments and driver assignments. Must support role-based access, CSV export, and be secure and easy to use.',
  },
  {
    id: 'college-system',
    label: 'College Management System',
    category: 'Education',
    request:
      'Develop a college management system web portal for student attendance, exam results, and fee status tracking. Admin and faculty roles are required. Deliver by January 15, 2027.',
  },
];

