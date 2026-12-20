import { sizeLabel } from './format.ts';

/**
 * One voice for notices, banners and empty states. Every string a notice, banner or empty state
 * shows lives here, grouped by screen, so scripts/test-copy-voice.js can lint them all.
 * (Native error messages, assistant output and the assistant system prompt are out of scope.)
 *
 * Voice
 *   - Plain, calm, second person. Sentence case. No "!", "Successfully", "Oops", "Uh oh",
 *     "Error:", emoji, ALL CAPS words (acronyms such as VPN, URL, RSS are fine) or ellipses.
 *   - Contractions: "Couldn't", "Can't". Never "Could not", "Cannot", "Please", or a sentence that starts "Unable to" or "Failed to".
 *
 * Notices (toasts)
 *   - Say what happened in the past tense, or what is true now. At most 12 words. Ends with a period.
 *   - An error names the cause in plain words. When the user can do something, the notice carries an
 *     action (Undo, Retry, Open settings), matching AGENTS.md rule 8 (errors) and components/detail/errorActions.ts.
 *     Do not repeat that mapping here.
 *
 * Banners
 *   - A title of at most 8 words with no period, then an optional body of at most 16 words that ends
 *     with a period. At most one action.
 *
 * Empty states
 *   - A title saying what is empty: at most 5 words, no period.
 *   - One line saying how to fill it: at most 16 words, ends with a period.
 *   - At most one primary action. The same structure on every screen.
 *   - A body that comes from the engine at run time (an error message) is passed in by the screen.
 *
 * Glossary: the same word for the same thing everywhere.
 *   - transfer: any item in the Transfers list. The tab, filters and bulk actions say "transfers".
 *   - torrent: an item added from a magnet link or a .torrent file ("Add torrent", the torrent screen).
 *   - download: an item added from a web link ("Add download"), and the act of downloading.
 *   - magnet link: never "magnet URL". folder: never "directory" or "path".
 *   - source: a place Search looks in. Never "provider" or "indexer" on screen.
 *   Known outliers left alone because they come from outside this file: native error messages
 *   ("already in your list") and the assistant ("Already in your downloads").
 */

export const glossary = {
  transfer: { use: 'transfer', avoid: [/\byour list\b/i, /\bqueue item\b/i] },
  torrent: { use: 'torrent', avoid: [/\btorrent url\b/i] },
  magnet: { use: 'magnet link', avoid: [/\bmagnet url\b/i] },
  folder: { use: 'folder', avoid: [/\bdirectory\b/i, /\bfile path\b/i] },
  source: { use: 'source', avoid: [/\bprovider\b/i, /\bindexer\b/i] },
} as const;

/** Words that may be written in capitals. */
export const ACRONYMS = ['VPN', 'URL', 'RSS', 'SD', 'DHT', 'IP', 'ID', 'USB', 'UI', 'OK', 'API', 'VLC', 'HTTP', 'HTTPS', 'UPnP'] as const;

/** Capitalised words that may appear mid-sentence. */
export const PROPER_WORDS = ['Maglev', "Maglev's", 'Android', 'Transfers', 'Wi-Fi', 'Atom', 'Settings', 'Search', 'Feeds', 'Undo', 'Retry', 'Install', 'Remove'] as const;

const toName = (s: string | number) => String(s);

// ---------------------------------------------------------------------------------------------
// Notices
// ---------------------------------------------------------------------------------------------
export const notices = {
  statsForgotten: '统计历史已清除。',
  statsForgetFailed: "无法清除统计历史，请重试。",
  statsTicketFailed: "无法分享回顾卡片，请重试。",
  /** Used by more than one screen. */
  common: {
    retryFailed: "无法重试。",
  },
  /** Inline errors set by a screen and shown in a banner or sheet. */
  inline: {
    notTorrentFile: "这不是 .torrent 文件。",
    openFileFailed: "无法打开此文件。",
    clipboardEmpty: '你的剪贴板是空的。',
    clipboardNoLink: "复制的内容不是链接。",
    startDownloadFailed: "无法开始此下载。",
    folderPickerFailed: "无法打开文件夹选择器，请重试。",
    defaultFolderFailed: "无法重置下载文件夹，请重试。",
    folderNotDirect: "Maglev 无法直接保存到此文件夹，请选择其他文件夹。",
    storageRefused: '存储访问被拒绝。文件改存到应用存储。',
    readFileFailed: "无法读取此文件，请选择其他文件。",
    removeTorrentFailed: "无法移除此种子，请重试。",
    shareFailed: "无法分享，请重试。",
    resumeFailed: "无法继续此种子。",
    streamFailed: "无法开始流式播放。",
    noPlayer: '未找到视频播放器。安装 VLC 或其他播放器。',
    readInfoFailed: "无法读取种子信息。",
    apiKeyFailed: "无法在此设备保存 API 密钥，请重试。",
  },
  /** context/EngineContext.tsx */
  engine: {
    removed: (name: string | number) => `已移除 ${toName(name)}。`,
    removedMany: (count: string | number) => `已移除 ${toName(count)} 个传输。`,
    removeFailed: (name: string | number) => `无法移除 ${toName(name)}，请重试。`,
    removeFailedMany: (count: string | number) => `无法移除 ${toName(count)} 个传输，请重试。`,
    /** A finished file couldn't be moved into the chosen folder (deleted, say). It stays in app storage. */
    copyFailed: "无法保存到所选文件夹。",
    pauseFailed: (label: string | number) => `无法暂停 ${toName(label)}，请重试。`,
    resumeFailed: (label: string | number) => `无法继续 ${toName(label)}，请重试。`,
    pauseAllFailed: "无法全部暂停，请重试。",
    resumeAllFailed: "无法全部继续，请重试。",
    /** A resume the engine held as Storage full because the room for what is left isn't there. */
    resumeNoSpace: '空间不足，无法继续。请释放空间。',
    /** A Retry the engine held as Storage full the same way. */
    retryNoSpace: '空间不足，无法重试。请释放空间。',
    /** Held the same way, but it alone would fit: the downloads already writing on that storage take the room. */
    resumeNoSpaceOthers: '其他下载需要这些空间，请暂停一个下载或释放空间。',
    downloadActionFailed: (verb: string | number) => `无法${toName(verb)}，请重试。`,
  },
  /** Multi-select actions on Transfers. */
  bulk: {
    someFailed: (done: string | number, failed: string | number, verb: string | number) =>
      `已${toName(verb)} ${toName(done)} 项，另有 ${toName(failed)} 项失败。`,
    allFailed: (failed: string | number, verb: string | number) => `无法${toName(verb)} ${toName(failed)} 项。`,
  },
  browser: {
    popup: '已拦截一个弹窗。',
    scheme: 'Blocked a link that opens another app.',
    permission: '已拦截对相机、麦克风或位置的请求。',
    drm: "此视频受保护，Maglev 无法保存。",
    blob: "此播放器的流媒体方式无法由 Maglev 保存。",
    /** Copying a file the page built itself (a Download or Export button). */
    fileBusy: '正在从页面获取文件。',
    fileFailed: "无法从此网页保存文件。",
    fileTooBig: '此文件太大，无法从页面保存。',
    fileNoSpace: "空间不足，无法保存此文件。",
    linkCopied: '链接已复制。',
    linkCopyFailed: "无法复制链接。",
    addedToTransfers: '已添加到传输。',
    /** The summary after a batch. `duplicate` is files already in Transfers. `queued`: the batch was added with Add to queue. */
    batchDone: (added: string | number, duplicate: string | number, failed: string | number, queued = false) => {
      const a = Number(added);
      const d = Number(duplicate);
      const f = Number(failed);
      if (a === 0 && d === 0) return `Couldn't add ${f} ${f === 1 ? 'file' : 'files'}.`;
      return [a > 0 ? (queued ? `Added ${a} to queue.` : `Added ${a}.`) : '', d > 0 ? `${d} already in Transfers.` : '', f > 0 ? `${f} failed.` : ''].filter(Boolean).join(' ');
    },
    adsAllowed: (site: string | number) => `已关闭 ${toName(site)} 的拦截。`,
    adsBlocked: (site: string | number) => `已开启 ${toName(site)} 的拦截。`,
    listAddressAdded: '列表地址已添加。',
    dataCleared: '浏览数据已清除。',
    dataClearFailed: "无法清除浏览数据。",
    historyCleared: '历史已清除。',
    historyClearFailed: "无法清除历史记录。",
    historyRemoved: '已从历史移除。',
    historyHostRemoved: (count: string | number, host: string | number) =>
      `Removed ${toName(count)} ${Number(count) === 1 ? 'page' : 'pages'} from ${toName(host)}.`,
    historyRemoveFailed: "无法移除此页面记录。",
    historyRestoreFailed: "无法恢复记录。",
    /** Filter list update errors, keyed by the native error code. Blocking always keeps the lists in use. */
    listError: {
      BLOCKED: '被你的网络设置拦截。',
      INVALID_STATE: '拦截正忙。稍后再试。',
      NO_WEBVIEW: "此手机无法打开内置浏览器，因此不会使用过滤列表。",
      OTHER: "无法更新列表，仍会使用手机上的现有列表进行拦截。",
    },
  },
  addDownload: {
    duplicate: '此链接已在传输中。',
    /** Shown on Add a link above the name of the finished download that has the same link. */
    alreadyDownloaded: '你已经下载过此内容。',
  },
  addTorrent: {
    addedWaiting: '已添加。详情到达后可选文件。',
    addFailed: '出了点问题。请重试。',
  },
  detail: {
    keepOneFile: '至少保留一个文件。',
    skippedSome: (n: number | string) => `Skipped ${n} ${Number(n) === 1 ? 'file' : 'files'}. Finished files can't be skipped. Use Remove.`,
    finishedCantSkip: "已完成的文件无法跳过，请使用移除操作删除。",
    priorityFailed: "无法更改文件优先级。",
    lookingForPeers: '正在寻找更多节点。',
    retryIn: (seconds: string | number) => `${toName(seconds)} 秒后重试。`,
    peersFailed: "无法请求更多节点。",
    magnetCopied: '磁力链接已复制。',
    magnetCopyFailed: "无法复制磁力链接。",
    magnetShareFailed: "无法分享磁力链接。",
    torrentSaveFailed: "无法保存 .torrent 文件。",
    limitFailed: "无法更改速度限制。",
    stopWhenDoneFailed: "无法更改此种子的做种设置。",
    moving: '正在移动文件。',
    checking: '正在检查文件。',
    openFolderFailed: "无法打开文件夹。",
    stateFailed: "无法更改种子状态。",
    resumedToStream: '已恢复为流式播放。',
  },
  storage: {
    folderUpdated: '下载文件夹已更新。',
    defaultFolderRestored: '正在使用默认下载文件夹。',
  },
} as const;

// ---------------------------------------------------------------------------------------------
// Banners (inline notices with a title, an optional body and at most one action)
// ---------------------------------------------------------------------------------------------
export const banners = {
  settings: {
    notificationsOff: { title: '通知已关闭', body: '后台下载可能会停止。' },
    batteryRestricted: { title: '电池限制可能中断下载' },
    legacyStorageDenied: { title: '存储访问被拒绝', body: '文件改保存在应用存储。' },
  },
  storage: {
    folderAccessLost: { title: '文件夹访问权限丢失', body: 'Maglev 无法再写入你选择的文件夹。' },
    appStorageFallback: { title: '文件保存在应用存储', body: '选择文件夹，以便在文件管理器中查看下载的文件。' },
  },
  browser: {
    installer: { title: '这是应用安装包', body: '信任该站点才下载。' },
    sslRefused: { title: "无法安全打开此网页", body: "网站证书不受信任，Maglev 已停止连接。" },
    localRefused: { title: '已拦截网络中的设备', body: "网页无法将你跳转到此设备。如信任此地址，请手动输入。" },
    streamProtected: { title: '此视频受保护' },
    streamLive: { title: '这是直播流' },
    streamUnsupported: { title: "Maglev 无法保存此类视频流" },
    streamFailed: { title: "无法读取此视频流" },
  },
  addDownload: {
    notEnoughSpace: { title: '空间不足', body: '腾出一些空间再试。' },
  },
  addTorrent: {
    addFailed: { title: "无法添加此种子" },
  },
  feeds: {
    loadFailed: (name: string | number) => ({ title: `无法加载 ${toName(name)}` }),
  },
  transfers: {
    magnetInClipboard: { title: '添加你复制的磁力链接？' },
    torrentLinkInClipboard: { title: '添加你复制的种子链接？' },
    linkInClipboard: { title: '添加你复制的链接？' },
  },
  detail: {
    updatesPaused: { title: '更新已暂停' },
    // A magnet that has found no one to ask for its file list after a couple of minutes.
    noMetadata: {
      title: '还没有人发送文件列表',
      body: "部分资源可能已无人分享，可尝试网站页面或 .torrent 文件。",
      openPage: '打开页面',
      tryTorrent: '试试 .torrent',
    },
    torrentProblem: { title: '此种子有问题' },
    deleteFailed: { title: "无法删除" },
    removeFailed: { title: "无法移除" },
    shareFailed: { title: "无法分享" },
    actionFailed: { title: "操作失败" },
    moveFailed: { title: "无法移动" },
  },
  sources: {
    unsafe: { title: '来源不安全' },
  },
} as const;

// ---------------------------------------------------------------------------------------------
// Empty states: a title (what is empty) and a body (how to fill it)
// ---------------------------------------------------------------------------------------------
/** Prompt shown when switched-off sources could have answered. */
export const SEARCH_TURN_ON_MORE = 'Turn on more sources';
/** The button on the idle Search screen that opens Settings → Search sources. */
export const SEARCH_ADD_SOURCES = 'Add sources';
export const offSourcesSentence = (k: number): string => (k === 1 ? '1 more source is off.' : `${k} more sources are off.`);

export const empty = {
  settingsFeedRules: { title: '暂无规则', body: '规则决定下载哪些新条目。' },
  settingsFeedRulesNoFeeds: { title: '尚未关注任何订阅源', body: '先在「订阅源」中添加订阅源，再到这里创建规则。' },
  settingsScheduleRules: { title: '暂无规则', body: '添加计划，在指定时间暂停或限制速度。' },
  settingsSourcesNoneOn: { title: '未启用任何来源', body: '请在下方启用一个来源。' },
  settingsSourcesNoneCover: (category: string) => ({ title: '没有来源支持此内容', body: `当前启用的来源均不支持${category}。` }),
  statsCargo: { title: '此时段暂无已完成下载', body: '此时段已完成的下载会按来源显示在这里。' },
  statsSites: { title: '暂无网站记录', body: '来自视频网站、链接和浏览器的下载会在这里显示网站。种子没有网站信息。' },
  statsQuality: { title: '暂无网站下载', body: '从视频网站下载时选择画质，即可在这里查看统计。' },
  statsSpeed: { title: '下载记录不足', body: '完成 5 个下载后，这里会显示最繁忙的日期和时段。' },
  statsBlocker: { title: '暂无拦截记录', body: '在浏览器中打开网页后，这里会显示拦截的广告和跟踪器。' },
  statsStreak: { title: '暂无连续下载记录', body: '今天完成一次下载，即可开始记录。' },
  statsAll: { title: '尚未下载文件', body: '完成一次下载后，这里就会出现第一栋楼。' },
  transfers: {
    none: { title: '暂无下载', body: '粘贴视频、文件、磁力或种子链接，或搜索想要的资源。' },
    /** Under the finder tiles: the Share route, which the screen's buttons don't cover. */
    shareHint: 'In another app, tap "Share", then Maglev.',
    noMatch: { title: '没有匹配的传输', body: '试试其他关键词。' },
    noneInFilter: (filter: string | number) => ({
      title: `No ${toName(filter).toLowerCase()} transfers`,
      body: '选择其他筛选条件查看更多。',
    }),
  },
  search: {
    unavailable: { title: '暂时无法搜索', body: '请检查网络连接后重试。' },
    noSource: { title: '没有支持此分类的来源', body: '请开启支持此分类的搜索来源。' },
    /** Every source is off, so no category (including All) can be searched. */
    noneOn: { title: '未开启任何来源', body: '请前往设置 → 搜索来源开启。' },
    /** `canAdd`: some source is still off and can be turned on, so the body points at the Add sources button. */
    idle: (sources: number | string, canAdd = false) => ({
      title: `Search ${toName(sources)} ${Number(sources) === 1 ? 'source' : 'sources'} at once`,
      body: canAdd ? '添加更多来源以获取更多结果。点击输入框查看最近搜索。' : '点击输入框查看最近搜索。',
    }),
    noAnswer: { title: '所有来源均未响应', body: '检查网络连接，或尝试其他来源。' },
    /** `off`: the sources that are switched off and could have answered. */
    noResults: (query: string | number, off = 0) => ({
      title: '没有搜索结果',
      body: `Nothing matches "${toName(query)}". Try fewer words or another category.${off > 0 ? ` ${offSourcesSentence(off)}` : ''}`,
    }),
  },
  feeds: {
    none: { title: '暂无订阅', body: '添加订阅源，在这里查看新发布的资源。' },
    nothingNew: { title: '暂无新内容', body: '下拉检查新发布的资源。' },
  },
  addTorrent: {
    noFiles: { title: '没有文件列表', body: '此种子没有可选择的文件。' },
    noMatchingFiles: { title: '没有匹配的文件', body: '试试其他关键词，或清除筛选条件。' },
    duplicate: { title: '已在传输列表中', body: '此种子已经添加。' },
    timedOut: { title: "未能获取种子信息" },
    timedOutMagnet: 'No peers answered in time. Retry, or add it anyway and Maglev keeps looking.',
    timedOutFile: 'No peers answered in time.',
    readFailed: { title: "无法读取此种子" },
    /** A .torrent another app handed over could not be read (Android only shares it for a moment): the picker is the way out. */
    fileUnreadable: { title: "无法读取此文件", body: '请重新选择文件。' },
  },
  addDownload: {
    waitingForNetwork: { title: '等待 Wi-Fi' },
    deviceOnNetwork: { title: '本地网络中的设备' },
    badLink: { title: "无法使用此链接" },
  },
  detail: {
    notFound: { title: '未找到种子', body: '可能已被移除。' },
    /** The page of a link download whose id is not in the list (removed, or a stale link). */
    downloadNotFound: { title: '未找到下载项', body: '可能已被移除。' },
    loadFailed: { title: "无法加载此种子" },
    noFiles: { title: '暂无文件', body: '获取种子元数据后会显示文件信息。' },
    noMatchingFiles: { title: '没有匹配的文件', body: '试试其他关键词，或清除筛选条件。' },
    peersUnavailable: (connected: string | number) => ({
      title: "暂无节点详情",
      body: `已连接 ${toName(connected)} 个节点，列表稍后显示。`,
    }),
    noPeers: { title: '未连接节点', body: '种子运行时会显示连接的节点。' },
    noTrackers: { title: '暂无追踪器', body: '仍可通过其他方式发现节点，添加追踪器可查找更多节点。' },  },
  browser: {
    start: { title: '尚未打开网页', body: '在上方输入网址或搜索内容。' },
    crashed: { title: '此网页已停止响应', body: '重新加载后再试。' },
    noFiles: { title: '尚未找到文件', body: '播放视频或打开包含文件的网页，Maglev 会在这里列出发现的内容。' },
    noAllowedSites: { title: '暂无允许的网站', body: '关闭拦截的网站会显示在这里。' },
    historyEmpty: { title: '暂无历史记录', body: '在浏览器中打开的页面会显示在这里。' },
    historyOff: { title: '历史记录已关闭', body: '在浏览器设置中开启历史记录，即可记录你访问的页面。' },
    historyNoneInRange: { title: '此时段没有记录', body: '再次点按时间筛选项即可查看全部记录。' },
    historyNoResults: { title: '没有匹配结果', body: '试试其他关键词，或输入部分网址。' },
    historyFailed: { title: "无法打开历史记录", body: "Maglev 未能读取历史记录，请重试。" },
  },
  engineError: {
    title: "下载器未能启动",
  },
  /** utils/addErrorNotice.ts, app/add-torrent.tsx, app/engine-error.tsx */
  engineStopped: {
    title: '下载器已停止',
    noReason: "It couldn't be started again.",
  },
} as const;

