import { Link, useParams } from 'react-router-dom';
import { Button } from 'tdesign-react';
import { filterByPermissions, useSettingsSections } from './registry';
import { CURRENT_PERMISSIONS } from '../session';
import { useTranslate } from '../i18n';

export default function SectionHost() {
  const t = useTranslate();
  const { sectionKey } = useParams();
  const sections = useSettingsSections();
  const visibleSections = filterByPermissions(sections, CURRENT_PERMISSIONS);
  const section = visibleSections.find((item) => item.key === sectionKey);

  if (!section) {
    return (
      <div className="empty-state" data-testid="section-missing">
        <h2>{t('section.missing')}</h2>
        <p>{t('section.missingHint')}</p>
        <Link to="/settings/profile">
          <Button variant="outline">{t('section.back')}</Button>
        </Link>
      </div>
    );
  }

  const SectionComponent = section.component;
  return <SectionComponent />;
}
