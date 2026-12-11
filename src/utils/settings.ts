import { storage } from '#imports';
import type { Settings } from './types';
import { DEFAULT_SETTINGS } from './defaults';

export const settingsItem = storage.defineItem<Settings>('sync:settings', {
  fallback: DEFAULT_SETTINGS,
});
