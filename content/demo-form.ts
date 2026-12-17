/** Form copy and options read from https://firstpass.ai/#/request-demo, 15 Dec 2026.
 * Submission keys match the published site's send_mail.php request exactly.
 */
export const demoForm = {
  title: 'Request a personalized demo',
  description:
    "See firstpass.ai running in a live environment, tailored to your organization's care setting and priorities.",
  includesTitle: 'Your Demo Includes',
  includes: [
    'Custom platform walkthrough for your care setting',
    'Integration architecture review with your tech stack',
    'Deployment timeline & ROI projection',
    'Live patient journey simulation',
  ],
  sizes: [
    'Under 500 employees',
    '500 – 2,000',
    '2,000 – 10,000',
    '10,000 – 50,000',
    '50,000+',
  ],
  interests: [
    'Journey Intelligence',
    'Engagement Workflows',
    'AI Agents',
    'Analytics & Dashboards',
    'Full Platform Deployment',
    'Integration Assessment',
  ],
} as const;
// These display labels clarify the boundaries without changing the values the
// published demo service accepts. Each threshold starts its own range.
export const demoSizeLabels: Record<(typeof demoForm.sizes)[number], string> = {
  'Under 500 employees': 'Under 500',
  '500 – 2,000': '500–1,999',
  '2,000 – 10,000': '2,000–9,999',
  '10,000 – 50,000': '10,000–49,999',
  '50,000+': '50,000+',
};

export const demoFields = [
  'firstName',
  'email',
  'organization',
  'role',
  'orgSize',
  'interest',
  'message',
] as const;
export type DemoPayload = Record<(typeof demoFields)[number], string>;

// Only these public URL slugs can preselect an existing request-demo value.
const demoTopics = {
  journey: 'Journey Intelligence',
  engagement: 'Engagement Workflows',
  agents: 'AI Agents',
  analytics: 'Analytics & Dashboards',
  deployment: 'Full Platform Deployment',
  integrations: 'Integration Assessment',
} as const satisfies Record<string, (typeof demoForm.interests)[number]>;
// The five homepage examples have no exact match in the sales system.
// Offer an editable note instead of assigning an unrelated sales category.
const workflowNotes = {
  access: 'Scheduling and waitlist backfill',
  communication: 'Patient communication and appointment confirmations',
  payments: 'Copay collection by text link',
  feedback: 'Patient feedback and follow-up',
  recall: 'Patient recall and rebooking',
} as const;
// The service accepts one AI Agents topic. Keep the specific workflow in
// the editable focus field, and never copy free text from a URL into a lead.
const agentNotes = new Map([
  ['agent-access', 'Patient Access Agent for scheduling and waitlists'],
  ['agent-eligibility', 'Insurance & Eligibility Agent for benefits checks'],
  ['agent-intake', 'Digital Intake Agent for registration and consent'],
  ['agent-comms', 'Patient Communication Agent for visit reminders'],
  ['agent-revenue', 'Revenue Agent for copays and payment plans'],
  ['agent-experience', 'Experience Agent for patient survey follow-up'],
  ['agent-reputation', 'Reputation Agent for review monitoring and responses'],
  ['agent-growth', 'Growth Agent for recall and reactivation'],
]);
type DemoTopic = keyof typeof demoTopics | keyof typeof workflowNotes;

export function demoTopicHref(topic: DemoTopic) {
  return `/demo?topic=${topic}`;
}

export function agentDemoHref(id: string) {
  const href = demoTopicHref('agents');
  return agentNotes.has(id) ? `${href}&agent=${id}` : href;
}

export function demoContextFromSearch(search: string) {
  const params = new URLSearchParams(search);
  const topics = params.getAll('topic');
  const slug = topics.length === 1 ? topics[0] : '';
  const agents = params.getAll('agent');
  if (slug === 'agents' && agents.length === 1) {
    return { interest: demoTopics.agents, message: agentNotes.get(agents[0]) ?? '' };
  }
  return {
    interest: Object.hasOwn(demoTopics, slug)
      ? demoTopics[slug as keyof typeof demoTopics]
      : '',
    message: Object.hasOwn(workflowNotes, slug)
      ? workflowNotes[slug as keyof typeof workflowNotes]
      : '',
  };
}

const capabilityTopics = new Map<string, keyof typeof workflowNotes>([
  ['Access', 'access'],
  ['Engagement', 'communication'],
  ['Financial experience', 'payments'],
  ['Experience management', 'feedback'],
  ['Growth', 'recall'],
]);

export function capabilityDemoHref(title: string) {
  const topic = capabilityTopics.get(title);
  return topic ? demoTopicHref(topic) : '/demo';
}
