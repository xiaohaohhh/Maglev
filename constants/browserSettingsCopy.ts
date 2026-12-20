/**
 * Copy for Settings › Browser: the hub, its section screens and the site lists.
 * Kept apart from copy.ts so the browser settings land in one place. Titles are the visible labels the settings
 * search index matches (utils/settingsIndex.ts).
 */
import type { BrowserPrefs, PopupPolicy } from '../utils/prefs/browser';
import type { CustomEngine, SearchEngine } from '../utils/browserUrl';

export type HubSection = 'general' | 'startPage' | 'privacy' | 'blocking' | 'more';

export const searchEngineNames: Record<SearchEngine, string> = {
  duckduckgo: 'DuckDuckGo',
  google: 'Google',
  bing: 'Bing',
  brave: 'Brave',
};

/** The name shown for the selected engine: a preset's, or the saved name of a custom one. */
export function engineName(id: string, customs: readonly CustomEngine[]): string {
  // No runtime import of utils/browserUrl here: the settings checks load this file on its own.
  const custom = customs.find((c) => `custom:${c.id}` === id);
  if (custom) return custom.name;
  return searchEngineNames[id as SearchEngine] ?? searchEngineNames.duckduckgo;
}

const popupShort: Record<PopupPolicy, string> = { ask: 'Ask', block: 'Block', allow: 'Allow' };

