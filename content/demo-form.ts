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
