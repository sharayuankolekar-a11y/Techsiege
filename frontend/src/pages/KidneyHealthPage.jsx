import { SectionLayout } from '../layouts/SectionLayout';
import { KidneyHealthSection } from '../sections/KidneyHealthSection';

export function KidneyHealthPage() {
  return (
    <SectionLayout categoryId="kidney-health">
      <KidneyHealthSection />
    </SectionLayout>
  );
}
