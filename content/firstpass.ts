/**
 * Marketing copy transcribed verbatim from https://firstpass.ai/beta/#top.
 * Edit content here, layouts in components/sections, motion in animation/.
 * Source snapshot: source-text.json. Do not add unsourced product claims.
 */
export const site = {
  name: 'firstpass ai',
  hero: {
    title: 'The Patient Experience Operating System™',
    lines: ['The Patient', 'Experience Operating System'],
    description:
      'Transform every patient interaction with AI-powered automation across access, engagement, communications, payments, reputation, and retention.',
  },
  nav: [
    ['Platform', '#platform'],
    ['AI Agents', '#capabilities'],
    ['Why FirstPass', '#why'],
    ['Security', '#trust'],
    ['About', 'https://firstpass.ai/beta/about.html'],
  ],
  cta: 'Request a demo',
  footer:
    '© 2026 FirstPass by Vectramind Health Inc. · The Patient Experience Operating System™',
};

export const dashboard = {
  title: 'Network overview · All locations',
  period: 'Today · 12 sites',
  nav: ['Overview', 'Patients', 'Agents', 'Scheduling', 'Payments', 'Reputation'],
  metrics: [
    ['Appointments filled', '1,284', '+6.2%'],
    ['Intake completed', '92%', '+4.1%'],
    ['Collected pre-visit', '$48.6k', '+9.8%'],
    ['Patient NPS', '71', '+3'],
  ],
  journey: [
    ['Booked', 100],
    ['Insurance verified', 97],
    ['Intake complete', 92],
    ['Checked in', 88],
    ['Paid', 81],
    ['Feedback given', 46],
  ] as [string, number][],
  feed: [
    ['Eligibility', 'Verified Aetna PPO, P. Shah', '09:14'],
    ['Access', 'Filled 9:40 slot from waitlist', '09:13'],
    ['Revenue', 'Collected $40 copay, A. Lopez', '09:13'],
    ['Intake', 'History prefilled, S. Diaz', '09:12'],
    ['Experience', 'Escalated 2-star survey', '09:11'],
  ],
};

export const problem = {
  label: 'The fragmentation problem',
  title: 'Seven systems. One patient.',
  solution: 'One operating system.',
  systems: [
    'Scheduling',
    'Intake',
    'Communication',
    'Payments',
    'Reviews',
    'Website',
    'Engagement',
  ],
  fragments: [
    ['BookWell · Sign in', 'Scheduling portal', 'front.desk@clinic.com'],
    ['TextBlast', 'Message not delivered', 'Reminder to (415) ••• 0192 failed'],
    ['FormDesk · Invoice #2291', 'Amount due', '$1,240.00'],
    ['PayLinkr', 'Payment failed', 'Copay $40.00 · card declined'],
    ['EligCheck', 'Insurance verification', 'Session expired'],
    ['ReviewHub', 'New 2★ review', '“Waited 40 minutes past my time.”'],
    ['EngageIQ · Patients', 'Patient record', 'Possible duplicate · 3 matches'],
  ],
};

export const pillars = [
  {
    title: 'Access',
    description: 'Acquire, schedule, verify, and onboard patients effortlessly.',
    agents: ['Patient Access', 'Insurance & Eligibility', 'Digital Intake'],
    metric: '1,284',
    metricLabel: 'Appointments filled',
    detail: 'This week · open slots being booked',
  },
  {
    title: 'Engagement',
    description: 'Drive continuous communication and personalized interactions.',
    agents: ['Patient Communication'],
    metric: '✓ Confirmed · EHR updated',
    metricLabel: 'Text · G. Wu',
    detail: 'Reminder: your visit is tomorrow at 8:20 AM. Reply C to confirm.',
  },
  {
    title: 'Financial experience',
    description: 'Improve collections, reduce friction, and streamline payments.',
    agents: ['Revenue'],
    metric: '$40.00',
    metricLabel: 'Copay · paid by text link',
    detail: 'A. Lopez · Annual physical',
  },
  {
    title: 'Experience management',
    description: 'Measure satisfaction and strengthen patient loyalty.',
    agents: ['Experience'],
    metric: '71',
    metricLabel: 'Patient NPS · this week',
    detail: '412 responses · 2 escalated for follow-up',
  },
  {
    title: 'Growth',
    description: 'Attract new patients, improve reputation, and maximize retention.',
    agents: ['Reputation', 'Growth'],
    metric: '312',
    metricLabel: 'Booked',
    detail: 'Annual-physical recall · bookings by wave',
  },
];

