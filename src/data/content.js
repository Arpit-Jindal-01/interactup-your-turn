// Everything the site says about InteractUp lives here. Source: interactup.in and
// InteractUp's Unstop listings, read on 23 Dec 2026.
export const LINKS = {
  whatsapp: 'https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0',
  partner: 'https://wa.me/918383848516',
  linkedin: 'https://www.linkedin.com/company/interactup/',
  instagram: 'https://www.instagram.com/interactup/',
  assets: 'https://interactup.in/',
};

export const TOPICS = [
  { id: 'attendance', en: 'College attendance should be optional', hi: 'कॉलेज में हाज़िरी अनिवार्य नहीं होनी चाहिए' },
  { id: 'groupwork', en: 'Group projects teach more than exams', hi: 'ग्रुप प्रोजेक्ट परीक्षा से ज़्यादा सिखाते हैं' },
  { id: 'startup', en: 'Your first job should be at a startup', hi: 'पहली नौकरी स्टार्टअप में होनी चाहिए' },
  { id: 'ai', en: 'AI should be allowed in assignments', hi: 'असाइनमेंट में AI की इजाज़त होनी चाहिए' },
  { id: 'cgpa', en: 'CGPA matters less than people say', hi: 'CGPA उतना मायने नहीं रखता जितना लोग कहते हैं' },
  { id: 'social', en: 'Social media is good for students', hi: 'सोशल मीडिया छात्रों के लिए अच्छा है' },
  { id: 'cooking', en: 'Every student should learn to cook', hi: 'हर छात्र को खाना बनाना सीखना चाहिए' },
];

// closes: last date to register (YYYY-MM-DD), or null when no date is published.
export const EVENTS = [
  { id: 'debate', title: 'The Great Debate: delimitation and political representation', kind: 'Debate', closes: '2026-12-23', fee: 'See listing', who: 'Individual', link: 'https://unstop.com/competitions/the-great-debate-delimitation-and-the-future-of-political-representation-interactup-1839490', desc: 'Argue an assigned side, take crossfire and handle surprise motions on how seats should be shared between states.' },
  { id: 'nexus', title: 'InteractUp Nexus National Hackathon', kind: 'Hackathon', closes: '2026-12-30', fee: 'See listing', who: 'Teams of 1 to 3', link: 'https://unstop.com/hackathons/interactup-nexus-national-hackathon-interactup-1828645', desc: 'Redesign, build and deploy a new InteractUp website. ₹50,000 prize pool, plus a possible ₹50,000 bonus.' },
  { id: 'cofounder', title: 'Be a co-founder: build a social experiences brand', kind: 'Startup', closes: '2027-01-29', fee: 'See listing', who: 'Teams of 1 to 4', link: 'https://unstop.com/competitions/be-a-co-founder-strangers-meet-and-event-hosting-interactup-1825465', desc: 'Find the opportunity, design the business and plan its operations. Investment of up to ₹1,00,000, subject to evaluation and agreed terms.' },
  { id: 'valuation', title: 'Valuation Vanguard 2026', kind: 'Finance', closes: null, fee: 'See listing', who: 'Individual', link: 'https://unstop.com/competitions/valuation-vanguard-2026-live-mentorship-financial-modelling-and-valuation-from-basics-to-advanced-interactu-1839496', desc: 'Free live mentorship on financial modelling, then research one company and present what it is worth.' },
];

const F = (id) => 'https://forms.gle/' + id;
export const PROGRAMMES = [
  { name: 'Weekend debates and contests', group: 'Speak', cost: 'Free', link: LINKS.whatsapp, desc: 'Impromptu debates, speaking contests and mock interviews.' },
  { name: 'Fluency batches', group: 'Speak', cost: 'Free', link: F('SZy3e6jAoV2F4b1NA'), desc: 'Weekly speaking practice with Shweta Shukla, four people to a batch.' },
  { name: 'Theatre group', group: 'Speak', cost: 'Free', link: F('PW6s6u4vn4RMKpxs8'), desc: 'Script reading, writing and live acting.' },
  { name: 'InspireTalk', group: 'Speak', cost: 'Free', link: LINKS.whatsapp, desc: 'Sessions with founders, VPs and industry leaders.' },
  { name: 'Mind Nutrients', group: 'Work', cost: 'Invite only', link: F('HPDf9FKAobU9k91t7'), desc: 'Members teach each other valuation, AI tools and strategy every week.' },
  { name: 'Live projects', group: 'Work', cost: 'Free', link: LINKS.whatsapp, desc: 'Mystery audits, stock audits and market research in Indian cities.' },
  { name: 'InteractUp Professionals', group: 'Work', cost: 'Free', link: F('VrsZXdP883nYTSEh6'), desc: 'City meetups for people already working, with referrals and job leads.' },
  { name: 'LinkedIn branding', group: 'Work', cost: 'Paid', link: 'https://lnkd.in/dD9iUi76', desc: 'Profile help, CV reviews and reach. One payment for lifetime access.' },
  { name: 'Blueprint Syndicate', group: 'Build', cost: 'Free', link: F('HYiU5XBBmQqhFTzx6'), desc: 'Design a business model with others and test the idea live.' },
  { name: 'Start-Up Group', group: 'Build', cost: 'Free', link: LINKS.whatsapp, desc: 'Pitch practice, funding expos and other founders.' },
  { name: 'Connect Circle', group: 'Belong', cost: 'Free', link: F('EJ5njy2RpcLyCZdo7'), desc: 'Small circles of 10 to 12 people for friendship and support.' },
  { name: 'InteractUp Social', group: 'Belong', cost: 'Free', link: LINKS.whatsapp, desc: 'Volunteering in schools and local communities.' },
  { name: 'InteractUp International', group: 'Belong', cost: 'Free', link: LINKS.whatsapp, desc: 'Monthly youth meets with delegates from other countries.' },
];

export const COLLEGE_BENEFITS = [
  ['Campus competitions', 'Speaking and leadership contests for students of every branch.'],
  ['Live projects', 'Industry assignments brought to campus and shaped around what you need.'],
  ['Internships', 'Openings matched to your calendar and your students’ subjects.'],
  ['Immersion programmes', 'Structured group visits, including the New Delhi edition.'],
  ['International exposure', 'Selected students join monthly meets with global delegates.'],
  ['Research with your faculty', 'Test new ways to support students and keep what works.'],
];

export const PROJECTS = [
  ['Mystery audit', 'Trained student observers check service at stores and branches.'],
  ['Fixed asset audit', 'Physical checks, tagging and matching of assets to records.'],
  ['Stock audit', 'Counts at warehouses and shops.'],
  ['Market and youth research', 'Field surveys, retail checks and consumer insight.'],
  ['Campus activation', 'Launches and awareness drives across 45+ campuses.'],
  ['Competitions with your brand', 'Case leagues and challenges designed and run for you.'],
];

const m = (name, role, img) => ({ name, role, img: img ? `assets/images/committee/${img}.png` : null });
export const COMMITTEE = [
  m('Megha', 'President', 'megha'), m('Nayna', 'General Secretary', 'nayna'),
  m('Kritika', 'Founder’s Office'),
  ...['Farahan', 'Nishita', 'Indhuja', 'Deven', 'Sai', 'Ananya', 'Somyaditya', 'Vedika', 'Nikhil'].map((n) => m(n, 'Core member', n.toLowerCase())),
  ...['Ankur', 'Tauheed', 'Dhruv', 'Shreenithi Shanmuganathan'].map((n) => m(n, 'Core member')),
];
