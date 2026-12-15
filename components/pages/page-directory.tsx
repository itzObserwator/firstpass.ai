'use client';
import { useState } from 'react';
import { agents, pillars, journey } from '@/content/firstpass';
import { Icon, type IconName } from '@/components/shared/icon';
export type DirectoryItem = {
  title: string;
  description: string;
  href: string;
  category?: string;
  icon?: IconName;
};
export function PageDirectory({
  items,
  label = 'Explore',
  filters = false,
}: {
  items: DirectoryItem[];
  label?: string;
  filters?: boolean;
}) {
  const [category, setCategory] = useState('All');
  const categories = [
    'All',
    ...new Set(items.map((item) => item.category).filter(Boolean)),
  ] as string[];
  const shown =
    category === 'All' ? items : items.filter((item) => item.category === category);
  return (
    <div className="page-directory" data-page-reveal>
      {filters && (
        <div className="directory-filters" role="group" aria-label={`Filter ${label}`}>
          {categories.map((value) => (
            <button
              key={value}
              onClick={() => setCategory(value)}
              aria-pressed={category === value}
            >
              {value}
            </button>
          ))}
        </div>
      )}
      <div className="directory-grid">
        {shown.map((item, index) => {
          const agent = agents.find((a) => a.name === item.title);
          const pillar = pillars.find((p) => p.title === item.title);
          const metric =
            agent?.metrics[0] || (pillar ? [pillar.metricLabel, pillar.metric] : undefined);
          return (
            <a
              className="directory-card"
              data-featured={index < 3}
              href={item.href}
              key={`${item.href}-${item.title}`}
            >
              <div className="directory-card-visual" aria-hidden="true">
                <img
                  src={
                    index % 3 === 0
                      ? '/images/blue-foliage-signal.webp'
                      : index % 3 === 1
                        ? '/images/integration-landscape-v1.webp'
                        : '/images/blue-rocks.webp'
                  }
                  alt=""
                  width="600"
                  height="400"
                  loading="lazy"
                />
                <div>
                  <small>{metric?.[0] || journey.stages[index % 3].title}</small>
                  {metric ? (
                    <strong className={metric[1].length > 10 ? 'is-text' : ''}>
                      {metric[1]}
                    </strong>
                  ) : (
                    <strong>
                      <Icon name={item.icon || 'workflow'} size={36} />
                    </strong>
                  )}
                  <span className="sample-disclosure sr-only">Illustrative sample</span>
                </div>
              </div>
              {item.category && <small>{item.category}</small>}
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="directory-card-link">
                {label}
                <span aria-hidden="true">
                  <Icon name="plus" size={11} />
                </span>
              </span>
            </a>
          );
        })}
      </div>
      <span className="sr-only" aria-live="polite">
        {shown.length} pages
      </span>
    </div>
  );
}