export const journey = {
  label: 'Complete journey orchestration',
  title: 'Before, during and after care. Every step connected.',
  stages: [
    {
      title: 'Before care',
      categories: ['Access', 'Growth'],
      tasks: [
        ['Online scheduling', 'Booked 24/7, any channel', 'Booked'],
        ['Insurance verification', 'Real-time eligibility', 'Verified'],
        ['Patient registration', 'Prefilled from history', 'Agent'],
      ],
    },
    {
      title: 'During care',
      categories: ['Engagement', 'Financial'],
      tasks: [
        ['Mobile check-in', 'No clipboard, no line', 'Arrived'],
        ['Wait-time updates', 'Sent by text', 'Agent'],
        ['Payment collection', 'Copay before the visit', 'Paid'],
      ],
    },
    {
      title: 'After care',
      categories: ['Experience', 'Growth'],
      tasks: [
        ['Feedback collection', 'NPS after every visit', 'Received'],
        ['Reputation management', 'Reviews from happy patients', 'Agent'],
        ['Recall & reactivation', 'Preventive care outreach', 'Scheduled'],
      ],
    },
  ],
};

export const story = {
  label: 'Why we built firstpass ai',
  statement:
    'Healthcare organizations deserve more than a collection of disconnected tools. They deserve an intelligent operating system designed around the patient.',
  imageLabel: 'The waiting room, rethought',
  title: 'Less waiting. More care.',
  description:
    'When intake, check-in and payments are done before arrival, front desks get quieter and staff get time back for patients.',
};