/**
 * The Filter files box on Add torrent and on a torrent's Files tab, and the buttons that act on the files that match.
 * Short labels and button names, not sentences.
 */
/** Torrent page, Trackers tab: the count beside Add tracker, over the list. */
export const trackerListCopy = {
  count: (n: number) => (n === 1 ? '1 tracker' : `${n} trackers`),
} as const;

export const addTorrentFilterCopy = {
  placeholder: '筛选文件',
  clear: '清除文件筛选',
  label: '按名称筛选文件',
  clearButton: '清除筛选',
  match: '项匹配',
  matches: '项匹配',
  selectAllMatching: '选择所有匹配文件',
  selectAll: '选择所有文件',
  deselectAllMatching: '取消选择所有匹配文件',
  deselectAll: '取消选择所有文件',
  /** Files tab: starts selecting with every matching file ticked, so First, Normal, Skip or Remove act on them. */
  selectThese: '选择这些文件',
} as const;

/** The selection card on Add torrent: how many files are ticked and whether they fit on the phone. */
export const addTorrentSpaceCopy = {
  selected: (n: number, of: number) => `已选 ${n}/${of} 项`,
  fits: (leaves: string, afterOthers: boolean) => `Fits. Leaves ${leaves} free${afterOthers ? ' after your other downloads finish' : ''}.`,
  tight: (leaves: string, afterOthers: boolean) => `Tight fit. Leaves ${leaves} free${afterOthers ? ' after your other downloads finish' : ''}.`,
  over: (over: string, othersUseRest: boolean) =>
    `${over} over the line. Untick files to fit.${othersUseRest ? ' Your other downloads are using the rest.' : ''}`,
  picked: (size: string) => `已选 ${size}`,
  roomFor: (size: string) => `可容纳 ${size}`,
  biggestFirst: '大文件优先',
  biggestFirstHint: '从最大的文件开始取消选择，直到空间足够',
  skipToFit: '取消选择此文件后空间即可满足',
  stagingMaglev: 'Maglev 存储',
  stagingTarget: '目标文件夹',
  stagingFree: (size: string) => `${size} 可用`,
  stagingNote: '移动前文件会暂存在 Maglev 存储中，因此该位置需要预留双份空间。',
  barLabel: (picked: string, room: string, over: boolean) =>
    `${picked} picked. Room for ${room}.${over ? ' Over the room.' : ''}`,
} as const;

/**
 * The "Not enough space" banner on the download sheets. The banner re-checks on its own (coming back to the app, every
 * few seconds while it shows); Check again does it at once.
 */
export const spaceCheckCopy = {
  checkAgain: '重新检查',
  freeUp: '释放空间',
  /** Opens the download named in the body. */
  openHolder: '打开下载项',
  /** The download holding the most space, and the rest when there are others. */
  holder: (name: string, more: string, others: number, othersMore: string) =>
    `${name} needs ${more} more${others > 0 ? `, and ${others === 1 ? '1 other download needs' : `${others} other downloads need`} ${othersMore}` : ''}.`,
  /** Pausing it alone makes room: a link download the user paused holds no space. Shown only when it can be paused. */
  pauseToFit: '暂停该下载，可优先下载此文件。',
} as const;

/** Labels for browser history: the screen, the suggestions, the clear sheet and its settings. */
/** The full-screen address surface while the address bar is being edited. */
export const addressCopy = {
  back: '返回',
  clear: '清空',
  thisPage: '当前页面',
  copyLink: '复制链接',
  share: '分享',
  edit: '编辑地址',
  bookmarks: '书签',
  recent: '最近访问',
  surfaceLabel: '地址建议',
  searchFor: (engine: string, text: string) => `用 ${engine} 搜索“${text}”`,
  goTo: (address: string) => `前往 ${address}`,
  addMagnet: '添加此磁力链接',
  copiedLink: '已复制的链接',
  copiedMagnet: '已复制的磁力链接',
  copiedText: '搜索已复制的文字',
  fill: (title: string) => `将 ${title} 填入地址栏`,
} as const;

export const historyCopy = {
  title: '历史记录',
  menuRow: '历史记录',
  searchPlaceholder: '搜索历史记录',
  searchLabel: '搜索历史记录',
  clear: '清除历史记录',
  clearLabel: '清除历史记录',
  /** Day headers always carry the full date; Today and Yesterday keep their name in front of it. */
  todayDate: (date: string) => `今天 · ${date}`,
  yesterdayDate: (date: string) => `昨天 · ${date}`,
  /** "12 pages"; with more still to load the last day reads "100+ pages". */
  pageCount: (n: number, atLeast: boolean) => `${n}${atLeast ? '+' : ''} ${n === 1 && !atLeast ? 'page' : 'pages'}`,
  expandHint: '展开当天记录',
  collapseHint: '收起当天记录',
  rangesLabel: '跳转到指定时间范围',
  ranges: { today: '今天', yesterday: '昨天', week: '最近 7 天', month: '本月', older: '更早' },
  rowMenuLabel: (title: string | number) => `${title} 的选项`,
  remove: '移除',
  removeHost: (host: string | number) => `移除 ${host} 的所有记录`,
  loadMore: '正在加载更多',
  retry: '重试',
  suggestionsLabel: '来自历史记录的建议',
  bookmarkHint: '书签',
  /** The ⋮ sheet title: with a page open, and on a blank tab. */
  menuTitlePage: '当前页面',
  menuTitleBlank: '浏览器',
  /** "Recent" on the new-tab page. */
  recent: { title: '最近访问', label: '最近访问的页面', seeAll: '查看全部', seeAllLabel: '查看全部历史记录' },
  settings: {
    section: '历史记录',
    private: '无痕浏览',
    privateSubtitle: '不会保留浏览记录或标签页。离开时会清除 Cookie。网站存储的数据和第三方 Cookie 可能仍会保留。',
    privateIndicator: '已开启无痕浏览',
    keepSiteChoices: '保留无痕标签页的弹窗和广告设置',
    keepSiteChoicesSubtitle:
      '关闭此选项后，退出无痕浏览时会恢复你在无痕标签页中更改的站点设置。',
    save: '保存历史记录',
    saveSubtitle: '在本机记录你访问的页面。',
    savePrivateNote: '无痕浏览期间不保存历史记录。',
    suggest: '根据历史记录提供建议',
    suggestSubtitle: '输入网址时显示匹配的历史页面。',
    suggestPrivateNote: '无痕浏览期间不显示历史建议。',
    clearOnClose: '关闭 Maglev 时清除历史记录',
    open: '历史记录',
    clear: '清除历史记录',
  },
  sheet: {
    rangeTitle: '清除历史记录',
    rangeSubtitle: '移除在浏览器中访问过的页面记录。',
    dataTitle: '清除浏览数据',
    dataSubtitle: '退出所有网站的登录状态，并重置在搜索中已通过的网站验证。',
    ranges: { hour: '最近一小时', today: '今天', week: '最近 7 天', all: '不限时间' },
    history: '历史记录',
    cookies: 'Cookie 和站点数据',
    cache: '缓存',
    clear: '清除',
    cancel: '取消',
    retry: '重试',
    clearing: '正在清除',
  },
} as const;

/** Labels for browser tabs, the link menu and pop-ups. */
/**
 * A phone with no working WebView (Chrome and Android System WebView both off or broken). Maglev's browser, its sign-in
 * and the Cloudflare check need one; downloads, torrents and video links don't.
 */
export const noWebView = {
  title: "无法打开浏览器",
  body:
    "Maglev 浏览器需要 Android System WebView 或 Chrome。请在应用设置中启用其中一个后返回。如果仍无法打开，请从最近任务中关闭 Maglev 后重新打开。文件、种子和视频链接下载仍可使用。",
  openSettings: 'Open app settings',
  back: 'Back',
  /** A WebView part broke while no WebView was on: only a new start of Maglev brings the browser back. */
  restartBody:
    "Maglev 浏览器需要 Android System WebView 或 Chrome。请在应用设置中启用其中一个，再重启 Maglev。文件、种子和视频链接下载仍可使用。",
  /** The same, while downloads run: Maglev restarts itself only when nothing would be cut off. */
  restartBusyBody:
    "Maglev 浏览器需要 Android System WebView 或 Chrome。请在应用设置中启用其中一个，然后重启 Maglev。重启需要先停止下载和做种，请暂停任务后返回这里。",
  restart: 'Restart Maglev',
  restartFailed: "Maglev couldn't restart. Close it from your recent apps and open it again.",
  solver:
    "This check needs Android System WebView or Chrome. Turn one of them on, then come back. If it still doesn't open, close Maglev from your recent apps and open it again.",
};

export const browserTabs = {
  tabButtonLabel: (count: number | string) => `Tabs, ${count} open`,
  /** Shown in the tab button above 99. */
  tabButtonMany: ':D',
  switcher: {
    title: '标签页',
    newTab: 'New tab',
    menuLabel: '标签页选项',
    closeAll: 'Close all tabs',
    closeTabLabel: (title: string | number) => `Close ${title}`,
    blankTitle: '新建标签页',
  },
  closedTab: 'Tab closed.',
  closedAll: 'All tabs closed.',
  undo: 'Undo',
  capNotice: 'You have 50 tabs open. Close some to open more.',
  longPress: {
    openNewTab: 'Open in new tab',
    openBackground: 'Open in background tab',
    copyLink: 'Copy link',
    downloadLink: 'Download link',
    shareLink: 'Share link',
    openImageNewTab: 'Open image in new tab',
    downloadImage: 'Download image',
    copyImageLink: 'Copy image link',
    shareImageLink: 'Share image link',
    addTorrent: 'Add torrent',
  },
  openedInNewTab: 'Opened in a new tab.',
  switchTo: 'Switch',
  popup: {
    windowTitle: '此页面想打开弹窗',
    redirectTitle: '此页面想跳转到其他站点',
    appTitle: '此链接想打开另一个应用',
    open: 'Open',
    block: 'Block',
    alwaysAllow: (host: string | number) => `Always allow on ${host}`,
    moreBlocked: (n: number | string) => `and ${n} more blocked`,
    noApp: 'No app can open this link.',
  },
  thisPage: {
    popupsRow: 'Pop-ups',
    blockedOnPage: (n: number | string) => `${n} blocked on this page`,
    clearSiteRow: "Clear this site's data",
    clearSiteTitle: "清除此网站的数据？",
    clearSiteBody: (host: string) => `You'll be signed out of ${host}.`,
    clearSiteAction: 'Clear',
    clearSiteDone: "Cleared this site's data",
  },
  settings: {
    section: 'Pop-ups and redirects',
    ask: 'Ask me',
    block: 'Always block',
    allow: 'Always allow',
    allowedSites: 'Sites allowed to open pop-ups',
    remove: 'Remove',
    darkPages: 'Dark pages',
    darkPagesSubtitle: 'Darken pages that only have a light look, when Maglev is dark.',
  },
  /** Tab groups (handbook/designs/tab-groups.md). */
  groups: {
    newGroup: 'New tab group',
    editGroup: 'Edit group',
    nameLabel: '名称',
    namePlaceholder: 'Optional',
    colourLabel: '颜色',
    create: 'Create group',
    done: 'Done',
    count: (n: number) => (n === 1 ? '1 tab' : `${n} tabs`),
    unnamed: 'Unnamed group',
    addToGroup: 'Add tab to group',
    newGroupRow: 'New group',
    removeFromGroup: 'Remove from group',
    closeTab: 'Close tab',
    openInGroup: 'Open in new tab in group',
    newTabInGroup: 'New tab in group',
    rename: 'Rename',
    changeColour: 'Change color',
    ungroup: 'Ungroup',
    deleteGroup: 'Delete group',
    menuLabel: '标签页组选项',
    tabMenuLabel: (title: string, at: number, of: number) => `Options for ${title}, ${at} of ${of}`,
    moveUp: 'Move up',
    moveDown: 'Move down',
    deleted: (name: string) => (name ? `Deleted ${name}.` : 'Deleted group.'),
    added: (name: string) => (name ? `Added to ${name}.` : 'Added to group.'),
    openedInGroup: (name: string) => (name ? `Opened in ${name}.` : 'Opened in group.'),
    setting: 'Open links in this group',
    settingSubtitle: 'New tabs opened from a tab in a group join that group.',
    settingsSection: 'Tabs',
    colours: {
      blue: 'Blue',
      purple: 'Purple',
      pink: 'Pink',
      red: 'Red',
      orange: 'Orange',
      yellow: 'Yellow',
      green: 'Green',
      cyan: 'Cyan',
      grey: 'Gray',
    },
    cardLabel: (name: string, n: number, colour: string) =>
      name ? `${name}, group, ${n === 1 ? '1 tab' : `${n} tabs`}, ${colour.toLowerCase()}` : `Group, ${n === 1 ? '1 tab' : `${n} tabs`}, ${colour.toLowerCase()}`,
    deleteGroupLabel: (name: string) => (name ? `Delete group ${name}` : 'Delete group'),
    colourDotLabel: (colour: string) => `Color: ${colour.toLowerCase()}. Change color`,
    titleLabel: (title: string) => `${title}. Rename group`,
    newTabInLabel: (name: string) => (name ? `New tab in ${name}` : 'New tab in group'),
    stripGroupLabel: (name: string, n: number) => `${name ? `${name} group` : 'Group'}, ${n === 1 ? '1 tab' : `${n} tabs`}. Show group`,
  },
} as const;

/** Labels on the browser's found-files list. Short field names, not notices. */
export const foundTray = {
  title: '文件',
  /** The floating Files button's screen reader hint and actions (components/browser/FilesButton.tsx). */
  buttonHint: 'Opens the list of files found on this page.',
  buttonOpen: 'Open',
  buttonMoveSide: 'Move to the other side',
  buttonMoveUp: 'Move up',
  buttonMoveDown: 'Move down',
  buttonMovedVertical: (dir: 'up' | 'down') => `Files button moved ${dir}`,
  /** Read out after "Move to the other side", with the side the button now sits on. */
  buttonMoved: (side: 'left' | 'right') => `Files button moved to the ${side}`,
  count: (n: string | number) => `${n} found on this page`,
  clear: 'Clear',
  clearLabel: '清空找到的文件列表',
  remove: (name: string | number) => `Remove ${name} from the list`,
  hideSmall: 'Hide small files',
  hidden: (n: string | number) => `${n} hidden`,
  showHidden: (n: string | number) => `Show ${n} hidden small files`,
  hideAgain: 'Hide small files again',
  smallTag: 'Small file',
  countWithSmall: (n: string | number, small: string | number) => `${n} found on this page · ${small} small shown`,
  hideNow: (n: string | number) => `Hide ${n} small`,
  inTransfers: 'In Transfers',
  view: 'View',
  downloading: (n: string | number) => `${n} downloading`,
  downloadingLabel: (text: string) => `${text}. Open Transfers`,
  select: 'Select',
  /** Button on the already-in-Transfers notice. */
  open: 'Open',
  selectLabel: '选择多个文件',
  selectAll: 'Select all',
  selectNone: 'Select none',
  cancelSelect: 'Cancel',
  downloadN: (n: string | number) => `Download (${n})`,
  copyLink: 'Copy link',
  selectedLabel: (n: string | number) => `${n} selected`,
  capNote: (n: string | number) => `Up to ${n} files at once.`,
  batchTitle: (n: string | number) => `Download ${n} files`,
  batchKnown: (size: string) => `${size} in total`,
  unknownSizes: (n: string | number) => (Number(n) === 1 ? '1 file has no known size, so it is not counted.' : `${n} files have no known size, so they are not counted.`),
  scanAgain: 'Scan again',
  scanAgainLabel: '忘记此列表并重新扫描页面',
  undo: 'Undo',
  removed: (name: string | number) => `Removed ${name}.`,
  cleared: (n: string | number) => `Cleared ${n} files.`,
} as const;

