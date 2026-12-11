import {
  initTabState,
  registerTabStateListeners,
} from '../utils/background/tab-state';
import { handleNewTab } from '../utils/background/new-tab';
import { handleRemoved } from '../utils/background/close-tab';
import { handleCommand } from '../utils/background/commands';

export default defineBackground(() => {
  // Register tab-state listeners first so meta is written before handleNewTab runs
  registerTabStateListeners();

  chrome.tabs.onCreated.addListener(handleNewTab);
  chrome.tabs.onRemoved.addListener(handleRemoved);
  chrome.commands.onCommand.addListener(handleCommand);

  initTabState();
});
