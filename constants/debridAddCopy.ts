import { debridSettingsCopy } from './debridSettingsCopy';

/**
 * Words for the "Download with" choice on Add torrent. Service names come from the one table in utils/debridCopy.ts.
 * Kept apart from the Settings and Transfers words so the three screens can change without touching each other.
 */
export const debridAddCopy = {
  directLabel: debridSettingsCopy.directLabel,
  debridLabel: debridSettingsCopy.debridLabel,
  /** The caption under the one-line choice: it follows what is picked. */
  directCaption: debridSettingsCopy.directCaption,
  debridCaption: debridSettingsCopy.debridCaption,
  choiceLabel: '下载方式',
  serviceSheetTitle: '离线下载服务',
  chooseService: '选择服务',
  checking: (service: string) => `正在检查 ${service}`,
  ready: (service: string) => `${service} 已就绪`,
  checkFailed: (service: string) => `无法检查 ${service}`,
  willCheck: (service: string) => `${service} 将检查它是否有。`,
  notThereTitle: (service: string) => `${service} 尚未缓存此资源`,
  notThereBody: (service: string) =>
    `${service} 可以为你获取资源，会占用该服务的一个活动下载名额。也可直接从分享者处下载。`,
  fetchIt: (service: string) => `在 ${service} 获取`,
  sendTo: (service: string) => `发送到 ${service}`,
  /** The preview's main button once the service has the files. */
  startDownload: (size: string) => `开始下载 · ${size}`,
  download: "下载",
  sent: (service: string) => `已发送到 ${service}。`,
  useMaglev: (service: string) => `${service} 未缓存此资源，正在直接下载。`,
  sizeUnknown: (service: string) => `在 ${service} 拿到前大小未知`,
  fileOnly: (service: string) => `${service} 暂不支持 .torrent 文件，请使用直接下载。`,
  sendFailed: (service: string) => `无法发送到 ${service}。`,
  alreadyThere: '此种子已在传输中。',
  /** The saved default service is signed out: Add torrent waits instead of reading the magnet from peers. */
  signInAgainTitle: (service: string) => `${service} 需要你重新登录`,
  /** The accounts could not be read, so Maglev can't tell whether the default service works. */
  unreadableTitle: (service: string) => `无法加载你的 ${service} 账号`,
  blockedBody: (service: string) => `种子已设为通过 ${service} 下载。登录以继续使用，或直接下载这一个。`,
  signIn: '登录',
  downloadDirectly: debridSettingsCopy.downloadDirectly,
} as const;
