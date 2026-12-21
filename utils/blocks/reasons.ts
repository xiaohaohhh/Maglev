/**
 * The one place that says why a transfer is held. Every `pausedBy` value, every
 * active-block tag and "queued" map to a card line, a banner title and body, the setting that fixes it,
 * and whether "Resume anyway" is allowed. Cards, detail screens and the Transfers banner read from here.
 * Pure: no React, no react-native.
 */
import type { ActiveBlock, ActiveBlockTag } from 'maglev-engine';

export interface ReasonSetting {
  label: string;
  route: string;
}

export interface Reason {
  key: string;
  /** The card line. */
  short: string;
  /** Banner and detail heading. */
  title: string;
  /** Banner and detail sentence. */
  body: string;
  /** The setting that changes this rule, or null when nothing in Settings does. */
  setting: ReasonSetting | null;
  /** Whether "Resume anyway" is allowed. False means the setting (or waiting) is the way out. */
  override: boolean;
}

/** What the table needs beyond the key: the active blocks (for numbers and the Wi-Fi cause) and the queue size. */
export interface BlockContext {
  blocks?: readonly ActiveBlock[];
  queueLimit?: number;
  /** The current time, for a schedule's "Resumes at". Defaults to now; tests pass their own. */
  nowMs?: number;
}

/** Everything a card or banner can be held for, in the order a banner shows them. */
export const BANNER_ORDER: readonly ActiveBlockTag[] = [
  'storage_full',
  'offline',
  'network_unvalidated',
  'vpn_required',
  'wifi_only',
  'charging_only',
  'battery',
  'schedule',
  'seed_metered',
];

const NETWORK: ReasonSetting = { label: '网络', route: '/settings/network' };
const POWER: ReasonSetting = { label: '电源', route: '/settings/power' };

