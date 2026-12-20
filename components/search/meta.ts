import { PROVIDERS } from '../../utils/search/aggregate';
import type { Category, SearchProvider } from '../../utils/search/types';
import type { SearchPrefs } from '../../utils/prefs/search';
import { applyListOverrides, listDisabled } from '../../utils/lists/store';

export const CATEGORY_LABEL: Record<Category, string> = {
  all: '全部',
  movies: '电影',
  tv: '剧集',
  anime: '动漫',
  music: '音乐',
  apps: '应用',
  games: '游戏',
  books: '书籍',
  other: '其他',
  adult: '成人内容',
};

/** The part of a provider the UI needs. Built-ins and user Torznab entries both fit. */
export type ProviderInfo = Pick<
  SearchProvider,
  'id' | 'name' | 'abbr' | 'method' | 'categories' | 'nsfw' | 'unsafeReason' | 'mirrors' | 'enabledByDefault' | 'cloudflare'
> & {
  custom?: boolean;
  /** Turned off by the source list: `note` is shown with the row, and the toggle can't be used. */
  turnedOff?: { note: string | null };
};

export const TORZNAB_PREFIX = 'torznab:';

/** Built-in providers followed by the user's Torznab indexers. */
export function allProviderInfo(prefs: SearchPrefs): ProviderInfo[] {
  const custom: ProviderInfo[] = prefs.torznab.map((t) => ({
    id: `${TORZNAB_PREFIX}${t.id}`,
    name: t.name,
    abbr: t.name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'TZ',
    method: 'torznab',
    categories: t.categories,
    nsfw: t.categories.includes('adult'),
    mirrors: [t.url],
    enabledByDefault: false,
    custom: true,
  }));
  const builtIn: ProviderInfo[] = PROVIDERS.map((p) => {
    const q: ProviderInfo = applyListOverrides(p);
    const off = listDisabled(p.id);
    return off ? { ...q, turnedOff: off } : q;
  });
  return [...builtIn, ...custom];
}

export function providerMap(prefs: SearchPrefs): Map<string, ProviderInfo> {
  return new Map(allProviderInfo(prefs).map((p) => [p.id, p]));
}

export function methodLine(method: SearchProvider['method']): string {
  switch (method) {
    case 'json':
      return 'JSON 接口';
    case 'rss':
      return 'RSS 订阅';
    case 'html':
      return '直接读取网页';
    case 'torznab':
      return 'Torznab 索引器';
  }
}

/** Short plain-English summary of what a provider covers. */
export function coverage(p: ProviderInfo): string {
  const cats = p.categories.filter((c) => c !== 'all');
  if (cats.length === 0) return '其他类别';
  const nonAdult = cats.filter((c) => c !== 'adult');
  if (nonAdult.length >= 8) return '全部类别';
  if (nonAdult.length === 0) return '成人内容';
  const shown = nonAdult.slice(0, 3).map((c) => CATEGORY_LABEL[c]);
  return nonAdult.length > 3 ? `${shown.join('、')}等` : shown.join('、');
}

const MIN = 60_000;
const DAY = 86_400_000;

/** Compact age: "3 天", "2 个月", "3 年". Empty when unknown. */
export function formatAge(publishedAt: number | undefined, now = Date.now()): string {
  if (!publishedAt || publishedAt > now + DAY) return '';
  const diff = now - publishedAt;
  if (diff < 60 * MIN) return `${Math.max(1, Math.round(diff / MIN))} 分钟`;
  if (diff < DAY) return `${Math.round(diff / (60 * MIN))} 小时`;
  const days = Math.round(diff / DAY);
  if (days < 30) return `${days} 天`;
  if (days < 365) return `${Math.round(days / 30)} 个月`;
  return `${Math.round(days / 365)} 年`;
}

export function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} 秒`;
}
