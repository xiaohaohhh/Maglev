/**
 * Settings › Tips.
 * `focus` is the settings search id of the row to scroll to and highlight (utils/settingsIndex.ts, the same
 * mechanism a search result uses). A card whose feature is only on the video-sites branch carries `needs`.
 */
import type { PixelIconName } from '../components/PixelIcon';

export type TipTopicId = 'yours' | 'links' | 'browser' | 'finding' | 'subtitles' | 'downloads' | 'data' | 'phone';

export interface TipTopic {
  id: TipTopicId;
  name: string;
  icon: PixelIconName;
}

export interface TipAction {
  /** The button text. */
  label: string;
  /** Screen the button opens, or (with `steps`) the screen the steps sheet offers at its end. */
  route?: string;
  /** Settings search id of the row to scroll to on that screen. */
  focus?: string;
  /** Numbered steps shown in a sheet. A card with steps gets the outlined button. */
  steps?: string[];
  /** Label of the sheet's own button when a card has both steps and a route. */
  routeLabel?: string;
}

export interface Tip {
  id: string;
  topic: TipTopicId;
  title: string;
  body: string;
  where: string;
  action: TipAction;
  icon: PixelIconName;
  /** Hidden unless this feature exists in the build. */
  needs?: 'videoSites';
}

export const tipsCopy = {
  title: '使用技巧',
  rowValue: '操作指南',
  topicsTitle: '主题',
  steps: '操作步骤',
  pickTopic: '选择其他主题',
  prev: '上一条技巧',
  next: '下一条技巧',
  done: '完成',
  whereLabel: '功能位置',
  tipCount: (n: number) => (n === 1 ? '1 tip' : `${n} tips`),
  position: (i: number, n: number) => `${i} / ${n}`,
  endTitle: (topic: string) => `已看完“${topic}”`,
  endBody: (n: number, topic: string) => `Next up: ${n === 1 ? '1 tip' : `${n} tips`} on ${topic}.`,
  endNext: (topic: string) => `Next: ${topic}`,
  topicLabel: (name: string, n: number) => `Topic: ${name}, ${n === 1 ? '1 tip' : `${n} tips`}. Change topic`,
} as const;

export const TIP_TOPICS: readonly TipTopic[] = [
  { id: 'yours', name: 'Make it yours', icon: 'interface' },
  { id: 'links', name: 'Getting links in', icon: 'link' },
  { id: 'browser', name: 'Browser', icon: 'network' },
  { id: 'finding', name: 'Finding things', icon: 'search' },
  { id: 'subtitles', name: 'Subtitles', icon: 'subtitles' },
  { id: 'downloads', name: 'Downloads', icon: 'download' },
  { id: 'data', name: 'Data and battery', icon: 'bandwidth' },
  { id: 'phone', name: 'Around the phone', icon: 'bell' },
];

