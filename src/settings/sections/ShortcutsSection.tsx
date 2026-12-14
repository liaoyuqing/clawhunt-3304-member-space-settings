import { useMemo, useState } from 'react';
import { Input } from 'tdesign-react';
import { getCommands } from '../../commands/registry';
import { useTranslate } from '../../i18n';

export default function ShortcutsSection() {
  const t = useTranslate();
  const [query, setQuery] = useState('');
  const commands = getCommands();

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return commands;
    return commands.filter((command) =>
      (command.title + ' ' + command.shortcut + ' ' + command.scope).toLowerCase().includes(keyword),
    );
  }, [commands, query]);

  return (
    <section className="card">
      <h2>{t('shortcuts.title')}</h2>
      <p className="hint">{t('shortcuts.hint')}</p>

      <div style={{ maxWidth: 320, marginBottom: 12 }}>
        <Input
          value={query}
          placeholder={t('shortcuts.search')}
          onChange={(value) => setQuery(String(value))}
        />
      </div>

      <table className="matrix">
        <thead>
          <tr>
            <th>{t('shortcuts.command')}</th>
            <th>{t('shortcuts.keys')}</th>
            <th>{t('shortcuts.scope')}</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((command) => (
            <tr key={command.id} data-testid={'command-' + command.id}>
              <td>{command.title}</td>
              <td><span className="shortcut-key">{command.shortcut}</span></td>
              <td className="subtle">{command.scope}</td>
            </tr>
          ))}
          {filtered.length === 0 ? (
            <tr>
              <td colSpan={3} className="subtle" data-testid="shortcuts-empty">
                {t('shortcuts.empty')}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>

      <p className="subtle" style={{ marginTop: 12 }}>
        {t('shortcuts.total', { n: filtered.length })}
      </p>
    </section>
  );
}
