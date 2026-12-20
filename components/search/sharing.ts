/** Plain-words helpers for how many people share a result. No React, so tests run them directly. */

/** Zero or one person sharing: how fast it goes, or whether it starts, depends on the people sharing it. */
export function isLowShare(seeders: number | undefined): boolean {
  return seeders !== undefined && seeders <= 1;
}

/** Short badge for a row, or null when the result is healthy or the source gives no counts. */
export function sharingBadge(seeders: number | undefined): string | null {
  if (seeders === undefined) return null;
  if (seeders === 0) return '0 人分享';
  if (seeders === 1) return '分享人数较少：1 人';
  return null;
}

/**
 * The preview's one line on what a badge means. It says the limit is the torrent's (who shares it), never Maglev's:
 * a torrent downloads only from the people sharing it.
 */
export function sharingHint(seeders: number | undefined): string | null {
  if (seeders === 0) return '种子通过分享者提供的内容进行下载。目前还没有分享者。';
  if (seeders === 1) return '种子通过分享者提供的内容进行下载。只有一位分享者时，速度取决于对方。';
  return null;
}

/** "12 sharing, 3 downloading" for the preview and screen readers. */
export function sharingWords(seeders: number | undefined, leechers: number | undefined): string {
  if (seeders === undefined && leechers === undefined) return '分享人数未知';
  const sharing = seeders === undefined ? '分享人数未知' : `${seeders.toLocaleString('zh-CN')} 人分享`;
  return leechers === undefined ? sharing : `${sharing}，${leechers.toLocaleString('zh-CN')} 人下载`;
}

export interface ResultFilter {
  hideDead: boolean;
  /** Smallest size to show. Undefined or 0 means no minimum. */
  minBytes?: number;
  /** Largest size to show. Undefined means no limit. */
  maxBytes?: number;
}

/** Unknown counts and sizes are never filtered out. */
export function passesResultFilter(r: { seeders?: number; sizeBytes?: number }, f: ResultFilter): boolean {
  if (f.hideDead && r.seeders === 0) return false;
  if (f.minBytes !== undefined && f.minBytes > 0 && r.sizeBytes !== undefined && r.sizeBytes < f.minBytes) return false;
  if (f.maxBytes !== undefined && r.sizeBytes !== undefined && r.sizeBytes > f.maxBytes) return false;
  return true;
}