/** The Parts row on Add a link: your Settings value, Change for this file, or the reason the file decides. */
export const partsRow = {
  title: '下载分段数',
  change: 'Change',
  close: 'Close',
  defaultTag: 'default',
  thisFile: 'this file',
  chipDefault: (n: number) => `${n} default`,
  decided: {
    sizeUnknown: 'size unknown',
    oneServer: "this server can't be split safely",
    small: 'small file',
  },
  /** Screen reader text: the row reads as one sentence, and Change stays its own button. */
  readDefault: (n: number) => `Parts, ${n}, your default`,
  readPicked: (n: number) => `Parts, ${n}, this download only`,
  readDecided: (n: number, why: string) => `Parts, ${n}, ${why}`,
} as const;

/**
 * The "Save to" card on every add screen and the browser's download card (components/add/SaveToCard.tsx): the chips,
 * the More sheet and the New folder sheet. A pick is for one download and never changes the default folder.
 */
export const saveToCard = {
  title: '保存到',
  chipDefault: 'Default',
  /** The type chip while Maglev can't tell the type yet, and for a batch, where each file has its own. */
  chipByType: 'By type',
  chipMore: 'More',
  noteDefault: 'Straight into your download folder',
  noteOnlyThis: 'Only for this download',
  noteBatchByType: 'Each file goes in its type folder',
  sheetSubtitle: 'Only for this download.',
  defaultFolder: 'Default folder',
  typeFolders: 'Type folders',
  yourFolders: 'Your folders',
  newFolder: 'New folder',
  newFolderHint: (root: string) => `Made inside ${root}`,
  choosePhone: 'Choose from phone',
  choosePhoneHint: "Opens Android's folder picker",
  nameTitle: '新建文件夹',
  nameHint: 'Maglev remembers it under Your folders.',
  nameLabel: '文件夹名',
  useFolder: 'Use folder',
  cancel: 'Cancel',
  missingTitle: (name: string) => `Maglev can't save to ${name}`,
  missingBody: 'The folder was moved or deleted, or access was removed.',
  /** A folder picked just now that was never saved: it did not stop working, it never worked. */
  neverWorkedBody: '请选择其他选项。',
  pickAgain: 'Pick again',
  /** Spoken for the radio group of chips. */
  groupLabel: '选择保存位置',
} as const;

/** Settings, Storage, Saved folders: the list of folders Maglev remembers from the Save to card. */
export const savedFoldersCopy = {
  title: '已保存的文件夹',
  subtitle: '为单个下载选过的文件夹',
  caption: '移除文件夹只会将它从此列表中移除，文件仍保留在原位置。',
  clearAll: '全部清空',
  clearTitle: '清除所有已记住的文件夹？',
  clearBody: 'Maglev 将清除这些文件夹的记录。你的文件会保留在原处。',
  keep: '保留',
  remove: (name: string) => `移除 ${name}`,
  removed: (name: string) => `已移除 ${name}。`,
  cleared: (n: number) => (n === 1 ? '已清除 1 条文件夹记录。' : `已清除 ${n} 条文件夹记录。`),
  undo: '撤销',
  emptyTitle: '暂无保存的文件夹',
  emptyBody: '添加下载时，在「更多」中选择文件夹。Maglev 会在这里保留最近选过的文件夹。',
} as const;

/** Labels on the browser's stream sheet. Not linted as notices; they are short field names. */
export const streamSheet = {
  title: '视频流',
  reading: 'Reading the stream',
  quality: 'Quality',
  audio: 'Audio',
  name: 'Name',
} as const;

// ---------------------------------------------------------------------------------------------
// Onboarding: what each step says. Plain, concrete, no hype.
// ---------------------------------------------------------------------------------------------
export const onboarding = {
  welcome: {
    title: 'Download almost any link',
    body: 'Share it to Maglev, or paste it here. Torrents work too.',
    detail: 'Search many sources at once, find videos in the browser, and follow feeds for new releases.',
  },
  notifications: {
    title: 'Know when it is done',
    body: 'Maglev tells you when a download finishes, and shows progress while it runs in the background.',
  },
  folder: {
    title: 'Download folder',
    body: 'Finished files are saved here. You can change it later in Settings.',
  },
  background: {
    title: 'Keep running',
    body: 'Android may stop downloads to save battery. Allow Maglev to keep running?',
  },
  mobileData: {
    title: 'Download on mobile data?',
    body: 'Large downloads can use a lot of your data plan.',
  },
};
/** The + button's menu (components/add/AddMenuSheet.tsx). */
export const addMenu = {
  title: '添加',
  magnet: 'Magnet link',
  pasteHint: 'Use the link you copied',
  typeHint: 'Enter any link, including a magnet link',
  fileHint: 'Pick one from your phone',
  searchHint: 'Look in your sources',
  browseHint: 'Find a file or video on a web page',
  multipleTitle: '添加多个链接',
  multipleHint: 'Paste a list or import a .txt file',
} as const;

/** The refusal shown inside the in-app browser, where "open the page in Maglev's browser" would send people in a circle. */
export const BROWSER_LINK_REFUSED = 'The site refused this video. Play it for a moment, then try again.';
/** The same refusal for a file in the browser sheet, where playing a video does nothing. */
export const BROWSER_FILE_REFUSED = 'The site refused this download. Reload the page, then tap the file again.';

/** Add multiple links: the Add a link field's count, the review screen, and what Add says. */
export const linkBatchCopy = {
  title: '复核链接',
  fieldLabel: '链接',
  found: (n: number) => `找到 ${n} 个${n === 1 ? 'link' : 'links'}`,
  foundInFile: (file: string, n: number) => `${file}：找到 ${n} ${n === 1 ? 'link' : 'links'}`,
  noneFound: '此文字中没有找到链接。',
  review: (n: number) => `查看 ${n} ${n === 1 ? 'link' : 'links'}`,
  importTxt: '导入 .txt 文件',
  fileTooBig: '此文件太大无法读取。拆分后再试。',
  fileUnreadable: "无法读取此文件。",
  counts: {
    found: (n: number) => `找到 ${n} 个`,
    ticked: (n: number) => `已勾选 ${n} 项`,
    inTransfers: (n: number) => `${n} 项已在传输中`,
    cantAdd: (n: number) => `${n} 项无法添加`,
  },
  filters: { label: '显示', all: '全部', ticked: '已勾选', notTicked: '未勾选', selectAll: '全选', clear: '清除' },
  add: (n: number) => `添加 ${n} 个${n === 1 ? 'link' : 'links'}`,
  addNone: '至少勾选一个链接',
  capNote: (n: number) => `仅添加前 ${n} 项`,
  lines: {
    torrent: '磁力链接',
    hash: 'Info hash。勾选后作为种子添加。',
    hashName: '按 info hash 找种子',
    serviceOn: '你保存的服务已开启。单独添加这个。',
    torrentFile: (host: string) => `种子文件 · ${host}`,
    video: (host: string) => `视频页面 · ${host}`,
    stream: (host: string) => `流 · ${host}`,
    file: (host: string) => `文件 · ${host}`,
    link: (host: string) => `链接 · ${host}`,
    playlist: '播放列表。单独添加它以选择视频。',
    ownNetwork: '在你自己的网络中。单独添加它。',
    unsupported: "这不是网页链接，Maglev 无法添加。",
    inTransfers: '已在传输列表中',
    overCap: '超出单次添加上限',
    later: '链接 · 添加时已检查',
  },
  notices: {
    added: (ok: number, total: number) => `已添加 ${ok} / ${total} 个链接。`,
    someFailed: (n: number) => `${n} 项无法添加。`,
  },
  undo: '撤销',
  /** The options row above Add: folder, video quality (only when a video page is ticked) and when it starts. */
  options: {
    row: (folder: string, videos: string | null, paused: boolean) =>
      ['Options', folder, videos, paused ? 'Add paused' : 'Start now'].filter(Boolean).join(' · '),
    title: '这些链接的选项',
    videoPages: '视频页面',
    videoNote: (q: string) => `每个视频取不超过 ${q} 的最高分辨率。声音跟随你的音频设置。`,
    audioNote: '每个视频仅存为声音，用你音频设置的格式。',
    whenAdded: '添加时',
    startNow: '立即开始',
    addPaused: '以暂停状态添加',
    network: '跟随设置 › 网络。开启仅 Wi-Fi 时它们等待 Wi-Fi。',
    done: '完成',
  },
  saveFailed: "无法保存链接列表，请重试。",
  /** The Transfers line for a batch. */
  line: {
    adding: (at: number, total: number) => `正在添加链接：${at} / ${total}`,
    videos: (n: number) => `${n} 个视频页面将逐个读取（${n === 1 ? 'page is' : 'pages are'}）。`,
    waitingWifi: '等待 Wi-Fi',
    waitingOnline: '网络未连接',
    waitingTurn: '先等待文件列表',
    removing: '正在移除你添加的链接',
  },
  /** Words for an entry's result on the details screen. `failed` entries use the one-link messages. */
  results: {
    added: '已添加',
    duplicate: '已在传输列表中',
    no_space: '未添加：存储空间已满',
    stopped: '未添加：你已停止',
    listStopped: '未添加：站点已停止这些',
    timeout: '耗时过长',
    removed: '已移除',
    waiting: '等待中',
    reading: '正在读取…',
    adding: '正在添加…',
  },
  /** `failed` counts only real failures: already in Transfers and stopped by you are not failures. */
  summary: (added: number, total: number, failed: number) =>
    failed > 0 ? `已添加 ${added}/${total} 项。还有 ${failed} 项未能添加。` : `已添加 ${added}/${total} 项。`,
  summaryUndone: '已移除你添加的链接。',
  detailsTitle: '链接',
  notAFile: '不是文件，页面上也没有视频。',
  /** A link that isn't a video page and couldn't be added, by its kind, on the details screen. */
  failedByKind: {
    file: "无法下载此文件，请重试。",
    stream: "无法下载此文件，请重试。",
    torrent: "无法添加此种子，请重试。",
    link: "无法使用此链接，请重试。",
  },
  /** Why a file or link entry failed, by the check's own code. Anything not listed reads as the one-link message. */
  failures: {
    NETWORK: "无法访问此网站，请检查网址。",
    HTTP_404: "此网页不存在（404）。",
    HTTP_STATUS: '服务器返回错误。',
    AUTH_REQUIRED: '此链接需要登录。',
    LINK_REFUSED: '网站拒绝了此链接。',
  },
  siteStopped: (site: string) => `${site} 停止了这些。其余继续。`,
  shareGone: "此分享列表已不存在。",
} as const;

// ---------------------------------------------------------------------------------------------
// Mobile data note on the add screens (one quiet line; the size is formatted at run time)
// ---------------------------------------------------------------------------------------------
/**
 * The one line the add screens show under the size. Null when there is nothing to say: not on mobile data,
 * or on mobile data with Wi-Fi only off and no known size. With Wi-Fi only on the download waits, so the
 * size doesn't matter.
 */
export function mobileDataLine(onMetered: boolean, wifiOnly: boolean, sizeBytes: number | null, exact = true): string | null {
  if (!onMetered) return null;
  if (wifiOnly) return 'This waits for Wi-Fi.';
  if (sizeBytes == null || !(sizeBytes > 0)) return null;
  return `You're on mobile data. This is ${sizeLabel(sizeBytes, exact)}.`;
}
/** The count form of `mobileDataLine` for a list: sizes aren't known before Add, so it says how many links and when sizes arrive. */
export function mobileDataCountLine(onMetered: boolean, wifiOnly: boolean, n: number): string | null {
  if (!onMetered) return null;
  if (wifiOnly) return 'This waits for Wi-Fi.';
  if (!(n > 0)) return null;
  return `You're on mobile data. ${n} ${n === 1 ? 'link' : 'links'}. Each size is known once it's checked.`;
}

/**
 * A link download whose link had only a private key in it (a TorBox direct link with a token): Maglev keeps such links
 * on the phone, encrypted, so a restart resumes them. When it couldn't bring one back (the phone was restored, or Maglev
 * closed before it saved it), the download waits with its bytes for the link again.
 */
export const keptLinkCopy = {
  lead: '重新粘贴链接以继续',
  title: '重新粘贴链接',
  body: "Maglev 关闭后无法恢复此链接。重新粘贴原链接或新链接，即可从中断处继续。",
} as const;

/**
 * Settings > Interface > Font. Each description is linted by scripts/test-copy-voice.js like a
 * banner body: at most 16 words, ends with a period. The sample is a made-up file shown in each style.
 */
export const fontStyleCopy = {
  label: '字体',
  sampleName: 'Big Buck Bunny 1080p',
  sampleSize: '691 MB',
  options: [
    { value: 'clean', title: '简洁', description: '字形平滑，易于阅读。' },
    { value: 'retro', title: '复古', description: '像素风标题，仿老式终端。' },
    { value: 'mono', title: '等宽', description: '标题、名称和数字使用等宽字体。' },
  ],
} as const;

/** Settings > Interface > Tabs. */
export const tabsCopy = {
  label: '标签页',
  hint: '选择要显示的标签页及其顺序。',
  reorderHint: '长按标签页拖动排序。',
  reorder: {
    title: '调整标签页顺序',
    position: (n: number, total: number) => `位置 ${n}/${total}`,
    moveUp: (name: string) => `上移 ${name}`,
    moveDown: (name: string) => `下移 ${name}`,
  },
  alwaysShown: '始终显示',
  assistantNote: '在设置中开启助手，即可在此添加其标签页。',
  names: {
    index: '传输',
    search: '搜索',
    feeds: '订阅',
    assistant: '助手',
    browse: '浏览器',
    settings: '设置',
  },
} as const;

/** Settings > Appearance > App icon. The hint is linted like a banner body: at most 16 words, ends with a period. */
export const appIconCopy = {
  label: '应用图标',
  hint: '离开 Maglev 时生效。',
  /** "Teal app icon, selected" */
  a11y: (name: string, selected: boolean) => `${name}应用图标${selected ? ', selected' : ''}`,
} as const;

/** The screen shown when a screen crashes, and the crash log row in Settings > About. */
export const errorScreenCopy = {
  title: '出了点问题',
  body: 'Maglev 在此页面遇到问题。重新加载再试。',
  reload: '重新加载',
  copy: '复制崩溃报告',
  copied: '报告已复制',
  copyFailed: '无法复制报告',
  about: {
    title: '崩溃报告',
    subtitle: '仅保存在此手机。不会发送任何内容。',
    copySlowStart: '复制启动缓慢报告',
    clear: '清除崩溃日志',
    clearSlowStart: '清除启动缓慢记录',
  },
} as const;

// ---------------------------------------------------------------------------------------------
// play (0.19: Play while downloading)
// ---------------------------------------------------------------------------------------------
export const playCopy = {
  label: '播放',
  a11y: (name: string) => `播放 ${name}`,
  needsResume: '请先恢复下载。',
  storageFull: '手机存储已满。腾出空间才能继续下载。',
  noFile: "此种子暂时没有可播放的内容。",
  failed: "无法开始播放。",
  resumedToPlay: '已恢复，可以播放了。',
} as const;

// ---------------------------------------------------------------------------------------------
// storage (0.19: low-storage protection and the Free up space screen)
// ---------------------------------------------------------------------------------------------
export const storageCopy = {
  /** Same words as the notification: StorageGuard.PAUSED_TITLE / PAUSED_TEXT. */
  pausedTitle: '已暂停：手机存储空间即将用尽',
  freeUp: '释放空间',
  screenTitle: '释放空间',
  freeLabel: '当前可用空间',
  reserveLabel: '为手机预留空间',
  unknown: '—',
  listTitle: '已完成的下载，最大的优先',
  emptyTitle: '没有可移除的完成项',
  emptyBody: '已完成的种子与下载显示在这里，最大的优先。',
  removeAction: 'Remove and delete files',
  removeSelected: (n: number) => `移除并删除 ${n} ${n === 1 ? 'item' : 'items'}`,
  confirmTitle: 'Delete files from your phone?',
  confirmBody: (count: number, size: string) =>
    `This removes ${count} ${count === 1 ? 'item' : 'items'} and deletes ${size} from your phone. There is no undo.`,
  removed: (count: number) => `已移除 ${count} ${count === 1 ? 'item' : 'items'}。`,
  removeFailed: "未能全部移除，请重试。",
  selectNone: '全不选',
  selectAll: '全选',
} as const;

export const sortByTypeCopy = {
  toggle: {
    title: '按类型排序',
    subtitle: '新下载进入按类型的文件夹，如视频或音乐。',
  },
  section: {
    title: '按类型分文件夹',
    caption: '仅对新下载生效。现有文件保留在原位置。',
    captionOff: '开启按类型排序以重命名这些。',
  },
  subtitles: {
    videos: '电影、剧集、短片与字幕',
    music: '歌曲、专辑、纯音频下载',
    documents: 'PDF、书籍、文本与办公文件',
    archives: 'ZIP、RAR、7z 与光盘镜像',
    apps: 'APK 文件',
    images: '照片与图片',
    other: '其他',
  },
  examples: {
    videos: '归入此类：mp4、mkv、avi、mov 等。',
    music: '归入此类：mp3、flac、m4a、opus 等。',
    documents: '归入此类：pdf、epub、docx、txt 等。',
    archives: '归入此类：zip、rar、7z、iso 等。',
    apps: '归入此类：apk、xapk、apks、aab 等。',
    images: '归入此类：jpg、png、webp、heic 等。',
    other: '归入此类：bin、cue 及其他。',
  },
  unwritableBanner: {
    title: (folderName: string) => `无法使用 ${folderName} 文件夹`,
    body: (rootName: string) =>
      `此类型的新下载将直接保存到 ${rootName}。请重命名文件夹，或在文件管理器中检查。`,
    action: '重命名',
  },
  renameSheet: {
    title: (folderName: string) => `重命名 ${folderName} 文件夹`,
    label: '文件夹名',
    help: '旧文件夹中的文件保持原样。',
    rename: '重命名',
    useDefault: (def: string) => `使用 “${def}”`,
    cancel: '取消',
    emptyError: '输入文件夹名称。',
    takenError: (otherName: string) => `${otherName} 已使用此名称。`,
  },
  preview: {
    sortedByType: '按类型排序',
    pickedAsIs: '你选的文件夹原样使用。',
    sortedCopiedWhenDone: '按类型排序。下载完成后复制到这里。',
    torrentLargestDecides: (fileName: string) => `按类型排序。你勾选的最大文件决定：${fileName}。`,
    pickedWhenItStarts: '文件夹：开始时选择',
    batchSaveTo: (root: string) => `保存到 ${root}，每个文件进其类型文件夹。`,
    unwritableFallback: (folderName: string, rootName: string) =>
      `无法使用 ${folderName} 文件夹，将保存到 ${rootName}。`,
  },
  transferRow: {
    savedToRoot: (rootName: string) => `完成 · 已保存到 ${rootName} 文件夹`,
  },
  detailBanner: {
    title: (rootName: string) => `已保存到 ${rootName} 文件夹`,
    body: (folderName: string) => `Maglev 无法写入 ${folderName}，已改为保存到这里。`,
  },
} as const;

