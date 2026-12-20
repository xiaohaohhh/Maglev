/**
 * Words for Settings → Debrid services and its account sheet.
 * Service names come from the one table in utils/debridCopy.ts; the "code" a service shows is a PIN on AllDebrid.
 */
export const debridSettingsCopy = {
  rowTitle: '离线下载服务',
  pageTitle: '离线下载服务',
  hubOff: '关闭',
  hubSignIn: '重新登录',
  intro:
    'A paid service that downloads torrents for you, then sends the files over a fast link. Optional.',
  servicesHeader: '服务',
  notConnected: '未连接',
  signedOut: '已退出登录 · 请重新登录',
  connectedAs: (name: string | null, plan: string | null) => ['Connected', name ? `as ${name}` : null].filter(Boolean).join(' ') + (plan ? ` · ${plan}` : ''),
  planFree: '免费套餐',
  planTrial: '试用',
  planPremium: '高级套餐',
  premiumUntil: (date: string) => `高级套餐有效期至 ${date}`,
  addingHeader: '添加种子',
  useDebridTitle: '使用离线下载服务',
  useDebridSubtitle: '添加种子时显示直接下载和离线下载选项。',
  defaultTitle: '新种子的默认方式',
  defaultCaption: '添加种子时默认采用此方式，每次都可更改。',
  defaultPrivacy: "使用离线下载服务时，无需通过其他节点解析磁力链接。",
  /** The two segments of the one-line choice (Add torrent and this page) and the words under it. */
  directLabel: '直接下载',
  debridLabel: (service: string) => `离线下载 · ${service}`,
  directCaption: '从分享文件的用户处下载',
  debridCaption: (service: string) => `由 ${service} 获取，再保存到手机`,
  /** The fallback button and the "If the service doesn't have it" option. */
  downloadDirectly: '直接下载',
  notCachedTitle: "服务中没有缓存时",
  notCachedCaption: "获取文件会占用账号的一个活动下载名额。",
  notCachedAsk: '询问',
  notCachedFetch: '在服务端获取',
  notCachedMaglev: '直接下载',
  removeDoneTitle: '下载后从服务端移除',
  removeDoneSubtitle: "文件保存到手机后，释放账号的存储空间。",
  seesNote: '服务商能够看到你发送的种子和 IP 地址。其他节点只能看到服务商的连接。',
  bannerTitle: (service: string) => `${service} 登录已失效`,
  bannerBody: '重新登录以继续传输。',
  bannerAction: '重新登录',
  /** Under the Services card. Every service is Experimental. */
  experimentalNote: 'Experimental. Each needs a paid plan and may not work for every account.',
  /** Under a TorBox row on its Free plan. The account stays connected. */
  torboxFreeNote: "TorBox Free doesn't work in apps. A paid plan does.",
} as const;

/** One account sheet. `code` is "code" for TorBox and Real-Debrid, "PIN" for AllDebrid; Offcloud has only a pasted key. */
export const debridSheetCopy = {
  connectTitle: (service: string) => `连接 ${service}`,
  connectBody: (service: string) => `在 ${service} 网站登录，或粘贴 API 密钥。`,
  /** For a service with no sign-in on its website (Offcloud). */
  connectBodyKeyOnly: (service: string) => `粘贴你的 ${service} API 密钥。`,
  experimental: (service: string) =>
    `实验功能：需要 ${service} 的付费套餐，部分账号可能无法使用。可在 GitHub 反馈使用情况。`,
  signInButton: (service: string) => `通过 ${service} 登录`,
  pasteKeyButton: '粘贴 API 密钥',
  signedOutBody: (service: string) => `${service} 登录已失效。请重新登录以继续传输。`,
  openBody: (service: string, word: string) => `打开 ${service}，输入此${word}。`,
  codeWord: { torbox: '验证码', alldebrid: 'PIN', realdebrid: '验证码', offcloud: '验证码' },
  openButton: (service: string) => `打开 ${service}`,
  copyButton: (word: string) => `复制${word}`,
  copied: (word: string) => (word === 'PIN' ? '已复制 PIN。' : '已复制验证码。'),
  copyFailed: "无法复制。请选中文字后复制。",
  openFailed: (service: string) => `无法打开 ${service}。请复制验证码后手动打开网站。`,
  footer: (minutes: number) => `验证码 ${minutes} 分钟内有效。`,
  footerPin: 'PIN 码 10 分钟内有效。',
  expired: (word: string) => `${word}已过期。`,
  newCode: (word: string) => `获取新${word}`,
  denied: (service: string) => `已在 ${service} 取消登录。`,
  tryAgain: '重试',
  noNetwork: (service: string) => `无法连接 ${service}，请检查网络连接。`,
  waiting: '等待你授权…',
  keyLabel: 'API 密钥',
  keyHelp: {
    torbox: '在 TorBox 的 Settings › API key 中查找。',
    alldebrid: '在 alldebrid.com/apikeys 获取。',
    realdebrid: '在 real-debrid.com/apitoken 获取个人 API 令牌。',
    offcloud: '在 Offcloud 的 Account › API key 中查找。',
  },
  connect: '连接',
  keyRefused: (service: string) => `${service} 拒绝了此密钥。`,
  back: '返回',
  connected: (service: string) => `已连接 ${service}。`,
  linesName: (name: string) => `已连接账号 ${name}`,
  linesPlan: (plan: string) => `Plan: ${plan}`,
  disconnect: '断开连接',
  disconnectTitle: (service: string) => `断开 ${service} 的连接？`,
  disconnectBody: (service: string) => `Maglev forgets your key. Torrents already on ${service} stay in your ${service} account.`,
  disconnectJobs: (n: number, service: string) =>
    `${n === 1 ? '1 transfer using' : `${n} transfers using`} ${service} will stop. Their unfinished files stay in your downloads and nothing is deleted.`,
  cancel: '取消',
  disconnected: (service: string) => `已断开 ${service} 的连接。`,
  stopped: (n: number, service: string) => `Stopped ${n === 1 ? '1 transfer' : `${n} transfers`} on ${service}.`,
  disconnectFailed: "无法断开连接，请重试。",
} as const;
