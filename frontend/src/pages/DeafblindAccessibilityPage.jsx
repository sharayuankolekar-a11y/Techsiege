import { SectionLayout } from '../layouts/SectionLayout';
import { DeafblindAccessibilitySection } from '../sections/DeafblindAccessibilitySection';

export function DeafblindAccessibilityPage() {
  return (
    <SectionLayout categoryId="deafblind">
      <DeafblindAccessibilitySection />
    </SectionLayout>
  );
}
