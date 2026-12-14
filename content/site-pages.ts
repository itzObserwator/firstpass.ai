import { essentialPages } from './essential-pages';
import { journey, impacts } from './firstpass.ts';

export type PageKind =
  | 'live'
  | 'publication'
  | 'platform'
  | 'capability'
  | 'agents'
  | 'agent'
  | 'solutions'
  | 'solution'
  | 'integrations'
  | 'security'
  | 'why'
  | 'about'
  | 'contact'
  | 'demo';
export type PageDefinition = {
  path: string;
  kind: PageKind;
  title: string;
  description: string;
  eyebrow: string;
  index?: number;
  parent?: string | null;
  image: 'signal' | 'branch' | 'rocks';
};
export const capabilitySlugs = [
  'patient-access',
  'engagement',
  'financial-experience',
  'experience-management',
  'growth',
];
export const agentSlugs = [
  'patient-access',
  'insurance-eligibility',
  'digital-intake',
  'patient-communication',
  'revenue',
  'experience',
  'reputation',
  'growth',
];
export const solutionSlugs = [
  'hospitals-health-systems',
  'multi-specialty-groups',
  'urgent-care',
  'primary-care',
  'specialty-practices',
  'dental-networks',
];
export const capabilityAgents = [[0, 1, 2], [3], [4], [5], [6, 7]];
export const demoDestination = 'https://firstpass.ai/#/request-demo';

// Active secondary routes use only the current production-site capture.
// The old slug lists remain for unmounted historical components.
export const sitePages: PageDefinition[] = essentialPages;
export const pageByPath = (path: string) => sitePages.find((page) => page.path === path);
export const primaryPages = sitePages.filter((page) => !page.parent);
export { pageNavigation, footerNavigation } from './navigation';
export const sourceBenefits = impacts.map(([title, description]) => ({ title, description }));
export const journeySteps = journey.stages.map((stage) => ({
  title: stage.title,
  description: stage.categories.join(' · '),
  items: stage.tasks,
}));
