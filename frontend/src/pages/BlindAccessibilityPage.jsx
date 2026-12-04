import { SectionLayout } from '../layouts/SectionLayout';
import { BlindAccessibilitySection } from '../sections/BlindAccessibilitySection';

export function BlindAccessibilityPage() {
  return (
    <SectionLayout categoryId="blind">
      <BlindAccessibilitySection />
    </SectionLayout>
  );
}
