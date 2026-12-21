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
