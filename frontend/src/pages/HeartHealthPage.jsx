import { SectionLayout } from '../layouts/SectionLayout';
import { HeartHealthSection } from '../sections/HeartHealthSection';

export function HeartHealthPage() {
  return (
    <SectionLayout categoryId="heart-health">
      <HeartHealthSection />
    </SectionLayout>
  );
}
