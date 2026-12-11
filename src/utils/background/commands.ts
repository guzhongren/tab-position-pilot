import { sortTabs } from './sort-tabs';

export async function handleCommand(command: string) {
  const [active] = await chrome.tabs.query({
    active: true,
    currentWindow: true,
  });
  if (active?.windowId == null) return;

  if (command === 'sort-by-title') {
    await sortTabs(active.windowId, 'title');
  } else if (command === 'sort-by-url') {
    await sortTabs(active.windowId, 'url');
  }
}
