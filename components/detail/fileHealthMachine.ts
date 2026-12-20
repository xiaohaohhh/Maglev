// Files changed outside Maglev, the Needs your choice answers, plus the copy for the
// storage-gone and looking-for-metadata health banners.
// Pure: no React, no IO. The detail screen runs the effects.
// Anything not in the transition table is a no-op.

import { banners, existingFilesCopy, longerFileCopy } from '../../constants/copy.ts';

export type ResolveAction = 'stop' | 'again' | 'folder' | 'recheck' | 'skip_mismatch' | 'replace_mismatch';

/**
 * `missing`, `foreign` and `mismatch` are Needs your choice: files deleted outside Maglev, files from an earlier install in
 * the torrent's folder, or files that were already there and match nothing in the torrent. `picking` is Android's folder picker over the app, `working` an engine call.
 */
export type FileHealthKind = 'idle' | 'missing' | 'foreign' | 'mismatch' | 'changed' | 'picking' | 'working' | 'kept';

export interface FileHealthState {
  kind: FileHealthKind;
  /** Missing file indices while `missing`, `picking` or `working` on a missing set. */
  indices: number[];
  /** The banner state to return to when a pick is cancelled or a call fails. */
  back?: 'missing' | 'changed' | 'foreign' | 'mismatch';
  error?: string;
  /** Shown on the busy button while `working`. */
  action?: ResolveAction;
}

export type FileHealthEvent =
  | { type: 'SYNC'; health: string | null; missing: number[] }
  | { type: 'STOP' }
  /** Use same folder, for deleted files: download the missing parts again in place. */
  | { type: 'AGAIN' }
  | { type: 'PICK_FOLDER' }
  | { type: 'FOLDER_PICKED'; dir: string }
  | { type: 'FOLDER_CANCELLED' }
  | { type: 'PICK_FAILED' }
  | { type: 'RECHECK' }
  /** Files that were there and match nothing: leave them as they are, or delete them and download them again. */
  | { type: 'SKIP_MISMATCH' }
  | { type: 'REPLACE_MISMATCH' }
  | { type: 'STOP_SHARING' }
  | { type: 'RESULT_OK' }
  | { type: 'RESULT_ERR'; code: string; message: string };

export type FileHealthEffect =
  /** Android's folder picker, opened at the torrent's own folder so the person starts from where the files are. */
  | { type: 'pickFolder' }
  | { type: 'call'; action: ResolveAction; indices: number[]; dir: string }
  | { type: 'haptic'; style: 'success' | 'warning' };

export interface FileHealthStep {
  state: FileHealthState;
  effects: FileHealthEffect[];
}

export const FILE_HEALTH_INITIAL: FileHealthState = { kind: 'idle', indices: [] };

/** The engine's answer to a folder choice for a torrent that already got one. */
export const ALREADY_HAS_FOLDER = 'This torrent already has a folder.';

/** Copy for a failed resolve. Known codes get fixed text; anything else shows the native message. */
export function resolveErrorCopy(code: string, message: string): string {
  switch (code) {
    case 'FILES_MISSING':
      return '这些文件不在该文件夹中。';
    case 'PERMISSION':
      return 'Maglev 无法写入该文件夹，请选择其他文件夹。';
    case 'INVALID_STATE':
      // A second Pick a folder answer after the first one went through: say so, rather than "wait".
      if (message === ALREADY_HAS_FOLDER) return '此种子已有文件夹。';
      return '请等移动或检查完成后再试。';
    case 'NOT_FOUND':
      return '此种子已不存在。';
    default:
      return '操作失败，请重试。';
  }
}

