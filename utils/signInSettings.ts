import { signInCopy } from '../constants/copy.ts';
import type { SignInStatusWord } from '../modules/maglev-engine/src/MaglevEngine.types.ts';

/** Shown when a Settings call to the engine fails and there is no code worth turning into words. */
export const SIGN_IN_SETTINGS_FAILED = '操作失败，请重试。';

/** The caption of Video sites' "Sites that use your account" row: "None yet", "youtube.com" or "youtube.com and 2 more". */
export function signInRowCaption(sites: readonly string[]): string {
  if (sites.length === 0) return signInCopy.settingsRowNone;
  if (sites.length === 1) return sites[0];
  return signInCopy.settingsRowMore(sites[0], sites.length - 1);
}

/** Up to three sites are listed, followed by a count when there are more. */
export function coveredList(sites: readonly string[]): string {
  if (sites.length <= 3) return sites.join('、');
  return `${sites.slice(0, 3).join('、')} 及其他 ${sites.length - 3} 个网站`;
}

/** The date shown under the imported cookies file. */
export function shortDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

/** The line under the cookies-file button for an import the engine refused, by its code; never the engine's own text. */
export function importErrorLine(code: string | undefined): string {
  const lines = signInCopy.importErrors as Record<string, string>;
  return (code && lines[code]) || signInCopy.importErrors.SAVE_FAILED;
}

/** A site row is a warning when the status says the account can't be used yet. */
export function isSignInWarning(word: SignInStatusWord): boolean {
  return word === 'notSignedIn' || word === 'notSignedInYet' || word === 'private';
}