// ---- backup (Settings > Backup and restore) ----
export const backupCopy = {
  title: '备份与恢复',
  /** The name of the queue a restore hands its video downloads to. */
  restoredQueueTitle: '已恢复下载',
  export: { title: '导出备份', subtitle: '把设置、书签与列表存到一个文件。' },
  restore: { title: '从备份恢复', subtitle: '从本机选一个备份文件。' },
  includeStats: { title: '包含统计数据', restore: '统计', note: '统计包含你下载内容的名称与其来源站点。' },
  last: (when: string) => `上次备份 ${when}`,
  never: '还没有备份',
  secrets: '密码、API 密钥和访问凭证不会存入备份。',
  notIncluded: '已下载文件、浏览历史、对话历史与崩溃日志不包含在内。',
  exportDone: '备份已保存',
  /** The file name goes in the body with break points after each dash and dot, so a narrow screen wraps it between words, not inside one. */
  exportDoneName: (name: string) => name.replace(/([-.])/g, '$1\u{200b}'),
  exportFailed: "无法保存备份",
  exportFailedFolder: "此文件夹已不存在，请选择其他文件夹。",
  exportFailedOther: '重试，或选另一个文件夹。',
  readFailed: "无法读取此文件",
  previewTitle: '恢复此备份',
  partsHeader: '要恢复的内容',
  parts: {
    settings: '设置',
    search: '搜索来源',
    feeds: '订阅源、规则与追更标题',
    schedule: '计划',
    assistant: '助手',
    torrents: '种子',
    downloads: '下载',
  },
  torrentsNote: '种子与下载以暂停状态添加。文件不在备份里，所以 Maglev 先检查已保存的文件夹。',
  settingsConfirm: {
    title: '替换你的设置？',
    body: '此备份的设置会替换本机的。书签会并入你的。',
    action: '替换并恢复',
  },
  restoreAction: '恢复',
  restoring: '正在恢复',
  doneTitle: '恢复已完成',
  added: (n: number) => `已添加 ${n} 个`,
  skipped: (n: number) => `${n} 项已在此，已跳过`,
  failed: (n: number) => `${n} 项无法添加`,
  queued: (n: number) => (n === 1 ? '正在读取 1 个视频，准备好后会显示在下载列表中' : `正在读取 ${n} 个视频，准备好后会显示在下载列表中`),
  expired: (n: number) => (n === 1 ? "有 1 个下载任务的链接已过期，无法恢复" : `有 ${n} 个下载任务的链接已过期，无法恢复`),
  signInAgain: (name: string) => `重新登录 ${name}`,
  openDebrid: '打开离线下载服务',
  defaultFolder: (n: number) => `${n} 项已改存到默认文件夹，原文件夹不在此手机上`,
  sortFoldersReset: (defaults: string[]) =>
    defaults.length === 1
      ? `已恢复。${defaults[0]} 的文件夹名称无效，已重置为默认值。`
      : `已恢复。部分文件夹名称无效，${defaults.join(', ')} 已恢复为默认值。`,
  restartNote: '部分更改在重启 Maglev 后生效。',
  startAll: '全部开始',
  started: (n: number) => `已开始 ${n} 项`,
  done: '完成',
} as const;

// ---- stats (Stats screen) ----
export const statsCopy = {
  pictures: {
    cratesLabel: (finished: string, per: number) => `已完成 ${finished} 次下载，每 ${per} 次下载增加一节货厢。`,
    clockMissing: '下载记录不足',
  },
  title: '统计',
  ranges: { week: '周', month: '月', year: '年', all: '全部' },
  allTitle: '全部时间',
  /** The city readout when the week, month or year on screen has nothing: "Nothing downloaded this week", "… in October". */
  emptyRange: { title: (period: string) => `${period}没有下载记录`, body: '每完成一个下载，就会建起一栋楼' },
  sections: { overview: '概览', cargo: '来源', saved: '已保存', speed: '速度', blocker: '拦截', records: '记录' },
  sectionBarLabel: '统计板块',
  hero: {
    week: '本周下载', weekOpen: '到目前为止本周下载',
    month: (m: string) => `${m} 内下载`, monthOpen: (m: string) => `到目前为止 ${m} 内下载`,
    year: (y: string) => `${y} 内下载`, yearOpen: (y: string) => `到目前为止 ${y} 内下载`,
    all: '用 Maglev 下载',
    vs: (size: string, more: boolean, what: string, soFar: boolean) => `${size}（${more ? 'more' : 'less'} than ${what}${soFar ? ' so far' : ''}）`,
    same: (what: string) => `与 ${what} 相同`,
    since: (d: string) => `自 ${d} 起`,
  },
  tiles: {
    finished: '已完成', failed: (n: string) => `${n} 项失败`, noneFailed: '没有失败',
    time: '累计用时', timeSub: '下载过程中',
    topSource: '首选位置', ofBytes: (p: number) => `已完成字节的 ${p}%`, notEnough: '数据还不够',
    blocked: '已拦截', blockedSub: '广告与追踪器', countingFromToday: '从今天开始计算',
  },
  vias: { torrent: '种子', video: '视频网站', link: '文件链接', browser: '浏览器', debrid: '离线下载', share: '分享到 Maglev', unknown: '未知（更新前）' },
  viaShort: { torrent: '种子', video: '视频网站', link: '文件链接', browser: '浏览器', debrid: '离线下载', share: '分享' },
  cargo: {
    title: '来源', size: '大小', count: '数量', measureLabel: '按什么计量',
    biggest: '最大分享量', selected: '已选择', ofDownloads: '占全部下载',
    items: (count: number, shown: string) => `${shown} ${count === 1 ? 'item' : 'items'}`,
    olderLeftOut: "部分较早的下载未计入此处",
    ofFinishedBytes: '占已完成字节',
  },
  sites: {
    title: '主要来源网站', rankLabel: '站点排序依据', lead: '显示下载来源网站。不统计没有来源网站的 Torrent。',
    debridTag: '网盘服务', mainTag: '最多',
  },
  saved: {
    title: '你保存的内容',
    video: '视频', videoSub: '占追更保存', videoOnly: '仅视频网站',
    songs: '歌曲', albums: (n: string, count: number) => `来自 ${n} 个${count === 1 ? 'album or playlist' : 'albums or playlists'}`,
    photos: '照片', photosSub: '图片与帖子',
    files: '其他文件', filesSub: '应用、压缩包、文档',
    records: '记录', noNames: '不显示名称',
    biggest: '最大文件', longestVideo: '最长视频', longestWait: '等待最久',
  },
  quality: {
    title: '画质与格式',
    mostly: (q: string) => `多为 ${q}。`, picked4k: (count: number, shown: string) => ` 你选择了 4K，共 ${shown} ${count === 1 ? 'time' : 'times'}。`,
    video: '视频', audio: '仅音频', photo: '照片',
    videos: (n: number) => (n === 1 ? '视频' : '视频'), tracks: (n: number) => (n === 1 ? '音轨' : '音轨'), photosUnit: (n: number) => (n === 1 ? '照片' : '照片'),
    lowest: '480p 及以下', original: '原始格式',
    favouriteNote: '每组中的青柠色方块表示最常用项。',
  },
  speed: {
    title: '速度角标', scope: '给极客',
    fastest: '最快的下载', bySource: '按来源的平均速度',
    debridFaster: (x: string) => `网盘比你的种子快 ${x} 倍。`,
    boostFaster: (x: string) => `加速的下载比同站点其他下载快 ${x} 倍。`,
    boost: '加速模式', boosted: (count: number) => (count === 1 ? '下载已加速' : '个下载被加速'), boostOf: '占加速下载字节。',
    wifi: 'Wi-Fi', mobile: '移动数据',
    busiest: '最繁忙的日期与时段', usually: (h: string) => `下载通常到 ${h} 左右完成`,
    heatHint: '点按或拖过方块查看。', heatLabel: '按星期与时段的完成下载',
    heatRead: (d: string, from: string, to: string, n: string, busiest: boolean) => `${d} ${from}–${to} · 已完成 ${n} 项${busiest ? ' · busiest' : ''}`,
    histTitle: '你的下载速度（MB/s）',
    histMost: (a: string, b: string) => `多在 ${a} 到 ${b} MB/s。点按条形查看。`,
    histTop: (a: string) => `多在 ${a} MB/s 以上。点按条形查看。`,
    histRead: (k: string, count: number, shown: string) => `${k} MB/s · ${shown} ${count === 1 ? 'download' : 'downloads'}`,
  },
  blocker: {
    title: '广告拦截', lead: '在浏览器中拦截', sub: '广告、追踪器与 Cookie 提示',
    ads: '广告', trackers: '追踪器', cookies: 'Cookie 提示', adsAndTrackers: '广告与追踪器',
    dataSaved: '数据未加载', timeSaved: '时间未等待', estimate: '估算', about: '约',
    howTitle: '估算方式',
    how: '按广告和跟踪请求的平均值，每次拦截约节省 24 KB 和 0.3 秒。隐藏的 Cookie 提示未计入。各网站的实际情况差异较大，因此仅显示近似值。',
    since: (d: string) => `自 ${d} 起计算`,
  },
  streak: {
    title: '连续记录与里程碑', scope: '全部时间',
    inARow: '连续天数', longest: (n: string, span: string) => `最长：${n}，${span}`,
    stripLabel: '最近 28 天，实心方块代表某天有内容完成',
    today: '今天',
    quiet: '新的车票安静地盖在这里。没有爆发，没有弹窗。',
    notYet: '还没有', fresh: '新', ticketsLabel: '里程碑车票',
    milestones: {
      gb100: '前 100 GB', dl1000: '1,000 次下载', first4k: '第一个 4K 视频', streak: '最长连续',
      firstDebrid: '首次网盘下载', night50: '午夜后的 50 次下载',
      tb1: (gb: string) => `1,024 GB 中的 ${gb}`, dl5000: (n: string) => `${n}/5,000`,
    },
  },
  year: {
    title: '年度回顾',
    teaser: (y: string) => `${y} 年度卡片将于 12 月 1 日开放`, teaserSub: '将保留到 1 月 31 日。',
    here: (y: string) => `${y} 年度卡片将保留至 1 月 31 日。选择展示内容后即可分享。`,
    shareTicket: '分享卡片', shareLabel: '分享年度卡片', nothing: '暂无可用于卡片的数据',
    sheetTitle: (y: string) => `你的 ${y} 年度卡片`,
    sheetLead: '在此手机生成。分享图片前不会传出。',
    show: '卡片显示内容',
    options: { media: '视频与音乐', shared: '上传分享', run: '最长连续', speed: '最高速度', biggest: '最大文件', site: '最常用网站', ads: '广告与跟踪器拦截', hour: '常用下载时段' },
    /** The short labels under each figure on the card. */
    labels: { media: '视频与音乐', shared: '上传分享', run: '最长连续记录', speed: '最高速度', biggest: '最大文件', site: '最常用网站', ads: '已拦截' },
    /** "blocked" counts ads and trackers; the longer words do not fit under a figure in a row of three. */
    loadFailed: "无法加载你的卡片。", retry: '重试',
    downloadsUnit: (count: number) => (count === 1 ? '下载' : '下载'),
    privacyNote: '最多包含统计数值和一个网站名称，不包含标题、文件名、网页地址或搜索词。',
    shareImage: '分享图片', close: '关闭',
    /** Drawn in capitals on the card (textTransform), so the copy itself stays in sentence case. */
    kicker: (y: string) => `我在 Maglev 的 ${y} 年`,
    /** "1,284 downloads, mostly after dark." The night words only when most finishes were from 21:00 to 04:59. Without the count (it is the big number) only the night words. */
    story: (n: string, count: number, night: boolean, withCount = true) =>
      withCount ? `${n} ${count === 1 ? 'download' : 'downloads'}${night ? ', mostly after dark.' : '.'}` : night ? '主要在夜间下载。' : '',
    /** The hour goes where the bar is, so it can be bold. */
    departs: '通常在 | 开始下载。',
    tagline: '几乎什么链接都能下载',
  },
  board: {
    title: '极客详情', button: '发车信息', sub: '此范围的原始数字',
    head: { platform: '平台', number: '数量' },
    p1: '1 号站台 · 种子', p2: '2 号站台 · 网络', p3: '3 号站台 · 可靠性', p4: '4 号站台 · 时间',
    downloaded: '已下载', uploaded: '已上传', ratio: '分享率',
    wifi: '使用 Wi-Fi', mobile: '使用移动数据', boost: '加速模式的移动数据字节', debrid: '通过网盘',
    firstTry: '一次完成', retried: '已重试', failed: '失败', cancelled: '已取消',
    downloading: '正在下载', avgWait: '平均等待完成时间', kept: '保留记录',
  },
  tabsLabel: '范围', prev: (k: string) => `上 ${k} 个`, next: (k: string) => `下 ${k} 个`,
  footer: '统计只保存在此手机上。',
  menu: { title: '统计选项', label: '更多选项', shareCard: '分享年度卡片', keepsLabel: '统计会保留' },
  privacy: {
    title: '统计会保留',
    rows: { title: '每个完成的下载一行', keep: '1 年', what: '大小、时长、Wi-Fi 与移动流量字节、重试、类型、文件名、来源、站点名（仅主机）、格式、长度。' },
    days: { title: '每日合计', keep: '直到你忘记它们', what: '字节、完成、失败、用时、被拦广告与追踪器（仅总计）。' },
    months: { title: '每月合计', keep: '直到你忘记它们', what: '超过 1 年的记录折叠在此。' },
    names: '文件名只留在本机。它们不会出现在共享车票上。',
    never: '从不保留：页面地址、页面标题、搜索词。',
    backup: '勾选后统计（含新数据）会进入备份。',
    forget: '清除历史', close: '关闭',
    keep: '记录统计', keepOn: '在此手机上统计新的下载。', keepOff: "关闭后停止记录新数据，已有记录会保留，直到手动清除。",
  },
  forget: {
    title: '清除统计历史？',
    body: "This removes every recorded download, day and month. Your downloaded files stay. This can't be undone.",
    confirm: '清除历史', cancel: '取消',
  },
  off: { title: '统计已关闭', body: "Maglev 当前未记录统计。", turnOn: '开启统计', card: '开启统计才能在此看你的下载。统计关闭时不记录。' },
  failedRead: { title: "无法读取统计数据", body: '请稍后再试。' },
} as const;

// region photos
/**
 * Photo, the third choice beside Video and Audio for a post with photos (Instagram): on Download options, and on the
 * Quick card (share/QuickShareText.kt holds the card's words; scripts/test-video-sites.js keeps them equal).
 */
export const photoCopy = {
  label: '照片',
  listLabel: '照片',
  row: (position: number) => `照片 ${position}`,
  size: (width: number | null, height: number | null) => (width && height ? `${width} × ${height}` : '原图'),
  one: (width: number | null, height: number | null) => (width && height ? `照片 · ${width} × ${height}` : '照片'),
  youllGetOne: (width: number | null, height: number | null) => (width && height ? `将下载照片 · ${width} × ${height}` : "将保存这张照片"),
  youllGetSome: (n: number) => (n === 1 ? "将保存 1 张照片" : `将保存 ${n} 张照片`),
  cardAll: (n: number) => `将下载全部 ${n} 张照片`,
  oneByOne: '按原始尺寸依次保存。',
  picked: (k: number, n: number) => `已选 ${k} / ${n}`,
  pickAll: '全选',
  clearAll: '全部清空',
  pickOne: '至少选择一张照片。',
  /** The file names of a carousel: the name you type, then each photo's place in the post. */
  namesHint: (ext: string) => `每张照片按序号命名：2.${ext}、3.${ext}…`,
  /** All: a post with photos and videos, every item saved, photos as photos and videos as video. Where such a post opens. */
  allLabel: '全部',
  itemsLabel: '照片与视频',
  videoRow: (position: number) => `视频 ${position}`,
  youllGetItems: (photos: number, videos: number) =>
    photos === 0
      ? `将保存视频：${videos === 1 ? '1 video' : `${videos} videos`}`
      : videos === 0
        ? `将保存照片：${photos === 1 ? '1 photo' : `${photos} photos`}`
        : `将保存照片和视频：${photos === 1 ? '1 photo' : `${photos} photos`}、${videos === 1 ? '1 video' : `${videos} videos`}`,
  allOneByOne: (quality: string) =>
    quality === 'best' ? '逐个保存原尺寸照片和最高画质的视频。' : `照片使用原图，视频最高 ${quality}，依次保存。`,
  itemNamesHint: '每张照片和视频在帖子中占其序号的位置。',
  pickOneItem: '至少选择一张照片或视频。',
} as const;
// endregion photos
// region snapchat
/**
 * Snapchat's read errors. Its reader breaks whenever Snapchat changes its pages and catches up when the video reader
 * updates itself, so the message says to come back later rather than to try again or open the browser. Kotlin's
 * `VideoSites` and `QuickShareText` hold the same words; scripts/test-video-sites.js keeps them equal.
 */
export const snapchatCopy = {
  downTitle: '请稍后重试 Snapchat',
  down: "暂时无法读取 Snapchat。Maglev 会自动更新视频读取组件，请稍后重试。",
  storyTitle: "Maglev 无法保存这项 Snapchat 内容",
  story: "无法保存 Snapchat 快拍和个人主页。",
} as const;
// endregion snapchat

