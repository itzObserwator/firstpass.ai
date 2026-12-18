// Editorial summaries of the patient journey, director interview (story 03)
// and published demo scope. The original transcripts remain in firstpass.ts,
// essential-pages.json and demo-form.ts.
export const buyerJourney = {
  introduction: 'Automate scheduling, intake and follow‑up for hospitals and clinics.',
  story:
    'A director interviewed by KLAS Research reported an improved no-show rate without EHR integration.',
  demo: 'See how Firstpass fills a canceled appointment from the waitlist, collects intake forms and follows up after the visit.',
  review: 'Bring your questions about EHR integration and rollout.',
  contact: 'Which part of the patient journey takes your team the most time?',
};

// Compact walkthroughs of journey.stages and the published agent examples.
// The original source transcript and desktop titles remain in firstpass.ts.
export const phoneStages = [
  {
    title: 'Get ready for the visit',
    example: 'Patients book online. Firstpass checks coverage and sends intake forms.',
  },
  {
    title: 'Keep the visit moving',
    example: 'Patients check in, get wait time updates and pay their copay by text.',
  },
  {
    title: 'Follow up after the visit',
    example:
      'Ask for feedback, flag concerns and remind patients when their next visit is due.',
  },
];

export const phoneWorkflows = [
  {
    label: 'Visits',
    title: 'Fill a canceled appointment',
    example:
      'When a visit is canceled, Firstpass offers the opening to patients on the waitlist.',
  },
  {
    label: 'Texts',
    title: 'Confirm by text',
    example: 'A patient confirms by text. Firstpass updates the appointment in the EHR.',
  },
  {
    label: 'Billing',
    title: 'Collect a copay',
    example: 'Patients get a payment link by text and can pay before they arrive.',
  },
  {
    label: 'Surveys',
    title: 'Act on patient feedback',
    example: 'Firstpass collects feedback after each visit and flags concerns for follow-up.',
  },
  {
    label: 'Recall',
    title: 'Bring patients back',
    example: 'Firstpass invites patients back for annual physicals and tracks who books.',
  },
];
