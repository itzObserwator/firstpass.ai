import { closing } from '@/content/firstpass';
import { BrandFooter } from '@/components/shared/brand-footer';
import { ClosingExperience } from '@/components/sections/closing-experience';
import { ContactFooter } from '@/components/sections/contact-footer';

export function SiteFooter() {
  return (
    <section
      className="closing-section closing-reference"
      id="demo"
      aria-label={closing.label}
    >
      <div className="section-shell">
        <ClosingExperience />
        <ContactFooter>
          <BrandFooter />
        </ContactFooter>
      </div>
    </section>
  );
}
