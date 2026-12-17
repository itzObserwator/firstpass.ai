import { Reveal } from '@/components/animation/reveal';

export function SectionHeading({
  label,
  title,
  description,
  centered = false,
  mobileTrigger,
}: {
  label: string;
  title: string;
  description?: string;
  centered?: boolean;
  mobileTrigger?: string;
}) {
  return (
    <Reveal
      className={`section-heading ${centered ? 'is-centered' : ''}`}
      mobileText
      mobileTrigger={mobileTrigger}
    >
      <span className="eyebrow">{label}</span>
      <div className="heading-row">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </Reveal>
  );
}
