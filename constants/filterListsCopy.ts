/**
 * Copy for the browser's filter lists: Settings › Filter lists, and the list names the blocked page and notices use.
 * Kept apart from browserSettingsCopy.ts so its section keys (ads, privacy...) don't shadow the hub's.
 */
/** Settings › Browser › Blocking › Filter lists. One plain line per list; the names are the lists' own. */
export const filterListsCopy = {
  sections: { ads: "广告", privacy: '隐私', security: '安全', fixes: '修复', hosts: '主机规则' },
  lists: {
    easylist: { name: 'EasyList', line: '拦截大多数网站的广告。' },
    'ubo-filters': { name: 'uBlock Origin 过滤规则', line: 'EasyList 漏掉的广告与弹窗。' },
    easyprivacy: { name: 'EasyPrivacy', line: '拦截跨站点追踪器。' },
    'ubo-privacy': { name: 'uBlock Origin 隐私规则', line: '拦截更多追踪器，以及链接中的跟踪参数。' },
    'ubo-badware': { name: 'uBlock Origin 恶意软件规则', line: '以欺诈和恶意软件著称的站点。' },
    'ubo-unbreak': { name: 'uBlock Origin 修复规则', line: '放行站点正常运行所需。' },
    'ubo-quick-fixes': { name: 'uBlock Origin 快速修复', line: '修复其他列表破坏的站点，常常当天就出。' },
    'maglev-fixes': { name: 'Maglev 修复规则', line: '拦截其他列表遗漏的登录弹窗和“在应用中打开”横幅。' },
    'hagezi-pro': { name: 'HaGeZi Pro：追踪器与遥测', line: 'DNS 拦截能拦到的跟踪、遥测与广告服务器。' },
    stevenblack: { name: 'StevenBlack hosts', line: '大型广告与恶意软件地址列表。' },
  } as Record<string, { name: string; line: string }>,
  /** The groups of uBlock Origin's catalog, in its order after Maglev's own lists. */
  groups: {
    builtIn: '内置',
    ads: "广告",
    privacy: '隐私',
    malware: '恶意软件',
    annoyances: '干扰内容',
    multipurpose: '综合规则',
    regions: '地区',
  },
  /** Regions: a closed row with the count; the codes under a list are its countries. */
  regions: {
    count: (n: number) => `${n} 个列表`,
    on: (n: number) => `${n} 个已开启`,
    show: "显示",
    hide: '隐藏',
    codes: (codes: string[]) => codes.join(' · '),
  },
  /** An address added before 1.4, shown under Hosts by its host name. */
  customLine: '你添加的列表地址。',
  notOnPhone: '开启前不会出现在手机上。',
  /** The line under the title. */
  status: {
    ready: (n: number, auto: boolean) =>
      `已开启 ${n} 个列表。${auto ? 'Maglev 每天会在 Wi-Fi 下检查更新，应用关闭时也会检查。' : ''}`,
    applying: '正在应用更改',
    applyingBody: '此时打开的网页会等待应用完成。',
    updating: (n: number) => `正在检查 ${n} 个列表的更新`,
    updatingBody: '期间拦截仍在工作。',
    starting: '正在准备列表。',
    /** No engine yet on a 2 GB phone: it comes into memory only with the browser. */
    loadsWithBrowser: '为节省内存，列表会在首次打开浏览器时加载。',
    /** A phone with no working WebView: there is no browser to block for. */
    noBrowser: '此手机无法打开内置浏览器，因此不会使用过滤列表。',
  },
  /** A row's last line. */
  row: {
    updated: (when: string) => `${when} 更新`,
    downloading: '正在下载…',
    rules: (n: number) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')} 条规则`,
    couldntUpdate: '无法更新',
    waiting: '还不在你手机上。Maglev 随下次更新下载，或你点按立即更新。',
    /** A first download that didn't work: the switch went back off (you tapped it) or stays on and tries again. */
    couldntDownload: '无法下载此列表，请检查网络连接后重试。',
    couldntDownloadRetry: '暂时无法下载此列表，Maglev 将在下次更新时重试。',
    unusable: '收到的文件无法使用，请重新开启以重试。',
    unusableRetry: '收到的文件无法使用，Maglev 将在下次更新时重试。',
  },
  updateNow: '立即更新',
  /** Under the button while a list that is on is waiting for its first download. */
  updateNowHint: '等待中的列表也会下载。',
  updating: '正在更新',
  /** Update now's result line. Not stored; the "Updated" times are the answer when a list went live. */
  upToDate: '已是最新',
  refused: (names: string) => `未应用 ${names} 的新版本，仍使用手机上的现有列表进行拦截。`,
  failedTitle: (n: number) => `${n} 个列表无法更新`,
  failedBody: (hosts: string) => `${hosts} 未响应，仍使用手机上的现有列表进行拦截。`,
  failedBodyNoHost: '列表服务器未响应，仍使用手机上的现有列表进行拦截。',
  tryAgain: '重试',
  /** A rebuild after a switch failed or ran out of time: the switch went back. */
  couldntApply: (names: string) => `无法将更改应用于 ${names}。`,
  addList: '添加列表地址',
  addListSubtitle: '指向 hosts 文件的链接。',
  addListInvalid: '使用以 https 开头的地址。',
  remove: (name: string) => `移除 ${name}`,
  credit: '列表来自制作它们的项目：GitHub 上的 easylist.to、uBlock Origin 与 StevenBlack。',
  /** Lists from uBlock Origin's catalog are not part of Maglev. */
  downloadedNote: '你开启的列表从其作者处下载到手机。列表的列表来自 uBlock Origin，版本至少旧一天。',
} as const;

