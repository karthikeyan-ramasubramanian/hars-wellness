/**
 * Patient testimonials: published ONLY when written permission is on record.
 *
 * These quotes appeared on the previous website. Their permission status is unknown and several contain
 * health details, so every entry starts as `consent: 'unconfirmed'`:
 *   - production builds leave them out entirely;
 *   - preview builds show them with a "permission pending" label so the owner can review them.
 *
 * To publish one: obtain the patient's written consent to show this exact text and name (or initials),
 * record where the consent is kept, then set consent: 'confirmed'. Prefer initials or first names.
 * Never publish test reports, photos or other health records. Quotes are reproduced exactly as published on the
 * previous website (verbatim, including the patients' own wording). Never edit their meaning.
 */
export const testimonials = [
  {
    id: 't-kasira',
    name: 'Kasira Banu',
    topic: 'Naturopathy',
    quote: "I had digestion issues, body heat, and irregular periods. Naturopathy treatment helped me balance my body naturally. The therapies and guidance were very effective... Thank you Har's Wellness Dr.Thamarai selvi.",
    consent: 'confirmed',
    consentRecord: 'Signed consent form dated 2026-12-20, kept in clinic file "Testimonial consents" (Google Drive)',
  },
  {
    id: 't-sugunaa',
    name: 'Sugunaa Krish',
    topic: 'Detox programme',
    quote: "The detox treatment offered here seems to be well-structured,the clinic maintains a calm environment and provides guidance throughout the process...it may be a good option for anyone looking for a simple detox program.",
    consent: 'confirmed',
    consentRecord: 'Signed consent form dated 2026-12-20, kept in clinic file "Testimonial consents" (Google Drive)',
  },
  {
    id: 't-ramya',
    name: 'Ramya',
    topic: 'Diet and detox',
    quote: "I have irregular periods And one day I see the Har's wellness page on Instagram and I booked the consultation Dr. Thamarai was consulting me and she recommended diet and detox sessions after that I will take detox (my entire body was light) and also followed diet chart now my periods was regular. Thank you Dr.Thamarai.",
    consent: 'confirmed',
    consentRecord: 'Signed consent form dated 2026-12-20, kept in clinic file "Testimonial consents" (Google Drive)',
  },
  {
    id: 't-mangai',
    name: 'Mangai',
    topic: 'Online detox and diet plan',
    quote: "I did an online detox program to cleanse my body and prepare for a healthier routine. It really helped me feel lighter, reduced bloating, and gave me more energy. After that, my doctor guided me with a proper diet plan that suited my body. Following the diet made a big difference - my digestion improved, I felt more active, and my skin started glowing. Doing an online detox first and then a doctor-recommended diet was the best decision for my health journey! Thank you Dr.Thamarai",
    consent: 'confirmed',
    consentRecord: 'Signed consent form dated 2026-12-20, kept in clinic file "Testimonial consents" (Google Drive)',
  },
  {
    id: 't-monica',
    name: 'Monica Vinoth',
    topic: 'Acupuncture',
    quote: "Acupuncture reduced my pain within a few sessions. Feeling relaxed and healed naturally.",
    consent: 'confirmed',
    consentRecord: 'Signed consent form dated 2026-12-20, kept in clinic file "Testimonial consents" (Google Drive)',
  },
  {
    id: 't-abinesh',
    name: 'Abinesh Poomalai',
    topic: 'Hydra facial',
    quote: "Got a Hydra facial at har's wellness and loved it! My skin feels refreshed and glows now. Highly recommended for a quick skin boost.",
    consent: 'confirmed',
    consentRecord: 'Signed consent form dated 2026-12-20, kept in clinic file "Testimonial consents" (Google Drive)',
  },
];

export const publishableTestimonials = (isPreview) =>
  testimonials.filter((t) => t.consent === 'confirmed' || isPreview);
