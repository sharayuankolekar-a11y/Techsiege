import { SectionLayout } from '../layouts/SectionLayout';
import { DeafAccessibilitySection } from '../sections/DeafAccessibilitySection';

export function DeafAccessibilityPage() {
  return (
    <SectionLayout categoryId="deaf">
      <DeafAccessibilitySection />
    </SectionLayout>
  );
}
