'use client';
import { useState } from 'react';
import { pillars, solutions, closing } from '@/content/firstpass';
import { capabilitySlugs, solutionSlugs, demoDestination } from '@/content/site-pages';
import { Icon } from '@/components/shared/icon';
export function DemoPlanner() {
  const [focus, setFocus] = useState(0);
  const [care, setCare] = useState(0);
  return (
    <div className="demo-planner" data-page-reveal>
      <div className="demo-planner-options">
        <span className="subpage-kicker">Your Firstpass conversation</span>
        <h2>{closing.secondary}</h2>
        <div className="demo-selectors">
          <fieldset>
            <legend>Explore a capability</legend>
            <div>
              {pillars.map((p, index) => (
                <button
                  key={p.title}
                  aria-pressed={focus === index}
                  onClick={() => setFocus(index)}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </fieldset>
          <label className="demo-care-label">
            Your care setting
            <select value={care} onChange={(e) => setCare(Number(e.target.value))}>
              {solutions.map((s, index) => (
                <option value={index} key={s.title}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
        </div>
        <a className="text-route-link" href={`/solutions/${solutionSlugs[care]}`}>
          {solutions[care].title}
          <span aria-hidden="true"> ↗</span>
        </a>
      </div>
      <div className="demo-planner-summary">
        <span className="preview-brand">
          <img src="/images/firstpass-mark.svg" alt="" width="19" height="26" />
          firstpass ai
        </span>
        <span className="demo-focus-label">Your focus</span>
        <h3>{pillars[focus].title}</h3>
        <p>{pillars[focus].description}</p>
        <ul>
          {pillars[focus].agents.map((a) => (
            <li key={a}>
              <Icon name="check" size={15} />
              {a}
            </li>
          ))}
        </ul>
        <a
          className="button button-primary"
          href={demoDestination}
          target="_blank"
          rel="noreferrer"
        >
          {closing.primary}
          <span className="button-disc">
            <Icon name="plus" size={11} />
          </span>
        </a>
        <a className="text-route-link" href={`/platform/${capabilitySlugs[focus]}`}>
          Explore {pillars[focus].title}
          <span aria-hidden="true"> ↗</span>
        </a>
      </div>
    </div>
  );
}
