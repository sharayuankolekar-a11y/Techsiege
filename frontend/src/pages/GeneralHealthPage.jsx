import { SectionLayout } from '../layouts/SectionLayout';
import { GeneralHealthSection } from '../sections/GeneralHealthSection';

export function GeneralHealthPage() {
  return (
    <SectionLayout categoryId="general-health">
      <GeneralHealthSection />
    </SectionLayout>
  );
}