// region quick share
/** The card that floats over the app you shared from. Mirrored in share/QuickShareText.kt; scripts/test-quick-share.js keeps them equal. */
export const quickShareCopy = {
  setting: {
    title: '立即下载分享的链接',
    subtitle: '从其他应用分享的磁力链接、种子文件和文件链接会立即下载其中的全部文件。设置了默认 Debrid 服务后，磁力链接会交给该服务处理。分享网页时仍会询问。',
  },
  gettingDetails: '正在获取详情…',
  magnetName: '磁力链接',
  torrentName: 'Torrent 文件',
  adding: '正在添加…',
  sizeUnknown: '大小未知',
  savesTo: '保存位置',
  download: '下载',
  downloadAnyway: '仍要下载',
  openInMaglev: '在 Maglev 中打开',
  freeUpSpace: '释放空间',
  findVideos: '查找此页面上的视频',
  close: '关闭',
  webPage: '此链接指向网页，不是文件',
  /** A link whose name doesn't say what it is, while the card asks its server (at most 5 s). */
  checking: '正在检查链接…',
  /** The server answered 429 or 503 when the card asked what the link is. */
  serverBusy: '服务器繁忙',
  /** The card got no usable answer (no network, an error, or 5 s passed). It is not a claim that the link is a page. */
  couldNotCheck: "无法检查此链接",
  tryAgain: '重试',
  /** A cloud share link with no file behind it (a folder, a private or deleted file): opens Add a link. */
  pasteAnother: '粘贴其他链接',
  noLink: '分享的内容中没有链接',
  copyDetails: '复制详情',
  detailsCopied: '已复制，可以粘贴到问题报告中。',
  alreadyIn: '已在 Maglev 中',
  /** Add to queue: the same add, paused. Mirrored in share/QuickShareText.kt. */
  addToQueue: '加入队列',
  addedToQueue: '已加入队列',
  addingToQueue: '正在加入队列',
  added: '已添加到 Maglev',
  addedServiceLater: '已添加到 Maglev，打开应用后开始下载。',
  couldNotAdd: "无法添加，请重试。",
  /** A magnet sent to the default debrid service without the card. The service gets it a few seconds later, so this
   * says it is on its way, not that it arrived. Mirrored in share/QuickShareText.kt sendingTo. */
  sendingTo: (service: string) => `正在发送到 ${service}`,
  engineFailed: "Maglev 无法启动。打开应用后重试。",
  /** The low-space line. Same wording as freeUpLine in utils/admissionCopy.ts; mirrored in QuickShareText.kt notEnoughSpace. */
  notEnoughSpace: (shortfall: string, othersPending: boolean) =>
    `存储空间不足。请释放 ${shortfall} 空间以下载此内容。${othersPending ? ' Your other downloads are using the rest.' : ''}`,
  /** Mirrored in share/QuickShareText.kt someKept. */
  someKept: (kept: number, total: number) => `已添加 ${kept}/${total} 个文件，其余文件无法读取。`,
  /**
   * The bar a share shows with Download right away on (share/QuickShareBar.kt): "Adding to Maglev" with Undo and Open,
   * its muted line is the site and what will be saved (`video.upTo`, the audio format), never a claim about the video.
   */
  bar: {
    startsLater: '打开应用后开始下载。',
    already: '正在添加此视频',
    cancelled: '已取消',
    undo: '撤销',
    open: '打开',
  },
  /** The Quick card for a video link (share/QuickVideoFlow.kt) and its background job's notices (VideoJobs.kt). */
  video: {
    experimental: '实验功能',
    readingVideo: '正在读取视频…',
    lookingForVideo: '正在查找此页面上的视频…',
    readingPlaylist: '正在读取播放列表…',
    stillReading: '仍在读取。部分网站需要多等一会儿。',
    downloadAfterRead: "选择「下载」会在读取完成后立即保存。",
    gettingReady: '正在准备视频下载功能…',
    moreOptions: '更多选项',
    pickQuality: '选择画质',
    readThisVideo: '读取此视频',
    pageLinkTitle: '视频页面链接',
    partOfPlaylist: '来自播放列表',
    getPlaylist: '下载播放列表',
    chooseVideos: '选择视频',
    openInBrowser: "在 Maglev 浏览器中打开",
    updateNow: '立即更新',
    addingToMaglev: '正在添加到 Maglev',
    slowTitle: '此网站响应超时',
    slowBody: "Maglev 还会再尝试一会儿。你也可以在 Maglev 浏览器中打开此链接。",
    playlistTitle: '此链接指向播放列表',
    playlistBody: '选择要下载的视频。',
    tooLongBody: "请重试，或在 Maglev 浏览器中打开。",
    noSpaceTitle: '存储空间不足，无法下载此视频',
    alreadyBody: "可在传输列表中查看。",
    /** A background job whose add the engine refused because the download folder can't be written. */
    storageTitle: "Maglev 无法保存到你的下载文件夹",
    storageBody: '请在存储设置中重新选择文件夹。',
    openStorage: '存储设置',
    show: '显示',
    /** Under the quality chips when Download right away is on and Video quality is Ask each time; Change opens the setting. */
    askHint: '视频画质已设为「每次询问」。如需跳过此卡片，请前往「设置 › 视频网站」选择画质。',
    change: '更改',
    /** Under the title when Download right away is on but notifications are off, so the card opened. */
    needsNotifications: 'Download right away needs notifications. Turn them on in Settings.',
    upTo: (quality: string) => `最高 ${quality === '720p' ? '720p' : '1080p'}`,
    postVideos: (n: number) => `此帖子有 ${n} 个视频，Maglev 将保存第一个。`,
    tooLong: (host: string) => `${host} 响应超时`,
    freeUp: (size: string) => `请释放 ${size} 空间后再下载。`,
    /** Error titles, banner style. The bodies are VIDEO_SITE_MESSAGES' wording. */
    errorTitles: {
      SITE_NOT_SUPPORTED: '这里没有 Maglev 能读取的视频',
      SITE_STREAM_ONLY: "从 Maglev 浏览器保存此内容",
      SITE_NO_FORMAT: "Maglev 无法保存此视频",
      SITE_PROTECTED: '此视频受访问限制',
      SITE_UNAVAILABLE: "此视频不可用",
      SITE_NEEDS_LOGIN: '需要登录账号',
      SITE_SIGN_IN_REFUSED: "你的账号无法观看此内容",
      SITE_BLOCKED_WITH_SIGN_IN: 'YouTube 拒绝了请求',
      SITE_RATE_LIMITED: '当前待处理的视频过多',
      SIGN_IN_PRIVATE: '已开启无痕浏览',
      SIGN_IN_BROWSER_UNSUPPORTED: "无法使用 Maglev 浏览器",
      SIGN_IN_MISSING: '需要登录账号',
      /** `SIGN_IN_MISSING` from your cookies file. */
      SIGN_IN_MISSING_FILE: 'Cookie 文件中没有该站点的信息',
      SIGN_IN_FILE_UNREADABLE: '重新导入 Cookie 文件',
      SIGN_IN_UNAVAILABLE: "无法使用你的账号",
      SITE_NO_VIDEO: '这条帖子没有视频',
      SITE_SNAPCHAT_DOWN: snapchatCopy.downTitle,
      SITE_SNAPCHAT_STORY: snapchatCopy.storyTitle,
      STREAM_LIVE: '这是直播',
      SITE_UPCOMING: "此视频尚未开始",
      NETWORK: "当前未连接网络",
      VIDEO_SITES_OUTDATED: '视频支持需要更新',
      SITE_JS_ENGINE_FAILED: "此手机无法读取 YouTube",
      SITE_BLOCKS_READER: '此网站正在阻止 Maglev 访问',
      PLAYLIST_EMPTY: '此播放列表没有可下载的内容',
      LAN_ADDRESS: '此地址位于你的本地网络',
      SITE_FAILED: "无法读取此视频",
    },
  },
} as const;
// endregion quick share

// region watch
/** Watch for a title. Screens: Settings > Watches, the Watch button on Search. */
export const watchCopy = {
  title: '追踪',
  rowTitle: '追踪',
  rowValue: (n: number) => (n === 0 ? '无' : n === 1 ? '1 个标题' : `${n} 个标题`),
  intro: '发现所关注作品的新资源时通知你。',
  emptyTitle: '尚未追踪任何内容',
  empty: '搜索标题并点按「追踪」。',
  watchButton: '追踪',
  watchHint: '追踪此搜索',
  watching: (q: string) => `正在追 “${q}”`,
  watchingBody: '有新副本时会收到通知。在设置的追更中更改。',
  capNotice: '最多追更 20 个标题。先删一个。',
  alreadyNotice: '你已在追更它。',
  mobileData: '使用移动数据',
  mobileDataHint: '关闭表示仅限 Wi-Fi。',
  pause: '暂停',
  resume: '继续',
  paused: '已暂停',
  delete: '删除',
  deleteTitle: '删除此追更？',
  deleteBody: '你将不再收到它的通知。',
  lastNew: (name: string) => `最新：${name}`,
  noneNew: '暂无新内容',
  every: '检查间隔',
  backgroundNote: '检查可能会延迟。强行停止 Maglev 会暂停检查。',
  riskyRow: '从风险来源下载',
  riskyHint: '关闭后，如果仅在有风险的来源中找到资源，Maglev 会先在搜索页打开并显示警告。',
  riskyHintNoWarnings: '请先在设置的搜索来源中开启“风险来源警告”。',
  /** The Add screen banner for a copy a watch found only on risky sources. Same words as the Search row. */
  riskyBanner: (names: string) => `风险来源：${names}`,
} as const;
// endregion watch

// region updates
/** In-app updates and Report a bug. Screens: Settings > About. */
export const updateCopy = {
  versionBadge: '有可用更新',
  check: {
    title: '检查更新',
    checking: '正在检查…',
    upToDate: "已是最新版本",
    failed: "无法检查，请重试。",
    /** GitHub's rate limit, and github.com's own address couldn't answer either. `time` is local, like 14:20. */
    busy: (time: string | null) => (time ? `GitHub 暂时繁忙，请在 ${time} 后重试。` : 'GitHub 暂时繁忙，请稍后重试。'),
    unverified: "无法验证更新信息",
    noKey: "此构建无法检查更新",
  },
  /** The newest release needs a newer Android than this phone has. */
  newerAndroid: (version: string, needs: string, stays: string, here: string) =>
    `Maglev ${version} 需要 Android ${needs}。此手机将保留 ${stays}，这是支持 Android ${here} 的最后一个版本。`,
  /** Settings > Updates: the manual check that reads GitHub's tags and digests, not the signed update information. */
  unsigned: {
    title: '用其他方式检查更新',
    subtitle: '仅在常规检查失败时用。Maglev 会先询问。',
    dialogTitle: '不验签检查？',
    dialogBody:
      "Maglev 通常仅提供更新信息已签名的版本。此次检查会读取 GitHub 发布列表。安装前 Maglev 和 Android 仍会核对文件来源及版本号。需要你确认安装，检查结果也不会被保存。",
    confirm: '检查 GitHub',
    cancel: '取消',
  },
  available: (version: string) => `Maglev ${version} 可用`,
  managedBy: (by: 'fdroid' | 'obtainium' | 'play' | 'accrescent' | 'store') =>
    by === 'accrescent'
      ? '更新由 Accrescent 提供。'
      : by === 'store'
        ? '请通过安装 Maglev 的应用商店更新。'
        : `更新由 ${by === 'fdroid' ? 'F-Droid' : by === 'obtainium' ? 'Obtainium' : 'Google Play'} 提供。`,
  updatesRow: { title: '更新', autoCheck: '自动检查', autoCheckHint: '每天一次，Maglev 向 GitHub 询问最新版本。' },
  modes: [
    { value: 'ask', title: '告诉我', description: '有新版本时收到通知。' },
    { value: 'download', title: 'Wi-Fi 下载，之后询问', description: '文件在 Wi-Fi 下下载。你决定何时安装。' },
    { value: 'auto', title: '自动安装', description: 'Wi-Fi 下载，无传输时安装。' },
  ],
  card: {
    title: (version: string) => `Maglev ${version}`,
    whatsNew: "更新内容",
    noNotes: '没有更新日志。',
    download: '下载',
    downloadSize: (size: string) => `下载 · ${size}`,
    unsigned: "此版本缺少更新信息签名。安装前 Maglev 仍会检查文件，并由你确认安装。",
    later: '稍后',
    openNetwork: '打开网络设置',
    skip: '跳过此版本',
    checkAgain: '重新检查',
    stillNewest: '这仍是最新版本。',
    checkAgainFailed: "无法检查，请稍后重试。",
    install: '安装',
    retry: '重试',
    allowInstalls: '允许安装',
    downloading: '正在下载',
    waitingForWifi: '等待 Wi-Fi',
    /** A tapped Download while Wi-Fi only is on and the phone is on mobile data. */
    waitingForWifiRule: '正在等待 Wi-Fi。设置 → 网络 中已开启仅 Wi-Fi。',
    installing: '正在安装',
    confirm: '在 Android 显示的界面确认。',
    ready: (version: string) => `Maglev ${version} 已就绪`,
  },
  /** Two-sentence status lines on the card; they name the setting and the way out, so they run past the notice length. */
  blockedBy: {
    wifi: '已开启仅 Wi-Fi，所以它在等 Wi-Fi。连上 Wi-Fi，或在设置 → 网络 中更改。',
    vpn: '已开启仅 VPN，所以它在等 VPN。打开 VPN，或在设置 → 网络 中更改。',
  },
  /** Why a file failed its checks, one short line under the notice. The keys are the engine's reason strings. */
  refusals: {
    'missing file': '下载文件已损坏。',
    'size mismatch': '下载文件已损坏。',
    'sha256 mismatch': '下载文件已损坏。',
    'unreadable package': '下载文件已损坏。',
    'installed app unreadable': "Maglev 无法读取已安装的应用。",
    'installed signer unreadable': "Maglev 无法读取已安装的应用。",
    'not a release copy': "此 Maglev 无法自行更新，请从 GitHub 安装发布版。",
    'wrong package': "此文件不是 Maglev 更新。",
    'different signer': "此文件的签名与 Maglev 不符。",
    'signer unreadable': "此文件的签名与 Maglev 不符。",
    "versionCode not the manifest's": "此文件与公布的版本不符。",
    "versionCode not the tag's": "此文件与公布的版本不符。",
    pulled: '此版本已撤回。',
    'not newer': "此文件的版本未高于当前版本。",
    'needs a newer Android': '需要更高版本的 Android。',
    "no code for this phone's ABI": "此文件不适用于此手机。",
    'too large': "文件过大。",
    'unexpected address': '文件来自非预期地址。',
  } as Record<string, string>,
  notices: {
    invalid: "此更新未通过 Maglev 的检查，安装已停止。",
    needsPermission: 'To install updates, allow Maglev to install apps.',
    restartWarning: 'Maglev 将关闭以安装更新，点击通知可重新打开。',    downloadFailed: "无法下载更新，请重试。",
    blocked: "暂时无法下载，请检查网络连接后重试。",
    storageFull: "空间不足，无法保存更新。",
    installFailed: "Android 未能安装更新，请重试。",
    cantInstallHere: "此更新无法在这部手机上安装。",
    notOffered: '此更新已不可用。正在重新检查。',
    androidBlocked: 'Android 阻止了更新。点按重试。',
    checkFirst: "无法重新检查更新，请稍后重试。",
    checkFirstAt: (time: string) => `无法重新检查更新，请在 ${time} 后重试。`,
    /** The install never reported back, so the file is still here and Install tries again. */
    installDidntFinish: "安装未完成，点击安装以重试。",
  },
  hints: {
    firstUpdate: '首次更新时，Android 会要求你确认。此后，更新可自动安装。',
  },
  /** A copy signed with another key than the releases: Android refuses every update over it. */
  foreign: {
    body: "此 Maglev 由第三方构建，无法自行更新。从 GitHub 安装官方版本后即可使用更新功能。",
    button: '打开 GitHub',
    devBuild: "这是调试构建，无法自行更新。",
  },
  report: {
    title: '报告问题',
    subtitle: '打开 GitHub',
  },
} as const;
// endregion updates

// region self-updating lists
export const listsCopy = {
  autoUpdate: '自动更新列表',
  checkNow: '立即检查',
  checking: '正在检查',
  adList: {
    title: '过滤列表',
    updated: (when: string) => `${when} 更新`,
  },
  sources: {
    title: '搜索来源与追踪器',
    updated: (when: string) => `${when} 更新`,
    /** After a check that found the list current or applied a new one. */
    checked: (when: string) => `${when} 已检查`,
    builtIn: '内置',
  },
  /** Short results shown in the row value. */
  values: {
    upToDate: '已是最新',
    updated: '已更新',
    updatedSources: (n: number | string) => `已更新。${n} 个来源有变化`,
    failed: "无法检查，请重试。",
  },
  /** Sentences shown under a row. */
  hints: {
    autoUpdateSubtitle: '过滤列表、搜索来源与追踪器，每天一次。',
    rejected: "列表未通过 Maglev 的检查，未应用此次更新。",
    blocked: '当前网络设置阻止了此下载。',
    noBrowser: "此手机无法打开内置浏览器，因此不会使用广告过滤列表。",
  },
  providers: {
    turnedOff: '已被 Maglev 关闭',
    turnedOffWithNote: (note: string) => `已被 Maglev 关闭。${note}`,
  },
  browser: {
    upToDate: '拦截列表已是最新。',
  },
} as const;
// endregion self-updating lists

// region browser find and text size
export const findCopy = {
  menuRow: '页内查找',
  placeholder: '页内查找',
  noMatches: '没有匹配结果',
  count: (n: number | string, total: number | string) => `${n}/${total}`,
  matchLabel: (n: number | string, total: number | string) => `第 ${n} / ${total} 个匹配`,
  previous: '上一个匹配',
  next: '下一个匹配',
  close: '关闭查找',
} as const;

export const textSizeCopy = {
  menuRow: '文字大小',
  title: '文字大小',
  settingsLabel: '文字大小',
  value: (percent: number | string) => `${percent}%`,
  smaller: '缩小文字',
  larger: '放大文字',
  reset: '重置',
} as const;
// endregion browser find and text size

// region long names: a transfer's whole name on its detail screen and above the selection bar
export const longNameCopy = {
  more: '展开',
  less: '收起',
} as const;
// endregion long names

