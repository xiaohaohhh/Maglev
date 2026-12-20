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
  tipCount: (n: number) => `${n} 条技巧`,
  position: (i: number, n: number) => `${i} / ${n}`,
  endTitle: (topic: string) => `已看完“${topic}”`,
  endBody: (n: number, topic: string) => `接下来是“${topic}”的 ${n} 条技巧。`,
  endNext: (topic: string) => `下个主题：${topic}`,
  topicLabel: (name: string, n: number) => `主题：${name}，${n} 条技巧。更换主题`,
} as const;

export const TIP_TOPICS: readonly TipTopic[] = [
  { id: 'yours', name: '个性化', icon: 'interface' },
  { id: 'links', name: '添加链接', icon: 'link' },
  { id: 'browser', name: '浏览器', icon: 'network' },
  { id: 'finding', name: '查找资源', icon: 'search' },
  { id: 'subtitles', name: '字幕', icon: 'subtitles' },
  { id: 'downloads', name: '下载', icon: 'download' },
  { id: 'data', name: '流量与电量', icon: 'bandwidth' },
  { id: 'phone', name: '手机上的其他功能', icon: 'bell' },
];

export const TIPS: readonly Tip[] = [
  // Make it yours
  { id: 'font', topic: 'yours', icon: 'text-size', title: '选择字体风格', body: '可选简洁、复古或等宽。复古风格让 Maglev 呈现像素外观。', where: '设置 › 外观 › 字体', action: { label: '更改字体', route: '/settings/interface', focus: 'appearance-font' } },
  { id: 'accent', topic: 'yours', icon: 'interface', title: '选择强调色', body: '八种颜色可选，按钮和高亮内容会使用你选择的颜色。', where: '设置 › 外观 › 强调色', action: { label: '更改强调色', route: '/settings/interface', focus: 'appearance-accent' } },
  { id: 'app-icon', topic: 'yours', icon: 'file-app', title: '更换应用图标', body: '为主屏幕选择另一个图标。离开 Maglev 后生效。', where: '设置 › 外观 › 应用图标', action: { label: '更换应用图标', route: '/settings/interface', focus: 'appearance-app-icon' } },
  { id: 'mode', topic: 'yours', icon: 'moon', title: '选择浅色、深色或跟随系统', body: '跟随系统会使用手机的外观设置。OLED 和暗灰模式始终保持深色。', where: '设置 › 外观 › 模式', action: { label: '更改模式', route: '/settings/interface', focus: 'appearance-mode' } },
  { id: 'tabs', topic: 'yours', icon: 'grid', title: '选择标签页', body: '显示常用标签页，隐藏其他标签页，并拖动调整顺序。', where: '设置 › 外观 › 标签页', action: { label: '更改标签页', route: '/settings/interface', focus: 'appearance-tabs' } },
  { id: 'density', topic: 'yours', icon: 'card-text', title: '紧凑或详细显示', body: '紧凑模式显示速度和剩余时间。详细模式还显示数据量、连接数和时间信息。', where: '设置 › 外观 › 下载页样式', action: { label: '更改下载页样式', route: '/settings/interface', focus: 'appearance-transfer-details' } },
  { id: 'video-defaults', topic: 'yours', icon: 'file-video', needs: 'videoSites', title: '设置视频默认选项', body: '选择将视频链接保存为视频还是音频，并设置画质和音轨语言。视频卡片会采用这些选项。', where: '设置 › 视频网站 › 保存为', action: { label: '打开视频网站设置', route: '/settings/video-sites', focus: 'video-sites-type' } },
  { id: 'audio-defaults', topic: 'yours', icon: 'file-audio', needs: 'videoSites', title: '设置音频默认选项', body: '音质、音频格式和 MP3 比特率是视频卡片、下载选项和播放列表的初始选项。每个视频都可以单独调整。', where: '设置 › 视频网站 › 音质', action: { label: '打开音质设置', route: '/settings/video-sites', focus: 'video-sites-audio-quality' } },

  // Getting links in
  { id: 'share', topic: 'links', icon: 'share', title: '将链接分享到 Maglev', body: '在任意应用中点击分享并选择 Maglev。下载卡片会浮在当前应用上方，无需切换应用。', where: '任意应用 › 分享 › Maglev', action: { label: '查看步骤', steps: ['在任意应用中打开链接，点击分享。', '在分享面板中选择 Maglev。', '点击下载，继续留在原来的应用中。'] } },
  { id: 'text-menu', topic: 'links', icon: 'copy', title: '使用 Maglev 下载', body: '选中链接后，在文字菜单中选择“使用 Maglev 下载”，有时需要先点击 ⋮。', where: '任意应用 › 选中链接 › 文字菜单', action: { label: '查看步骤', steps: ['长按选中链接。', '点击“使用 Maglev 下载”。如果没有看到，先点击 ⋮。', '在弹出的面板中点击下载。'] } },
  { id: 'clipboard', topic: 'links', icon: 'clipboard', title: '复制链接后快捷下载', body: '在任意应用中复制链接，再打开 Maglev，即可一键下载。读取链接时 Android 会显示剪贴板访问提示。', where: '设置 › 添加与完成 › 提示下载已复制的链接', action: { label: '更改剪贴板设置', route: '/settings/downloads', focus: 'downloads-offer-links' } },
  { id: 'magnets', topic: 'links', icon: 'magnet', title: '磁力链接与种子文件', body: '在其他应用中点击磁力链接或 .torrent 文件，即可打开 Maglev 的添加种子页面，选择文件并点击添加。', where: '任意应用 › 点击磁力链接或 .torrent 链接', action: { label: '查看步骤', steps: ['点击网页上的磁力链接。', '如果手机询问打开方式，选择 Maglev。', '确认文件后点击添加。'] } },
  { id: 'video-sites', topic: 'links', icon: 'link', needs: 'videoSites', title: '下载 YouTube、X、Instagram 等网站的视频', body: '粘贴视频页面链接，或分享到 Maglev，再从列出的画质中选择。此功能处于实验阶段，部分网站可能无法使用。', where: '传输 › + › 输入链接', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'quick-card', topic: 'links', icon: 'share', needs: 'videoSites', title: '分享后直接下载视频', body: '将视频链接分享到 Maglev，当前应用上方就会出现卡片。点击下载可使用默认画质，也可点击更多选项自行选择。', where: '任意应用 › 分享 › Maglev', action: { label: '查看步骤', steps: ['在任意应用中打开视频，点击分享。', '选择 Maglev，应用上方会出现卡片。', '点击下载，或先点击更多选项进行选择。'] } },
  { id: 'any-site', topic: 'links', icon: 'search', needs: 'videoSites', title: '未列出的网站也可以尝试', body: 'Maglev 可以尝试查找几乎任意网页中的视频，约 20 秒后停止。如果未找到视频，会提供在内置浏览器中打开网页的选项。', where: '传输 › + › 输入链接', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'multiple-links', topic: 'links', icon: 'queue', title: '一次添加多个链接', body: '粘贴链接列表或导入 .txt 文件。Maglev 会识别所有链接，勾选需要的链接即可一键添加。', where: '传输 › + › 添加多个链接', action: { label: '查看步骤', steps: ['在传输页面点击 +。', '点击添加多个链接。', '粘贴链接，或点击导入 .txt 文件。', '点击预览，勾选需要的项目后点击添加。'] } },
  { id: 'playlist', topic: 'links', icon: 'queue', needs: 'videoSites', title: '选择播放列表中的视频', body: '分享或粘贴播放列表链接，勾选需要的视频。Maglev 会在后台逐个添加，随时可点击停止添加。', where: '任意应用 › 分享 › Maglev › 选择视频', action: { label: '查看步骤', steps: ['将播放列表链接分享到 Maglev，或直接粘贴。', '点击选择视频。', '勾选需要的视频后点击下载。', '如需提前停止，点击停止添加。'] } },
  { id: 'music-links', topic: 'links', icon: 'file-audio', needs: 'videoSites', title: '下载音乐网站的歌曲和专辑', body: '分享或粘贴 YouTube Music、SoundCloud 或 JioSaavn 的歌曲、专辑或播放列表链接，即可保存为音频。专辑和播放列表可以勾选需要的歌曲。', where: '任意应用 › 分享 › Maglev', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'spotlight', topic: 'links', icon: 'file-video', needs: 'videoSites', title: 'Snapchat Spotlight 视频', body: '将 Spotlight 链接分享到 Maglev，即可像其他视频一样保存。', where: 'Snapchat › 分享 › Maglev', action: { label: '输入链接', route: '/add-torrent' } },
  { id: 'open-with', topic: 'links', icon: 'external', title: '在 Maglev 中打开网页链接', body: '手机询问网页链接的打开方式时，选择 Maglev。内置浏览器会打开网页，并列出其中的视频和文件。', where: '设置 › 浏览器 › 常规 › 打开其他应用的链接', action: { label: '打开设置', route: '/settings/browser-general', focus: 'browser-open-links' } },
  { id: 'firefox', topic: 'links', icon: 'external', title: '接收 Firefox 的下载', body: 'Firefox 及基于它的浏览器询问使用哪个应用管理下载时，可以将文件交给 Maglev。', where: 'Firefox › 待下载文件 › 应用列表', action: { label: '查看步骤', steps: ['在 Firefox 中点击文件链接。', '询问使用哪个应用管理下载时，选择 Maglev。', '在弹出的卡片中点击下载。'] } },

  // Browser
  { id: 'browser', topic: 'browser', icon: 'network', title: '使用内置浏览器', body: '打开网页后，Maglev 会列出其中的视频和文件。', where: '浏览器标签页', action: { label: '打开浏览器', route: '/browse' } },
  { id: 'long-press', topic: 'browser', icon: 'file-video', title: '长按视频下载', body: '在网页中长按视频，即可下载视频或视频流。', where: '浏览器 › 含视频的网页', action: { label: '查看步骤', steps: ['在网页中长按视频。', '在菜单中选择下载视频。'] } },
  { id: 'header-swipe', topic: 'browser', icon: 'forward', title: '滑动顶部切换标签页', body: '左右滑动顶部栏可切换标签页，向下滑动可查看全部标签页。', where: '浏览器 › 滑动顶部栏', action: { label: '查看步骤', steps: ['在顶部栏向右滑动，切换到上一个标签页。', '向左滑动，切换到下一个。', '向下滑动，查看全部标签页。'] } },
  { id: 'private', topic: 'browser', icon: 'lock', title: '无痕浏览', body: '不保留历史记录和已打开的标签页。离开时会清除访问网站的 Cookie 和网页缓存。网站存储和第三方 Cookie 可能仍会保留。', where: '设置 › 浏览器 › 隐私与网站数据', action: { label: '开启', route: '/settings/browser-privacy', focus: 'browser-private-browsing' } },
  { id: 'bookmarks', topic: 'browser', icon: 'bookmark', title: '书签', body: '在网页菜单中选择添加书签。书签会显示在起始页和地址输入建议中。', where: '浏览器 › ⋮ 网页菜单 › 添加书签', action: { label: '打开书签', route: '/browser-bookmarks' } },
  { id: 'dark-pages', topic: 'browser', icon: 'sun', title: '深色网页', body: 'Maglev 使用深色外观时，将仅支持浅色的网站转为深色。', where: '设置 › 浏览器 › 常规 › 深色网页', action: { label: '打开深色网页设置', route: '/settings/browser-general', focus: 'browser-dark-pages' } },
  { id: 'ad-blocking', topic: 'browser', icon: 'shield', title: '自行决定是否拦截广告', body: '默认拦截广告和跟踪器。你也可以允许想支持的网站展示广告。', where: '设置 › 浏览器 › 广告与弹窗', action: { label: '打开广告拦截', route: '/settings/browser-blocking', focus: 'browser-ad-blocking' } },
  { id: 'filter-lists', topic: 'browser', icon: 'filter', title: '选择过滤规则列表', body: '选择用于拦截广告和跟踪器的规则列表。开启后会立即下载对应列表。', where: '设置 › 浏览器 › 广告与弹窗 › 过滤规则列表', action: { label: '打开过滤规则列表', route: '/settings/browser-blocking', focus: 'browser-block-lists' } },
  { id: 'cookie-notices', topic: 'browser', icon: 'close', title: '减少 Cookie 提示弹窗', body: '默认隐藏 Cookie 提示和“在应用中打开”横幅。如果网站无法正常使用，可关闭这类规则。', where: '设置 › 浏览器 › 过滤规则列表 › 干扰内容', action: { label: '打开干扰内容设置', route: '/settings/browser-blocklists', focus: 'browser-group-annoyances' } },
  { id: 'site-blocking', topic: 'browser', icon: 'shield', title: '为单个网站关闭拦截', body: '如果拦截导致网站无法使用，可以将该网站放行，其他网站仍正常拦截。', where: '浏览器 › ⋮ 网页菜单 › 网站设置 › 在此网站拦截', action: { label: '查看步骤', steps: ['在浏览器中打开网站，点击 ⋮。', '点击网站设置。', '关闭在此网站拦截。'], route: '/settings/browser-blocking', focus: 'browser-allowed-ads', routeLabel: '打开允许的网站' } },
  { id: 'reload-without', topic: 'browser', icon: 'retry', title: '网页显示异常？', body: '尝试关闭拦截重新加载一次。下一个网页会恢复拦截。', where: '浏览器 › ⋮ 网页菜单 › 不拦截并重新加载', action: { label: '查看步骤', steps: ['在浏览器中打开网页，点击 ⋮。', '点击不拦截并重新加载。', '使用完毕后，点击页面底部的重新开启。'] } },
  { id: 'popups', topic: 'browser', icon: 'warning', title: '按网站管理弹窗', body: '网站弹窗会先征求你的意见。可在弹窗卡片中屏蔽网站或仅允许一次，操作后五秒内可以撤销。', where: '浏览器 › 锁形图标或 ⋮ 网页菜单 › 网站设置', action: { label: '打开拦截设置', route: '/settings/browser-blocking', focus: 'browser-popups-ask' } },
  { id: 'pull-reload', topic: 'browser', icon: 'retry', title: '下拉刷新', body: '在网页顶部向下拉动即可重新加载。', where: '浏览器 › 任意网页顶部', action: { label: '查看步骤', steps: ['在浏览器中打开网页。', '从页面顶部向下拉动。', '松手即可重新加载。'] } },
  { id: 'third-party-cookies', topic: 'browser', icon: 'shield', title: '拦截第三方 Cookie', body: '浏览时阻止其他网站设置 Cookie，减少跨站跟踪。', where: '设置 › 浏览器 › 隐私与网站数据', action: { label: '打开隐私设置', route: '/settings/browser-privacy', focus: 'browser-block-cookies' } },
  { id: 'https-first', topic: 'browser', icon: 'lock', title: '优先尝试 HTTPS', body: '网站支持安全连接时，优先打开安全版本。', where: '设置 › 浏览器 › 更多', action: { label: '打开更多浏览器设置', route: '/settings/browser-more', focus: 'browser-https-first' } },
  { id: 'search-engine', topic: 'browser', icon: 'search', title: '添加自定义搜索引擎', body: '使用 SearXNG、Kagi 等网站搜索地址栏中输入的内容。', where: '设置 › 浏览器 › 常规 › 添加搜索引擎', action: { label: '添加搜索引擎', route: '/settings/browser-general', focus: 'browser-add-search-engine' } },

  // Finding things
  { id: 'search', topic: 'finding', icon: 'search', title: '同时搜索多个来源', body: '搜索标签页会同时查询多个种子来源，并对结果排序。成人内容来源默认隐藏，开启后才会使用。', where: '搜索标签页', action: { label: '打开搜索', route: '/search' } },
  { id: 'watch', topic: 'finding', icon: 'alarm', title: '关注想找的资源', body: '关注搜索后，Maglev 会在后台检查，有新版本时通知你。', where: '搜索 › 关注。已保存的关注位于设置 › 关注', action: { label: '打开关注', route: '/settings/watch' } },
  { id: 'feeds', topic: 'finding', icon: 'feeds', title: '自动下载新剧集', body: '添加订阅源和规则，新剧集就会自动下载。', where: '订阅标签页，可在设置 › 外观 › 标签页中开启', action: { label: '打开订阅', route: '/feeds' } },
  { id: 'share-magnet', topic: 'finding', icon: 'share', title: '无需添加也能分享', body: '点击搜索结果，再点击分享或复制，即可分享磁力链接。', where: '搜索 › 点击结果', action: { label: '打开搜索', route: '/search' } },
  { id: 'jackett', topic: 'finding', icon: 'link', title: '连接 Jackett 或 Prowlarr', body: '已经在使用 Jackett 或 Prowlarr？连接后，它们的结果也会出现在搜索中。', where: '设置 › 搜索来源', action: { label: '连接服务', route: '/settings/search-providers', focus: 'search-jackett' } },

  // Subtitles
  { id: 'subtitles', topic: 'subtitles', icon: 'subtitles', title: '一键获取字幕', body: '从免费来源查找字幕，默认已开启部分来源，无需账号。开启为新视频获取字幕后，Maglev 会在视频下载完成时自动查找。', where: '设置 › 字幕', action: { label: '打开字幕设置', route: '/settings/subtitles', focus: 'subtitles-sources' } },
  { id: 'season', topic: 'subtitles', icon: 'subtitles', title: '一次获取整季字幕', body: '每集单独显示一行。点击“为 N 项使用最佳匹配”，即可保存所有已匹配剧集的字幕。', where: '传输 › 打开整季资源 › 字幕', action: { label: '查看步骤', steps: ['在传输中打开整季资源。', '点击字幕。', '点击“为 N 项使用最佳匹配”，N 表示已找到匹配字幕的剧集数。'] } },
  { id: 'video-subtitles', topic: 'subtitles', icon: 'subtitles', needs: 'videoSites', title: '保存视频自带的字幕', body: '在下载选项中开启保存字幕，并选择语言。每种语言都会保存为视频旁的独立文件。', where: '视频卡片 › 更多选项 › 字幕', action: { label: '查看步骤', steps: ['分享视频链接，点击更多选项。', '开启保存字幕。', '选择语言。', '点击下载。'] } },
  { id: 'opensubtitles', topic: 'subtitles', icon: 'subtitles', title: '添加 OpenSubtitles', body: '填入 opensubtitles.com 提供的免费密钥，即可搜索其字幕库。对于已下载的视频，还能根据文件内容匹配字幕。', where: '设置 › 字幕 › OpenSubtitles', action: { label: '打开 OpenSubtitles', route: '/settings/opensubtitles', focus: 'opensubtitles-enabled' } },

  // Downloads
  { id: 'swipe-row', topic: 'downloads', icon: 'forward', title: '滑动下载项', body: '右滑暂停或继续，左滑从列表中移除。文件会保留。', where: '设置 › 外观 › 滑动暂停或移除', action: { label: '查看步骤', steps: ['向右滑动下载项，可暂停或继续。', '向左滑动，可将其移出列表。'], route: '/settings/interface', focus: 'appearance-swipe-actions', routeLabel: '打开外观设置' } },
  { id: 'limit-one', topic: 'downloads', icon: 'speed-limit', title: '为单个下载限速', body: '在下载详情中为该任务设置独立的速度上限。', where: '传输 › 打开下载项 › ⋮ › 速度限制', action: { label: '打开传输', route: '/' } },
  { id: 'files', topic: 'downloads', icon: 'file', title: '选择种子中的文件', body: '只下载需要的文件，并选择优先下载哪些文件。', where: '传输 › 打开种子 › 文件', action: { label: '打开传输', route: '/' } },
  { id: 'play', topic: 'downloads', icon: 'play', title: '边下边播', body: '无需等待下载完成即可播放视频。适用于包含视频或音频文件的种子。', where: '传输 › 打开种子 › 播放', action: { label: '打开传输', route: '/' } },
  { id: 'filter-files', topic: 'downloads', icon: 'filter', title: '筛选种子中的文件', body: '在筛选文件框中输入部分名称，全选和全不选将仅作用于匹配的文件。种子包含多个文件时会显示此功能。', where: '添加种子或种子的文件标签页 › 筛选文件', action: { label: '打开添加种子', route: '/add-torrent' } },
  { id: 'select-these', topic: 'downloads', icon: 'select', title: '批量修改文件', body: '在文件标签页中按名称筛选，再点击选择这些文件，即可对所有匹配文件设置优先、普通、跳过或移除。', where: '传输 › 打开种子 › 文件 › 筛选文件 › 选择这些文件', action: { label: '查看步骤', steps: ['在传输中打开种子，点击文件。', '在筛选文件中输入部分名称。', '点击选择这些文件。', '选择优先、普通、跳过或移除。'] } },
  { id: 'parts', topic: 'downloads', icon: 'pieces', title: '通过分段加速下载', body: '将链接分为多个部分同时下载，可自行选择分段数。', where: '设置 › 添加与完成 › 每个下载的分段数', action: { label: '更改分段数', route: '/settings/downloads', focus: 'downloads-parts' } },
  { id: 'retry', topic: 'downloads', icon: 'retry', title: '自动重试', body: '网络不稳定或服务器繁忙导致下载失败时，会间隔一段时间自动重试。', where: '设置 › 添加与完成 › 重试失败的下载', action: { label: '更改重试设置', route: '/settings/downloads', focus: 'downloads-retry' } },
  { id: 'move', topic: 'downloads', icon: 'move', title: '移动已完成的下载', body: '将种子文件移动到其他文件夹。', where: '传输 › 打开种子 › ⋮ › 移动到…', action: { label: '打开传输', route: '/' } },
  { id: 'change-link', topic: 'downloads', icon: 'link', title: '链接失效了？', body: '打开下载项，点击链接旁的更改。粘贴新链接，或使用在网页中查找。', where: '传输 › 打开下载项 › 链接 › 更改', action: { label: '打开传输', route: '/' } },
  { id: 'debrid', topic: 'downloads', icon: 'cloud', title: '通过离线下载服务下载', body: '连接 TorBox、AllDebrid、Real-Debrid 或 Offcloud，添加种子时可选择直接下载或离线下载服务。需要对应服务的付费套餐。此功能处于实验阶段。', where: '设置 › 离线下载服务', action: { label: '打开离线下载服务', route: '/settings/debrid', focus: 'debrid-services' } },
  { id: 'stream-mp4', topic: 'downloads', icon: 'file-video', title: '将视频流保存为 MP4', body: '视频流会保存为便于播放和分享的 MP4 文件，并保持原有画质。', where: '浏览器 › 查找视频 › 下载', action: { label: '打开浏览器', route: '/browse' } },
  { id: 'slow-link', topic: 'downloads', icon: 'link', title: '速度慢？换个链接试试', body: '下载缓慢或停滞 30 秒后，会提示更换链接。点击后可粘贴新链接，如果是同一个文件，已有进度会保留。', where: '传输 › 缓慢的下载 › 速度慢？换个链接试试', action: { label: '打开传输', route: '/' } },
  { id: 'save-audio', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '只保存声音', body: '在下载选项中选择音频，即可只保存视频的声音。音画合一的网站也支持。', where: '视频卡片 › 更多选项 › 音频', action: { label: '查看步骤', steps: ['将视频链接分享到 Maglev。', '点击更多选项。', '在顶部选择音频。', '点击下载。'] } },
  { id: 'audio-format', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '选择音频格式', body: '默认使用最佳音质。原始格式保留网站提供的文件，Opus 兼顾体积和音质，M4A 和 MP3 兼容广泛。', where: '下载选项 › 音频 › 格式', action: { label: '查看步骤', steps: ['分享视频链接，点击更多选项。', '选择音频。', '在格式中选择最佳音质、原始格式、Opus、M4A 或 MP3。'], route: '/settings/video-sites', focus: 'video-sites-audio-format', routeLabel: '打开默认选项' } },
  { id: 'mp3', topic: 'downloads', icon: 'file-audio', needs: 'videoSites', title: '保存为 MP3', body: '选择 MP3 后，可选择可变比特率或 96 至 320 kbps。Maglev 会添加标题、艺术家和封面。超过音源的比特率只会增大文件体积，音质保持原样。', where: '下载选项 › 音频 › MP3 比特率', action: { label: '打开 MP3 比特率设置', route: '/settings/video-sites', focus: 'video-sites-mp3-bitrate' } },
  { id: 'sort-by-type', topic: 'downloads', icon: 'sort', title: '按类型整理新下载', body: '新下载会保存到对应类型的文件夹，例如视频或音乐。已有文件保留在原位置。', where: '设置 › 存储 › 按类型分类', action: { label: '打开存储设置', route: '/settings/storage', focus: 'storage-sort-by-type' } },
  { id: 'default-folder', topic: 'downloads', icon: 'folder', title: '恢复默认文件夹', body: '选择过其他下载文件夹？点击使用默认文件夹，即可恢复 Maglev 最初的下载位置。', where: '设置 › 存储 › 使用默认文件夹', action: { label: '打开存储设置', route: '/settings/storage', focus: 'storage-default' } },
  { id: 'sign-in', topic: 'downloads', icon: 'lock', needs: 'videoSites', title: '下载需要登录的视频', body: '视频需要登录时，Maglev 会提示你。在内置浏览器中登录对应网站后重试。登录状态仅用于该网站，可随时停用。', where: '设置 › 视频网站 › 使用账号的网站', action: { label: '打开使用账号的网站', route: '/settings/video-sites', focus: 'video-sites-sign-in' } },
  { id: 'cookies-file', topic: 'downloads', icon: 'file-doc', needs: 'videoSites', title: '网站不允许登录？', body: '可通过 Cookie 文件导入电脑上的登录状态。Maglev 会在手机上加密保存，并排除在备份之外。', where: '设置 › 视频网站 › 使用账号的网站 › 导入 Cookie 文件', action: { label: '查看步骤', steps: ['在电脑的 Chrome 或 Firefox 中登录网站。', '使用浏览器扩展导出 cookies.txt 文件。', '将文件发送到手机，在此点击导入。'], route: '/settings/video-sites-sign-in', focus: 'video-sites-sign-in-other', routeLabel: '打开导入' } },
  { id: 'fresh-link', topic: 'downloads', icon: 'retry', needs: 'videoSites', title: '获取新链接', body: '网站拒绝视频链接时，Maglev 会尝试更新视频解析器或获取新链接后重试。此功能处于实验阶段，部分网站可能失败。', where: '传输 › 标有“视频网站需要更新”或“链接已过期”的下载项', action: { label: '打开传输', route: '/' } },

  // Data and battery
  { id: 'wifi-only', topic: 'data', icon: 'wifi', title: '仅 Wi-Fi', body: '使用移动数据时暂停下载。也可指定允许 Maglev 使用的 Wi-Fi 网络。', where: '设置 › 网络 › 仅 Wi-Fi', action: { label: '打开网络设置', route: '/settings/network', focus: 'network-wifi-only' } },
  { id: 'boost', topic: 'data', icon: 'bandwidth', title: '加速模式：Wi-Fi 与移动数据', body: '同时使用 Wi-Fi 和移动数据加速下载，达到设定的移动数据上限后停止。如果套餐流量不限量，可关闭上限。此模式会增加耗电。', where: '设置 › 速度与分享 › 加速模式', action: { label: '打开速度与分享', route: '/settings/speed', focus: 'speed-boost' } },
  { id: 'night', topic: 'data', icon: 'schedule', title: '夜间下载', body: '设置允许下载的时段，其余时间暂停下载。夜间预设为 01:00 至 07:00。', where: '设置 › 定时计划 › 仅在夜间下载', action: { label: '打开定时计划', route: '/settings/scheduling', focus: 'scheduling-night' } },
  { id: 'battery', topic: 'data', icon: 'power', title: '节省电量', body: '设置仅充电时下载，或电量不足时暂停。', where: '设置 › 电源', action: { label: '打开电源设置', route: '/settings/power', focus: 'power-charging-only' } },
  { id: 'vpn', topic: 'data', icon: 'lock', title: '仅通过 VPN 下载', body: '连接 VPN 后才开始下载。', where: '设置 › 网络 › 仅通过 VPN 下载', action: { label: '打开网络设置', route: '/settings/network', focus: 'network-vpn-only' } },

  // Around the phone
  { id: 'quick-tile', topic: 'phone', icon: 'settings', title: '快捷设置磁贴', body: '在手机快捷设置中暂停或继续所有下载。', where: '手机快捷设置 › Maglev 磁贴', action: { label: '查看步骤', steps: ['从屏幕顶部下拉，打开快捷设置。', '打开磁贴编辑器，通常是铅笔图标或编辑按钮。', '将 Maglev 磁贴拖入已启用区域。'] } },
  { id: 'status-bar', topic: 'phone', icon: 'bell', title: '在状态栏查看进度', body: '无需打开 Maglev，即可了解下载进度。', where: '设置 › 通知 › 状态栏实时进度', action: { label: '打开通知设置', route: '/settings/notifications', focus: 'notifications-progress' } },
  { id: 'stats', topic: 'phone', icon: 'grid', title: '用城市呈现下载记录', body: '统计页面会根据下载记录绘制像素城市。在周或月视图中，每栋楼代表一天；在年视图中，每栋楼代表一周。', where: '设置 › 应用 › 统计', action: { label: '打开统计', route: '/stats' } },
  { id: 'backup', topic: 'phone', icon: 'upload', title: '备份设置', body: '将设置、书签、订阅、定时计划、种子和下载列表保存到一个文件中。备份不包含已下载文件、浏览历史、聊天记录和 API 密钥。', where: '设置 › 备份与恢复 › 导出备份', action: { label: '打开备份', route: '/settings/backup', focus: 'backup-export' } },
  { id: 'assistant', topic: 'phone', icon: 'assistant', title: '向助手提问', body: '助手可以搜索和推荐种子，由你点击添加。此功能处于实验阶段，默认关闭。需要自行提供 AI 服务商的密钥，部分服务商会收费。', where: '设置 › 助手', action: { label: '打开助手设置', route: '/settings/assistant', focus: 'assistant-enable' } },
  { id: 'updates', topic: 'phone', icon: 'download', title: '在 Maglev 内更新', body: 'Maglev 可以自动检查更新，仅在更新信息的签名验证通过后提供更新。也可随时手动检查。', where: '设置 › 更新 › 自动检查', action: { label: '打开更新', route: '/settings/updates', focus: 'updates-auto-check' } },
  { id: 'support', topic: 'phone', icon: 'heart', title: '支持 Maglev', body: '在此查看支持应用的方式。Maglev 免费且无广告。', where: '设置 › 关于 › 支持 Maglev', action: { label: '打开关于', route: '/settings/about', focus: 'about-support-maglev' } },
];