function clock(epochMs: number): string {
  const d = new Date(epochMs);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function fixed(key: string, short: string, title: string, body: string, setting: ReasonSetting | null, override: boolean): Reason {
  return { key, short, title, body, setting, override };
}

/** The reason for a `pausedBy` value, an active-block tag or "queued". Null for anything else (a null `pausedBy`, an unknown tag). */
export function reasonFor(key: string | null | undefined, ctx: BlockContext = {}): Reason | null {
  if (!key) return null;
  const block = ctx.blocks?.find((b) => b.tag === key);
  switch (key) {
    case 'wifi_only': {
      // Metered is not always mobile data (hotspot, metered Wi-Fi). The short form stays short.
      return fixed(key, '等待 Wi-Fi', '等待 Wi-Fi', '已开启仅 Wi-Fi 下载，当前连接按流量计费。', { label: '仅 Wi-Fi', route: '/settings/network' }, true);
    }
    case 'battery': {
      const th = block?.thresholdPct;
      const lv = block?.levelPct;
      const title = th != null ? `电量低于 ${th}%` : '电量低';
      const body =
        th != null
          ? `电量低于 ${th}% 且未充电时会暂停传输。${lv != null ? `当前电量为 ${lv}%。` : ''}`
          : '电量低且未充电时会暂停传输。';
      return fixed(key, title, title, body, { label: '低电量暂停', route: '/settings/power' }, true);
    }
    case 'charging_only':
      return fixed(key, '等待充电', '等待充电', '已开启仅充电时下载。', { label: '仅充电时下载', route: '/settings/power' }, true);
    case 'network_unvalidated':
      // Also fires when the router has no internet; a sign-in page is only a possibility.
      return fixed(key, '等待联网', '等待联网', '当前网络无法访问互联网。如果网络需要登录，请打开登录页面。', null, false);
    case 'vpn_required':
      return fixed(key, '等待 VPN', '等待 VPN', '已开启仅通过 VPN 下载，当前未连接 VPN。', { label: '仅通过 VPN 下载', route: '/settings/network' }, false);
    case 'offline':
      return fixed(key, '未连接网络', '未连接网络', '网络恢复后会继续传输。', null, false);
    case 'schedule': {
      // A time that has already passed is stale: say the generic line instead of a past clock time.
      const at = block?.resumesAtMs != null && block.resumesAtMs > (ctx.nowMs ?? Date.now()) ? block.resumesAtMs : null;
      const body = at != null ? `将在 ${clock(at)} 继续。` : '当前不在你设置的传输时段内。';
      return fixed(key, '已按计划暂停', '已按计划暂停', body, { label: '计划', route: '/settings/scheduling' }, true);
    }
    case 'storage_full':
      return fixed(key, '存储空间不足', '存储空间即将用尽', 'Maglev 会为手机保留一些可用空间。请释放空间后继续。', { label: '存储', route: '/settings/storage' }, false);
    case 'seed_metered':
      return fixed(key, '等待 Wi-Fi 后做种', '等待 Wi-Fi 后做种', '已关闭使用移动数据做种。', { label: '移动数据下做种', route: '/settings/network' }, false);
    case 'fgs_timeout':
      return fixed(key, '已在后台停止', '已在后台停止', 'Maglev 在后台运行过久，已被 Android 停止。点按「继续」以恢复。', null, false);
    case 'queued': {
      const n = ctx.queueLimit;
      const has = n != null && n > 0;
      return fixed(
        key,
        has ? `排队中 · 同时下载 ${n} 项` : '排队中',
        '排队中',
        has ? `同时最多下载 ${n} 项。其中一项完成后会开始此下载。` : '同时下载的数量有限。其中一项完成后会开始此下载。',
        { label: '进行中的下载', route: '/settings/speed' },
        false,
      );
    }
    // Not held by a rule: the user's own pause, the seeding limit, and the health tags.
    case 'user':
      return fixed(key, '已暂停', '已暂停', '你暂停了此项传输。', null, false);
    case 'seed_limit':
      return fixed(key, '已完成', '已完成', '已按你的设置结束做种。', null, false);
    // The same stop on a torrent that has files to download again (ticked after it finished): not done, and Resume
    // starts it.
    case 'seed_limit_more':
      return fixed(key, '已暂停', '已暂停', '你在完成后又选中了文件。有可用空间后会下载新选中的文件。', null, false);
    case 'files_missing':
      return fixed(key, '需要你选择', '需要你选择', '部分文件已在 Maglev 外部被删除。', null, false);
    case 'files_foreign':
      return fixed(key, '需要你选择', '需要你选择', '此文件夹内有上一次安装 Maglev 时保存的文件。Android 不允许当前安装的 Maglev 修改它们。', null, false);
    case 'files_mismatch':
      return fixed(key, '需要你选择', '需要你选择', '此处已有的部分文件与此次下载不符。', null, false);
    case 'files_changed':
      return fixed(key, '文件已更改', '文件已更改', '自 Maglev 上次检查后，手机中的文件已更改。', null, false);
    case 'storage_unavailable':
      return fixed(key, 'SD 卡已移除', '存储不可用', '无法访问此文件夹。请检查 SD 卡是否已插入。', { label: '存储', route: '/settings/storage' }, false);
    case 'no_peers':
      return fixed(key, '无人做种', '无人做种', '已经有一段时间无人分享此种子。', { label: '不再等待节点', route: '/settings/speed' }, false);
    default:
      return null;
  }
}

/** A block's own reason (numbers and cause come from the block itself). */
export function reasonForBlock(block: ActiveBlock, queueLimit?: number, nowMs?: number): Reason {
  return reasonFor(block.tag, { blocks: [block], queueLimit, nowMs }) as Reason;
}

function rank(tag: string): number {
  const i = (BANNER_ORDER as readonly string[]).indexOf(tag);
  return i < 0 ? BANNER_ORDER.length : i;
}

/** Blocks sorted by banner order. */
function sortBlocks(blocks: readonly ActiveBlock[]): ActiveBlock[] {
  return [...blocks].sort((a, b) => rank(a.tag) - rank(b.tag));
}

/**
 * The blocks the Transfers banner shows. Rules hold unfinished transfers; `seed_metered` holds only a
 * finished torrent that could be seeding.
 */
export function visibleBlocks(blocks: readonly ActiveBlock[], ctx: { hasUnfinished: boolean; hasSeedEligible: boolean }): ActiveBlock[] {
  return sortBlocks(blocks).filter((b) => (b.tag === 'seed_metered' ? ctx.hasSeedEligible : ctx.hasUnfinished));
}

/**
 * The holds as the message bar lists them: with no network at all ("offline") a Wi-Fi only hold says nothing more, so
 * the two are one item, "No internet connection", and never two lines joined. With a network, Wi-Fi only stays.
 */
export function mergeNetworkBlocks(blocks: readonly ActiveBlock[]): readonly ActiveBlock[] {
  return blocks.some((b) => b.tag === 'offline') ? blocks.filter((b) => b.tag !== 'wifi_only') : blocks;
}

/**
 * The number on "+N more": entries after the first. A seed-only hold (`seed_metered`) holds no download,
 * so it is left out of the count while a download-holding entry is shown. It still appears in the sheet.
 */
export function moreCount(keys: readonly string[]): number {
  if (keys.length <= 1) return 0;
  const rest = keys.slice(1);
  const holdsDownload = keys.some((k) => k !== 'seed_metered');
  return holdsDownload ? rest.filter((k) => k !== 'seed_metered').length : rest.length;
}

/**
 * Whether a Wi-Fi-only hold may be overridden with "Download now on mobile data". Not while another rule
 * that holds downloads (charger, battery, schedule, storage, VPN...) is also on: the override would not start it.
 */
export function wifiOverrideAllowed(blocks: readonly ActiveBlock[] | undefined): boolean {
  return !(blocks ?? []).some((b) => b.tag !== 'wifi_only' && b.tag !== 'seed_metered');
}

/**
 * The hold a row should name. A Wi-Fi hold with no network at all is an offline wait: the engine keeps the hold
 * closed, only the words change. Mobile data without working internet still lists the Wi-Fi block, so Wi-Fi only
 * stays the real reason there.
 */
export function displayHold(pausedBy: string | null | undefined, blocks: readonly ActiveBlock[] | undefined): string | null | undefined {
  if (pausedBy !== 'wifi_only') return pausedBy;
  const list = blocks ?? [];
  return list.some((b) => b.tag === 'offline') && !list.some((b) => b.tag === 'wifi_only') ? 'offline' : pausedBy;
}

export interface HeldItem {
  finished: boolean;
  paused: boolean;
  queued: boolean;
  downloading: boolean;
  pausedBy?: string | null;
}

const NOT_A_RULE = new Set(['user', 'seed_limit', 'files_missing', 'files_foreign', 'files_mismatch', 'files_changed', 'storage_unavailable', 'no_peers']);

/**
 * Every reason that holds this item, for the "Why it's paused" block. Lists each active block that
 * applies (not only the tag the item carries), then the queue. A user pause is not explained by blocks.
 */
export function reasonsForItem(item: HeldItem, blocks: readonly ActiveBlock[], queueLimit?: number, nowMs?: number): Reason[] {
  if (item.finished) return [];
  const ctx: BlockContext = { blocks, queueLimit, nowMs };
  const out: Reason[] = [];
  const add = (key: string) => {
    if (out.some((r) => r.key === key)) return;
    const r = reasonFor(key, ctx);
    if (r) out.push(r);
  };
  const own = item.pausedBy ?? null;
  const ruleHeld = item.paused && !!own && !NOT_A_RULE.has(own);
  const offlineRunning = item.downloading && blocks.some((b) => b.tag === 'offline');
  if (ruleHeld || offlineRunning) {
    for (const b of sortBlocks(blocks)) if (b.tag !== 'seed_metered') add(b.tag);
    if (ruleHeld && own !== 'seed_metered') add(displayHold(own, blocks) as string);
    out.sort((a, b) => rank(a.key) - rank(b.key));
  }
  if (item.queued) add('queued');
  return out;
}