// region star prompt
export const starCopy = {
  title: '喜欢 Maglev 吗？',
  body: 'GitHub 上的一颗星帮别人找到它。',
  star: '在 GitHub 上标星',
  notNow: '暂不',
  never: "不再询问",
} as const;
// endregion star prompt

// region subtitle settings. Strings shared with the sheet live in utils/subtitles/copy.ts.
export const subtitleSettingsCopy = {
  languages: {
    title: '语言',
    caption: '优先使用列表中的第一项。留空则跟随手机设置。',
    yours: '你的语言',
    all: '所有语言',
    search: '搜索语言',
    followsPhone: '跟随你手机，直到你选择语言。',
    noMatchTitle: '未找到语言',
    noMatch: (query: string) => `没有语言匹配 “${query}”。`,
    moveUp: (name: string) => `上移 ${name}`,
    moveDown: (name: string) => `下移 ${name}`,
    remove: (name: string) => `移除 ${name}`,
  },
  hearing: {
    title: '听障字幕',
    caption: '同时描述声音的字幕。都显示时排在其他字幕旁。',
  },
  sources: {
    title: '字幕来源',
    pageTitle: '字幕来源',
    caption: '你点按找字幕时，Maglev 询问你开启的来源。',
    empty: '还没有来源',
    emptyBody: '来源随应用和列表更新到来。',
    on: (n: number) => `已开启 · ${n}`,
    off: '关闭',
    nothingOnTitle: '未启用任何来源',
    nothingOn: '请在下方启用一个来源。',
    footer: "Maglev 不托管字幕，字幕来自第三方网站。",
    listLine: (when: string) => `来源列表：${when}`,
    toggle: (name: string) => `字幕用 ${name}`,
    matchesBy: '查找字幕',
    spokenLanguages: '语言',
    website: '网站',
  },
  account: {
    title: 'OpenSubtitles 账号',
    subtitle: '登录以提高每日限额',
  },
  opensubtitles: {
    addTitle: '添加 OpenSubtitles',
    addSubtitle: '需要免费的 API 密钥',
    title: 'OpenSubtitles',
    pageTitle: 'OpenSubtitles',
    enableTitle: '使用 OpenSubtitles',
    enableSubtitle: '按文件指纹与标题搜索',
    enableNeedKey: '先在下面添加 API 密钥',
    keySection: 'API 密钥',
    keyHelp: '在 opensubtitles.com 的 API Consumers 下创建免费密钥。存于安全存储。',
    testAndSave: '测试并保存密钥',
    recheck: '重新检查',
    removeKey: '移除密钥',
    testing: '正在测试',
    accountSection: '账号',
    modeKeyOnly: '仅密钥 · 每天 5 次',
    modeAccount: '免费账号 · 每天 20 次',
    anonNote: '未登录时，每天可下载 5 次。',
    passwordNote: '密码仅用于登录并换取有效期 24 小时的访问凭证，不会保存。',
    signIn: '登录',
    signingIn: '登录中',
    signOut: '退出登录',
    quotaSection: "今日剩余额度",
    useForAutoTitle: '用于自动字幕',
    useForAutoSubtitle: '精确匹配下载至每日上限。',
    privacyCaption:
      '搜索会向 OpenSubtitles 发送文件名，以及已下载视频的 64 KB 文件指纹。手动输入名称时只发送名称。',
    banners: {
      rejectedTitle: "OpenSubtitles 拒绝了此密钥",
      rejectedBody: '再次粘贴，或在 opensubtitles.com 创建新的 consumer key。',
      badCredentialsTitle: "无法登录",
      badCredentialsBody: '检查你的 OpenSubtitles 用户名和密码再试。',
      exhaustedTitle: "今日 OpenSubtitles 下载额度已用完",
      exhaustedBody: (time: string) => `${time} 更多。不下载也能搜索。`,
      offlineTitle: "无法连接 OpenSubtitles",
      offlineBody: '检查连接后再测试。',
      tokenExpiredTitle: 'OpenSubtitles 登录已失效',
      tokenExpiredBody: '重新登录以使用每天 20 次下载。',
      saveFailedTitle: "无法在此手机上保存密钥",
      saveFailedBody: '请重试。',
    },
    sheet: {
      rejectedTitle: "OpenSubtitles 拒绝了此密钥",
      quotaUsedUp: (time: string) => `OpenSubtitles 下载额度已用完，将于 ${time} 恢复`,
      openSettings: '打开设置',
      quotaLeft: (remaining: number, limit: number) => `OpenSubtitles · 今天还剩 ${remaining} / ${limit}`,
    },
  },
} as const;
// endregion subtitle settings

// region new-feature highlight
export const highlightCopy = {
  notNow: '暂不',
  allNotes: '全部更新日志',
  footer: '可在设置 → 更新中关闭这些',
  settingTitle: '更新后显示新功能',
  settingSubtitle: '大版本更新后显示一张简短的介绍卡片。',
} as const;
// endregion new-feature highlight

// region network advanced
/** app/settings/network.tsx, app/settings/network-advanced.tsx, components/settings/NetworkRestartBanner.tsx, utils/networkStatus.ts */
export const networkAdvancedCopy = {
  rowTitle: '高级',
  rowSubtitle: '端口、加密、代理、Peer 发现和已屏蔽的地址。',
  pageTitle: '高级网络',
  restartTitle: '重启下载器以应用这些更改',
  restartAction: '重启',
  restarting: '正在重启…',
  restarted: '下载器已重启。',
  restartFailed: "无法重启下载器，请重试。",
  noFile: '尚未选择文件',
  unreadable: "无法读取拦截列表",
  rules: (count: number) => (count === 1 ? '1 条规则' : `${toName(count)} 条规则`),
  // Peer connection encryption. Each choice says what it costs; the note is true for all three.
  encryptionTitle: '加密节点连接',
  encryptionPrefer: '尽可能',
  encryptionPreferDetail: '对方支持加密时才会加密。未加密的连接仍可能被发现。',
  encryptionRequire: '始终',
  encryptionRequireDetail: "跳过不支持加密的 Peer。部分 Torrent 可能找不到可连接的 Peer。",
  encryptionOff: '关闭',
  encryptionOffDetail: "始终不加密。部分 Peer 将无法连接。",
  encryptionCaption: '让种子流量更难被运营商识别。',
  encryptionNote: "这不会对 Peer 隐藏你的下载内容或地址。要隐藏这些信息，请使用 VPN。",
} as const;
// endregion network advanced

// region boost
/** components/settings/BoostCard.tsx, components/transfers/BoostStrip.tsx, components/transfers/DownloadStats.tsx. The notification's words live in Kotlin. */
export const networkCopy = {
  boost: {
    header: '加速模式',
    title: '加速模式',
    subtitle: 'Wi-Fi 与移动数据一起用，下载更快。',
    caption: '会消耗更多电量。达到你设置的上限、处于漫游状态或连接 VPN 时会停止。',
    limitLabel: '移动数据限制',
    noLimit: '无限制',
    limitRange: '在 50 MB 到 1 TB 之间选择。',
    limitAmountLabel: '移动数据限额',
    limitUnitLabel: (unit: string) => `单位：${unit}。点按更改。`,
    periodLabel: '统计流量',
    perDay: '每天',
    perMonth: '每月',
    monthStartTitle: '每月计量的开始日',
    monthStartSheetTitle: '每月计量的开始日',
    monthStartSheetBody: '套餐续期的日期，可填 1 到 31。',
    monthStartInvalid: '输入 1 到 31 的整数。',
    chargingTitle: '仅在充电时',
    chargingSubtitle: '手机未在充电时加速模式暂停。',
    usedDay: '今日用量',
    usedMonth: '本月用量',
    reset: '重置计数',
    disabledVpnOnly: "开启仅通过 VPN 下载时，无法使用加速模式。",
    disabledProxy: "配置代理时无法使用加速模式。",
    disabledWifiOnly: "开启仅 Wi-Fi 时无法使用加速模式。",
    sheetTitle: '开启加速模式？',
    sheetBody: '加速模式运行时消耗你的移动流量与更多电量。设了限额会在限额停、漫游时停、开 VPN 时停。',
    sheetNote: '有些站点只走一条连接，它们保持 Wi-Fi。',
    sheetConfirm: '开启',
    sheetCancel: '取消',
    stripOn: '加速模式已开启',
    stripStarting: '加速模式正在启动',
    stripWaiting: '正在等待移动数据',
    stripUnavailable: "移动数据不可用",
    stripUnavailableLine: '为加速模式开启移动数据。',
    stripMobileFailing: "移动数据无法连接服务器",
    stripMobileFailingLine: '继续使用 Wi-Fi，加速模式会继续尝试连接。',
    stripPaused: '加速模式已暂停',
    stripLimitDay: (size: string) => `今日 ${size} 流量额度已用完，继续使用 Wi-Fi。`,
    stripLimitMonth: (size: string) => `本月 ${size} 流量额度已用完，继续使用 Wi-Fi。`,
    stripVpn: '开启 VPN 时加速模式关闭',
    stripVpnLine: '你的 VPN 保持地址隐藏。',
    stripRoaming: '漫游时加速模式关闭',
    stripHot: '手机发烫。凉下来后加速模式恢复。',
    stripBatterySaver: '省电模式已开启。',
    stripCharging: '加速模式仅在充电时运行。',
    stripDataSaver: '加速模式已关闭',
    stripDataSaverLine: 'Maglev 的流量节省已开启。',
    stop: '停止',
    changeLimit: '更换限制',
    openSettings: '打开设置',
    onMobileData: '使用移动数据',
    connectionsOnMobile: (n: number) => `移动数据 ${n} 项`,
    oneConnection: '此站点只用一条连接，所以保持 Wi-Fi。',
  },
} as const;
// endregion boost

/** The browser's ⋮ page menu: icon-row labels and the Site settings row. */
export const pageMenuCopy = {
  forward: '前进',
  /** The icon row's Files: opens the found-files list, with the count once something is found. */
  files: (n: number) => (n > 0 ? `文件 · ${n}` : '文件'),
  /** The icon row's switch for "Blocking on this site", lit while it is on. */
  blockAds: '拦截广告',
  reload: '重新加载',
  stop: '停止',
  bookmark: '书签',
  share: '分享',
  desktopSite: '桌面版网站',
  siteSettings: '站点设置',
  browserSettings: '浏览器设置',
  closeBrowser: '关闭浏览器',
  adsBlocked: '开启拦截',
  adsAllowed: '关闭拦截',
  /** "Reload without blocking": this visit only. */
  reloadWithout: '不拦截重新加载',
  reloadWithoutLine: '此页面看起来坏了时用。',
  reloadWith: '带拦截重新加载',
  reloadWithLine: '本次访问已关闭拦截。',
  /** The note at the bottom of an exempt page. */
  visitOff: '本次访问已关闭拦截',
  visitOn: '重新开启',
  popupsSummary: (mode: 'Ask' | 'Allow' | 'Block') => `Pop-ups: ${mode}`,
  blockedHere: (n: number | string) => `此页拦截 ${n} 项`,
} as const;

/** The Site settings sheet: opens from the ⋮ menu and from the padlock in the address bar. */
export const siteSheetCopy = {
  title: '站点设置',
  secure: '安全连接',
  notSecure: '不安全',
  adsSection: '广告与追踪器',
  adsToggle: '此站点的拦截',
  adsOff: '关闭。此页面加载广告与追踪器。',
  popupsSection: '弹窗与跳转',
  blockedOnPage: (n: number | string) => `此页拦截 ${n} 项`,
  ask: '询问',
  allow: '允许',
  block: '拦截',
  askHint: '弹窗打开前卡片会询问。',
  allowHint: '此站点的弹窗在新标签页打开。',
  blockHint: '此站点的弹窗永不打开。',
  redirectToggle: '拦截自动跳转',
  redirectHint: '阻止此站点自己把你带到别的站点。',
  redirectBlocked: '跳转已拦截',
  redirectChoices: '被拦截的跳转',
  redirectUnavailable: '无法再次打开',
  redirectFrom: (host: string) => `来自 ${host}`,
  redirectOpenOnce: '仅一次',
  redirectApp: '其他应用',
  clear: '清除此站点数据',
  padlockLabel: '站点设置',
} as const;

/**
 * The browser's blocked page: a filter list blocks the whole address (a scam site, a tracking redirect), or the first
 * filter engine never came. What was stopped, why in one plain sentence, and two ways out.
 */
export const blockedPageCopy = {
  siteTitle: 'Maglev 已拦截此站点',
  linkTitle: 'Maglev 已拦截此链接',
  /** Lists of trackers: the page is a tracking link on the way somewhere else. */
  trackerBody: (host: string, list: string) => `此链接经过 ${host}，它在 ${list} 中，一份跟踪你的站点列表。`,
  scamBody: (host: string, list: string) => `${host} is on ${list}, a list of sites known for scams and malware.`,
  adBody: (host: string, list: string) => `${host} 在 ${list} 中，一份广告与追踪器地址列表。`,
  unknownBody: (host: string) => `${host} 在你的某个过滤列表中。`,
  openOnce: "确认可信后，可选择仅此次打开。",
  goBack: '返回',
  openAnyway: '仍然打开',
  couldntStartTitle: "无法启动拦截",
  couldntStartBody: "广告拦截未能就绪，Maglev 已停止打开此网页。",
  tryAgain: '重试',
} as const;

/** The browser's own page for a load that failed. A title that says what happened, one line on what to do, Try again. */
export const loadErrorCopy = {
  notFound: { title: "找不到此网站", body: '请检查网址是否拼写正确后重试。' },
  redirectNotFound: { title: "找不到链接的目标页面", body: '网站跳转到了不存在的地址。' },
  offline: { title: '网络未连接', body: '请检查 Wi-Fi 或移动数据后重试。' },
  timeout: { title: '网站响应超时', body: '网站可能暂时不可用或响应缓慢，请稍后重试。' },
  refused: { title: "无法连接此网站", body: "网站拒绝了连接，可能暂时不可用。" },
  other: { title: "无法打开此网页", body: '页面加载中断，请重试。' },
  tryAgain: '重试',
  goBack: '返回',
} as const;

/** Detail screens: when a download was added and when it finished. Unknown times hide their row. */
export const timeRowsCopy = {
  started: '开始时间',
  finished: '已完成',
} as const;

/** Search: the Custom size sheet under the size slider. */
export const customSizeCopy = {
  button: '自定义大小',
  title: '自定义大小',
  subtitle: '未知大小的文件始终显示。',
  smallest: '最小',
  largest: '最大',
  noMinimum: '无下限',
  noMaximum: '无上限',
  clearSmallest: '清除最小的',
  clearLargest: '清除最大的',
  smallestUnit: '最小单位',
  largestUnit: '最大单位',
  apply: '应用',
  cancel: '取消',
  removeChip: '移除大小筛选',
  errors: {
    bad: '输入一个数字，例如 1.5',
    over: "不能超过 1024 TB",
    zero: '上限必须大于 0',
    order: '最小值必须小于最大值',
  },
} as const;

/** Playlists: the Choose videos screen, its result list and the lines on Transfers. */
export const PLAYLIST_COPY = {
  title: '选择视频',
  reading: '正在读取播放列表…',
  readFailedTitle: "无法读取播放列表",
  tryAgain: '重试',
  /** On a finished playlist: runs only the videos that failed again, in the same list. */
  tryAgainFailed: (n: number) => `重试 ${n} 个失败项`,
  back: '返回',
  picked: (n: number, total: number) => `已选 ${n} / ${total}`,
  showingFirst: (shown: number, total: number) => `显示前 ${shown} / ${total}`,
  selectAll: '全选',
  clear: '清除',
  pickRange: '选择一个范围',
  rangeTitle: '选择一个范围',
  from: '来源',
  to: '至',
  pickThese: '选择这些',
  rangeHelper: "在已选内容的基础上继续选择。",
  rangeError: (total: number) => `用 1 到 ${total} 的数字，从起始开始。`,
  loadMore: '再加载 100 条',
  loadingMore: '正在加载…',
  qualityLabel: '统一清晰度',
  qualities: { best: '最高', '720p': '720p', '480p': '480p', audio: '仅音频' },
  unavailable: "无法下载",
  pickAtLeastOne: '至少选择一个视频',
  download: (n: number) => `下载 ${n} 个${n === 1 ? 'video' : 'videos'}`,
  /** One add takes this many videos (the engine keeps the same cap), so a long playlist goes in several adds. */
  addLimit: 500,
  /** Shown under the picks when more than `addLimit` are picked: the first ones go in, the rest wait for another add. */
  capNote: (limit: number, picked: number) =>
    `一次最多添加 ${limit.toLocaleString('en-US')} 个，你选了 ${picked.toLocaleString('en-US')} 个。之后请重新选择剩余的视频。`,
  starting: '正在开始…',
  startFailed: "无法开始此列表，请重试。",
  /** A queue that is running: `at` is the video being added. */
  adding: (at: number, total: number) => `正在添加 ${at} / ${total}…`,
  stopAdding: '停止添加',
  stopping: '正在停止…',
  resultsTitle: '结果',
  done: '完成',
  gone: "此列表已不存在。",
  results: {
    added: '已添加',
    duplicate: '已在 Maglev 中',
    timeout: '耗时过长',
    no_space: '未添加：存储空间已满',
    stopped: '未添加：你已停止',
    /** An entry that never ran because the list stopped itself. The queue card's line is `signInCopy.queueListStoppedLine`. */
    listStopped: '列表已停止',
    waiting: '等待中',
    reading: '正在读取…',
    adding: '正在添加…',
  },
  /**
   * The line on Transfers and the top of the result list once a queue has ended. `added` is only what this queue added;
   * `already` is what was in Maglev before, said apart so adding the same list again never reads as new downloads.
   */
  summary: {
    done: (added: number, total: number, notAdded: number, already = 0) =>
      `已添加 ${added}/${total} 项。${already > 0 ? ` ${already} already in Maglev.` : ''}${notAdded > 0 ? ` ${notAdded} couldn't be downloaded.` : ''}`,
    full: (added: number, total: number, already = 0) =>
      `存储空间已满。已添加 ${added}/${total} 项。${already > 0 ? ` ${already} already in Maglev.` : ''}`,
    stopped: (added: number, total: number, already = 0) =>
      `已停止。已添加 ${added}/${total} 项。${already > 0 ? ` ${already} already in Maglev.` : ''}`,
  },
  showDetails: '显示详情',
  dismiss: '关闭',
  openJob: '打开',
  jobWaiting: '等待开始…',
  jobReading: '正在读取视频…',
  jobAdding: '正在添加到 Maglev',
  jobFailedTitle: "无法添加视频",
  /** On a job's banner while it waits, reads or adds: stops it. */
  cancelJob: '取消',
} as const;

