export type Product = {
  slug: 'operations' | 'hr' | 'crm';
  name: string;
  status: 'live' | 'early';
  line: string;
  sub: string;
  image: { src: string; w: number; h: number; alt: string; caption: string };
  replaces: string[];
  keeps: string[];
  modules: { name: string; body: string }[];
  agents: string[];
  cta: { label: string; href: string };
  band?: { src: string; w: number; h: number; alt: string; caption: string };
};


const demo = (s: string) => `mailto:hello@fiblee.com?subject=${encodeURIComponent(s)}`;

export const products: Product[] = [
  {
    slug: 'operations', name: 'Fiblee Operations', status: 'live',
    line: 'An agent that keeps every order on time.',
    sub: 'Production, quality, stores, wages and sales for manufacturers. Its agent checks every batch and order as it happens, and tells you before something goes wrong. In daily use on a factory floor.',
    image: { src: '/images/assembly-line.jpg', w: 1920, h: 1280, alt: 'Cars with open doors and boots moving down an assembly line', caption: 'A car assembly line in Gliwice, Poland.' },
    replaces: ['Chasing late orders', 'Checking test results by hand', 'Counting stock before reordering', 'Working out contract wages'],
    keeps: ['Your accounting software', 'Your products, prices and customers', 'How your team already works'],
    modules: [
      { name: 'Production', body: 'Every batch and work order, each step with the date it really happened.' },
      { name: 'Lab and quality', body: 'Chemistry against the grade’s limits, charge mix, test certificates and rejections.' },
      { name: 'Stores', body: 'Locations, raw material, consumption per batch, and purchase requests only when needed.' },
      { name: 'Contract wages', body: 'Piece-rate wages matched to what was really made, with differences shown before payroll.' },
      { name: 'Sales and dispatch', body: 'Orders, schedules, invoices, e-way bills and e-invoices, with tax from the ship-to address.' },
      { name: 'Customer portal', body: 'Your customers see their orders, download invoices and check what is paid.' },
    ],
    agents: [
      'Checks every inspection result and tells the floor before a bad batch moves on.',
      'Warns when an order will miss its dispatch date, with a note to the customer ready.',
      'Matches wages to output and lists only the ones that do not add up.',
      'Answers questions in plain words: “What did we ship to our biggest customer last month?”',
    ],
    cta: { label: 'Book an Operations demo', href: demo('Fiblee Operations demo') },
    band: undefined,
  },
  {
    slug: 'hr', name: 'Fiblee HR', status: 'early',
    line: 'An agent that checks payroll before you run it.',
    sub: 'Attendance, leave, payroll and staff self-service for any company. Its agent reads every punch and leave request, fixes what does not add up, and answers your staff’s questions.',
    image: { src: '/images/time-clock-1940.jpg', w: 1300, h: 994, alt: 'Factory workers in caps queueing to punch their cards at a time clock', caption: 'Clocking in for the shift, 1940.' },
    replaces: ['Matching punches to shifts', 'Chasing leave approvals', 'Answering “how much leave do I have?”'],
    keeps: ['Your biometric machine', 'Your payroll entries, where they go today', 'Your own salary rules'],
    modules: [
      { name: 'Attendance', body: 'Punches from your machine, shifts, permissions and the people who need no punch.' },
      { name: 'Leave and approvals', body: 'Leave, permission and salary advance, with approval levels you set.' },
      { name: 'Payroll', body: 'Salary from your own rules, set by an admin, not written into formulas.' },
      { name: 'Staff self-service', body: 'Payslips, leave balance and policies on each person’s phone.' },
      { name: 'People records', body: 'Documents, probation, confirmation letters and an organisation chart on any date.' },
      { name: 'Performance', body: 'Targets and task scores in one review, not a separate spreadsheet.' },
    ],
    agents: [
      'Spots attendance that does not add up before payroll is run.',
      'Reminds HR a month before a licence, certificate or probation ends.',
      'Chases approvals that have waited too long, with the person who can give them.',
      'Answers staff questions like “How much leave do I have left?”',
    ],
    cta: { label: 'Join the HR early list', href: demo('Fiblee HR early access') },
    band: undefined,
  },
  {
    slug: 'crm', name: 'Fiblee CRM', status: 'early',
    line: 'An agent that follows up every quote.',
    sub: 'Leads, deals, quotes and campaigns for companies that sell to other businesses. Its agent drafts quotes, writes follow-ups in your words, and warns you when a customer goes quiet.',
    image: { src: '/images/telephone-exchange.jpg', w: 1920, h: 1801, alt: 'A wooden office telephone exchange from the 1940s with rows of switches', caption: 'An office telephone exchange, 1940s.' },
    replaces: ['Remembering who to follow up', 'Rebuilding quotes from old files', 'Cleaning up duplicate contacts'],
    keeps: ['WhatsApp and email with your customers', 'Your price lists', 'Your sales team’s way of working'],
    modules: [
      { name: 'Leads and deals', body: 'Every enquiry from your site, email or a call, scored and moved to a deal.' },
      { name: 'Quotes', body: 'Quotes from your price list and last year’s orders, printed in your format.' },
      { name: 'Inbox', body: 'Email and messages with a customer kept on their record.' },
      { name: 'Sequences', body: 'Follow-ups that send themselves until the customer answers.' },
      { name: 'Campaigns', body: 'Email campaigns and posts to your own lists, with what each one brought in.' },
      { name: 'Reports', body: 'Pipeline, wins and losses, and where enquiries come from.' },
    ],
    agents: [
      'Follows up quotes that have gone quiet, in your words, after you approve.',
      'Drafts a quote from the customer’s past orders and your current prices.',
      'Warns sales when a customer’s payments start slowing, before the next order.',
      'Merges duplicate contacts and keeps one clean record.',
    ],
    cta: { label: 'Join the CRM early list', href: demo('Fiblee CRM early access') },
    band: undefined,
  },
];

export const bySlug = (s: string) => products.find((p) => p.slug === s)!;
