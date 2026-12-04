import { SectionLayout } from '../layouts/SectionLayout';
import { AutismSupportSection } from '../sections/AutismSupportSection';

export function AutismSupportPage() {
  return (
    <SectionLayout categoryId="autism">
      <AutismSupportSection />
    </SectionLayout>
  );
}
