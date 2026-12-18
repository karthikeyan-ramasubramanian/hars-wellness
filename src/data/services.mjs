import { TOPIC_LABELS, CALLBACK_LABELS } from '../../shared/enquiry-rules.mjs';

/**
 * Service summaries reused by the home page, the services hub and the enquiry form.
 * Wording is deliberately modest: no cure, outcome or "best" claims (see docs/SEO_GEO_AEO_STRATEGY.md).
 */
export const services = [
  {
    id: 'naturopathy',
    topic: 'consultation', // enquiry form topic preselected by Book links
    path: '/naturopathy',
    name: 'Naturopathy',
    summary: 'Consultation-led care built on diet, lifestyle, yoga and natural therapies, planned around your health history and goals.',
    tags: ['Diet guidance', 'Detox programmes', 'Hydrotherapy', 'Mud therapy', 'Cupping', 'Acupuncture', 'Reflexology', 'Therapeutic massage'],
  },
  {
    id: 'pcos',
    topic: 'womens-wellness', // enquiry form topic preselected by Book links
    path: '/pcos-lifestyle-support',
    name: 'Women’s wellness & PCOS support',
    summary: 'Practical help with nutrition, activity, sleep and stress for women managing PCOS or irregular cycles, alongside their gynaecologist’s care.',
    tags: ['Nutrition', 'Yoga', 'Stress and sleep', 'Regular follow-up'],
  },
  {
    id: 'facial-lifting',
    topic: 'facial-lifting', // enquiry form topic preselected by Book links
    path: '/manual-facial-lifting',
    name: 'Manual facial lifting',
    summary: 'Hands-on face sculpting massage aimed at relaxation and a refreshed look. Gentle and non-invasive, with realistic, temporary results.',
    tags: ['Manual facial lifting', 'Face sculpting massage', 'Facial cupping'],
  },
  {
    id: 'aesthetic',
    topic: 'skin', // enquiry form topic preselected by Book links
    path: '/aesthetic',
    name: 'Aesthetic & skin care',
    summary: 'Facial treatments chosen for your skin, from Hydra facial and hydration treatments to chemical peels.',
    tags: ['Hydra facial', 'Skin hydration', 'Chemical peel', 'Personalised facial care'],
  },
  {
    id: 'yoga',
    topic: 'yoga', // enquiry form topic preselected by Book links
    path: '/yoga',
    name: 'Yoga & wellness',
    summary: 'Guided yoga, breathing and relaxation for adults and children, adapted to your health and experience.',
    tags: ['Yoga sessions', 'Breathing practice', 'Meditation'],
  },
];

/** Enquiry form options come from the shared rules so the form and the server can never disagree. */
export const enquiryTopics = Object.entries(TOPIC_LABELS).map(([value, label]) => ({ value, label }));
export const callbackTimes = Object.entries(CALLBACK_LABELS).map(([value, label]) => ({ value, label }));
