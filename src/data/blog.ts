import { getCollection } from 'astro:content';

// Published posts, newest first. Drafts are visible while running `astro dev` only.
export const getPosts = async () =>
  (await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft)).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

export const productLink = {
  operations: { href: '/operations/', label: 'Fiblee Operations: production, stores and dispatch with an AI agent' },
  hr: { href: '/hr/', label: 'Fiblee HR: attendance, leave and payroll with an AI agent' },
  crm: { href: '/crm/', label: 'Fiblee CRM: leads, quotes and follow-ups with an AI agent' },
} as const;

export const fmtDate = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