/** The same screen on a music site's album or set: songs, not videos. Only the words that name the items differ. */
const PLAYLIST_SONGS_COPY = {
  ...PLAYLIST_COPY,
  title: '选择歌曲',
  reading: '正在读取列表…',
  readFailedTitle: "无法读取此列表",
  pickAtLeastOne: '请至少选择一首歌曲',  download: (n: number) => `下载 ${n} 首${n === 1 ? 'song' : 'songs'}`,
  capNote: (limit: number, picked: number) =>
    `一次最多添加 ${limit.toLocaleString('en-US')} 首，你选了 ${picked.toLocaleString('en-US')} 首。之后请重新选择剩余的歌曲。`,
} as const;

/** The Choose videos words for a video list, or the song words for a music list. */
export function playlistCopy(music: boolean): typeof PLAYLIST_COPY | typeof PLAYLIST_SONGS_COPY {
  return music ? PLAYLIST_SONGS_COPY : PLAYLIST_COPY;
}

// region sign-in
/**
 * Sign-in for video sites: every word a screen shows about it. Built from codes only (never an engine message or a
 * code string); the card's and the notifications' copy is `share/QuickShareText.kt`, mirrored in
 * `quickShareCopy.video.errorTitles`. `{site}` in the spec is the `site` argument, `{n}` a count.
 */
export const signInCopy = {
  needsTitle: '此视频需要你的账号',
  needsTitleShort: '需要登录账号',
  needsBody: (site: string) => `${site} 只向已登录的人显示此视频。`,
  signInTo: (site: string) => `登录 ${site}`,
  signInToCaption: "将打开 Maglev 浏览器。完成后请回到这里。",
  tryWithAccount: '使用我的账号重试',
  signedInTo: (site: string) => `已登录 ${site}`,
  anotherAccount: '使用其他账号登录',
  otherWays: '使用 Cookie 文件',
  otherWaysCaption: "用于无法在此登录的网站",
  askNextTime: (site: string) => `下次自动使用你在 ${site} 的账号？`,
  yes: '是',
  no: '否',
  ytRisk: '使用你的账号大量下载，可能导致 YouTube 限制或封禁你的账号。',
  optionsRow: '你的账号',
  optionsDontUse: "不使用",
  optionsUse: '用我的账号',
  checkingAgain: '正在重新检查视频…',
  tabBar: '已登录？回到视频',
  tabNotPrivate: "此标签页使用普通浏览模式以保留登录状态。现有无痕标签页继续保持无痕。",
  privateSignInTitle: '已开启无痕浏览',
  privateSignInBody: '在这部手机上，登录状态仅保留到你离开浏览器为止。',
  openSettings: '打开设置',
  close: '关闭',
  tryAgain: '重试',
  openCookiesFile: '打开 Cookie 文件',
  queueUseAccount: (n: number) => `这些 ${n} 个视频用我的账号`,
  queueNextTime: (site: string) => `下次也在 ${site} 使用`,
  queueTryWithAccount: '用我的账号试试这些',
  queueListStopped: '列表已停止',
  queueListStoppedLine: (reason: string) => `列表已停止。${reason}`,
  queueNeedAccount: (n: number) => `${n} 项需要你的账号`,
  queueRetryFailed: "无法重新运行这些任务。",
  queueStopAccount: '停止使用我的账号',
  /** Why a queue stopped itself, by the code that stopped it (`VideoQueue.listStoppedBy`). */
  listStoppedReasons: {
    SITE_RATE_LIMITED: 'YouTube 正在限制你的账号，最多一小时。',
    SIGN_IN_PRIVATE: '隐私浏览已开启。',
    SIGN_IN_FILE_UNREADABLE: '再次导入你的 Cookies 文件。',
    SIGN_IN_BROWSER_UNSUPPORTED: "在此手机上，Maglev 浏览器无法共享登录状态。",
  },
  listStoppedRateLimited: (site?: string | null) =>
    site && site !== 'youtube.com'
      ? `${site} 暂时限制了你的账号或连接。`
      : 'YouTube 正在限制你的账号，最多一小时。',
  listStoppedNotSignedIn: (site: string) => `Maglev 尚未登录 ${site}。`,
  settingsRow: '使用你账号的站点',
  settingsRowNone: '暂无',
  settingsRowMore: (site: string, n: number) => `${site} 及其他 ${n} 项`,
  pageIntro:
    '仅在视频需要登录时使用，且只用于对应的网站。下载器会取得一份登录信息副本，用完后删除。',
  /** The status word of a site's row (`SignInStatusWord`). */
  status: {
    signedIn: 'Signed in',
    notSignedIn: 'Not signed in',
    signedInHere: 'Signed in here',
    notSignedInYet: 'Not signed in yet',
    file: 'Uses your cookies file',
    private: 'Turn off private browsing to use it',
  },
  addSite: '添加站点',
  siteField: '网站',
  add: '添加',
  siteBad: "Maglev 无法在此网站使用你的账号，请输入类似 youtube.com 的网址。",
  stopUsing: '停止使用我的账号',
  removeTitle: (site: string) => `停止使用你在 ${site} 的账号？`,
  removeKeep: '保持登录',
  removeSignOut: '同时退出登录',
  /** Screen readers hear what each short button does to the account. */
  removeKeepLabel: '停止使用账号，保留登录状态',
  removeSignOutLabel: '停止使用账号并退出登录',
  cancel: '取消',
  removeSignOutCaption: (site: string) => `同时退出 Maglev 浏览器中 ${site} 的登录。`,
  removeSignOutCaptionGoogle: "同时退出 Maglev 浏览器中的 YouTube 和 Google（包括 Gmail）账号。",
  otherIntro:
    "如果网站不允许在 Maglev 浏览器中登录，可使用 Cookie 文件导入电脑上的登录状态。",
  otherStep1: '在电脑上用 Chrome 或 Firefox 登录该站点。',
  otherStep2: '使用浏览器扩展导出 cookies.txt 文件。',
  otherStep3: '把文件发到手机，在此点按导入。',
  importRow: '导入 Cookies 文件',
  importCaption: 'Maglev 在本机加密保存它，从不备份。',
  fileRow: 'Cookies 文件',
  /** `list` is up to three sites joined with commas and "and", then "and {n} more"; `date` is the short date (2 Dec). */
  fileCovers: (list: string, date: string) => `覆盖 ${list}。导入于 ${date}。`,
  fileUnreadable: '重新导入 Cookie 文件',
  imported: (n: number) => `已导入 ${n} 个${n === 1 ? 'site' : 'sites'}的 Cookie。`,
  /** The inline line under Import, by the code Kotlin answered. */
  importErrors: {
    COOKIES_FILE_UNREADABLE: "Maglev 无法打开此文件。",
    COOKIES_FILE_TOO_BIG: '该文件作为 Cookies 文件太大。',
    COOKIES_FILE_JSON: '这是 JSON 格式的 cookies 文件。请改为导出 cookies.txt（Netscape 格式）。',
    COOKIES_FILE_NOT_NETSCAPE: "这不是有效的 cookies.txt 文件，请使用 Netscape 格式导出。",
    COOKIES_FILE_EMPTY: '该文件没有 Maglev 能用的 cookies。它们可能已过期。',
    /** The engine could not save a good file just now, or answered a code this screen doesn't know. */
    SAVE_FAILED: "Maglev 暂时无法保存，请重试。",
  },
  replace: '替换',
  removeFile: '移除',
  ytRotation:
    'YouTube 请在无痕窗口中登录，在同一标签页打开 youtube.com/robots.txt，导出后关闭窗口，否则 YouTube 可能使导出的登录状态失效。',
  privateOffTitle: '关闭隐私浏览？',
  privateOffBody:
    "这会退出 Maglev 浏览器中所有网站的登录。",
  privateOffYes: '关闭',
  privateOffNo: '保持开启',
  /** A title by code, for the screens (the card's shorter ones are `quickShareCopy.video.errorTitles`). */
  titles: {
    SITE_NEEDS_LOGIN: '此视频需要你的账号',
    SITE_SIGN_IN_REFUSED: "你的账号无法观看此内容",
    SITE_BLOCKED_WITH_SIGN_IN: 'YouTube 拒绝了请求',
    SITE_RATE_LIMITED: '当前待处理的视频过多',
    SIGN_IN_PRIVATE: '已开启无痕浏览',
    SIGN_IN_BROWSER_UNSUPPORTED: "无法使用 Maglev 浏览器",
    SIGN_IN_MISSING: '此视频需要你的账号',
    SIGN_IN_FILE_UNREADABLE: '重新导入 Cookie 文件',
    SIGN_IN_UNAVAILABLE: "无法使用你的账号",
  },
  notInCookiesFile: 'Cookie 文件中没有该站点的信息',
} as const;
// endregion sign-in

/**
 * The title of the error card when reading a video's options fails, by what went wrong: a slow site is not an
 * unusable link, and a missing video is not an outdated reader. Other codes get the general title.
 */
export function videoReadErrorTitle(code: string | null | undefined, post = false): string {
  switch (code) {
    case 'NETWORK':
      return "网络未连接";
    case 'READ_TIMEOUT':
      return '网站响应超时';
    case 'SITE_UNAVAILABLE':
      return "此视频不可用";
    case 'SITE_NEEDS_LOGIN':
      return signInCopy.needsTitle;
    case 'SITE_SIGN_IN_REFUSED':
    case 'SITE_BLOCKED_WITH_SIGN_IN':
    case 'SITE_RATE_LIMITED':
    case 'SIGN_IN_PRIVATE':
    case 'SIGN_IN_BROWSER_UNSUPPORTED':
    case 'SIGN_IN_FILE_UNREADABLE':
    case 'SIGN_IN_UNAVAILABLE':
      return signInCopy.titles[code];
    case 'SIGN_IN_MISSING':
      return signInCopy.needsTitle;
    case 'SITE_PROTECTED':
      return "Maglev 无法保存此视频";
    case 'SITE_UPCOMING':
    case 'STREAM_LIVE':
      return "此视频尚未就绪";
    case 'SITE_NO_VIDEO':
      return '此处没有视频';
    case 'SITE_SNAPCHAT_DOWN':
      return snapchatCopy.downTitle;
    case 'SITE_SNAPCHAT_STORY':
      return snapchatCopy.storyTitle;
    case 'SITE_NO_FORMAT':
    case 'SITE_STREAM_ONLY':
    case 'SITE_NOT_SUPPORTED':
      return "Maglev 暂时无法保存此内容";
    case 'VIDEO_SITES_OUTDATED':
    case 'OUTDATED':
      return '视频支持需要更新';
    case 'VIDEO_SITES_UNAVAILABLE':
      return "视频网站功能不可用";
    case 'SITE_JS_ENGINE_FAILED':
      return "无法在此手机上解析 YouTube";
    case 'SITE_BLOCKS_READER':
      return '此网站正在阻止 Maglev 访问';
    case 'LAN_ADDRESS':
      return empty.addDownload.badLink.title;
    default:
      // A photo post is not a video: the general title names the post instead.
      return post ? "无法读取此帖子" : "无法读取此视频";
  }
}

/** Giving a link download a new link: the row, the Change link sheet, the choice and the browser's hand-off (`specs/link-downloads`). */
export const RELINK = {
  rowTitle: '链接',
  change: 'Change',
  copy: 'Copy',
  slowHint: 'Slow? Try another link.',
  sheetTitle: '更换链接',
  pausedWhile: 'Paused while you change the link',
  currentLink: 'Current link',
  copyLink: 'Copy link',
  newLink: 'New link',
  checking: 'Checking the link…',
  use: 'Use this link',
  openSettings: 'Open settings',
  fromPage: 'Find it on the page',
  fieldLabel: '粘贴同一文件的新链接',
  pasteLabel: '粘贴',
  notALink: "That isn't a link.",
  clipboardEmpty: 'Your clipboard is empty.',
  /** The browser's banner while it waits: a short title beside Cancel, and the download's name in the line under it. */
  waitingTitle: '点击需要的文件',
  waitingBody: (name: string) => `Maglev will use its link for ${name}.`,
  /** Short enough to sit beside Cancel; screen readers hear the whole sentence (useForThisLabel). */
  useForThis: 'Use this link',
  useForThisLabel: '此下载使用此链接',
  heldWifi: 'Waits until Wi-Fi only allows downloads.',
  heldOffline: 'Waits until you are back online.',
  heldVpn: 'Waits until VPN only allows downloads.',
  updated: 'Link updated.',
  /** A pasted link the site refused, after the download's own page gave a fresh one. */
  refusedReadPage: 'That link was refused. Got a fresh link from the page instead.',
  keepOld: 'Keep the old link',
  startOver: 'Start over with this link',
  choiceBody: '保留旧链接，或用此链接从零开始。重新开始会删除此下载至今的内容。',
  differentFile: 'That link is a different file.',
  failed: "Couldn't use that link.",
  blocked: "Maglev can't check a link while your Wi-Fi-only or VPN setting blocks downloads. Try again on Wi-Fi, or change it in Settings.",
} as const;

/** Settings › Video sites: "When you share a link", the first card on the page. */
export const videoSitesCopy = {
  shareAction: {
    label: '你分享链接时',
    card: '显示卡片',
    download: '立即下载',
    captionCard: '选择画质或点按「下载」。',
    captionDownload: '使用下方设置。播放列表仍会打开下载卡片。',
    captionAsk: '视频画质设为「每次询问」，因此仍会打开下载卡片。',
    captionNoNotifications: '开启通知前，仍会打开下载卡片。',
    turnOnNotifications: '开启通知',
  },
  embedInVideo: {
    title: '将附加内容保存到视频中',
    caption: '封面、章节和字幕。',
  },
  playlist: {
    folders: '为播放列表创建独立文件夹',
    foldersSubtitle: '也支持专辑。',
    numbering: '按播放列表顺序为文件编号',
    numberingSubtitle: '示例：01 - 标题',
  },
} as const;

/** Needs your choice when a bigger file with the same name is already in the torrent's folder. Adding it there would cut that file short. */
export const longerFileCopy = {
  title: '这里已有同名文件，且比这个大。',
  body: "Maglev 没有动它，里面的东西不会丢。为此下载选别的文件夹。",
} as const;

/**
 * The sheets for files that are already in the folder: a torrent's files from another app, files that were there and
 * don't match, files Maglev can't use, and the file-link and video versions. One idea per sheet: a short title, at most
 * one line, short buttons that say what happens, anything more behind Details. No "provider", "hash", "piece" or "SAF".
 */
export const existingFilesCopy = {
  // The card's lead for the first minute after files that were already there were counted.
  readyLead: (ready: number, toGo: number) => `${ready} 个就绪 · 还差 ${toGo}`,
  filesHere: {
    title: (n: number) => (n === 1 ? '这里已有 1 个文件' : `这里已有 ${n} 个文件`),
    // Both sentences stay true whoever saved the files: nothing differing is ever changed without asking.
    detailsContinue: '另一个应用保存了它们。Android 会询问你为 Maglev 打开此文件夹。不同的文件未经询问绝不被改动。',
    detailsNoAccess: "这些文件由其他应用保存，Maglev 无法打开。使用新文件夹可保留原文件。",
    // The picker gave a folder that doesn't hold the torrent's folder: it opens again, and this says which to pick.
    pickFolder: (name: string) => `选 ${name}。`,
    // Continue couldn't start the copy at all.
    failed: "无法开始检查这些文件，请重试。",
  },
  differ: {
    title: (n: number) => (n === 1 ? '有 1 个文件不一致' : `有 ${n} 个文件不一致`),
    more: (n: number) => `及其他 ${n} 项`,
    // Another app made the file again while Maglev swapped its copy in, so Maglev's copy was saved under a new name.
    keptAside: (names: string) => `Maglev 的副本已另存为 ${names}`,
  },
  cantUse: {
    title: "无法使用这些文件",
    space: (more: string) => `空间不足 · 还差 ${more}`,
    access: '无法访问此文件夹',
    removed: '存储设备已移除',
  },
  buttons: {
    continue: '继续',
    newFolder: '新建文件夹',
    notNow: '暂不',
    skip: '跳过',
    replace: '替换',
    keep: '保留文件',
    again: '重新下载',
    startOver: '重新开始',
  },
  checking: {
    title: '正在检查文件',
    bar: (done: string, total: string) => `已检查 ${done} / ${total}`,
    notHere: (n: number) => (n === 1 ? '1 个文件' : `${n} 个文件`),
    ready: '就绪',
    different: '内容不同',
    checking: '正在检查',
    waiting: '等待中',
    toDownload: '不在此处',
    cancel: '取消',
  },
} as const;

/** Audio defaults (Settings › Video sites) and the Audio section of Download options. Codec names stay; nothing else is jargon. */
export const audioCopy = {
  qualityLabel: '音频质量',
  qualityCaption: '没有时选择低于且最接近该画质的选项。',
  qualities: {
    best: '最高',
    '160': '最高 160 kbps',
    '128': '最高 128 kbps',
    '96': '最高 96 kbps',
    '64': '最高 64 kbps',
    smallest: '最小',
  },
  formatLabel: '音频格式',
  formatCaption: "原始格式会保留网站提供的文件。M4A 和 MP3 兼容大多数播放器。",
  formats: { best: '最佳画质', original: '原始格式', opus: 'Opus', m4a: 'M4A', mp3: 'MP3' },
  mp3Label: 'MP3 比特率',
  mp3Caption: '高于原始质量只会增大文件，不会改善音质。',
  lyricsLabel: '歌词',
  lyricsCaption: '保存歌曲时一并保存歌词。',
  /** The second line under the Lyrics toggle: exactly what leaves the phone (see LyricsStaging.kt). */
  lyricsSent: '如果网站没有提供这些信息或响应太慢，会根据标题、艺人、专辑和时长在线查找。私密视频不会查找。',
  mp3Rates: { variable: '可变比特率', '320': '320 kbps', '256': '256 kbps', '192': '192 kbps', '128': '128 kbps', '96': '96 kbps' },
  /** Download options: the section titles above the ladder, the format chips and the MP3 chips. */
  soundQuality: '音质',
  format: '格式',
  mp3Bitrate: 'MP3 比特率',
  /** The lead of a Transfers row while the sound is being converted. */
  makingMp3: '正在制作 MP3…',
  makingOpus: '正在制作 Opus 文件…',
  /** The MP3 is set above what the site's sound has, so it only gets bigger. */
  mp3Above: (kbps: number) => `高于源（${kbps} kbps）：只会更大，不会更好`,
} as const;