export const agents = [
  {
    name: 'Patient Access Agent',
    category: 'Access',
    description: 'Scheduling, smart rescheduling, waitlists and referrals.',
    path: 'agent-access.html',
    subtitle: 'Waitlist backfill',
    status: 'Live',
    metrics: [
      ['Slots recovered today', '18'],
      ['Avg. time to fill', '11 min'],
      ['On waitlist', '64'],
    ],
    rows: [
      ['Thu 9:40 · Dr. Patel', 'Cancelled by J. Ortiz at 7:12 AM', 'Cancelled'],
      ['Offered to 3 waitlisted patients', 'SMS · ranked by urgency and distance', 'Agent'],
      ['Accepted by L. Kim', 'Confirmed in 4 minutes · EHR updated', 'Filled'],
    ],
  },
  {
    name: 'Insurance & Eligibility Agent',
    category: 'Access',
    description: 'Real-time eligibility, benefits validation and authorization support.',
    path: 'agent-eligibility.html',
    subtitle: 'Coverage check',
    status: 'Live',
    metrics: [
      ['Payer', 'Aetna PPO'],
      ['Copay', '$40'],
      ['Prior auth', 'Not required'],
    ],
    rows: [
      ['P. Shah · DOB 04/12/1986', 'Annual physical · Thu 3:40 PM', 'Active'],
      ['Office visit benefits', 'Covered after copay', 'Covered'],
      ['Checked 2 days before the visit', 'Real-time 270/271 eligibility request', 'Agent'],
    ],
  },
  {
    name: 'Digital Intake Agent',
    category: 'Access',
    description: 'Registration, medical history, consent and document capture.',
    path: 'agent-intake.html',
    subtitle: 'M. Reyes, annual physical',
    status: 'Live',
    metrics: [['4 of 4 sections', '100%']],
    rows: [
      ['Registration', 'Prefilled from last visit', 'Done'],
      ['Medical history', '2 updates since March', 'Done'],
      ['Consent for treatment', 'E-signed on phone · 8:02 AM', 'Signed'],
      ['Insurance card', 'Front and back captured', 'Captured'],
    ],
  },
  {
    name: 'Patient Communication Agent',
    category: 'Engagement',
    description: 'SMS, WhatsApp, email, voice and AI chat, with reminders and alerts.',
    path: 'agent-comms.html',
    subtitle: 'G. Wu',
    status: 'SMS',
    metrics: [],
    rows: [
      [
        'Reminder: your visit with Dr. Nguyen is tomorrow at 8:20 AM. Reply C to confirm or R to reschedule.',
        '',
        '',
      ],
      ['R', '', ''],
      ['Dr. Nguyen is free Thu 8:40 AM or Fri 2:00 PM. Which works for you?', '', ''],
      ['Thursday 8:40', '', ''],
    ],
    note: '✓ Rescheduled · 8:20 offered to waitlist · EHR synced',
  },
  {
    name: 'Revenue Agent',
    category: 'Financial',
    description: 'Copay collection, balance recovery and payment plans.',
    path: 'agent-revenue.html',
    subtitle: 'Today, all locations',
    status: 'Live',
    metrics: [
      ['Collected today', '$12,480'],
      ['Copays before visit', '81%'],
      ['Active plans', '46'],
    ],
    rows: [
      ['A. Lopez · $40.00', 'Copay · paid by text link', 'Paid'],
      ['K. Park · $186.00', '3 payments of $62', 'Plan set'],
      ['R. Singh · $95.00', 'Reminder 2 of 3', 'Due Fri'],
    ],
  },
  {
    name: 'Experience Agent',
    category: 'Experience',
    description: 'NPS surveys, service recovery and issue escalation.',
    path: 'agent-experience.html',
    subtitle: 'Patient feedback',
    status: 'This week',
    metrics: [
      ['Patient NPS', '71'],
      ['Responses', '412'],
      ['Response rate', '46%'],
    ],
    rows: [
      ['“Felt listened to the whole time.”', '5/5 · Dr. Patel · Main Street', 'Promoter'],
      ['“Waited 40 minutes past my time.”', '2/5 · Eastside clinic', 'Recovery'],
      ['Service recovery call', 'Assigned to practice manager · within 24h', 'Agent'],
    ],
  },
  {
    name: 'Reputation Agent',
    category: 'Growth',
    description: 'Review generation, monitoring and responses.',
    path: 'agent-reputation.html',
    subtitle: 'Google Business Profile',
    status: 'Live',
    metrics: [
      ['Rating', '4.8 ★'],
      ['Reviews', '1,204'],
      ['New this month', '+86'],
    ],
    rows: [
      ['Review invite sent to O. Hassan', 'After a 5/5 survey', 'Agent'],
      ['“Check-in took seconds.”', 'New 5★ review', 'Posted'],
      ['Reply drafted', 'Waiting for manager approval', 'Review'],
    ],
  },
  {
    name: 'Growth Agent',
    category: 'Growth',
    description: 'Recall, reactivation and preventive care outreach.',
    path: 'agent-growth.html',
    subtitle: 'Annual physical recall',
    status: 'Running',
    metrics: [
      ['Patients due', '1,240'],
      ['Booked', '312'],
      ['Reactivated', '86'],
    ],
    rows: [
      ['Wave 1 · SMS', 'Sent to 1,240 · 2 Oct', 'Sent'],
      ['Wave 2 · Email', 'Non-responders · 9 Oct', 'Sent'],
      ['Wave 3 · Voice', 'Remaining 700 · 16 Oct', 'Queued'],
    ],
  },
];

export const trust = {
  label: 'Built for modern healthcare',
  title: 'Fits into the systems you already run.',
  description: 'firstpass ai integrates seamlessly into existing healthcare ecosystems.',
  groups: [
    {
      title: 'Enterprise ready',
      items: [
        'Multi-site support',
        'Centralized management',
        'Enterprise security',
        'Compliance frameworks',
        'Role-based access controls',
      ],
    },
    {
      title: 'Open & connected',
      items: [
        'EHR integration',
        'Practice management integration',
        'Communication channels',
        'Payment platforms',
        'Third-party applications',
      ],
    },
    {
      title: 'AI native',
      items: [
        'Intelligent automation',
        'Workflow orchestration',
        'Conversational AI',
        'Agent-based operations',
        'Continuous optimization',
      ],
    },
  ],
  integrationsLabel: 'Integrates with leading EHR and practice management systems',
  integrations: [
    'Epic',
    'Oracle Health',
    'athenahealth',
    'eClinicalWorks',
    'NextGen',
    'MEDITECH',
    'Veradigm',
    'ModMed',
  ],
};

