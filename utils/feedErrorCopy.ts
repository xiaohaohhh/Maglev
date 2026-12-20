export function feedErrorCopy(error: unknown): string {
  const message = error instanceof Error ? error.message : '';
  if (message === 'This address is not an RSS or Atom feed.') return '此地址不是 RSS 或 Atom 订阅源。';
  if (message === 'The feed took too long to respond.') return '订阅源响应超时，请稍后重试。';
  const status = /^The feed server answered (\d{3})\.$/.exec(message);
  if (status) return `订阅源服务器返回错误（${status[1]}）。`;
  if (/[\u3400-\u9fff]/.test(message)) return message;
  return '无法加载此订阅源，请检查网络后重试。';
}

/** Maps errors saved by older background workers as well as current status messages. */
export function feedBackgroundErrorCopy(message: string): string {
  const old = /^Could not read ([\s\S]+)\.$/.exec(message);
  if (old) return `无法读取订阅源“${old[1]}”。`;
  if (/[\u3400-\u9fff]/.test(message)) return message;
  return '无法读取订阅源，请检查网络后重试。';
}
