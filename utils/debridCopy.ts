/**
 * What a stopped debrid job says and offers, per error code.
 * Pure: no React. Rust picks the code; these are the words. A code the app doesn't know reads as `DEBRID_UNKNOWN`.
 * Every code has a way out, and every stopped job can fall back to Download directly.
 */
import type { DebridCode, DebridService } from 'maglev-engine';

export type DebridErrorAction =
  | 'signInAgain'
  | 'tryAgain'
  | 'downloadWithMaglev'
  | 'remove'
  | 'disconnect'
  | 'sendAgain';

export interface DebridErrorCopy {
  title: string;
  body: string;
  /** In the order they are shown. */
  actions: DebridErrorAction[];
}

export const DEBRID_NAMES: Record<DebridService, string> = {
  torbox: 'TorBox',
  alldebrid: 'AllDebrid',
  realdebrid: 'Real-Debrid',
  offcloud: 'Offcloud',
};

/**
 * Every service is marked Experimental: each needs a paid plan with that service, and none has been proven across
 * account types. TorBox's Free plan is refused every app call, which only a real account showed.
 */
export const DEBRID_EXPERIMENTAL: ReadonlySet<DebridService> = new Set<DebridService>(['torbox', 'alldebrid', 'realdebrid', 'offcloud']);

export const isExperimentalService = (service: DebridService): boolean => DEBRID_EXPERIMENTAL.has(service);

const CODES: ReadonlySet<string> = new Set<DebridCode>([
  'DEBRID_SIGN_IN', 'DEBRID_CONFIRM', 'DEBRID_ACCOUNT_CLOSED', 'DEBRID_PLAN', 'DEBRID_PLAN_NO_APPS', 'DEBRID_TOO_LARGE', 'DEBRID_LIMIT', 'DEBRID_QUOTA', 'DEBRID_UNAVAILABLE',
  'DEBRID_FAILED', 'DEBRID_REFUSED', 'DEBRID_NETWORK_REFUSED', 'DEBRID_GONE', 'DEBRID_OTHER_ACCOUNT', 'DEBRID_UNKNOWN',
]);

export function isDebridCode(code: string): code is DebridCode {
  return CODES.has(code);
}

/**
 * `vpnOnly`: the user's VPN only setting is on, which changes what a refused network should try. `freePlan`: the
 * service's account is on its Free plan, which is when the size cap is worth naming.
 */
