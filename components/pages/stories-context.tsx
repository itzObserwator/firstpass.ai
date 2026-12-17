export const storyTopics = [
  { topic: 'Vision', label: 'Platform scope', href: '/platform#platform-overview' },
  { topic: 'Service', label: 'Integration workflow', href: '/platform#integration-flow' },
  {
    topic: 'Visits',
    label: 'Patient engagement workflows',
    href: '/platform#module-engagement-workflows',
  },
  { topic: 'EMR', label: 'Connector directory', href: '/platform#integration-directory' },
  { topic: 'Cost', label: 'Platform comparison', href: '/platform#comparison' },
];

/** Describe the published attribution without turning anonymous feedback into named case studies. */
export function StoriesContext() {
  return (
    <section className="exp-section stories-evidence" id="published-perspectives">
      <div className="essential-shell">
        <div className="exp-heading" data-exp-reveal="">
          <h2>Client feedback and founder perspective</h2>
        </div>
        <div className="stories-evidence-grid">
          <article data-exp-reveal="">
            <h3>Client feedback</h3>
            <p>
              Four published comments are attributed to Manager or Director roles and marked
              “Interviewed by KLAS Research.” Their published role-only attribution is
              preserved below.
            </p>
            <a
              className="depth-source-link"
              href="https://firstpass.ai/#/testimonials"
              target="_blank"
              rel="noopener noreferrer"
            >
              View the published client feedback ↗
            </a>
          </article>
          <article data-exp-reveal="">
            <h3>Founder perspective</h3>
            <p>
              The statement by Dr. Murali Krishna Vakalapudi, MBBS, Founder &amp; CEO of
              Vectramind Groups, is a founder perspective. It is identified separately from the
              client-role feedback.
            </p>
            <a
              className="depth-source-link"
              href="https://vectramind.com/KLAS_Research_FirstLook_Report_2026/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get the KLAS report (form required) <span aria-hidden="true">↗</span>
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
