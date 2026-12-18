/** Primary navigation (compact, services grouped) and footer link groups. */
export const primaryNav = [
  { path: '/about', label: 'About' },
  {
    path: '/services',
    label: 'Services',
    children: [
      { path: '/naturopathy', label: 'Naturopathy', desc: 'Consultations, diet guidance and natural therapies' },
      { path: '/pcos-lifestyle-support', label: 'Women’s wellness & PCOS', desc: 'Lifestyle support alongside medical care' },
      { path: '/aesthetic', label: 'Aesthetic care', desc: 'Hydra facial, chemical peel, facial cupping' },
      { path: '/manual-facial-lifting', label: 'Manual facial lifting', desc: 'Hands-on face sculpting massage' },
      { path: '/yoga', label: 'Yoga & wellness', desc: 'Guided yoga, breathing and relaxation' },
    ],
  },
  { path: '/knowledge-centre', label: 'Knowledge Centre' },
  { path: '/faq', label: 'FAQs' },
  { path: '/contact', label: 'Contact' },
];

export const footerNav = [
  {
    title: 'Care',
    links: [
      { path: '/services', label: 'All services' },
      { path: '/naturopathy', label: 'Naturopathy' },
      { path: '/pcos-lifestyle-support', label: 'Women’s wellness & PCOS' },
      { path: '/aesthetic', label: 'Aesthetic care' },
      { path: '/manual-facial-lifting', label: 'Manual facial lifting' },
      { path: '/yoga', label: 'Yoga & wellness' },
    ],
  },
  {
    title: 'Clinic',
    links: [
      { path: '/about', label: 'About the clinic' },
      { path: '/dr-thamaraiselvi', label: 'Dr. Thamaraiselvi P' },
      { path: '/testimonials', label: 'Patient stories' },
      { path: '/knowledge-centre', label: 'Knowledge Centre' },
      { path: '/faq', label: 'FAQs' },
      { path: '/contact', label: 'Contact & directions' },
      { path: '/privacy', label: 'Privacy notice' },
    ],
  },
];