export const browserSettingsCopy = {
  hubTitle: '浏览器',
  sections: {
    general: '常规',
    startPage: '起始页',
    privacy: '隐私与站点数据',
    blocking: '广告与弹窗',
    blocklists: '过滤列表',
    extras: '找到的文件与安全',
  },
  /** Hub group headers, then the section headers on each screen. */
  groups: { browsing: '浏览', privacySafety: '隐私与安全', pages: '你的页面', more: '更多' },
  headers: {
    searchEngine: '搜索引擎',
    textSize: '文字大小',
    pages: '网页',
    ads: '广告',
    popups: '弹窗与跳转',
    history: '历史记录',
    cookies: 'Cookies 与站点数据',
    blankTab: '从空白标签页',
    foundFiles: '找到的文件',
    security: '安全',
    blockList: '拦截列表',
    listAddresses: '列表地址',
    otherApps: '来自其他应用的链接',
  },
  /** One line under each pop-up choice. */
  popupLines: {
    ask: '弹窗打开前卡片会询问。',
    block: '不打开任何弹出窗口。',
    allow: '弹窗在新标签页打开。',
  },
  textPreview: '轻松浏览网页，快速下载视频与文件。',
  privacy: {
    blockCookies: '拦截其他站点的 Cookie',
    blockCookiesSubtitle: '阻止其他站点跨页面跟踪你。',
    gpc: '要求站点不卖不共享我的数据',
    gpcSubtitle: '向你访问的每个网站发送此信号。有些网站只会在你亲自打开页面时收到。',
  },
  advanced: {
    httpsFirst: '尽可能使用 HTTPS',
    httpsFirstSubtitle: '优先通过 HTTPS 打开网站，失败后改用 HTTP。',
  },
  general: {
    desktopSite: '默认桌面版网站',
    desktopSiteSubtitle: '默认向站点请求桌面版。',
    engineCaption: '你输入文字而非地址时使用。',
    openLinks: '打开其他应用的链接',
    openLinksSubtitle: '你点按「打开方式」时显示 Maglev。',
    openLinksCaption: "网页会在 Maglev 浏览器中打开。文件和视频链接会打开下载卡片。",
    openLinksDefaultNote: 'Maglev is your default browser.',
    openLinksOffNotice: 'Maglev 已不是你的默认浏览器。',
    openLinksFailed: "无法更改此选项，请重试。",
    addEngine: '添加搜索引擎',
    addEngineSubtitle: '使用 SearXNG 或 Kagi 等站点。',
    editEngine: '编辑搜索引擎',
    nameField: '名称',
    namePlaceholder: 'SearXNG',
    addressField: '搜索地址',
    addressHelper: '搜索词的位置用 %s，例如 https://example.com/search?q=%s',
    save: '保存',
    full: (max: number) => `最多添加 ${max} 个搜索引擎。要加新的先移除一个。`,
    editLabel: (name: string) => `编辑 ${name}`,
    deleteLabel: (name: string) => `删除 ${name}`,
    deleted: (name: string) => `已移除 ${name}。`,
    deletedFallback: (name: string) => `已移除 ${name}。正在用 DuckDuckGo 搜索。`,
    undo: '撤销',
  },
  startPage: {
    showFrequent: '显示常访问站点',
    showFrequentSubtitle: '你最常打开的站点（来自历史）。',
    showBookmarks: '显示书签栏',
    showBookmarksSubtitle: '你保存的页面，以磁贴显示。',
    caption: '保留历史时最近页面仍显示在起始页下方。',
    allHidden: { title: '起始页为空', body: '在浏览器设置的起始页中重新开启某板块。' },
  },
  blocking: {
    adBlock: '广告拦截',
    adBlockSubtitle: '拦截你打开页面中的广告与追踪器。',
    blocklists: '过滤列表',
    blocklistsSubtitle: 'Maglev 拦截的广告与追踪器列表。',
    /** "7 lists on, updated 3 h ago". */
    listsSummary: (n: number, when: string | null) => `${n} ${n === 1 ? 'list' : 'lists'} on${when ? `, updated ${when}` : ''}`,
    offSummary: '广告拦截关闭时亦关闭',
    adSites: '允许站点',
    adSitesCaption: '这些网站已关闭拦截。从列表中移除某个网站即可重新拦截。',
    sitesCount: (n: number) => (n === 0 ? '无' : n === 1 ? '1 site' : `${n} sites`),
    hint: "可在网页的 ⋮ 菜单中为当前网站关闭拦截。",
    offHint: '打开网页时会加载广告和跟踪器。',
    siteRules: '有独立设置的站点',
  },
  siteRules: {
    add: '添加站点',
    addHint: '输入网站地址以设置其弹窗与跳转选项。',
    invalidSite: '输入网站地址。',
    empty: { title: '还没有添加站点', body: '有自己弹窗或跳转设置的站点显示在这里。' },
    popups: '弹窗',
    useDefault: '使用浏览器默认',
    useDefaultHint: '使用浏览器设置中的弹窗选项。',
    popupAllowed: '允许弹窗',
    popupBlocked: '拦截弹窗',
    redirectsBlocked: '已拦截跳转',
    reset: '重置站点设置',
    allowRedirect: '始终允许',
    redirectScope: (from: string, to: string) => `从 ${from} 到 ${to}`,
    destinations: '允许的跳转目标',
    addDestination: '添加目标',
    addDestinationHint: (host: string) => `Let ${host} send you to this address.`,
    addSubmit: '添加',
    remove: '移除',
    destinationPlaceholder: 'example.com',
    from: (host: string) => `来自 ${host}`,
    removeDestination: (from: string, to: string) => `移除从 ${from} 到 ${to} 的跳转`,
    sameDestination: '输入其他站点的地址。',
    duplicateDestination: '此跳转已被允许。',
  },
  blocklists: {
    unavailable: "此构建不支持过滤列表。",
  },
  media: {
    hideSmall: '在找视频中隐藏小文件',
    hideSmallSubtitle: '视频和音频小于 1 MB，图片小于 50 KB。',
    namePage: '用网页标题命名找到的文件',
    namePageSubtitle: "适用于文件原名无法说明内容的情况。",
    filesButton: '显示「文件」按钮',
    filesButtonSubtitle: "悬浮在网页上。长按拖动可移动。页面的 ⋮ 菜单中也始终可以打开「文件」。",
  },
  sites: {
    search: '搜索站点',
    noMatch: '没有匹配的站点',
    noMatchBody: '试试地址的其他部分。',
    popupEmpty: { title: '没有允许的站点', body: '你允许弹窗的站点显示在这里。' },
    blockInstead: '改为拦截',
  },
  popupCard: {
    block: '拦截',
    allowOnce: '允许一次',
    alwaysAllowShort: '始终允许',
    alwaysAllow: (host: string) => `在 ${host} 始终允许`,
    /** The 5 s notice after Block. */
    blockedOn: (host: string) => `在 ${host} 拦截弹窗`,
    undo: '撤销',
  },
  /** The site's pop-up choice in the ⋮ page menu. */
  popupSite: {
    ask: '询问',
    allow: '允许',
    block: '拦截',
    hint: { ask: '每次都询问', allow: '在此始终允许', block: '在此始终拦截' },
  },
  blockedPopups: {
    title: '被拦截的弹窗',
    row: '被拦截的弹窗',
    none: '无',
    empty: { title: '还没有拦截内容', body: '你拦截的弹窗显示在这里，并附来源站点。' },
    countLine: (n: number, last: string) => (last ? `${n} blocked · last ${last}` : `${n} blocked`),
    alwaysBlocked: '始终拦截',
    /** What a blocked link was: a new window, a redirect, or another app. */
    kinds: { window: '弹窗', redirect: '跳转', app: '会打开其他应用' } as Record<string, string>,
    siteTitle: '被拦截的链接',
    siteEmpty: { title: '没有被拦截的链接', body: '此站点没有已保存的拦截弹窗。' },
    copyHint: '点按或长按链接复制。',
    copied: '链接已复制。',
    unblock: '取消拦截',
    unblockBody: '此站点不再被始终拦截。它的弹窗会再次询问你。',
    allowInstead: '改为允许',
    allowInsteadBody: '此站点的弹窗将允许打开。',
    clearLog: '清空日志',
    clearLogBody: '移除为此站点保存的被拦链接。拦截本身保留。',
  },
} as const;

/** The live one-line summaries the hub shows under each section. */
export function hubSummaries(p: BrowserPrefs): Record<HubSection, string> {
  const start = [p.showFrequentSites && 'Often visited sites', p.showBookmarksOnStart && 'Bookmarks'].filter(Boolean);
  return {
    general: `${engineName(p.searchEngine, p.customEngines)} · Text ${p.browserTextZoom}% · ${p.darkPages ? 'Dark pages on' : 'Dark pages off'}`,
    startPage: start.length ? start.join(' · ') : 'Nothing shown',
    privacy: `${p.privateBrowsing ? 'Private browsing on' : 'Private browsing off'} · ${p.privateBrowsing || !p.saveHistory ? 'History not saved' : 'History saved'}`,
    blocking: `${p.adBlock ? 'Ads blocked' : 'Ads allowed'} · Pop-ups: ${popupShort[p.popupPolicy]}`,
    more: `${p.hideSmallFiles ? 'Hide small files' : 'Show small files'} · ${p.httpsFirst ? 'Https when possible' : 'Addresses as typed'}`,
  };
}