export const solutions = [
  {
    title: 'Hospitals & health systems',
    description:
      'Create consistent patient experiences across locations while reducing administrative complexity.',
    feed: [
      ['Experience', 'Survey flagged a long wait, manager alerted', '09:21'],
      ['Communication', 'Prep steps sent in Spanish, M. Ortiz', '09:18'],
      ['Access', 'MRI moved to an earlier site, J. Park', '09:16'],
    ],
  },
  {
    title: 'Multi-specialty medical groups',
    description:
      'Improve patient access, streamline workflows, and optimize financial performance.',
    feed: [
      ['Access', 'Dermatology referral booked, K. Lee', '10:04'],
      ['Eligibility', 'Prior auth submitted, cardiology', '10:02'],
      ['Revenue', 'Estimate sent before visit, T. Reed', '09:58'],
    ],
  },
  {
    title: 'Urgent care networks',
    description:
      'Reduce wait times, automate registration, and increase patient satisfaction.',
    feed: [
      ['Reputation', '5★ review posted on Google', '18:47'],
      ['Communication', '“You’re next” text sent, A. Lopez', '18:44'],
      ['Intake', 'Insurance card captured, J. Moore', '18:41'],
    ],
  },
  {
    title: 'Primary care organizations',
    description: 'Drive patient retention and improve continuity of care.',
    feed: [
      ['Growth', '14 annual physicals booked from recall', '11:30'],
      ['Communication', 'Post-visit check-in sent, R. Diaz', '11:26'],
      ['Experience', 'Visit rated 5/5, Dr. Patel', '11:20'],
    ],
  },
  {
    title: 'Specialty practices',
    description:
      'Improve operational efficiency while delivering premium patient experiences.',
    feed: [
      ['Eligibility', 'Benefits checked for tomorrow’s clinic', '16:05'],
      ['Intake', 'Imaging & history uploaded, P. Shah', '16:01'],
      ['Revenue', 'Procedure deposit collected, M. Chen', '15:57'],
    ],
  },
  {
    title: 'Dental & oral health networks',
    description:
      'Manage scheduling, communication, payments, and reputation from a single platform.',
    feed: [
      ['Growth', '6-month hygiene recall booked, L. Ng', '14:10'],
      ['Revenue', 'Treatment plan financed, J. Ruiz', '14:06'],
      ['Reputation', 'Review reply posted, Main Street', '14:02'],
    ],
  },
];

export const impacts = [
  ['Improve access', 'Reduce barriers between patients and care.'],
  ['Increase revenue', 'Capture more appointments and accelerate collections.'],
  ['Enhance experience', 'Create healthcare journeys patients actually enjoy.'],
  ['Reduce costs', 'Automate repetitive administrative tasks.'],
  ['Improve efficiency', 'Empower staff to focus on higher-value activities.'],
  ['Scale faster', 'Support growth without proportional increases in staffing.'],
];

export const comparison = {
  label: 'Why firstpass ai',
  title: 'Most vendors solve one problem. We solve the patient experience.',
  rows: [
    ['Vendors', 'Multiple vendors', 'Unified platform'],
    ['Workflows', 'Fragmented workflows', 'End-to-end journey management'],
    ['Processes', 'Manual processes', 'AI-powered automation'],
    ['Data', 'Siloed data', 'Connected patient intelligence'],
    ['Operations', 'Reactive operations', 'Autonomous experience management'],
    ['Workload', 'High administrative burden', 'Digital workforce of AI agents'],
  ],
};

export const future = {
  label: 'The future of patient experience',
  title: 'Healthcare is evolving beyond digital transformation.',
  description:
    'The next generation of healthcare organizations will be powered by intelligent systems that anticipate needs, automate actions, and continuously improve experiences.',
  ending: 'firstpass ai is leading that transformation.',
};
export const closing = {
  label: 'Deliver exceptional patient experiences at scale',
  title: 'Replace fragmented tools with one AI-powered operating system.',
  primary: 'Schedule a personalized demo',
  secondary: 'Talk to a solutions expert',
};