/** One step of the file-health machine. Returns the next state and the effects to run. */
export function fileHealthStep(state: FileHealthState, event: FileHealthEvent): FileHealthStep {
  const same: FileHealthStep = { state, effects: [] };
  if (event.type === 'SYNC') {
    // A running call or an open picker owns the state until it answers.
    if (state.kind === 'working' || state.kind === 'picking') return same;
    if (event.health === 'files_missing' && event.missing.length > 0) {
      if (state.kind === 'missing') return { state: { ...state, indices: event.missing }, effects: [] };
      return { state: { kind: 'missing', indices: event.missing }, effects: [] };
    }
    // Held before it was added: nothing of it is on disk for this install, so there is no file list to wait for.
    if (event.health === 'files_foreign') {
      if (state.kind === 'foreign') return same;
      return { state: { kind: 'foreign', indices: [] }, effects: [] };
    }
    // Files of Maglev's own that were there and match nothing: the check has ended, nothing was written.
    if (event.health === 'files_mismatch') {
      if (state.kind === 'mismatch') return same;
      return { state: { kind: 'mismatch', indices: [] }, effects: [] };
    }
    if (event.health === 'files_changed') {
      if (state.kind === 'changed' || state.kind === 'kept') return same;
      return { state: { kind: 'changed', indices: [] }, effects: [] };
    }
    return state.kind === 'idle' ? same : { state: FILE_HEALTH_INITIAL, effects: [] };
  }
  switch (state.kind) {
    case 'missing': {
      if (event.type === 'STOP' || event.type === 'AGAIN') {
        const action: ResolveAction = event.type === 'STOP' ? 'stop' : 'again';
        return {
          state: { kind: 'working', indices: state.indices, back: 'missing', action },
          effects: [{ type: 'call', action, indices: state.indices, dir: '' }],
        };
      }
      if (event.type === 'PICK_FOLDER') {
        return {
          state: { kind: 'picking', indices: state.indices, back: 'missing', action: 'folder' },
          effects: [{ type: 'pickFolder' }],
        };
      }
      return same;
    }
    case 'foreign': {
      // Pick a folder is the only way forward: Android doesn't let this install write to an earlier install's files,
      // so there is no Use same folder here. The picked folder is checked again by the engine.
      if (event.type === 'PICK_FOLDER') {
        return {
          state: { kind: 'picking', indices: [], back: 'foreign', action: 'folder' },
          effects: [{ type: 'pickFolder' }],
        };
      }
      return same;
    }
    case 'mismatch': {
      if (event.type === 'SKIP_MISMATCH' || event.type === 'REPLACE_MISMATCH') {
        const action: ResolveAction = event.type === 'SKIP_MISMATCH' ? 'skip_mismatch' : 'replace_mismatch';
        return {
          state: { kind: 'working', indices: [], back: 'mismatch', action },
          effects: [{ type: 'call', action, indices: [], dir: '' }],
        };
      }
      // New folder: the same picker as for any held torrent; the engine adds the torrent there and checks it again.
      if (event.type === 'PICK_FOLDER') {
        return {
          state: { kind: 'picking', indices: [], back: 'mismatch', action: 'folder' },
          effects: [{ type: 'pickFolder' }],
        };
      }
      return same;
    }
    case 'changed': {
      if (event.type === 'RECHECK') {
        return {
          state: { kind: 'working', indices: [], back: 'changed', action: 'recheck' },
          effects: [{ type: 'call', action: 'recheck', indices: [], dir: '' }],
        };
      }
      // Keep it paused. The banner goes away until the tag changes.
      if (event.type === 'STOP_SHARING') return { state: { kind: 'kept', indices: [] }, effects: [] };
      return same;
    }
    case 'picking': {
      const back = state.back === 'foreign' ? 'foreign' : state.back === 'mismatch' ? 'mismatch' : 'missing';
      if (event.type === 'FOLDER_PICKED') {
        return {
          state: { ...state, kind: 'working', back, action: 'folder' },
          effects: [{ type: 'call', action: 'folder', indices: state.indices, dir: event.dir }],
        };
      }
      // Backing out of the picker changes nothing: the choice is back as it was.
      if (event.type === 'FOLDER_CANCELLED') return { state: { kind: back, indices: state.indices }, effects: [] };
      if (event.type === 'PICK_FAILED') {
        return {
          state: { kind: back, indices: state.indices, error: '无法打开文件夹选择器，请重试。' },
          effects: [{ type: 'haptic', style: 'warning' }],
        };
      }
      return same;
    }
    case 'working': {
      if (event.type === 'RESULT_OK') return { state: FILE_HEALTH_INITIAL, effects: [{ type: 'haptic', style: 'success' }] };
      if (event.type === 'RESULT_ERR') {
        return {
          state: { kind: state.back ?? 'missing', indices: state.indices, error: resolveErrorCopy(event.code, event.message) },
          effects: [{ type: 'haptic', style: 'warning' }],
        };
      }
      return same;
    }
    default:
      return same;
  }
}

