import type { PausedBy, TorrentState } from 'maglev-engine';
import type { ThemeColors } from '../../constants/theme';
import { formatSpeed } from '../../constants/format';
import { fileKind } from '../../utils/fileKind';
import { buildMagnet } from './magnet';
import { resolvingLine } from './fileHealthMachine';
import { reasonFor, type BlockContext } from '../../utils/blocks/reasons';
import { engineErrorBody } from '../../utils/addErrorNotice.ts';

export { buildMagnet };

/** Plain-language state label. Paused copy follows the `paused_by` reason the engine reports. */
export function stateLabel(
  state: TorrentState,
  pausedBy: PausedBy | null | undefined,
  extra?: { moveProgress?: number | null; resumesAt?: string | null; resolving?: { peersSeen: number | null; secs: number } | null; blocks?: BlockContext; finished?: boolean },
): string {
  switch (state) {
    case 'MOVING':
      return extra?.moveProgress != null ? `正在移动文件… ${Math.round(extra.moveProgress * 100)}%` : '正在移动文件…';
    case 'INITIALIZING':
      return extra?.resolving ? resolvingLine(extra.resolving.peersSeen, extra.resolving.secs) : '正在获取信息';
    case 'QUEUED':
      return reasonFor('queued', extra?.blocks)!.short;
    case 'DOWNLOADING':
      // Torrents never carry `offline`; the engine's block list says why one is stalled.
      return extra?.blocks?.blocks?.some((b) => b.tag === 'offline') ? reasonFor('offline')!.short : '正在下载';
    case 'SEEDING':
      return '已完成 · 正在做种';
    case 'CHECKING':
      return '正在校验';
    case 'ERROR':
      return '出错';
    case 'COMPLETED':
      return '已完成';
    case 'PAUSED': {
      // A seed-limit stop with files ticked since it finished is paused, not done.
      const key = pausedBy === 'seed_limit' && extra?.finished === false ? 'seed_limit_more' : pausedBy;
      const short = reasonFor(key, extra?.blocks)?.short ?? '已暂停';
      if (pausedBy === 'seed_metered') return `已完成 · ${short}`;
      if (pausedBy === 'schedule' && extra?.resumesAt) return `${short} · ${extra.resumesAt} 继续`;
      return short;
    }
  }
}

export function stateColor(state: TorrentState, c: ThemeColors): string {
  switch (state) {
    case 'DOWNLOADING':
    case 'MOVING':
      return c.download;
    case 'SEEDING':
    case 'COMPLETED':
      return c.success;
    case 'ERROR':
      return c.danger;
    case 'PAUSED':
      return c.paused;
    default:
      return c.textMuted;
  }
}

export function fileName(path: string): string {
  return path.split('/').pop() || path;
}

/** "HH:MM" in the device's 24-hour clock for an epoch-ms boundary. */
export function clockTime(epochMs: number): string {
  const d = new Date(epochMs);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export interface MoveFailure {
  text: string;
  /** Offer "Pick a folder again" next to the message. */
  pickAgain: boolean;
}

/** Plain-English text for a failed move, with the recovery action. */
export function moveFailure(code: string, message?: string): MoveFailure {
  switch (code) {
    case 'PERMISSION':
      return { text: 'Maglev 无法写入此文件夹，请选择其他文件夹。', pickAgain: true };
    case 'DISK_FULL':
      return { text: '那里可用空间不足。腾点空间或换文件夹。', pickAgain: true };
    case 'NOT_FOUND':
      return { text: '此种子已不在你的列表中。', pickAgain: false };
    case 'UNSUPPORTED':
      return { text: engineErrorBody(code, message, '暂时无法移动此种子，请稍后重试。'), pickAgain: true };
    default:
      return { text: engineErrorBody(code, message, '无法移动文件，请重试。'), pickAgain: false };
  }
}

/** Whether a file can be offered for streaming: video and audio only. */
export function isStreamable(path: string): boolean {
  const k = fileKind(path);
  return k === 'video' || k === 'audio';
}

const STREAM_MIN_BYTES = 8 * 1024 * 1024;

export interface StreamReadiness {
  ready: boolean;
  /** Whole percent of the file contiguously available from its start. */
  percent: number;
}

/** "Ready to play" when finished, or when the head is large enough and the tail is present. */
export function streamReadiness(file: {
  length: number;
  progressBytes: number;
  streamReadyBytes: number;
  tailReady: boolean;
}): StreamReadiness {
  const done = file.length > 0 && file.progressBytes >= file.length;
  const percent = file.length > 0 ? Math.min(100, Math.floor((file.streamReadyBytes / file.length) * 100)) : 0;
  const need = Math.min(STREAM_MIN_BYTES, file.length * 0.05);
  return { ready: done || (file.streamReadyBytes >= need && file.tailReady), percent };
}

/** "Down 1 MB/s · Up 512 KB/s" for the limits that are set, or undefined when there are none. */
export function limitText(l: { downBps: number; upBps: number }): string | undefined {
  const parts: string[] = [];
  if (l.downBps > 0) parts.push(`Down ${formatSpeed(l.downBps)}`);
  if (l.upBps > 0) parts.push(`Up ${formatSpeed(l.upBps)}`);
  return parts.length ? parts.join(' · ') : undefined;
}
