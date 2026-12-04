import { SectionLayout } from '../layouts/SectionLayout';
import { AdhdSupportSection } from '../sections/AdhdSupportSection';

export function AdhdSupportPage() {
  return (
    <SectionLayout categoryId="adhd">
      <AdhdSupportSection />
    </SectionLayout>
  );
}