export type BannerButtonId =
  | 'stop'
  | 'again'
  | 'folder'
  | 'recheck'
  | 'skip'
  | 'replace'
  | 'stopSharing'
  | 'freeSpace'
  | 'move'
  | 'keepTrying'
  | 'remove'
  | 'openPage'
  | 'tryTorrent';

export interface BannerButton {
  id: BannerButtonId;
  label: string;
  variant: 'primary' | 'secondary';
}

export interface HealthBanner {
  tone: 'warning' | 'danger' | 'info';
  title: string;
  /** A line under the title, when the banner has no error text of its own to show there. */
  body?: string;
  buttons: BannerButton[];
}

/**
 * The Needs your choice buttons for an earlier install's files: Pick a folder only. Android refuses this install's
 * writes to those files even with the folder granted, so Use same folder would only lead back here.
 */
const FOREIGN_BUTTONS: BannerButton[] = [{ id: 'folder', label: '选择文件夹', variant: 'primary' }];

const FOREIGN_TITLE = '此文件夹中有旧版 Maglev 的文件。';
/** The one-line reason under the title, in plain words. */
export const FOREIGN_REASON = 'Android 不允许当前安装版本的 Maglev 修改旧版本创建的文件。';
const MISSING_TITLE = '部分文件已在 Maglev 之外被删除。';

/** Why a `files_foreign` hold waits, from the snapshot: `longer` is a bigger file of the same name in the folder. */
export type HoldReason = 'longer' | null | undefined;

/** The file-health banner for the machine's state, or null when none shows. */
export function fileHealthBanner(state: FileHealthState, holdReason?: HoldReason, mismatchCount = 0): HealthBanner | null {
  if (state.kind === 'mismatch' || ((state.kind === 'picking' || state.kind === 'working') && state.back === 'mismatch')) {
    return {
      tone: 'warning',
      title: existingFilesCopy.differ.title(Math.max(1, mismatchCount)),
      buttons: [
        { id: 'skip', label: existingFilesCopy.buttons.skip, variant: 'primary' },
        { id: 'replace', label: existingFilesCopy.buttons.replace, variant: 'secondary' },
        { id: 'folder', label: existingFilesCopy.buttons.newFolder, variant: 'secondary' },
      ],
    };
  }
  if (state.kind === 'foreign' || ((state.kind === 'picking' || state.kind === 'working') && state.back === 'foreign')) {
    return { tone: 'warning', title: holdReason === 'longer' ? longerFileCopy.title : FOREIGN_TITLE, buttons: FOREIGN_BUTTONS };
  }
  if (state.kind === 'missing' || (state.kind === 'picking') || (state.kind === 'working' && state.back === 'missing')) {
    const n = state.indices.length;
    return {
      tone: 'warning',
      title: `有 ${n} 个文件已在 Maglev 之外被删除。`,
      buttons: [
        { id: 'stop', label: '停止下载它们', variant: 'secondary' },
        { id: 'again', label: '使用相同文件夹', variant: 'primary' },
        { id: 'folder', label: '选择文件夹', variant: 'secondary' },
      ],
    };
  }
  if (state.kind === 'changed' || (state.kind === 'working' && state.back === 'changed')) {
    return {
      tone: 'warning',
      title: '下载后文件有改动。分享前重新检查？',
      buttons: [
        { id: 'recheck', label: '重新检查', variant: 'primary' },
        { id: 'stopSharing', label: '停止做种', variant: 'secondary' },
      ],
    };
  }
  return null;
}

export interface FolderChoiceDialog {
  title: string;
  body: string;
  /** Use same folder (deleted files only) and Pick a folder; Cancel is always added by the dialog itself. */
  buttons: BannerButton[];
}

/**
 * The Needs your choice dialog, or null when the torrent doesn't need a choice right now (or a picker or a call owns
 * the screen). The screen shows it only for something the person did there: adding, resuming or opening the torrent,
 * or tapping its Choose folder button. Background checks only change the row.
 */