/** Download notifications: the menu row that gives one download its own notification, and Stop Maglev (the row in Settings and in the Transfers menu, and its confirmation). */
export const notificationsCopy = {
  downloadsTitle: '下载通知样式',
  summaryTitle: '一份摘要',
  summaryBody: '用一条通知和一个进度条显示所有下载。',
  eachTitle: '每个下载一份',
  eachBody: '每项都有自己的进度条，可单独暂停或取消。最多 5 项。',
  bigTitle: '大下载的专属通知',
  bigBody: '超过 1 GB 的下载有专属通知。',
  followTitle: '在通知中显示',
  followBody: "完成前始终显示独立通知。",
  stopTitle: '停止 Maglev',
  stopBody: '停止所有下载并关闭 Maglev。',
  stopConfirmTitle: '停止 Maglev？',
  stopConfirmBody: '下载保持停止，直到你再打开 Maglev。',
  stopConfirmAction: '停止',
  stopFailed: "无法停止 Maglev，请重试。",
  stopRetry: '重试',
} as const;

/**
 * Sample words for the drawn notification previews in Settings → Notifications. They copy the real lines built in
 * modules/maglev-engine/android/src/main/java/com/maglev/engine/service/DownloadNoticeText.kt (severalTitle,
 * everyOwnTitle, oneText, EACH_HAS_OWN, and the PAUSE, CANCEL, PAUSE_ALL and STOP_MAGLEV labels). Names and numbers
 * are made up, never live data. With several downloads the real summary has no text line: its expanded view lists
 * one "name · percent" row per file, so the preview does the same.
 */
export const notificationPreviewCopy = {
  summaryTitle: '4 项正在下载 · 12.4 MB/s · 约剩 4 分钟',
  bigSummaryTitle: '2 项正在下载 · 9.1 MB/s · 约剩 3 分钟',
  files: [
    { file: '假日视频.mp4', pct: 72, text: '72% · 5.2 MB/s' },
    { file: 'Album.zip', pct: 41, text: '41% · 3.9 MB/s' },
    { file: 'Linux.iso', pct: 18, text: '18% · 3.3 MB/s' },
    { file: '播客.mp3', pct: 9, text: '9% · 1.2 MB/s' },
  ],
  pauseAll: '全部暂停',
  stopMaglev: '停止 Maglev',
  previewLabel: '通知效果预览',
  pause: '暂停',
  cancel: '取消',
  appName: 'Maglev',
  spokenSummary: '在一条通知中显示全部下载。',
  spokenSummaryBig: '在一条通知中显示全部下载，并为大型下载显示独立通知。',
  spokenEach: '每个下载显示独立通知和进度条。',
} as const;

/** Asked when an "Open Feeds" button is used while the Feeds tab is turned off. */
export const feedsTabOffCopy = {
  title: '订阅已关闭',
  body: '显示订阅标签页，即可查看和添加订阅源。',
  show: '显示订阅标签页',
  notNow: '暂不',
} as const;

/**
 * The queue: links added with "Add to queue" wait on Transfers, under "Not started", until Start all or their own
 * Start. "Queued" already means waiting for a free slot, so it is never used for this. The share popup has its own
 * words in `quickShareCopy`.
 */
export const queueCopy = {
  addToQueue: '加入队列',
  added: '已加入队列',
  view: '查看',
  /** The row's own status line, the same words as the group header above it. */
  rowStatus: '未开始',
  groupTitle: (n: number) => `未开始 · ${n}`,
  startAll: '全部开始',
  startAllLabel: (n: number) => (n === 1 ? '开始这 1 个尚未开始的下载' : `开始全部 ${n} 个尚未开始的下载`),
  /** Said when Start all could not start any row. */
  startAllFailed: "无法开始这些任务，请重试。",
  /** Said when Start all left some rows: `held` ones wait for free space and start by themselves once there is room. */
  startAllPartly: (started: number, held: number, failed: number) =>
    [started > 0 ? `Started ${started}.` : '', held > 0 ? `${held} ${held === 1 ? 'waits' : 'wait'} for free space.` : '', failed > 0 ? `Couldn't start ${failed}.` : ''].filter(Boolean).join(' '),
};

/** The header menu on the Transfers tab. */
export const transfersMenuCopy = {
  title: '更多',
  pauseAll: '全部暂停',
  pauseAllBody: '暂停所有正在运行的下载。',
  resumeAll: '全部继续',
  resumeAllBody: '继续所有已暂停的下载。',
  select: '选择…',
  selectBody: '选择多个下载以暂停、继续或移除。',
  clearFinished: '清除已完成项…',
  clearFinishedBody: '从列表中移除已完成的下载。',
  clearFinishedNone: '暂无已完成的下载。',
  /** Beside Clear finished on the Done filter. */
  finishedCount: (n: number) => `${n} 项已完成`,
  openFolder: '打开下载文件夹',
  openFolderBody: '在文件管理器中查看下载。',
  openFolderFailed: "无法打开下载文件夹，请在文件管理器的下载目录中查看。",
  /** Shown while a message on the message bar is hidden: puts every hidden one back. */
  showHidden: (n: number) => `显示已隐藏的消息（${n}）`,
  showHiddenBody: '重新显示你隐藏的消息。',
} as const;

// ---------------------------------------------------------------------------------------------
// small touches (#531): refresh, copied, link recognised
// ---------------------------------------------------------------------------------------------
/** Pull to refresh: the word above the track while pulling, and the one word beside the still train while it works. */
export const refreshCopy = {
  pull: '下拉刷新',
  release: '松开刷新',
  checking: '正在检查',
  accessibilityAction: '刷新',
  /** Spoken by the screen reader when a refresh starts and when it has finished. */
  refreshing: '正在刷新',
  refreshed: '已刷新',
  failed: "无法刷新，请重试。",
};

/** A torrent whose downloaded files were deleted outside Maglev: the card says how many are gone, never "Done". */
export const filesMissingCopy = {
  /** The card's status line. A count of 0 means the engine hasn't counted yet. */
  lead: (n: number): string => (n === 1 ? '文件缺失' : n > 1 ? `缺少 ${n} 个文件` : '文件缺失'),
  /** The card's button: it opens the torrent's page, where the choice (download them again, or pick a folder) is. */
  action: '修复文件',
  /** Under Fix problems → Recheck files, while files are missing: a recheck downloads them again. */
  recheckHint: '将重新下载缺失的文件',
};

/** Said to screen readers when a copy button turns into a check (nothing is shown as a toast). */
export const copiedCopy = {
  link: '链接已复制',
  code: (word: string) => `${word} copied`,
};

/** The line under the Add a link field: what Maglev recognised, before the person taps anything. */
export const recognisedCopy = {
  line: (what: string) => `Recognized: ${what}`,
  /** A video page: "YouTube video". Posts and songs are named by the site's own word. */
  video: (site: string) => `${site} 视频`,
  post: (site: string) => `${site} 帖子`,
  song: (site: string) => `${site} 歌曲`,
  /** A cloud share link Maglev downloads as a file: "Google Drive file", "MediaFire folder". */
  share: (site: string, folder: boolean) => `${site} ${folder ? 'folder' : 'file'}`,
  songs: (site: string) => `${site} 专辑或播放列表`,
  /** A music site's artist page, which lists the artist's songs. */
  artist: (site: string) => `${site} 艺术家`,
  /** A music site's featured page, a playlist the site curates. */
  featured: (site: string) => `${site} 播放列表`,
  /** Any other address. */
  other: (host: string) => `指向 ${host}`,
};

/** A .torrent link tapped in the browser opens Add torrent; this is the way to still keep the file itself. */
export const torrentLinkCopy = {
  opening: '正在打开种子…',
  saveFile: '保存 .torrent 文件',
  saved: '已保存 .torrent 文件到传输。',
  alreadySaved: '该 .torrent 文件已在传输中。',
  saveFailed: "无法保存 .torrent 文件。",
};

/**
 * A file already in the folder when a link or video is added (the sheet on the download's page). One idea per sheet:
 * a short title, one line, buttons that say what happens. No file-system words.
 */
export const existingFile = {
  /** The card's status line, and its one button. */
  status: 'Already here · choose',
  choose: 'Choose',
  /** Keep file on a file Maglev can't open adds nothing to Transfers; this says so. */
  keptNotice: 'Kept the file already there.',
  failed: "Couldn't do that. Try again.",
  notNow: 'Not now',
  finished: {
    titleChecked: 'Already downloaded',
    titleUnchecked: 'Same name already here',
    keep: 'Keep file',
    again: 'Download again',
    /** What the check found, in the closed Details row. */
    detailsLink: 'Same size as the link, and samples of it match. Download again saves a copy under a new name.',
    detailsVideo: 'Same length and picture size as this video. Download again saves a copy under a new name.',
    detailsOther: "Another app saved it, so Maglev can't check it. Download again saves a copy under a new name.",
    detailsOwn: "Maglev couldn't check it. Download again saves a copy under a new name.",
  },
  part: {
    title: '此分卷已存在',
    continue: 'Continue',
    startOver: 'Start over',
    picture: 'Picture',
    sound: 'Sound',
    whole: 'Downloaded',
    /** A stream track counts whole parts, not bytes. */
    parts: (done: number, total: number) => `${done} of ${total} ${total === 1 ? 'part' : 'parts'}`,
    details: 'Maglev saved this part earlier. Start over deletes it and downloads again.',
    // Another downloader's shorter file of the same name: Continue takes it over once the folder is allowed.
    detailsOther: 'Another app saved it. Android will ask you to open this folder for Maglev. Start over saves a copy under a new name.',
  },
  details: 'Details',
  percent: (n: number) => `${n}%`,
  height: (h: number) => `${h}p`,
};

/** The message bar above Transfers: one line for what is not one download (see handbook/designs/message-bar.md). */
export const messageBarCopy = {
  notices: {
    /** After a swipe hid one message: its Undo brings back only that one. */
    hidden: '消息已隐藏。',
    /** Once, for someone who had blocked the old Problems channel: where those notices went. */
    needsYou: "无法添加视频或链接时，现在会发送通知。",
    undoFailed: "无法移除刚添加的链接，请重试。",
    /** Undo was tapped after the batch's window ended (or on a list that can't be undone): nothing to try again. */
    undoEnded: '撤销时间已过，已添加的链接会保留。',
    /** A batch or playlist where everything went in: the one toast it gets. */
    added: (n: number, batch: boolean) => {
      const noun = batch ? 'link' : 'video';
      return n === 1 ? `已添加 1 个${noun}。` : `已添加全部 ${n} 个${noun}。`;
    },
  },
  undo: '撤销',
  tryAgain: '重试',
  openSettings: '打开设置',
  /** A batch's or playlist's line while it is being added (the folded bar's words when it leads). One link has no count. */
  adding: (done: number, total: number, noun: 'links' | 'videos' | null) =>
    total === 1 ? `正在添加 1 个${noun === 'videos' ? 'video' : 'link'}` : `正在添加 ${done}/${total}${noun ? ` ${noun}` : ''}`,
  /**
   * What a screen reader hears when links being added start to lead the bar: the batch's size and not how many are in
   * yet, so it is said once per batch, and a new batch leading says it again.
   */
  addingAnnounce: (total: number, noun: 'links' | 'videos') =>
    total === 1 ? (noun === 'videos' ? '正在添加 1 个视频' : '正在添加 1 个链接') : `正在添加 ${total} 个${noun}`,
  /** What a screen reader hears when Boost leads the bar, the same for every Boost state: its details are in the open bar. */
  boostAnnounce: '加速',
  /** The muted count after the lead's words: how many more items the bar holds. */
  more: (n: number) => `+${n}`,
  /** The bar's line while the train docks. */
  arrived: (n: number, batch: boolean) => {
    const noun = batch ? 'link' : 'video';
    return n === 1 ? `已添加 1 项${noun}` : `已添加全部 ${n} 个${noun}`;
  },
  lowSpace: '空间不足',
  copiedLink: '已复制的链接',
  label: (n: number, line: string) => `消息栏，${n} 条${n === 1 ? 'item' : 'items'}。${line}`,
  openHint: '显示详情。',
  foldHint: '隐藏详情。',
  /** The screen reader's action on one open message, and the spoken name of its Hide button. */
  hideOne: '隐藏此消息',
  /** The button on an open message that hides it without a swipe. */
  hide: '隐藏',
  /** The screen reader's action on the folded bar: it hides the message its line names. */
  hideLead: '隐藏消息栏中的此消息',
  /** The same action while the train plays: it ends the arrival's line ("All 8 links added"). */
  hideArrival: (line: string) => `隐藏“${line}”`,
} as const;

/** Rows in the Transfers list for links and videos that aren't transfers yet. */
export const workRowCopy = {
  links: '链接',
  remove: '移除',
  paused: '已暂停',
  resume: '继续',
  freeSpace: '释放空间',
  update: '更新',
  openHint: '打开详情。',
} as const;

/** Folders in a torrent's file list: rows, the bar over them and the sort sheet. See handbook/designs/folder-view.md. */
export const folderViewCopy = {
  files: (n: number) => `${n} ${n === 1 ? 'file' : 'files'}`,
  filesOf: (k: number, n: number) => `${k}/${n} 个文件`,
  skipped: '已跳过',
  upTitle: '..',
  backToAll: '返回所有文件',
  backTo: (name: string) => `返回 ${name}`,
  upLabel: (to: string) => `返回上级文件夹 ${to}`,
  openFolder: '打开文件夹',
  folderWord: '文件夹',
  ticked: { all: '已全部勾选', some: (k: number, n: number) => `已勾选 ${k}/${n} 项`, none: '未勾选' },
  /** The torrent page says what is wanted, not what is ticked: a box there only means "selected" in selection mode. */
  wanted: { all: '全部参与下载', some: (k: number, n: number) => `下载 ${k}/${n} 项`, none: '已全部跳过' },
  selection: { all: '已选择', some: (k: number, n: number) => `已选 ${k}/${n} 项`, none: '未选择' },
  missing: (n: number) => `${n} 项缺失`,
  selectAllIn: (name: string) => `选择 ${name} 中的所有文件`,
  deselectAllIn: (name: string) => `取消选择 ${name} 中的所有文件`,
  tickFolder: (name: string) => `下载 ${name} 中的所有文件`,
  selectFolder: (name: string) => `选择 ${name} 中的所有文件`,
  search: '搜索文件',
  closeSearch: '关闭搜索',
  sort: '文件排序',
  sortTitle: '排序方式',
  ascending: '升序',
  descending: '降序',
  sortKeys: { name: 'Name', size: '大小', type: 'Type' },
  show: '显示',
  all: '全部',
  kinds: { video: '视频', audio: '音频', subtitles: '字幕', image: '图片', other: '其他' },
  /** What a folder row counts while one Show kind is on: "9 of 10 videos". */
  kindNouns: { video: '视频', audio: '音频文件', subtitles: '字幕文件', image: '图片', other: '其他文件' },
  matches: (n: number) => `${n} ${n === 1 ? 'match' : 'matches'}`,
  only: (kind: string) => `仅${kind}`,
  clear: '清除',
  clearLabel: '清除搜索与筛选',
  selectedOf: (a: string, b: string) => `已选 ${a}/${b} 项`,
  doneOf: (a: string, b: string) => `已完成 ${a}/${b} 项`,
  doneLine: (files: number, skipped: number) => (skipped > 0 ? `${files} 个文件 · 已跳过 ${skipped} 个` : `${files} 个文件`),
  doneFilesOf: (k: number, n: number, skipped: number) => `${k}/${n} 个文件${skipped > 0 ? ` · ${skipped} skipped` : ''}`,
  done: '完成',
} as const;

/**
 * "Test this download's connection" on a file the browser found. Pull request builds only: it shows whether a site that
 * refuses Maglev's downloader serves Android's own network stacks.
 */
export const connectionTest = {
  title: "测试此下载的连接",
  action: (name: string) => `Test this download's connection: ${name}`,
  running: 'Sending the same request four ways. This can take a minute.',
  host: (host: string) => `Host: ${host}`,
  phone: (api: number, proxy: boolean) => `Android API ${api} · ${proxy ? 'proxy on' : 'no proxy'}`,
  sent: (s: { cookie: boolean; referer: boolean; origin: boolean; userAgent: boolean }) =>
    `Sent: cookie ${s.cookie ? 'yes' : 'no'}, referer ${s.referer ? 'yes' : 'no'}, origin ${s.origin ? 'yes' : 'no'}, user agent ${s.userAgent ? 'yes' : 'no'}`,
  clients: {
    maglev_h1: "Maglev's downloader, HTTP/1.1",
    maglev_h2: "Maglev's downloader, HTTP/2",
    okhttp: 'OkHttp, HTTP/1.1',
    platform: "Android's HttpEngine",
  },
  blockPage: 'Cloudflare block page',
  refused: 'refused',
  redirect: (host: string) => `redirects to ${host}`,
  unsent: (names: string) => `not sent: ${names}`,
  skipped: (why: string) => `Skipped: ${why}`,
  noAnswer: (why: string) => (why ? `No answer: ${why}` : 'No answer'),
  failed: (why: string) => `The test didn't run: ${why}`,
  unavailable: "This build can't run the test",
  copy: 'Copy',
  copied: 'Copied the results',
  copyFailed: "Couldn't copy the results",
  again: 'Test again',
  back: 'Back to files',
  reportTitle: 'Maglev 连接测试',
} as const;
