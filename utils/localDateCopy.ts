const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

/** Browser history date in the local time zone, with the year when it differs from today. */
export function historyDateLabel(ms: number, now: number): string {
  const date = new Date(ms);
  const year = date.getFullYear() === new Date(now).getFullYear() ? '' : `${date.getFullYear()}年`;
  return `${year}${date.getMonth() + 1}月${date.getDate()}日 ${WEEKDAYS[date.getDay()]}`;
}

/** A Chinese date and the device's 12/24-hour clock in the local time zone. */
export function fullLocalDateTime(ms: number): string {
  const date = new Date(ms);
  const day = `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
  try {
    const hour12 = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12;
    return `${day} ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12 })}`;
  } catch {
    return `${day} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
  }
}
