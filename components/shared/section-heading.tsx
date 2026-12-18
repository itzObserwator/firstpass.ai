import { Reveal } from '@/components/animation/reveal';

export function SectionHeading({
  label,
  title,
  description,
  centered = false,
}: {
  label: string;
  title: React.ReactNode;
  description?: string;
  centered?: boolean;
}) {
  return (
    <Reveal className={`section-heading ${centered ? 'is-centered' : ''}`}>
      <span className="eyebrow">{label}</span>
      <div className="heading-row">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </Reveal>
  );
}