export const TIPS: readonly Tip[] = [
  // Make it yours
  { id: 'font', topic: 'yours', icon: 'text-size', title: '选择字体风格', body: '可选简洁、复古或等宽。复古风格让 Maglev 呈现像素外观。', where: 'Settings › Appearance › Font', action: { label: '更改字体', route: '/settings/interface', focus: 'appearance-font' } },
  { id: 'accent', topic: 'yours', icon: 'interface', title: '选择强调色', body: "Eight colors. Maglev's buttons and highlights take the one you pick.", where: 'Settings › Appearance › Accent', action: { label: '更改强调色', route: '/settings/interface', focus: 'appearance-accent' } },
  { id: 'app-icon', topic: 'yours', icon: 'file-app', title: '更换应用图标', body: '为主屏幕选择另一个图标。离开 Maglev 后生效。', where: 'Settings › Appearance › App icon', action: { label: '更换应用图标', route: '/settings/interface', focus: 'appearance-app-icon' } },
  { id: 'mode', topic: 'yours', icon: 'moon', title: '选择浅色、深色或跟随系统', body: 'System follows your phone. OLED and Dim keep Maglev dark.', where: 'Settings › Appearance › Mode', action: { label: '更改模式', route: '/settings/interface', focus: 'appearance-mode' } },
  { id: 'tabs', topic: 'yours', icon: 'grid', title: '选择标签页', body: '显示常用标签页，隐藏其他标签页，并拖动调整顺序。', where: 'Settings › Appearance › Tabs', action: { label: '更改标签页', route: '/settings/interface', focus: 'appearance-tabs' } },
  { id: 'density', topic: 'yours', icon: 'card-text', title: '紧凑或详细显示', body: '紧凑模式显示速度和剩余时间。详细模式还显示数据量、连接数和时间信息。', where: 'Settings › Appearance › Download page look', action: { label: '更改下载页样式', route: '/settings/interface', focus: 'appearance-transfer-details' } },
  { id: 'video-defaults', topic: 'yours', icon: 'file-video', needs: 'videoSites', title: '设置视频默认选项', body: '选择将视频链接保存为视频还是音频，并设置画质和音轨语言。视频卡片会采用这些选项。', where: 'Settings › Video sites › Save as', action: { label: '打开视频网站设置', route: '/settings/video-sites', focus: 'video-sites-type' } },
  { id: 'audio-defaults', topic: 'yours', icon: 'file-audio', needs: 'videoSites', title: '设置音频默认选项', body: '音质、音频格式和 MP3 比特率是视频卡片、下载选项和播放列表的初始选项。每个视频都可以单独调整。', where: 'Settings › Video sites › Audio quality', action: { label: '打开音质设置', route: '/settings/video-sites', focus: 'video-sites-audio-quality' } },

  // Getting links in
  { id: 'share', topic: 'links', icon: 'share', title: '将链接分享到 Maglev', body: '在任意应用中点击分享并选择 Maglev。下载卡片会浮在当前应用上方，无需切换应用。', where: 'Any app › Share › Maglev', action: { label: '查看步骤', steps: ['In any app, open the link and tap Share.', 'Pick Maglev in the share sheet.', 'Tap Download. You stay in that app.'] } },
  { id: 'text-menu', topic: 'links', icon: 'copy', title: '使用 Maglev 下载', body: '选中链接后，在文字菜单中选择“使用 Maglev 下载”，有时需要先点击 ⋮。', where: 'Any app › select a link › text menu', action: { label: '查看步骤', steps: ['Touch and hold a link to select it.', 'Tap Download with Maglev. If you don\'t see it, tap ⋮ first.', 'Tap Download in the sheet that opens.'] } },
  { id: 'clipboard', topic: 'links', icon: 'clipboard', title: 'Copy a link, Maglev offers it', body: '在任意应用中复制链接，再打开 Maglev，即可一键下载。读取链接时 Android 会显示剪贴板访问提示。', where: 'Settings › Adding and finishing › Ask about copied links', action: { label: '更改剪贴板设置', route: '/settings/downloads', focus: 'downloads-offer-links' } },
  { id: 'magnets', topic: 'links', icon: 'magnet', title: '磁力链接与种子文件', body: '在其他应用中点击磁力链接或 .torrent 文件，即可打开 Maglev 的添加种子页面，选择文件并点击添加。', where: 'Any app › tap a magnet or .torrent link', action: { label: '查看步骤', steps: ['Tap a magnet link on a web page.', 'Choose Maglev if your phone asks which app.', 'Check the files and tap Add.'] } },
  { id: 'video-sites', topic: 'links', icon: 'link', needs: 'videoSites', title: '下载 YouTube、X、Instagram 等网站的视频', body: 'Paste a link to a video page, or share it to Maglev. Maglev lists the qualities and you pick one. Some sites may fail.', where: 'Transfers › + › Type a link', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'quick-card', topic: 'links', icon: 'share', needs: 'videoSites', title: '分享后直接下载视频', body: '将视频链接分享到 Maglev，当前应用上方就会出现卡片。点击下载可使用默认画质，也可点击更多选项自行选择。', where: 'Any app › Share › Maglev', action: { label: '查看步骤', steps: ['In any app, open the video and tap Share.', 'Pick Maglev. A card opens over the app.', 'Tap Download, or tap More options to choose first.'] } },
  { id: 'any-site', topic: 'links', icon: 'search', needs: 'videoSites', title: 'A site Maglev does not list', body: 'Maglev can look for a video on almost any page. It stops after about 20 seconds. If there is no video, it offers to open the page in Maglev\'s browser.', where: 'Transfers › + › Type a link', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'multiple-links', topic: 'links', icon: 'queue', title: '一次添加多个链接', body: '粘贴链接列表或导入 .txt 文件。Maglev 会识别所有链接，勾选需要的链接即可一键添加。', where: 'Transfers › + › Add multiple links', action: { label: '查看步骤', steps: ['Tap + on Transfers.', 'Tap Add multiple links.', 'Paste your links, or tap Import a .txt file.', 'Tap Review, tick the ones you want and tap Add.'] } },
  { id: 'playlist', topic: 'links', icon: 'queue', needs: 'videoSites', title: '选择播放列表中的视频', body: '分享或粘贴播放列表链接，勾选需要的视频。Maglev 会在后台逐个添加，随时可点击停止添加。', where: 'Any app › Share › Maglev › Choose videos', action: { label: '查看步骤', steps: ['Share a playlist link to Maglev, or paste it.', 'Tap Choose videos.', 'Tick the videos you want and tap Download.', 'To stop early, tap Stop adding.'] } },
  { id: 'music-links', topic: 'links', icon: 'file-audio', needs: 'videoSites', title: '下载音乐网站的歌曲和专辑', body: 'Share or paste a song, album or playlist link from YouTube Music, SoundCloud, Bandcamp, Audiomack or JioSaavn. It saves as audio. For an album or playlist, tick the songs you want.', where: 'Any app › Share › Maglev', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'spotlight', topic: 'links', icon: 'file-video', needs: 'videoSites', title: 'Snapchat Spotlight 视频', body: '将 Spotlight 链接分享到 Maglev，即可像其他视频一样保存。', where: 'Snapchat › Share › Maglev', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'open-with', topic: 'links', icon: 'external', title: '在 Maglev 中打开网页链接', body: 'Choose Maglev when your phone asks which app should open a web link. Maglev opens the page in its browser and lists the videos and files on it.', where: 'Settings › Browser › General › Open links from other apps', action: { label: '打开设置', route: '/settings/browser-general', focus: 'browser-open-links' } },
  { id: 'firefox', topic: 'links', icon: 'external', title: '接收 Firefox 的下载', body: 'Firefox 及基于它的浏览器询问使用哪个应用管理下载时，可以将文件交给 Maglev。', where: 'Firefox › a file to download › the app list', action: { label: '查看步骤', steps: ['In Firefox, tap a link to a file.', 'When it asks which app should manage the download, pick Maglev.', 'Tap Download in the card that opens.'] } },

  // Browser
  { id: 'browser', topic: 'browser', icon: 'network', title: 'Maglev has a browser', body: '打开网页后，Maglev 会列出其中的视频和文件。', where: 'The Browser tab', action: { label: '打开浏览器', route: '/browse' } },
  { id: 'long-press', topic: 'browser', icon: 'file-video', title: '长按视频下载', body: '在网页中长按视频，即可下载视频或视频流。', where: 'Browser › any page with a video', action: { label: '查看步骤', steps: ['On a page, touch and hold the video.', 'Choose Download video from the menu.'] } },
  { id: 'header-swipe', topic: 'browser', icon: 'forward', title: '滑动顶部切换标签页', body: '左右滑动顶部栏可切换标签页，向下滑动可查看全部标签页。', where: 'Browser › swipe the header', action: { label: '查看步骤', steps: ['Swipe the header to the right for the previous tab.', 'Swipe left for the next one.', 'Swipe down to see all your tabs.'] } },
  { id: 'private', topic: 'browser', icon: 'lock', title: '无痕浏览', body: '不保留历史记录和已打开的标签页。离开时会清除访问网站的 Cookie 和网页缓存。网站存储和第三方 Cookie 可能仍会保留。', where: 'Settings › Browser › Privacy and site data', action: { label: '开启', route: '/settings/browser-privacy', focus: 'browser-private-browsing' } },
  { id: 'bookmarks', topic: 'browser', icon: 'bookmark', title: '书签', body: '在网页菜单中选择添加书签。书签会显示在起始页和地址输入建议中。', where: 'Browser › ⋮ page menu › Add bookmark', action: { label: '打开书签', route: '/browser-bookmarks' } },
  { id: 'dark-pages', topic: 'browser', icon: 'sun', title: '深色网页', body: 'Maglev 使用深色外观时，将仅支持浅色的网站转为深色。', where: 'Settings › Browser › General › Dark pages', action: { label: '打开深色网页设置', route: '/settings/browser-general', focus: 'browser-dark-pages' } },
  { id: 'ad-blocking', topic: 'browser', icon: 'shield', title: '自行决定是否拦截广告', body: '默认拦截广告和跟踪器。你也可以允许想支持的网站展示广告。', where: 'Settings › Browser › Ads and pop-ups', action: { label: '打开广告拦截', route: '/settings/browser-blocking', focus: 'browser-ad-blocking' } },
  { id: 'filter-lists', topic: 'browser', icon: 'filter', title: '选择过滤规则列表', body: 'Pick which lists of ads and trackers Maglev blocks. A list you turn on downloads at once.', where: 'Settings › Browser › Ads and pop-ups › Filter lists', action: { label: '打开过滤规则列表', route: '/settings/browser-blocking', focus: 'browser-block-lists' } },
  { id: 'cookie-notices', topic: 'browser', icon: 'close', title: '减少 Cookie 提示弹窗', body: '默认隐藏 Cookie 提示和“在应用中打开”横幅。如果网站无法正常使用，可关闭这类规则。', where: 'Settings › Browser › Filter lists › Annoyances', action: { label: '打开干扰内容设置', route: '/settings/browser-blocklists', focus: 'browser-group-annoyances' } },
  { id: 'site-blocking', topic: 'browser', icon: 'shield', title: '为单个网站关闭拦截', body: '如果拦截导致网站无法使用，可以将该网站放行，其他网站仍正常拦截。', where: 'Browser › ⋮ page menu › Site settings › Blocking on this site', action: { label: '查看步骤', steps: ['Open the site in the Browser and tap ⋮.', 'Tap Site settings.', 'Turn off Blocking on this site.'], route: '/settings/browser-blocking', focus: 'browser-allowed-ads', routeLabel: '打开允许的网站' } },
  { id: 'reload-without', topic: 'browser', icon: 'retry', title: '网页显示异常？', body: '尝试关闭拦截重新加载一次。下一个网页会恢复拦截。', where: 'Browser › ⋮ page menu › Reload without blocking', action: { label: '查看步骤', steps: ['Open the page in the Browser and tap ⋮.', 'Tap Reload without blocking.', 'Tap Turn it back on at the bottom of the page when you are done.'] } },
  { id: 'popups', topic: 'browser', icon: 'warning', title: '按网站管理弹窗', body: '网站弹窗会先征求你的意见。可在弹窗卡片中屏蔽网站或仅允许一次，操作后五秒内可以撤销。', where: 'Browser › padlock or ⋮ page menu › Site settings', action: { label: '打开拦截设置', route: '/settings/browser-blocking', focus: 'browser-popups-ask' } },
  { id: 'pull-reload', topic: 'browser', icon: 'retry', title: '下拉刷新', body: '在网页顶部向下拉动即可重新加载。', where: 'Browser › top of any page', action: { label: '查看步骤', steps: ['Open a page in the Browser.', 'Pull down from the top of the page.', 'Let go to reload it.'] } },
  { id: 'third-party-cookies', topic: 'browser', icon: 'shield', title: '拦截第三方 Cookie', body: '浏览时阻止其他网站设置 Cookie，减少跨站跟踪。', where: 'Settings › Browser › Privacy and site data', action: { label: '打开隐私设置', route: '/settings/browser-privacy', focus: 'browser-block-cookies' } },
  { id: 'https-first', topic: 'browser', icon: 'lock', title: 'Use https when possible', body: 'Opens the secure version of a site first, and falls back to http if it fails.', where: 'Settings › Browser › More', action: { label: '打开更多浏览器设置', route: '/settings/browser-more', focus: 'browser-https-first' } },
  { id: 'search-engine', topic: 'browser', icon: 'search', title: '添加自定义搜索引擎', body: '使用 SearXNG、Kagi 等网站搜索地址栏中输入的内容。', where: 'Settings › Browser › General › Add search engine', action: { label: '添加搜索引擎', route: '/settings/browser-general', focus: 'browser-add-search-engine' } },

  // Finding things
  { id: 'search', topic: 'finding', icon: 'search', title: '同时搜索多个来源', body: '搜索标签页会同时查询多个种子来源，并对结果排序。成人内容来源默认隐藏，开启后才会使用。', where: 'The Search tab', action: { label: '打开搜索', route: '/search' } },
  { id: 'watch', topic: 'finding', icon: 'alarm', title: '关注想找的资源', body: '关注搜索后，Maglev 会在后台检查，有新版本时通知你。', where: 'Search › Watch. Saved: Settings › Watches', action: { label: '打开关注', route: '/settings/watch' } },
  { id: 'feeds', topic: 'finding', icon: 'feeds', title: '自动下载新剧集', body: '添加订阅源和规则，新剧集就会自动下载。', where: 'The Feeds tab. Turn it on in Settings › Appearance › Tabs', action: { label: '打开订阅', route: '/feeds' } },
  { id: 'share-magnet', topic: 'finding', icon: 'share', title: '无需添加也能分享', body: '点击搜索结果，再点击分享或复制，即可分享磁力链接。', where: 'Search › tap a result', action: { label: '打开搜索', route: '/search' } },
  { id: 'jackett', topic: 'finding', icon: 'link', title: '连接 Jackett 或 Prowlarr', body: '已经在使用 Jackett 或 Prowlarr？连接后，它们的结果也会出现在搜索中。', where: 'Settings › Search sources', action: { label: '连接服务', route: '/settings/search-providers', focus: 'search-jackett' } },

  // Subtitles
  { id: 'subtitles', topic: 'subtitles', icon: 'subtitles', title: '一键获取字幕', body: '从免费来源查找字幕，默认已开启部分来源，无需账号。开启为新视频获取字幕后，Maglev 会在视频下载完成时自动查找。', where: 'Settings › Subtitles', action: { label: '打开字幕设置', route: '/settings/subtitles', focus: 'subtitles-sources' } },
  { id: 'season', topic: 'subtitles', icon: 'subtitles', title: '一次获取整季字幕', body: '每集单独显示一行。点击“为 N 项使用最佳匹配”，即可保存所有已匹配剧集的字幕。', where: 'Transfers › open the season › Subtitles', action: { label: '查看步骤', steps: ['Open the season in Transfers.', 'Tap Subtitles.', 'Tap Use the best match for N, where N is how many episodes have a match.'] } },
  { id: 'video-subtitles', topic: 'subtitles', icon: 'subtitles', needs: 'videoSites', title: '保存视频自带的字幕', body: '在下载选项中开启保存字幕，并选择语言。每种语言都会保存为视频旁的独立文件。', where: 'Video card › More options › Subtitles', action: { label: '查看步骤', steps: ['Share a video link and tap More options.', 'Turn on Save subtitles.', 'Pick the languages.', 'Tap Download.'] } },
  { id: 'opensubtitles', topic: 'subtitles', icon: 'subtitles', title: '添加 OpenSubtitles', body: 'Add a free key from opensubtitles.com and Maglev can search its library too. It matches a finished video by its contents, not only its name.', where: 'Settings › Subtitles › OpenSubtitles', action: { label: '打开 OpenSubtitles', route: '/settings/opensubtitles', focus: 'opensubtitles-enabled' } },

  // Downloads
  { id: 'swipe-row', topic: 'downloads', icon: 'forward', title: '滑动下载项', body: '右滑暂停或继续，左滑从列表中移除。文件会保留。', where: 'Settings › Appearance › Swipe to pause or remove', action: { label: '查看步骤', steps: ['Swipe a download to the right to pause or resume it.', 'Swipe to the left to take it off the list.'], route: '/settings/interface', focus: 'appearance-swipe-actions', routeLabel: '打开外观设置' } },
  { id: 'limit-one', topic: 'downloads', icon: 'speed-limit', title: '为单个下载限速', body: '在下载详情中为该任务设置独立的速度上限。', where: 'Transfers › open a download › ⋮ › Speed limit', action: { label: '打开传输', route: '/' } },
  { id: 'files', topic: 'downloads', icon: 'file', title: '选择种子中的文件', body: '只下载需要的文件，并选择优先下载哪些文件。', where: 'Transfers › open a torrent › Files', action: { label: '打开传输', route: '/' } },
  { id: 'play', topic: 'downloads', icon: 'play', title: '边下边播', body: '无需等待下载完成即可播放视频。适用于包含视频或音频文件的种子。', where: 'Transfers › open a torrent › Play', action: { label: '打开传输', route: '/' } },
  { id: 'filter-files', topic: 'downloads', icon: 'filter', title: '筛选种子中的文件', body: '在筛选文件框中输入部分名称，全选和全不选将仅作用于匹配的文件。种子包含多个文件时会显示此功能。', where: 'Add torrent, and a torrent\'s Files tab › Filter files', action: { label: '打开添加种子', route: '/add-torrent' } },
  { id: 'select-these', topic: 'downloads', icon: 'select', title: '批量修改文件', body: '在文件标签页中按名称筛选，再点击选择这些文件，即可对所有匹配文件设置优先、普通、跳过或移除。', where: 'Transfers › open a torrent › Files › Filter files › Select these', action: { label: '查看步骤', steps: ['Open a torrent in Transfers and tap Files.', 'Type part of a name in Filter files.', 'Tap Select these.', 'Choose First, Normal, Skip or Remove.'] } },
  { id: 'parts', topic: 'downloads', icon: 'pieces', title: '通过分段加速下载', body: '将链接分为多个部分同时下载，可自行选择分段数。', where: 'Settings › Adding and finishing › Parts per download', action: { label: '更改分段数', route: '/settings/downloads', focus: 'downloads-parts' } },
  { id: 'retry', topic: 'downloads', icon: 'retry', title: '自动重试', body: '网络不稳定或服务器繁忙导致下载失败时，会间隔一段时间自动重试。', where: 'Settings › Adding and finishing › Retry failed downloads', action: { label: '更改重试设置', route: '/settings/downloads', focus: 'downloads-retry' } },
  { id: 'move', topic: 'downloads', icon: 'move', title: '移动已完成的下载', body: "将种子文件移动到其他文件夹。", where: 'Transfers › open a torrent › ⋮ › Move to…', action: { label: '打开传输', route: '/' } },
  { id: 'change-link', topic: 'downloads', icon: 'link', title: '链接失效了？', body: '打开下载项，点击链接旁的更改。粘贴新链接，或使用在网页中查找。', where: 'Transfers › open a download › Link › Change', action: { label: '打开传输', route: '/' } },
  { id: 'debrid', topic: 'downloads', icon: 'cloud', title: '通过离线下载服务下载', body: '连接 TorBox、AllDebrid、Real-Debrid 或 Offcloud，添加种子时可选择直接下载或离线下载服务。需要对应服务的付费套餐。此功能处于实验阶段。', where: 'Settings › Debrid services', action: { label: '打开离线下载服务', route: '/settings/debrid', focus: 'debrid-services' } },
  { id: 'stream-mp4', topic: 'downloads', icon: 'file-video', title: '将视频流保存为 MP4', body: '视频流会保存为便于播放和分享的 MP4 文件，并保持原有画质。', where: 'Browser › Find videos › Download', action: { label: '打开浏览器', route: '/browse' } },
  { id: 'slow-link', topic: 'downloads', icon: 'link', title: '速度慢？换个链接试试', body: '下载缓慢或停滞 30 秒后，会提示更换链接。点击后可粘贴新链接，如果是同一个文件，已有进度会保留。', where: 'Transfers › a slow download › Slow? Try another link.', action: { label: '打开传输', route: '/' } },
  { id: 'save-audio', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '只保存声音', body: '在下载选项中选择音频，即可只保存视频的声音。音画合一的网站也支持。', where: 'Video card › More options › Audio', action: { label: '查看步骤', steps: ['Share a video link to Maglev.', 'Tap More options.', 'Pick Audio at the top.', 'Tap Download.'] } },
  { id: 'audio-format', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '选择音频格式', body: '默认使用最佳音质。原始格式保留网站提供的文件，Opus 兼顾体积和音质，M4A 和 MP3 兼容广泛。', where: 'Download options › Audio › Format', action: { label: '查看步骤', steps: ['Share a video link and tap More options.', 'Pick Audio.', 'Under Format, pick Best quality, Original, Opus, M4A or MP3.'], route: '/settings/video-sites', focus: 'video-sites-audio-format', routeLabel: '打开默认选项' } },
  { id: 'mp3', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '保存为 MP3', body: '选择 MP3 后，可选择可变比特率或 96 至 320 kbps。Maglev 会添加标题、艺术家和封面。超过音源的比特率只会增大文件体积，音质保持原样。', where: 'Download options › Audio › MP3 bitrate', action: { label: '打开 MP3 比特率设置', route: '/settings/video-sites', focus: 'video-sites-mp3-bitrate' } },
  { id: 'sort-by-type', topic: 'downloads', icon: 'sort', title: '按类型整理新下载', body: '新下载会保存到对应类型的文件夹，例如视频或音乐。已有文件保留在原位置。', where: 'Settings › Storage › Sort by type', action: { label: '打开存储设置', route: '/settings/storage', focus: 'storage-sort-by-type' } },
  { id: 'default-folder', topic: 'downloads', icon: 'folder', title: '恢复默认文件夹', body: '选择过其他下载文件夹？点击使用默认文件夹，即可恢复 Maglev 最初的下载位置。', where: 'Settings › Storage › Use default folder', action: { label: '打开存储设置', route: '/settings/storage', focus: 'storage-default' } },
  { id: 'sign-in', topic: 'downloads', icon: 'lock', needs: 'videoSites', title: '下载需要登录的视频', body: 'Maglev tells you when a video needs your account. Sign in to that site in Maglev\'s browser and try again. It uses your account for that site only. You can stop at any time.', where: 'Settings › Video sites › Sites that use your account', action: { label: '打开使用账号的网站', route: '/settings/video-sites', focus: 'video-sites-sign-in' } },
  { id: 'cookies-file', topic: 'downloads', icon: 'file-doc', needs: 'videoSites', title: '网站不允许登录？', body: '可通过 Cookie 文件导入电脑上的登录状态。Maglev 会在手机上加密保存，并排除在备份之外。', where: 'Settings › Video sites › Sites that use your account › Import a cookies file', action: { label: '查看步骤', steps: ['On a computer, sign in to the site in Chrome or Firefox.', 'Use a browser add-on that saves a "cookies.txt" file.', 'Send the file to your phone and tap Import here.'], route: '/settings/video-sites-sign-in', focus: 'video-sites-sign-in-other', routeLabel: '打开导入' } },
  { id: 'fresh-link', topic: 'downloads', icon: 'retry', needs: 'videoSites', title: '获取新链接', body: '网站拒绝视频链接时，Maglev 会尝试更新视频解析器或获取新链接后重试。此功能处于实验阶段，部分网站可能失败。', where: 'Transfers › the download marked "Video sites need an update" or "Link expired"', action: { label: '打开传输', route: '/' } },

  // Data and battery
  { id: 'wifi-only', topic: 'data', icon: 'wifi', title: '仅 Wi-Fi', body: 'Downloads pause on mobile data and continue on Wi-Fi.', where: 'Settings › Network › Wi-Fi only', action: { label: '打开网络设置', route: '/settings/network', focus: 'network-wifi-only' } },
  { id: 'boost', topic: 'data', icon: 'bandwidth', title: '加速模式：Wi-Fi 与移动数据', body: '同时使用 Wi-Fi 和移动数据加速下载，达到设定的移动数据上限后停止。如果套餐流量不限量，可关闭上限。此模式会增加耗电。', where: 'Settings › Speed and sharing › Boost mode', action: { label: '打开速度与分享', route: '/settings/speed', focus: 'speed-boost' } },
  { id: 'night', topic: 'data', icon: 'schedule', title: '夜间下载', body: '设置允许下载的时段，其余时间暂停下载。夜间预设为 01:00 至 07:00。', where: 'Settings › Scheduling › Only download at night', action: { label: '打开定时计划', route: '/settings/scheduling', focus: 'scheduling-night' } },
  { id: 'battery', topic: 'data', icon: 'power', title: '节省电量', body: '设置仅充电时下载，或电量不足时暂停。', where: 'Settings › Power', action: { label: '打开电源设置', route: '/settings/power', focus: 'power-charging-only' } },
  { id: 'vpn', topic: 'data', icon: 'lock', title: '仅通过 VPN 下载', body: '连接 VPN 后才开始下载。', where: 'Settings › Network › Only download over a VPN', action: { label: '打开网络设置', route: '/settings/network', focus: 'network-vpn-only' } },

  // Around the phone
  { id: 'quick-tile', topic: 'phone', icon: 'settings', title: '快捷设置磁贴', body: "在手机快捷设置中暂停或继续所有下载。", where: "Your phone's quick settings › Maglev tile", action: { label: '查看步骤', steps: ['Swipe down from the top of the screen to open quick settings.', 'Open the tile editor (usually a pencil or Edit button).', 'Drag the Maglev tile into the active tiles.'] } },
  { id: 'status-bar', topic: 'phone', icon: 'bell', title: '在状态栏查看进度', body: '无需打开 Maglev，即可了解下载进度。', where: 'Settings › Notifications › Live progress in status bar', action: { label: '打开通知设置', route: '/settings/notifications', focus: 'notifications-progress' } },
  { id: 'stats', topic: 'phone', icon: 'grid', title: '用城市呈现下载记录', body: '统计页面会根据下载记录绘制像素城市。在周或月视图中，每栋楼代表一天；在年视图中，每栋楼代表一周。', where: 'Settings › App › Stats', action: { label: '打开统计', route: '/stats' } },
  { id: 'backup', topic: 'phone', icon: 'upload', title: '备份设置', body: '将设置、书签、订阅、定时计划、种子和下载列表保存到一个文件中。备份不包含已下载文件、浏览历史、聊天记录和 API 密钥。', where: 'Settings › Backup and restore › Export backup', action: { label: '打开备份', route: '/settings/backup', focus: 'backup-export' } },
  { id: 'assistant', topic: 'phone', icon: 'assistant', title: '向助手提问', body: '助手可以搜索和推荐种子，由你点击添加。此功能处于实验阶段，默认关闭。需要自行提供 AI 服务商的密钥，部分服务商会收费。', where: 'Settings › Assistant', action: { label: '打开助手设置', route: '/settings/assistant', focus: 'assistant-enable' } },
  { id: 'updates', topic: 'phone', icon: 'download', title: '在 Maglev 内更新', body: 'Maglev 可以自动检查更新，仅在更新信息的签名验证通过后提供更新。也可随时手动检查。', where: 'Settings › Updates › Check automatically', action: { label: '打开更新', route: '/settings/updates', focus: 'updates-auto-check' } },
  { id: 'support', topic: 'phone', icon: 'heart', title: '支持 Maglev', body: '在此查看支持应用的方式。Maglev 免费且无广告。', where: 'Settings › About › Support Maglev', action: { label: '打开关于', route: '/settings/about', focus: 'about-support-maglev' } },
];