export function folderChoiceDialog(state: FileHealthState, holdReason?: HoldReason): FolderChoiceDialog | null {
  if (state.kind === 'foreign' && holdReason === 'longer') {
    // The same hold, but the file isn't an earlier install's: there's nothing Android refuses, only a file to keep.
    return { title: longerFileCopy.title, body: longerFileCopy.body, buttons: FOREIGN_BUTTONS };
  }
  if (state.kind === 'foreign') {
    return {
      title: FOREIGN_TITLE,
      body: `${FOREIGN_REASON}请改选其他文件夹，不要选择存放旧文件的文件夹。旧文件会保留在原处。`,
      buttons: FOREIGN_BUTTONS,
    };
  }
  if (state.kind === 'missing') {
    return {
      title: MISSING_TITLE,
      body: '使用相同文件夹在此重下缺失分卷。仍在的文件保留进度。',
      buttons: [
        { id: 'again', label: '使用相同文件夹', variant: 'primary' },
        { id: 'folder', label: '选择文件夹', variant: 'secondary' },
      ],
    };
  }
  return null;
}

/** Storage-gone and looking-for-metadata banners keyed by health tag. The file-changed tags have their own machine. */
export function healthBannerFor(tag: string | null | undefined): HealthBanner | null {
  switch (tag) {
    case 'storage_full':
      return {
        tone: 'warning',
        title: '存储空间已满。',
        buttons: [
          { id: 'freeSpace', label: '腾出空间', variant: 'primary' },
          { id: 'move', label: '移动', variant: 'secondary' },
        ],
      };
    case 'storage_unavailable':
      return {
        tone: 'warning',
        title: 'SD 卡未连接。',
        buttons: [{ id: 'move', label: '移动', variant: 'secondary' }],
      };
    case 'no_peers':
      return {
        tone: 'info',
        title: '还没有人在分享它',
        buttons: [
          { id: 'keepTrying', label: '继续尝试', variant: 'primary' },
          { id: 'remove', label: '移除', variant: 'secondary' },
        ],
      };
    default:
      return null;
  }
}

/** Short state label for a health tag held in `paused_by`, or undefined for any other value. */
export function healthLabel(tag: string | null | undefined): string | undefined {
  switch (tag) {
    case 'files_missing':
    case 'files_foreign':
    case 'files_mismatch':
      return '需要你选择';
    case 'files_changed':
      return '文件发生变化';
    case 'storage_full':
      return '存储空间已满';
    case 'storage_unavailable':
      return 'SD 卡已移除';
    case 'no_peers':
      return '暂无分享者';
    default:
      return undefined;
  }
}

/** "45秒", "3分05秒", "1小时02分". */
export function formatElapsed(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  if (s < 60) return `${s}秒`;
  if (s < 3600) return `${Math.floor(s / 60)}分${String(s % 60).padStart(2, '0')}秒`;
  return `${Math.floor(s / 3600)}小时${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}分`;
}

/** The line while a magnet looks for its metadata. */
export function resolvingLine(peersSeen: number | null, secs: number): string {
  // These are addresses the network handed back, not peers known to have the torrent: a hash nobody shares
  // can still return a few hundred. So they are called addresses, and no count shows until there is one.
  const found = peersSeen ? ` · 已尝试联系 ${peersSeen.toLocaleString('zh-CN')} 个地址` : '';
  // After this long the usual wait is over: say so plainly instead of promising peers.
  if (secs >= STUCK_MAGNET_SECS) return `尚未收到文件列表${found} · ${formatElapsed(secs)}`;
  return `正在查找分享者${found} · ${formatElapsed(secs)}`;
}

/** A magnet with no file list after this many seconds is called stuck. */
export const STUCK_MAGNET_SECS = 120;

/**
 * The banner for a magnet that is stuck without a file list, with a way out when the add's page or `.torrent` link
 * is known. Null before the wait is long enough. The banner shows even with no link, so the wait is explained.
 */
export function stuckMagnetBanner(i: { secs: number | null; pageUrl?: string; torrentUrl?: string }): HealthBanner | null {
  if (i.secs == null || i.secs < STUCK_MAGNET_SECS) return null;
  const c = banners.detail.noMetadata;
  const buttons: BannerButton[] = [];
  if (i.torrentUrl) buttons.push({ id: 'tryTorrent', label: c.tryTorrent, variant: 'primary' });
  if (i.pageUrl) buttons.push({ id: 'openPage', label: c.openPage, variant: i.torrentUrl ? 'secondary' : 'primary' });
  return { tone: 'info', title: c.title, body: c.body, buttons };
}
