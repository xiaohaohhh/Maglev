// Age of a result written out, for result rows. Pure: no React, no IO.
const MIN = 60_000;
const DAY = 86_400_000;

/** 搜索结果中显示的发布时间间隔。未知时间返回空字符串。 */
export function formatAgeLong(publishedAt: number | undefined, now = Date.now()): string {
  if (!publishedAt || publishedAt > now + DAY) return '';
  const diff = now - publishedAt;
  if (diff < 2 * MIN) return '刚刚';
  if (diff < 60 * MIN) return `${Math.round(diff / MIN)} 分钟前`;
  if (diff < DAY) return `${Math.round(diff / (60 * MIN))} 小时前`;
  const days = Math.round(diff / DAY);
  if (days < 30) return `${days} 天前`;
  if (days < 365) return `${Math.round(days / 30)} 个月前`;
  return `${Math.round(days / 365)} 年前`;
}
