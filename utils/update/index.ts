import { maglevEngine } from 'maglev-engine';
import type { UpdateInfo } from './check.ts';
import { initialState, type UpdateState } from './machine.ts';
import { startListUpdates } from '../lists/index.ts';
import { getUpdatePrefs, updateUpdatePrefs } from '../prefs/update.ts';

export const RELEASES_PAGE_URL = 'https://github.com/xiaohaohhh/Maglev/releases';

// About still reads the update status. There can be no APK offer while in-app updates are disabled.
type ManagedCheck = { status: 'idle' | 'checking' | 'upToDate' | 'failed' } | { status: 'newer'; info: UpdateInfo };
const managedCheck: ManagedCheck = { status: 'idle' };

export function useManagedCheck(): ManagedCheck {
  return managedCheck;
}

export function useUpdateState(): UpdateState {
  return initialState;
}

export function startUpdates(): () => void {
  const stopLists = startListUpdates();
  const prefs = getUpdatePrefs();
  if (prefs.updateAutoCheck || prefs.available || prefs.pending || prefs.notifiedVersion) {
    updateUpdatePrefs({ updateAutoCheck: false, available: null, pending: null, notifiedVersion: null });
  }
  // Cancel work left by an older build without changing the list update schedule.
  void maglevEngine.configureUpdates(
    { autoCheck: false, mode: 'ask', skippedVersion: null, wifiOnly: false, vpnOnly: false },
    false,
  ).catch(() => {});
  return stopLists;
}
