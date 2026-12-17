// Short walkthroughs of the published examples in platform-depth.json.
// The full capabilities, workflows and source links remain in each disclosure.
type AgentExample = {
  label: string;
  title: string;
  steps: [string, string, string];
};
export const agentExamples: Record<string, AgentExample> = {
  'agent-access': {
    label: 'Patient access',
    title: 'When a visit is cancelled',
    steps: [
      'Find a patient on the waitlist who fits the open slot.',
      'Offer the time and confirm the new booking.',
      'Update the schedule and send visit instructions.',
    ],
  },
  'agent-eligibility': {
    label: 'Eligibility',
    title: 'Before a scheduled visit',
    steps: [
      'Check the booking against the patient’s coverage.',
      'Verify benefits with the insurer and record the result.',
      'Flag missing authorizations for staff before the visit.',
    ],
  },
  'agent-intake': {
    label: 'Digital intake',
    title: 'When a new patient books',
    steps: [
      'Send a personalized link to the intake forms.',
      'Remind the patient about incomplete forms in their language.',
      'Add completed forms to the patient record before check-in.',
    ],
  },
  'agent-comms': {
    label: 'Communication',
    title: 'When a patient replies to a reminder',
    steps: [
      'Respond in the patient’s preferred language and channel.',
      'Confirm the visit or help reschedule it.',
      'Pass clinical questions to staff with the conversation.',
    ],
  },
  'agent-revenue': {
    label: 'Revenue',
    title: 'When a copay is due',
    steps: [
      'Check coverage and the outstanding balance.',
      'Send a payment request at the appropriate point in the visit.',
      'Record the payment or send disputes to staff.',
    ],
  },
  'agent-experience': {
    label: 'Experience',
    title: 'When a patient reports a problem',
    steps: [
      'Collect feedback through a short post-visit survey.',
      'Identify recurring issues in patient responses.',
      'Alert a manager so the team can follow up.',
    ],
  },
  'agent-reputation': {
    label: 'Reputation',
    title: 'After a patient shares feedback',
    steps: [
      'Review feedback from the Experience Agent.',
      'Send an invitation to leave a review.',
      'Draft responses and track ratings by location.',
    ],
  },
  'agent-growth': {
    label: 'Growth',
    title: 'When patients are due for follow-up',
    steps: [
      'Identify patients due for care from their visit history.',
      'Reach out and offer available appointments.',
      'Track bookings and revenue from the campaign.',
    ],
  },
};
