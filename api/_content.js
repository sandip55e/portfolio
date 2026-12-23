// Default site text, and a cleaner that keeps saved content in this exact shape.
const DEFAULTS = {
  meta: {
    title: 'Sandip Paul | React frontend developer',
    description: 'Portfolio of Sandip Paul, a React frontend developer building fast, accessible web interfaces.'
  },
  brand: { first: 'Sandip', last: 'Paul', logoMark: 'assets/logo-mark.png', logo: 'assets/logo.png' },
  nav: { work: 'Work', skills: 'Skills', journey: 'Journey', hire: 'Hire me' },
  hero: {
    title: 'I build React interfaces that feel fast.',
    text: "I'm Sandip Paul, a frontend developer. I turn designs into accessible, responsive products with clean, reusable components.",
    primary: 'See my work',
    secondary: 'Start a conversation',
    cardName: 'Sandip Paul',
    cardCut: 22,
    cardTheme: 'ink',
    cardAvailable: true,
    availableText: 'Available for work',
    busyText: 'Busy building'
  },
  work: { heading: 'Selected work', all: 'All', app: 'Web apps', dashboard: 'Dashboards', ui: 'UI libraries', demo: 'Live demo', code: 'Source code' },
  skills: {
    heading: 'What I work with',
    items: [
      { title: 'Core', text: 'React, JavaScript (ES2023), TypeScript, HTML, CSS' },
      { title: 'State and data', text: 'Redux Toolkit, Zustand, TanStack Query, REST, GraphQL' },
      { title: 'Styling', text: 'Tailwind CSS, CSS Modules, styled-components, Framer Motion' },
      { title: 'Frameworks and tools', text: 'Next.js, Vite, Git, Figma' },
      { title: 'Quality', text: 'Jest, React Testing Library, Playwright, Lighthouse, WCAG' }
    ]
  },
  journey: {
    heading: 'My journey',
    items: [
      { period: '2025 to now', title: 'React Developer, Your Company', text: 'Describe what you ship, who uses it, and one result you can measure.' },
      { period: '2023 to 2025', title: 'Frontend Developer, Previous Company', text: 'Name the product you worked on and the part you owned.' },
      { period: '2023', title: 'Your degree or course', text: 'Where you learned the fundamentals and what you built there.' }
    ]
  },
  contact: {
    heading: 'Have an interface to build?',
    text: 'Tell me about the project or role. You can also email me at',
    email: 'hello@example.com',
    nameLabel: 'Your name',
    emailLabel: 'Your email',
    messageLabel: 'Message',
    button: 'Send message',
    success: 'Message sent. I will reply to your email soon.',
    whatsapp: '',
    whatsappMessage: 'Hi Sandip, I found your portfolio and would like to talk about a project.'
  },
  footer: { name: 'Sandip Paul', top: 'Back to top' }
};

// Images: files shipped with the site, or https URLs (uploads).
const isImage = (v) => /^(assets\/[\w.-]+|https:\/\/[^\s"'<>]+)$/.test(v);

function clean(value, fallback, key = '') {
  if (Array.isArray(fallback)) {
    if (!Array.isArray(value)) return fallback;
    const shape = Object.fromEntries(Object.keys(fallback[0]).map((k) => [k, '']));
    return value.slice(0, 50).map((item) => clean(item, shape));
  }
  if (fallback && typeof fallback === 'object') {
    const source = value && typeof value === 'object' ? value : {};
    return Object.fromEntries(Object.entries(fallback).map(([k, v]) => [k, clean(source[k], v, k)]));
  }
  if (typeof value !== typeof fallback) return fallback;
  if (typeof value === 'number') return Math.min(36, Math.max(0, Math.round(value) || 0));
  if (typeof value === 'boolean') return value;
  const text = value.slice(0, 2000);
  if (key === 'logo' || key === 'logoMark') return isImage(text) ? text : fallback;
  if (key === 'whatsapp') return text.replace(/\D/g, '').slice(0, 15);
  if (key === 'cardTheme') return ['ink', 'ember', 'paper'].includes(text) ? text : fallback;
  return text;
}

module.exports = { DEFAULTS, clean };
