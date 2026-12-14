import { Navigate, Route, Routes } from 'react-router-dom';
import SettingsLayout from './settings/SettingsLayout';
import SectionHost from './settings/SectionHost';
import { registerBuiltinSections } from './settings/builtins';
import { registerBuiltinCommands } from './commands/registry';

registerBuiltinSections();
registerBuiltinCommands();

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/settings/profile" replace />} />
      <Route path="/settings" element={<SettingsLayout />}>
        <Route index element={<Navigate to="profile" replace />} />
        <Route path=":sectionKey" element={<SectionHost />} />
      </Route>
      <Route path="*" element={<Navigate to="/settings/profile" replace />} />
    </Routes>
  );
}