/** The names of uBlock Origin's catalog lists (`ubo:<id>`), filled by utils/filters/catalogStore.ts. */
export const catalogNames = new Map<string, string>();

const catalogNamesZh: Readonly<Record<string, string>> = {
  'ubo:ublock-experimental': 'uBlock 过滤器 - 实验性规则',
  'ubo:adguard-generic': 'AdGuard - 广告',
  'ubo:adguard-mobile': 'AdGuard - 移动端广告',
  'ubo:adguard-spyware-url': 'AdGuard/uBO - 网址跟踪保护',
  'ubo:block-lan': '阻止外部访问局域网',
  'ubo:urlhaus-1': '在线恶意网址拦截列表',
  'ubo:curben-phishing': '网络钓鱼拦截列表',
  'ubo:adguard-cookies': 'AdGuard - Cookie 提示',
  'ubo:ublock-cookies-easylist': 'uBlock 过滤器 - Cookie 提示',
  'ubo:fanboy-cookiemonster': 'EasyList - Cookie 提示',
  'ubo:adguard-social': 'AdGuard - 社交组件',
  'ubo:fanboy-social': 'EasyList - 社交组件',
  'ubo:fanboy-thirdparty_social': 'Fanboy - 屏蔽 Facebook',
  'ubo:adguard-popup-overlays': 'AdGuard - 弹出式覆盖层',
  'ubo:adguard-mobile-app-banners': 'AdGuard - 移动应用横幅',
  'ubo:adguard-other-annoyances': 'AdGuard - 其他干扰',
  'ubo:adguard-widgets': 'AdGuard - 网页组件',
  'ubo:easylist-annoyances': 'EasyList - 其他干扰',
  'ubo:easylist-chat': 'EasyList - 聊天组件',
  'ubo:fanboy-ai-suggestions': 'EasyList - AI 组件',
  'ubo:easylist-newsletters': 'EasyList - 邮件订阅提示',
  'ubo:easylist-notifications': 'EasyList - 通知提示',
  'ubo:ublock-annoyances': 'uBlock 过滤器 - 干扰元素',
  'ubo:dpollock-0': 'Dan Pollock 的 hosts 文件',
  'ubo:plowe-0': 'Peter Lowe 的广告与跟踪服务器列表',
  'ubo:alb-0': '阿尔巴尼亚广告拦截列表',
  'ubo:ara-0': 'Liste AR 阿拉伯语列表',
  'ubo:bgr-0': '保加利亚广告拦截列表',
  'ubo:chn-0': 'AdGuard 中文列表',
  'ubo:cze-0': 'EasyList 捷克语和斯洛伐克语列表',
  'ubo:deu-0': 'EasyList 德语列表',
  'ubo:est-0': '爱沙尼亚网站过滤列表',
  'ubo:fin-0': '芬兰广告拦截列表',
  'ubo:fra-0': 'AdGuard 法语列表',
  'ubo:grc-0': '希腊语广告拦截列表',
  'ubo:hrv-0': 'Dandelion Sprout 塞尔维亚语和克罗地亚语过滤列表',
  'ubo:hun-0': 'hufilter 匈牙利语列表',
  'ubo:idn-0': 'ABPindo 印度尼西亚语和马来语列表',
  'ubo:ind-0': 'IndianList 印度地区列表',
  'ubo:irn-0': '波斯语列表',
  'ubo:isl-0': '冰岛语 ABP 列表',
  'ubo:isr-0': 'EasyList 希伯来语列表',
  'ubo:ita-0': 'EasyList 意大利语列表',
  'ubo:jpn-1': 'AdGuard 日语列表',
  'ubo:kor-1': '韩语列表',
  'ubo:ltu-0': 'EasyList 立陶宛语列表',
  'ubo:lva-0': '拉脱维亚语列表',
  'ubo:mkd-0': '马其顿语广告拦截列表',
  'ubo:nor-0': 'Dandelion Sprout 北欧过滤列表',
  'ubo:pol-0': 'uBlock Origin 官方波兰语过滤列表',
  'ubo:pol-3': 'CERT.PL 警告列表',
  'ubo:rou-1': 'ROad 罗马尼亚广告拦截列表精简版',
  'ubo:rus-0': 'RU AdList 俄语广告列表',
  'ubo:rus-1': 'RU AdList 计数器列表',
  'ubo:spa-0': 'EasyList 西班牙语列表',
  'ubo:spa-1': 'AdGuard 西班牙语和葡萄牙语列表',
  'ubo:svn-0': '斯洛文尼亚语列表',
  'ubo:swe-1': 'Frellwit 瑞典语过滤列表',
  'ubo:tha-0': 'EasyList 泰语列表',
  'ubo:tur-0': 'AdGuard 土耳其语列表',
  'ubo:ukr-0': 'AdGuard 乌克兰语列表',
  'ubo:vie-1': 'ABPVN 越南语列表',
};

/** The plain name of a list id, for rows, notices and the blocked page. */
export function filterListName(id: string, url?: string | null, fallback?: string): string {
  const known = filterListsCopy.lists[id];
  if (known) return known.name;
  if (catalogNamesZh[id]) return catalogNamesZh[id];
  const fromCatalog = catalogNames.get(id);
  if (fromCatalog) return fromCatalog.replace(/^(?:[a-z]{2,3}\s+)*[a-z]{2,3}:\s*/, '');
  if (fallback) return fallback;
  if (url) {
    const m = /^https:\/\/([^/?#]+)/i.exec(url);
    if (m) return m[1];
  }
  return '你添加的列表';
}
