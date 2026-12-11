import { useEffect, useState } from 'react';
import { settingsItem } from '../../utils/settings';
import { DEFAULT_SETTINGS } from '../../utils/defaults';
import type { Settings } from '../../utils/types';
import { SettingsForm } from '../../components/settings-form';

export function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  useEffect(() => {
    settingsItem.getValue().then(setSettings);
  }, []);

  const update = (next: Settings) => {
    setSettings(next);
    settingsItem.setValue(next);
  };

  return (
    <SettingsForm
      settings={settings}
      onChange={update}
      onReset={() => update(DEFAULT_SETTINGS)}
    />
  );
}
