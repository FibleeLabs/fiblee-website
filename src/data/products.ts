export type Product = {
  slug: 'operations' | 'hr' | 'crm';
  image: { src: string; w: number; h: number; pos?: string; alt: string };
  name: string;
  status: 'live' | 'early';
  line: string;
  sub: string;
  replaces: string[];
  keeps: string[];
  modules: { name: string; body: string }[];
  agents: string[];
  faq: { q: string; a: string }[];
  cta: { label: string; href: string };
  band?: { src: string; w: number; h: number; alt: string; caption: string };
};


const demo = (s: string) => `mailto:hello@fiblee.com?subject=${encodeURIComponent(s)}`;

export const products: Product[] = [
  {
    slug: 'operations', name: 'Fiblee Operations', status: 'live',
    image: { src: '/images/ops-foundry-pour.webp', w: 1400, h: 933, pos: '62% 45%', alt: 'A foundry worker pouring molten iron from a ladle into sand moulds' },
    line: 'An agent that keeps every order on time.',
    sub: 'Foundry ERP for melting, moulding, finishing, lab, quality, stores, wages and dispatch. Its agent checks every heat and order as it happens, and tells you before something goes wrong. In daily use in a foundry.',
    replaces: ['Chasing late orders', 'Checking heat chemistry by hand', 'Counting stock before reordering', 'Working out contract wages'],
    keeps: ['Tally, for your books and GST', 'Your products, prices and customers', 'How your team already works'],
    modules: [
      { name: 'Melting and heats', body: 'Every heat with its charge mix, furnace and chemistry, traced to the castings it poured.' },
      { name: 'Moulding and core making', body: 'Moulding and pouring plans, sand mixing and core making, planned against open orders.' },
      { name: 'Fettling and finishing', body: 'Knock-out, fettling, shot blasting, cutting and heat treatment, each step with the date it really happened.' },
      { name: 'Lab and test certificates', body: 'Chemical and mechanical results against the grade’s limits, and test certificates ready for the customer.' },
      { name: 'Quality', body: 'Inspection, rejections, MPI, radiography and welding logs, CAPA and internal audits in one place.' },
      { name: 'Stores and job work', body: 'Gate entry, material inward, stock by location, quarantine, delivery challans and job work.' },
      { name: 'Contract wages', body: 'Piece-rate wages matched to what was really made, heat by heat, with differences shown before payroll.' },
      { name: 'Sales and dispatch', body: 'Enquiries, orders, dispatch and invoices, with tax from the ship-to address. Invoices go straight to Tally for the e-invoice and e-way bill.' },
      { name: 'Maintenance and customer portal', body: 'Machine breakdowns, assets and power readings; customers see their orders and download invoices.' },
    ],
    agents: [
      'Checks every heat’s chemistry and inspection result, and tells the floor before a bad casting moves on.',
      'Warns when an order will miss its dispatch date, with a note to the customer ready.',
      'Matches wages to output and lists only the ones that do not add up.',
      'Answers questions in plain words: “What did we ship to our biggest customer last month?”',
    ],
    faq: [
      { q: 'Is Fiblee Operations built for foundries?', a: 'Yes. It follows the foundry process from melting and heats through moulding, core making, pouring, fettling, finishing and heat treatment, with lab results and test certificates for every heat.' },
      { q: 'Does it work with Tally?', a: 'Yes. Sales invoices go to TallyPrime as a file or automatically, so your office keeps the books, files GST and makes the e-invoice and e-way bill in Tally as today.' },
      { q: 'Can we trace a casting back to its heat?', a: 'Yes. Every casting is linked to the heat it was poured from, with that heat’s charge mix, chemistry and test results.' },
      { q: 'How are contract wages worked out?', a: 'Piece-rate wages are matched to what was really produced, heat by heat. The agent lists only the entries that do not add up, before payroll.' },
      { q: 'Does the agent change anything on its own?', a: 'No. It checks, prepares and drafts. Anything that sends, pays or changes a record waits for a person to approve.' },
      { q: 'How do we start?', a: 'With one problem, such as late orders or wage checks. You bring your current sheets, run alongside your existing tools for a few weeks, and decide.' },
    ],
    cta: { label: 'Book an Operations demo', href: demo('Fiblee Operations demo') },
    band: undefined,
  },
  {
    slug: 'hr', name: 'Fiblee HR', status: 'early',
    image: { src: '/images/hr-team.webp', w: 1400, h: 937, pos: '42% 40%', alt: 'A team of colleagues smiling around a laptop in a bright office' },
    line: 'An agent that checks payroll before you run it.',
    sub: 'Attendance, leave, payroll and staff self-service for any company. Its agent reads every punch and leave request, fixes what does not add up, and answers your staff’s questions.',
    replaces: ['Matching punches to shifts', 'Chasing leave approvals', 'Answering “how much leave do I have?”'],
    keeps: ['Your biometric machine', 'Your payroll entries, where they go today', 'Your own salary rules'],
    modules: [
      { name: 'Attendance', body: 'Punches synced from your biometric machine, shifts, permissions and the people who need no punch.' },
      { name: 'Leave and approvals', body: 'Leave, permission and salary advance, with approval levels you set.' },
      { name: 'Payroll', body: 'PF, ESI, professional tax by state and income tax under the old or new regime, all set by an admin, not written into formulas.' },
      { name: 'Staff self-service', body: 'Payslips, leave balance and policies on each person’s phone.' },
      { name: 'People records', body: 'Documents, letters, an organisation chart on any date, and exits.' },
      { name: 'Recruitment', body: 'Openings, candidates and offers, through to the first day.' },
      { name: 'Probation and training', body: 'Probation reviews and confirmation letters on time, with training records per person.' },
      { name: 'Performance', body: 'Targets, task scores and improvement plans in one review, not a separate spreadsheet.' },
      { name: 'HR reports', body: 'Muster, payroll and headcount reports, ready to download.' },
    ],
    agents: [
      'Spots attendance that does not add up before payroll is run.',
      'Reminds HR a month before a licence, certificate or probation ends.',
      'Chases approvals that have waited too long, with the person who can give them.',
      'Answers staff questions like “How much leave do I have left?”',
    ],
    faq: [
      { q: 'Does Fiblee HR connect to our biometric machine?', a: 'Yes. Punches sync from the machine and are matched against shifts, leave and permissions before payroll.' },
      { q: 'Does it work for foundries running round-the-clock shifts?', a: 'Yes. It was built alongside a working foundry: night shifts that cross midnight, rotating shift rosters and overtime are matched punch by punch before payroll.' },
      { q: 'Does it handle PF, ESI, professional tax and TDS?', a: 'Yes. PF, ESI, professional tax by state and income tax under the old or new regime are set in payroll rules by an admin, so changes need no developer.' },
      { q: 'Can staff see their own payslips and leave?', a: 'Yes. Each person sees payslips, leave balance and policies on their phone, and can apply for leave or permission there.' },
      { q: 'What does the agent do before payroll?', a: 'It reads every punch and leave request, finds the days that do not add up, and prepares the fixes for HR to approve.' },
      { q: 'Is it ready to use?', a: 'Fiblee HR is in early access. Join the list and we will set it up with your team.' },
      { q: 'Does anything happen without approval?', a: 'No. The agent prepares; a person approves anything that changes attendance or pay.' },
    ],
    cta: { label: 'Join the HR early list', href: demo('Fiblee HR early access') },
    band: undefined,
  },
  {
    slug: 'crm', name: 'Fiblee CRM', status: 'early',
    image: { src: '/images/crm-sales-meeting.webp', w: 1400, h: 933, pos: '55% 45%', alt: 'A sales team meeting in front of a screen showing customer charts' },
    line: 'An agent that follows up every quote.',
    sub: 'Leads, deals, quotes and campaigns for companies that sell to other businesses. Its agent drafts quotes, writes follow-ups in your words, and warns you when a customer goes quiet.',
    replaces: ['Remembering who to follow up', 'Rebuilding quotes from old files', 'Cleaning up duplicate contacts'],
    keeps: ['WhatsApp and email with your customers', 'Your price lists', 'Your sales team’s way of working'],
    modules: [
      { name: 'Leads and scoring', body: 'Every enquiry from your site, email or a call, scored so the best ones come first.' },
      { name: 'Web forms and booking', body: 'Forms for your site, and booking pages where customers pick a meeting slot.' },
      { name: 'Deals and quotes', body: 'Deals through each stage, and quotes from your price list printed in your format.' },
      { name: 'Inbox', body: 'Email and messages with a customer kept on their record.' },
      { name: 'Sequences', body: 'Follow-ups that send themselves until the customer answers.' },
      { name: 'Campaigns', body: 'Email campaigns to your own lists, with what each one brought in.' },
      { name: 'Clean contacts', body: 'Duplicate companies and contacts found and merged into one record.' },
      { name: 'Targets', body: 'Sales targets per person, against orders, dispatch or invoices.' },
      { name: 'Reports', body: 'Pipeline, wins and losses, and where enquiries come from.' },
    ],
    agents: [
      'Follows up quotes that have gone quiet, in your words, after you approve.',
      'Drafts a quote from the customer’s past orders and your current prices.',
      'Warns sales when a customer’s payments start slowing, before the next order.',
      'Merges duplicate contacts and keeps one clean record.',
    ],
    faq: [
      { q: 'Who is Fiblee CRM for?', a: 'Companies that sell to other businesses: quotes, long follow-ups and repeat orders.' },
      { q: 'Does it suit foundries and casting suppliers?', a: 'Yes. Foundries selling castings to OEMs live on enquiries, quotes, sample approvals and repeat orders, and Fiblee CRM keeps each of those on the customer record. It sits beside Fiblee Operations, the foundry ERP.' },
      { q: 'Does it send follow-ups automatically?', a: 'Sequences send follow-ups until the customer answers. The agent drafts them in your words, and nothing goes out until you approve.' },
      { q: 'Can customers book a meeting with us?', a: 'Yes. Booking pages let customers pick a free slot, and the meeting is kept on their record.' },
      { q: 'Can it capture leads from our website?', a: 'Yes. Web forms send each enquiry in as a lead, scored so the best ones come first.' },
      { q: 'Does it clean up duplicate contacts?', a: 'Yes. Duplicate companies and contacts are found and merged into one record.' },
      { q: 'Is it ready to use?', a: 'Fiblee CRM is in early access. Join the list and we will set it up with your sales team.' },
    ],
    cta: { label: 'Join the CRM early list', href: demo('Fiblee CRM early access') },
    band: undefined,
  },
];

export const bySlug = (s: string) => products.find((p) => p.slug === s)!;
