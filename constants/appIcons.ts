/**
 * Launcher icons the user can pick (Settings > Appearance > App icon). Pure data, no imports, so node tests
 * can load it. The same ids, in the same order, live in scripts/build-app-icons.py, plugins/withAppIcons.js,
 * AppIconManager.kt and assets/app-icons/previews.ts; scripts/test-app-icons.js fails when they drift.
 */
export type AppIconGroup = 'train' | 'm' | 'extra';

export interface AppIconInfo {
  id: string;
  name: string;
  group: AppIconGroup;
}

export const DEFAULT_APP_ICON = 'teal';

export const APP_ICONS: readonly AppIconInfo[] = [
  { id: 'teal', name: '青绿', group: 'train' },
  { id: 'all-dark', name: '全深色', group: 'train' },
  { id: 'lime', name: '荧光绿', group: 'train' },
  { id: 'cyan', name: '青色', group: 'train' },
  { id: 'mono', name: '单色', group: 'train' },
  { id: 'mono-black', name: '单色黑', group: 'train' },
  { id: 'mono-white', name: '单色白', group: 'train' },
  { id: 'mono-gray', name: '单色灰', group: 'train' },
  { id: 'm-keycap-teal', name: 'M 键帽 · 青绿', group: 'm' },
  { id: 'm-keycap-lime', name: 'M 键帽 · 荧光绿', group: 'm' },
  { id: 'm-keycap-light', name: 'M 键帽 · 浅色', group: 'm' },
  { id: 'm-keycap-mono', name: 'M 键帽 · 单色', group: 'm' },
  { id: 'm-keycap-cyan', name: 'M 键帽 · 青色', group: 'm' },
  { id: 'm-bare-lime', name: 'M · 荧光绿', group: 'm' },
  { id: 'm-bare-teal', name: 'M · 青绿', group: 'm' },
  { id: 'm-bare-mono', name: 'M · 单色', group: 'm' },
  { id: 'nose', name: '车头', group: 'extra' },
  { id: 'dash', name: '速度线', group: 'extra' },
  { id: 'crt', name: '复古屏幕', group: 'extra' },
  { id: 'amber', name: '琥珀色', group: 'extra' },
];
