import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import SettingsLayout from '../settings/SettingsLayout';
import SectionHost from '../settings/SectionHost';

/** Render the settings shell at /settings/<sectionKey> inside a memory router. */
export function renderSettings(sectionKey: string) {
  return render(
    <MemoryRouter initialEntries={['/settings/' + sectionKey]}>
      <Routes>
        <Route path="/settings" element={<SettingsLayout />}>
          <Route path=":sectionKey" element={<SectionHost />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}
