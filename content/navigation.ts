/** Short buyer journey; supporting research and legal pages remain published externally. */
export const clientStoriesDestination = '/client-stories';
export const pageNavigation = [
  ['Platform', '/platform'],
  ['Client Stories', clientStoriesDestination],
];
export const footerNavigation = [
  ...pageNavigation,
  ['Resources', 'https://firstpass.ai/#/resources'],
  ['Security', '/security'],
  ['Request a Demo', '/demo'],
  ['Privacy', 'https://firstpass.ai/#/privacy-policy'],
  ['Terms', 'https://firstpass.ai/#/terms-of-service'],
  ['HIPAA', 'https://firstpass.ai/#/hipaa-compliance'],
];
