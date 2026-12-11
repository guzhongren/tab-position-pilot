import type {
  Settings,
  NewTabPositionWithOpener,
  NewTabPositionNoOpener,
  AfterClose,
  Activation,
} from '../utils/types';
import { RadioGroup } from './radio-group';

// Mac uses Control+Shift: Chrome swallows Option+letter as text input (⌥T = †).
const isMac = /Mac/i.test(navigator.platform);

export function SettingsForm({
  settings,
  onChange,
  onReset,
}: {
  settings: Settings;
  onChange: (next: Settings) => void;
  onReset: () => void;
}) {
  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    onChange({ ...settings, [key]: value });

  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 15, margin: '0 0 2px' }}>Tab Position Pilot</h1>
      <div style={{ fontSize: 12, color: '#5f6368', marginBottom: 12 }}>
        Tab position control
      </div>

      <RadioGroup<NewTabPositionWithOpener>
        label="New tab position for opened links"
        value={settings.newTabPositionWithOpener}
        onChange={v => set('newTabPositionWithOpener', v)}
        options={[
          { value: 'first', label: 'First' },
          { value: 'last', label: 'Last' },
          { value: 'leftOfOpener', label: 'Left of opener' },
          { value: 'rightOfOpener', label: 'Right of opener' },
          { value: 'chromeDefault', label: 'Chrome default' },
        ]}
      />

      <RadioGroup<NewTabPositionNoOpener>
        label="Ctrl+T / New tab button"
        value={settings.newTabPositionNoOpener}
        onChange={v => set('newTabPositionNoOpener', v)}
        options={[
          { value: 'first', label: 'First' },
          { value: 'last', label: 'Last' },
          { value: 'chromeDefault', label: 'Chrome default' },
        ]}
      />

      <section style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>
          Activate after closing current tab
        </div>
        <select
          value={settings.afterClose}
          onChange={e => set('afterClose', e.target.value as AfterClose)}
          style={{ width: '100%', padding: 4 }}
        >
          <option value="left">Left tab</option>
          <option value="right">Right tab</option>
          <option value="first">First</option>
          <option value="last">Last</option>
          <option value="recentlyUsed">Recently used</option>
          <option value="opener">Opener tab</option>
          <option value="chromeDefault">Chrome default</option>
        </select>
      </section>

      <RadioGroup<Activation>
        label="New tab activation"
        value={settings.newTabActivation}
        onChange={v => set('newTabActivation', v)}
        options={[
          { value: 'foreground', label: 'Foreground' },
          { value: 'background', label: 'Background' },
          { value: 'default', label: 'Chrome default' },
        ]}
      />

      <section style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 600, marginBottom: 4 }}>Sorting shortcuts</div>
        <div style={{ color: '#5f6368', marginBottom: 6 }}>
          {isMac
            ? '⌃⇧T by title · ⌃⇧U by URL'
            : 'Alt+T by title · Alt+U by URL'}
        </div>
        <button
          onClick={() =>
            chrome.tabs.create({ url: 'chrome://extensions/shortcuts' })
          }
        >
          Change shortcuts
        </button>
      </section>

      <button style={{ width: '100%', padding: 6 }} onClick={onReset}>
        Reset to defaults
      </button>
    </div>
  );
}