export function debridErrorCopy(code: string, service: DebridService, opts: { vpnOnly?: boolean; freePlan?: boolean } = {}): DebridErrorCopy {
  const n = DEBRID_NAMES[service];
  const c: DebridCode = isDebridCode(code) ? code : 'DEBRID_UNKNOWN';
  switch (c) {
    case 'DEBRID_SIGN_IN':
      return { title: `${n} 已退出你的登录`, body: '重新登录才能继续。', actions: ['signInAgain', 'downloadWithMaglev'] };
    case 'DEBRID_CONFIRM':
      return {
        title: `${n} 需要确认此次登录`,
        body: `打开 ${n} 发给你的邮件，再试。`,
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_ACCOUNT_CLOSED':
      return { title: `${n} 已关闭此账号`, body: '断开它，或改为直接下载。', actions: ['disconnect', 'downloadWithMaglev'] };
    case 'DEBRID_PLAN':
      return { title: `${n} 方案不支持此操作`, body: '改为直接下载。', actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_PLAN_NO_APPS':
      return {
        title: `无法在应用中使用你的 ${n} 方案`,
        body: `直接下载，或切换到 ${n} 的付费方案。`,
        actions: ['downloadWithMaglev', 'remove'],
      };
    case 'DEBRID_TOO_LARGE':
      return {
        title: `超出你的 ${n} 方案`,
        body: opts.freePlan
          ? `${n} 免费方案支持的种子最大为 10 GB。请直接下载，或改用 ${n} 付费方案。`
          : `此种子超过 ${n} 方案的大小限制，请改为直接下载。`,
        actions: ['downloadWithMaglev', 'remove'],
      };
    case 'DEBRID_LIMIT':
      return {
        title: `你的 ${n} 账号已满`,
        body: '它的活动下载全在占用。等其中一个完成再试。',
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_QUOTA':
      return { title: `已用完今天的 ${n} 下载额度`, body: '稍后再试，或直接下载。', actions: ['tryAgain', 'downloadWithMaglev'] };
    case 'DEBRID_UNAVAILABLE':
      return { title: `${n} 暂无响应`, body: 'Maglev 会自动重试。', actions: ['downloadWithMaglev'] };
    case 'DEBRID_FAILED':
      return { title: `${n} 无法获取此种子`, body: '可能已无人分享。', actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_REFUSED':
      return { title: `${n} 拒绝此种子`, body: '改为直接下载。', actions: ['downloadWithMaglev', 'remove'] };
    case 'DEBRID_NETWORK_REFUSED':
      return {
        title: `${n} 不允许使用此网络`,
        body: opts.vpnOnly
          ? 'Maglev 的仅 VPN 设置要求通过 VPN 下载，请改为直接下载。'
          : '请关闭 VPN 或尝试其他网络。',
        actions: ['tryAgain', 'downloadWithMaglev'],
      };
    case 'DEBRID_GONE':
      return { title: `此种子已不在 ${n} 上`, body: '它在那边被移除了。', actions: ['sendAgain', 'downloadWithMaglev', 'remove'] };
    case 'DEBRID_OTHER_ACCOUNT':
      return { title: `这是用另一个 ${n} 账号发送的`, body: '用你当前账号重新发送。', actions: ['sendAgain', 'remove'] };
    case 'DEBRID_UNKNOWN':
    default:
      return { title: `${n} 项有问题`, body: '出了点问题。重试，或直接下载。', actions: ['tryAgain', 'downloadWithMaglev'] };
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Transfers row and detail screen. Words only; the phase logic is in components/transfers/model.ts.
// ---------------------------------------------------------------------------------------------------------------------

/** What a debrid row or the detail screen can offer. The label is `debridActionLabel`. */
export type DebridRowActionKind =
  | 'fetch'
  | 'maglev'
  | 'remove'
  | 'retry'
  | 'chooseFiles'
  | 'downloadAll'
  | 'pause'
  | 'resume'
  | 'signIn'
  | 'resend'
  | 'disconnect'
  | 'open'
  | 'openFolder'
  | 'share';

/** The error table's action names, as row actions. */
export const ERROR_ACTION_KIND: Record<DebridErrorAction, DebridRowActionKind> = {
  signInAgain: 'signIn',
  tryAgain: 'retry',
  downloadWithMaglev: 'maglev',
  remove: 'remove',
  disconnect: 'disconnect',
  sendAgain: 'resend',
};

export function debridActionLabel(kind: DebridRowActionKind, service: DebridService): string {
  switch (kind) {
    case 'fetch':
      return `通过 ${DEBRID_NAMES[service]} 获取`;
    case 'maglev':
      return '直接下载';
    case 'remove':
      return '移除';
    case 'retry':
      return '重试';
    case 'chooseFiles':
      return '选择文件';
    case 'downloadAll':
      return '全部下载';
    case 'pause':
      return '暂停';
    case 'resume':
      return '继续';
    case 'signIn':
      return '重新登录';
    case 'resend':
      return '重新发送';
    case 'disconnect':
      return '断开连接';
    case 'open':
      return '打开';
    case 'openFolder':
      return '打开文件夹';
    case 'share':
      return '分享';
  }
}

/** The status line of a row, one phrase per phase (the error table has the rest). */
export const debridRowCopy = {
  via: (service: DebridService) => `通过 ${DEBRID_NAMES[service]}`,
  checking: (service: DebridService) => `正在检查 ${DEBRID_NAMES[service]}`,
  adding: (service: DebridService) => `正在发送到 ${DEBRID_NAMES[service]}`,
  ask: (service: DebridService) => `${DEBRID_NAMES[service]} 尚未缓存此资源`,
  limit: (service: DebridService) => `${DEBRID_NAMES[service]} 账号已满`,
  fetching: (service: DebridService) => `${DEBRID_NAMES[service]} 正在获取`,
  noPeers: (service: DebridService) => `${DEBRID_NAMES[service]} 暂未找到分享者`,
  /** A torrent that was already on the account waits for its owner to pick the files there. Maglev doesn't pick for them. */
  chooseOnService: (service: DebridService) => `先在 ${DEBRID_NAMES[service]} 选文件`,
  choose: (service: DebridService) => `${DEBRID_NAMES[service]} 已就绪 · 选择文件`,
  ready: (service: DebridService) => `正在从 ${DEBRID_NAMES[service]} 获取链接`,
  freshLink: (service: DebridService | null) => (service ? `正在从 ${DEBRID_NAMES[service]} 获取新链接` : '正在获取新链接'),
  signIn: (service: DebridService) => `重新登录 ${DEBRID_NAMES[service]}`,
  failed: (service: DebridService) => `${DEBRID_NAMES[service]} 无法获取此资源`,
  removing: (service: DebridService) => `正在从 ${DEBRID_NAMES[service]} 移除`,
  done: '已下载',
  paused: '已暂停',
  /** The phone is offline: the transfer waits for its link to come back, nothing is wrong. */
  offline: '等待连接',
  /** "TorBox isn't answering. Trying again in 2 min." `retryAtMs` is the next try; whole minutes, at least 1. */
  notAnswering: (service: DebridService, retryAtMs: number | null, nowMs: number) => {
    const n = DEBRID_NAMES[service];
    if (retryAtMs == null) return `${n} 暂无响应`;
    const mins = Math.max(1, Math.ceil((retryAtMs - nowMs) / 60_000));
    return `${n} 暂无响应，将在 ${mins} 分钟后重试。`;
  },
};

/** The detail screen. */
export const debridDetailCopy = {
  /** Before the engine's first list after a cold start (a notification tap): the job may well be there. */
  loading: '正在加载…',
  missingTitle: '此传输已不存在',
  missingBody: '它可能已被移除。',
  back: '返回传输',
  filesHeading: '文件',
  noFiles: '网盘服务拿到种子后显示文件列表。',
  askBody: (service: DebridService) => `${DEBRID_NAMES[service]} 可以替你获取，会占用你在那里的一个活动下载。也可以直接从分享者处下载。`,
  chooseTitle: '选择文件',
  chooseHint: '选择要下载的内容，其余留在网盘服务。',
  chooseStart: (count: number, bytes: string) => (count === 0 ? '选择文件以开始' : `开始下载 · ${bytes}`),
  copyMagnet: '复制磁力链接',
  magnetCopied: '磁力链接已复制',
  magnetFailed: '无法复制磁力链接',
  removeTitle: '移除此传输？',
  removeAlso: (service: DebridService) => `也会从 ${DEBRID_NAMES[service]} 中移除。`,
  /** The torrent was already on the service before Maglev sent it, so Remove leaves that copy alone. */
  removeStays: (service: DebridService) => `它保留在 ${DEBRID_NAMES[service]}，因为在你发送前就在那里。`,
  removeKeep: '移除（保留文件）',
  removeDelete: '移除并删除文件',
  stillOnService: (service: DebridService) => `此文件仍保留在 ${DEBRID_NAMES[service]}。`,
  openService: (service: DebridService) => `打开 ${DEBRID_NAMES[service]}`,
  archives: (n: number, ext: string) => `按原样保存了 ${n} 个 ${ext} 文件。`,
  fileSkipped: '未在下载',
  fileWaiting: '正在等待链接',
  handedToMaglev: '正在直接下载。',
  actionFailed: '操作失败，请重试。',
  viaLine: (service: DebridService) => `通过 ${DEBRID_NAMES[service]}`,
};

/**
 * The line on the Remove sheet about the service's copy: a torrent Maglev put there comes off again (until the job is
 * over); one that was already there stays. Null when an older engine did not say, or nothing is left to say.
 */
export function debridRemoveNote(job: { service: DebridService; phase: string; addedByMaglev?: boolean }): string | null {
  if (job.addedByMaglev === true) return job.phase !== 'done' ? debridDetailCopy.removeAlso(job.service) : null;
  if (job.addedByMaglev === false) return debridDetailCopy.removeStays(job.service);
  return null;
}

/** Service sites the detail screen can open ("It's still on TorBox"). Plain pages, no account data. */
export const DEBRID_SITES: Record<DebridService, string> = {
  torbox: 'https://torbox.app',
  alldebrid: 'https://alldebrid.com',
  realdebrid: 'https://real-debrid.com',
  offcloud: 'https://offcloud.com',
};

/** What a failed call says: the error table's title for a debrid code, else the plain "couldn't do that". Never the engine's own text. */
export function debridFailText(code: string | undefined, service: DebridService): string {
  return code && isDebridCode(code) ? debridErrorCopy(code, service).title : debridDetailCopy.actionFailed;
}
