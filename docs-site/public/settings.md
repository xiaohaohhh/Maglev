# Settings reference

_Index of all 39 Settings screens and 241 options in Maglev for Android._

Use the search box at the top of the **Settings** tab in Maglev to jump directly to any option and highlight it. This page lists all 241 options across 39 screens.

## 版本说明

| Option | Section | Notes |
|---|---|---|
| 版本说明 | General | The release notes for the version you have installed, one card per heading. Open it after an update to see what changed. |

## 备份与恢复

| Option | Section | Notes |
|---|---|---|
| 导出备份 | General | Saves your settings, bookmarks, lists, torrents and downloads to one backup file, without passwords, API keys or tokens. Do it before changing phones or after setting things up the way you like. |
| 从备份恢复 | General | Opens a backup file and shows what it holds so you can pick what to restore. |
| 设置 | 恢复内容 | Restores your settings, browser preferences, bookmarks and your update and list choices. It replaces the settings on this phone after you confirm. |
| 搜索来源 | 恢复内容 | Restores your search sources and which ones are on. |
| 订阅源、规则与追更标题 | 恢复内容 | Restores your feeds, their auto-download rules and the titles you watch. |
| 计划 | 恢复内容 | Restores your scheduled downloads and their rules. |
| 助手 | 恢复内容 | Restores your assistant preferences. |
| 种子 | 恢复内容 | Adds the backup's torrents again, paused. Files are not in the backup, so Maglev checks the saved folder first. |
| 下载 | 恢复内容 | Adds the backup's downloads again, paused. Files are not in the backup, so Maglev checks the saved folder first. |
| 包含统计数据 | General | Adds your download stats to the backup, including the names of what you downloaded and the sites they came from. Default: Off. |
| 统计 | 恢复内容 | Restores the stats saved in the backup file. It only shows when the file has stats. |

## 存储

| Option | Section | Notes |
|---|---|---|
| 下载文件夹 | General | Shows where finished downloads are saved. Default: Download/Maglev. |
| 更换文件夹 | General | Opens Android's folder picker to choose another download folder. New downloads go there; files already saved stay where they are. |
| 使用默认文件夹 | General | Switches back to the default download folder. It only shows when you have picked a custom folder. |
| 按类型排序 | General | Puts new downloads into a folder for their type, such as Videos or Music. Default: On. |
| 按类型分文件夹 | 按类型分文件夹 | Lets you rename the folder each type saves into: Videos, Music, Documents, Archives, Apps, Images and Other. The rows are disabled while Sort by type is off. |
| 已保存的文件夹 | General | The folders you picked for one download, kept ready on the Save to card. Removing one leaves its files where they are. To re-pick one or clear the list. |
| 从图库隐藏 | General | Keeps Maglev's downloads out of the phone's Photos and video apps. Default: Off. |

## 电源

| Option | Section | Notes |
|---|---|---|
| 仅充电时 | General | Downloads only while the phone is plugged in. Default: Off. |
| 低于时暂停 | General | Pauses downloads when the battery drops below this level. Default: 20%. Set it to Off to let downloads run at any battery level. |

## 定时计划

| Option | Section | Notes |
|---|---|---|
| 使用计划 | General | Turns the schedule on, so your rules pause or slow downloads at set times. Default: Off. The line below shows the active rule or when the next change happens. |
| 仅在夜间下载 | General | Adds a rule that pauses downloads from 07:00 to 01:00, so they only run between 01:00 and 07:00. The button disappears once that rule exists. |
| 添加规则 | 规则 | Opens a new rule, where you pick the days, times and whether it pauses downloads or limits their speed. The sheet opens on Pause from 09:00 to 17:00 on every day; change any of it before saving. |

## 高级网络设置

| Option | Section | Notes |
|---|---|---|
| 入站端口 | 连接 | The port Maglev listens on for incoming peer connections, from 1024 to 65535. Default: 6881. |
| UPnP | 连接 | Asks your router to open the incoming port automatically. Default: On. |
| DHT | 连接 | Finds peers without a tracker through the distributed hash table. Default: On. |
| 本地节点发现 | 连接 | Finds peers for the same torrent on your local network. Default: On. |
| SOCKS5 代理 | 代理 | Sends peer and web traffic through a SOCKS5 proxy. Default: Off. |
| 主机 | 代理 | The address of the SOCKS5 proxy. Default: 127.0.0.1. |
| 端口 | 代理 | The port the SOCKS5 proxy listens on. Default: 1080. |
| 用户名 | 代理 | The user name for a proxy that needs a login. Default: None. |
| 密码 | 代理 | The password for a proxy that needs a login. Default: None. |
| 加密节点连接 | 加密 | Chooses whether peer connections are encrypted when possible, always, or never. Default: When possible. |
| 拦截不良地址 | IP 黑名单 | Blocks peers whose addresses are on the blocklist file you choose. Default: Off. |

## 更新

| Option | Section | Notes |
|---|---|---|
| App version | 应用 | Shows the version of Maglev on this phone. |
| 查看中文版发布 | 应用 | Opens the Maglev Chinese edition Releases page on GitHub. Open it to check for a newer version and download it manually. |
| 自动更新列表 | 列表 | Updates the filter lists, search sources and trackers once a day. Default: On. |
| 过滤列表 | 列表 | Shows when the ad and tracker filter list last updated, with a Check now button. Check now if ads get through or a page looks broken. |
| 搜索来源与追踪器 | 列表 | Shows when the search sources and tracker list last updated, with a Check now button. Check now if searches miss sources or a torrent finds no peers. |
| 更新后显示新功能 | 应用 | Shows a short card about a new feature after an update. Default: On. |

## 关于

| Option | Section | Notes |
|---|---|---|
| Help and guides | General | Opens the Maglev user guide in your browser. |
| 报告问题 | General | Opens GitHub's bug form with the app version and phone details filled in. Include the debug log or crash report when you can. |
| Export debug log | General | Makes a debug log and opens the share sheet, after a warning that it can include file names and website addresses. Use it when you report a bug, and share it only with someone you trust. |
| 由 Kaos 构建 | General | Credits the developer, Kaos, and opens the Maglev source code on GitHub. |
| Reddit community | General | Opens r/MaglevDownloader, the Maglev community on Reddit. |
| Support Maglev | General | Opens the ways to support Maglev: GitHub Sponsors, Ko-fi and UPI. Use it if you want to help keep Maglev free and ad-free. |
| 清除崩溃日志 | General | Deletes the saved crash log from this phone. It only shows when a crash log exists. |
| Website | General | Opens the Maglev website in your browser. It only appears when the build includes a website address. |
| Privacy policy | General | Opens the privacy policy in your browser. It only appears when the build includes a privacy policy address. |
| 开源许可证 | General | Shows GPL-3.0 and opens the licenses page. |
| GitHub 上的源代码 | General | Opens the Maglev source code on GitHub. |
| 复制崩溃报告 | General | Copies the crash report so you can paste it into a bug report. It only shows when a crash log exists. |
| 清除启动缓慢记录 | General | Removes the recorded slow start notes. |
| 复制启动缓慢报告 | General | Copies the slow start report to the clipboard, ready to paste into a bug report. |

## 关注

| Option | Section | Notes |
|---|---|---|
| 从风险来源下载 | General | Lets a watch's notification offer Download for a new copy that only risky sources list. Off opens Search instead, where the copy carries its warning, and the switch stays disabled unless Warn about risky sources is on. |
| 使用移动数据 | General | Lets this watch check over mobile data; off means Wi-Fi only. Default: Off. |
| 检查间隔 | General | How often this watch is checked for new copies of the title. Default: 6 hours. |
| 追更 | General | Your watches, each with its filters, last check and last new copy, plus Pause and Delete. Search for a title and tap Watch to add one. |

## 离线下载服务

| Option | Section | Notes |
|---|---|---|
| 离线下载服务 | General | Connects a paid debrid service that downloads torrents on its servers and sends you the files over a direct link. Maglev works the same without one. |
| 使用离线下载服务 | General | Shows a Direct or Debrid choice when you add a torrent. Default: Off. |
| TorBox | 服务 | Opens TorBox's sheet to sign in with a code or paste an API key, and to disconnect. A Free plan cannot be used from apps, so it needs a paid plan. |
| AllDebrid | 服务 | Opens AllDebrid's sheet to sign in with a PIN or paste an API key, and to disconnect. It is experimental and needs a paid plan. |
| Real-Debrid | 服务 | Opens Real-Debrid's sheet to sign in with a code or paste an API token, and to disconnect. It is experimental and needs a paid plan. |
| Offcloud | 服务 | Opens Offcloud's sheet to paste an API key and to disconnect. It is experimental and needs a paid plan. |
| 新种子的默认方式 | 添加种子 | Sets what Add torrent starts on, Direct or a connected service. Default: Direct. |
| 服务中没有缓存时 | 添加种子 | Chooses what happens when the service doesn't have a torrent cached: ask, fetch it there, or download directly. Default: Ask. |
| 下载后从服务端移除 | 添加种子 | Removes the torrent from your debrid account once the files are on your phone, which frees space. Default: On. |

## 浏览器

| Option | Section | Notes |
|---|---|---|
| 书签 | 你的页面 | Opens your saved pages, where you can search, rename or remove them. |
| 导入书签 | 你的页面 | Adds bookmarks from an HTML file or a Safari ZIP. |
| 导出书签 | 你的页面 | Saves your bookmarks as an HTML file that other browsers can import. |
| 历史记录 | 你的页面 | Opens the pages you visited, grouped by day. |
| 常规 | 浏览 | Opens the browser's general settings: search engine, text size, pages, links and tabs. |
| 起始页 | 浏览 | Opens the start page settings for often visited sites and bookmarks. |
| 隐私与站点数据 | 隐私与安全 | Opens private browsing, history, cookie and clear-data settings. |
| 广告与弹窗 | 隐私与安全 | Opens ad blocking, filter lists, allowed sites and pop-up settings. |
| 找到的文件与安全 | 更多 | Opens the found-files and security switches. |

## 浏览器 · 被拦截的弹窗

| Option | Section | Notes |
|---|---|---|
| 搜索站点 | General | Filters the blocked pop-ups list by site or by the address of a blocked link. |

## 浏览器 · 常规

| Option | Section | Notes |
|---|---|---|
| DuckDuckGo | 搜索引擎 | The default engine: searches with DuckDuckGo when you type words instead of an address. |
| 添加搜索引擎 | 搜索引擎 | Adds your own search engine, up to eight, with %s where the search words go. Use it for an engine such as SearXNG or Kagi that isn't in the list. |
| Google | 搜索引擎 | Searches with Google when you type words instead of an address. |
| Bing | 搜索引擎 | Searches with Bing when you type words instead of an address. |
| Brave | 搜索引擎 | Searches with Brave when you type words instead of an address. |
| 打开其他应用的链接 | 其他应用中的链接 | Makes Maglev your default browser for links that other apps open. Default: On. Turn it off to let Android use another browser or ask you each time. |
| 默认桌面版网站 | 网页 | Asks sites for their desktop version by default. Default: Off. |
| 文字大小 | 文字大小 | Sets the text size for pages, from 50% to 200%. Default: 100%. Raise it when text is hard to read on small pages. |
| Open links in this group | 标签页 | Puts a link that a tab opens into that tab's group. Default: Off. Turn it on if you keep your tabs in groups. |
| Dark pages | 网页 | Darkens pages that only have a light look while Maglev is dark. Default: On. |

## 浏览器 · 广告与弹窗

| Option | Section | Notes |
|---|---|---|
| 广告拦截 | 广告 | Blocks ads and trackers on the pages you open. Default: On. Turn it off only when a site won't work with blocking on. |
| 允许站点 | 广告 | Sites where blocking is off, so their ads and trackers load. Remove a site here to block on it again. |
| 询问 | 弹窗与重定向 | Asks with a card before a pop-up opens; this is the default. |
| 始终拦截 | 弹窗与重定向 | Blocks pop-ups and redirects without asking. |
| 始终允许 | 弹窗与重定向 | Lets pop-ups open in a new tab without asking. |
| 有独立设置的站点 | 弹窗与重定向 | Every site where you set pop-up or redirect rules just for that site. |
| 过滤列表 | 广告 | Opens the lists that decide what is blocked, with a switch for each. Open it to turn a list on or off, or to update them. |
| 被拦截的弹窗 | 弹窗与重定向 | Lists the pop-ups blocked for each site, where you can unblock them or allow them instead. |

## 浏览器 · 过滤列表

| Option | Section | Notes |
|---|---|---|
| EasyList | 内置列表 | Blocks ads on most websites. Default: On. |
| uBlock Origin filters | 内置列表 | Blocks more ads and pop-ups that EasyList misses. Default: On. |
| EasyPrivacy | 内置列表 | Blocks trackers that follow you from site to site. Default: On. |
| uBlock Origin privacy | 内置列表 | Blocks more trackers, including tracking added to links. Default: On. |
| uBlock Origin badware | 内置列表 | Blocks sites known for scams and malware. Default: On. |
| uBlock Origin unbreak | 内置列表 | Lets through what sites need so pages keep working. Default: On. |
| uBlock Origin quick fixes | 内置列表 | Applies same-day fixes for sites that the other lists break. Default: On. |
| Adblock Warning Removal List | 内置列表 | Turns off the “turn off your ad blocker” walls some sites show. Default: On. |
| Maglev fixes | 内置列表 | Catches sign-in pop-ups and open-in-app banners that other lists miss. Default: On. |
| HaGeZi Pro: trackers and telemetry | 内置列表 | Blocks tracking, telemetry and ad servers that DNS blockers catch. Default: On. |
| StevenBlack hosts | 内置列表 | Adds a large hosts list of ad and malware addresses. Default: Off. Turn it on if you want extra coverage beyond the built-in lists. |
| Malware | 恶意软件 | The Malware group of uBlock Origin lists, for sites that spread scams, phishing and malicious downloads. |
| Multipurpose | 综合规则 | The Multipurpose group of general hosts lists that block ad and tracking servers. |
| Annoyances | 干扰内容 | The Annoyances group of lists that hide cookie notices, social widgets and pop-up overlays. |
| 地区 | 地区 | Shows the lists for languages and countries, and how many of them are on. |
| Add list address | 内置列表 | Adds your own hosts or filter list from an https address. Use it for a list that a site or a friend gives you as a link. |
| Update now | General | Downloads the newest version of every list that is on. Tap it when a list looks out of date or blocking misses something. |

## 浏览器 · 起始页

| Option | Section | Notes |
|---|---|---|
| 显示常访问站点 | 空白标签页 | Shows the sites you open most, from your history, on a blank tab. Default: On. |
| 显示书签栏 | 空白标签页 | Shows your bookmarks as tiles on a blank tab. Default: On. |

## 浏览器 · 隐私与站点数据

| Option | Section | Notes |
|---|---|---|
| 清除浏览数据 | Cookie 与网站数据 | Clears history, cookies, site data and cached pages, each with its own checkbox. Use it when you want to sign out of sites or free space. |
| 无痕浏览 | 历史记录 | Keeps no history or open tabs and clears cookies and cached pages when you leave the browser. Default: Off. Turn it on for browsing you don't want saved. |
| 保留无痕标签页的弹窗和广告设置 | 历史记录 | Keeps the pop-up and ad choices you make in private tabs after private browsing ends. Default: Off. Turn it on if you want those choices to stick. |
| 保存历史记录 | 历史记录 | Keeps the pages you open on this phone. Default: On. |
| 根据历史记录提供建议 | 历史记录 | Shows matching pages under the address bar as you type. Default: On. |
| 关闭 Maglev 时清除历史记录 | 历史记录 | Clears history when Maglev closes and again when it next starts. Default: Off. |
| 清除历史记录 | 历史记录 | Removes saved history for a range you choose, from the last hour to all time. |
| 拦截其他站点的 Cookie | Cookie 与网站数据 | Refuses cookies set by sites other than the one in the address bar. Default: On. |
| 要求站点不卖不共享我的数据 | Cookie 与网站数据 | Sends the Global Privacy Control signal that asks sites not to sell or share your data. Default: On. |

## 浏览器 · 有独立设置的站点

| Option | Section | Notes |
|---|---|---|
| 拦截自动跳转 | General | Stops this site from moving you to another site by itself. Default: Off. Turn it on for a site that keeps redirecting you somewhere. |
| 添加目标 | General | Adds an address that this site may redirect you to, even on its own. |
| 弹窗 | General | Chooses this site's pop-ups: browser default, always allow or always block. Default: Use browser default. |
| 添加站点 | General | Opens a site's own settings after you type its address. Use it when one site needs its own pop-up or redirect rules. |
| 搜索站点 | General | Filters the site list as you type part of an address. |

## 浏览器 · 允许站点

| Option | Section | Notes |
|---|---|---|
| 搜索站点 | General | Filters the allowed sites as you type part of an address. |

## 浏览器 · 找到的文件与安全

| Option | Section | Notes |
|---|---|---|
| 在找视频中隐藏小文件 | 找到的文件 | Hides video and audio under 1 MB and images under 50 KB in the list of found files. Default: On. |
| 用网页标题命名找到的文件 | 找到的文件 | Names a found file after the page when the site gives it a meaningless name. Default: On. |
| 显示「文件」按钮 | 找到的文件 | Shows a Files button over web pages. Hold and drag it to move it; Files is always in the page's ⋮ menu too. Default: On. |
| 尽可能使用 HTTPS | 安全 | Tries the secure https address of a page before the plain http one. Default: On. |

## 设置

| Option | Section | Notes |
|---|---|---|
| 停止 Maglev | General | Stops every download and closes Maglev after you confirm. Downloads stay stopped until you open Maglev again. |

## 使用技巧

| Option | Section | Notes |
|---|---|---|
| 使用技巧 | 应用 | Opens the Tips deck: short how-to cards by topic, one at a time, and it remembers where you stopped. |

## 使用你账号的站点

| Option | Section | Notes |
|---|---|---|
| 添加站点 | General | Adds a site whose sign-in Maglev can use for downloads; enter an address like youtube.com. |
| 使用 Cookie 文件 | General | Expands the cookies-file import: export cookies.txt on a computer, send it to your phone and import it here for sites that will not sign in in Maglev's browser. The file is kept encrypted on this phone and never backed up. |

## 视频网站

| Option | Section | Notes |
|---|---|---|
| 自动更新 | Video support | Updates the video site reader in the background once a day on Wi-Fi. Default: On. Some sites stop working when the reader is old. |
| 移动数据下更新 | Video support | Lets the daily reader update use mobile data as well as Wi-Fi. Default: Off. Leave it off to keep updates on Wi-Fi. |
| 视频读取组件 | Video support | Shows the reader's version and last check, with Check now to update it. The line under it says why the last check did not update. |
| 你分享链接时 | General | Chooses what sharing a video link does: show the card or download right away. Default: Show the card. With Ask each time for video quality, video links still open the card. |
| 另存为 | General | Chooses whether video links save as Video or Audio. Default: Video. Links from music sites always start on Audio. |
| 音频质量 | General | Sets the highest audio bitrate Maglev takes; Best and Smallest sit at the ends. Default: Best. |
| 音频格式 | General | Sets how audio saves are written: Best quality, Original, Opus, M4A or MP3. Default: Best quality. |
| MP3 比特率 | General | Sets the bitrate for MP3 saves, or Variable to adapt to the sound. Default: Variable. Only shown when the audio format is MP3. |
| 歌词 | General | Saves song lyrics next to the audio file and inside it when they can be found. Default: On. When the site has none, the song's name, artist, album and length go to LRCLIB, never for private videos. |
| 视频画质 | General | Sets the tallest video height Maglev takes, or Ask each time. Default: 1080p. Maglev takes this height or the closest one below it; HDR versions are never picked for you. |
| 声音语言 | General | Chooses the sound track for videos with more than one: Original or your phone's language. Default: Original. If there is no track in your language, you get the original. |
| 将附加内容保存到视频中 | General | Puts the title, channel, date, cover, chapters and chosen subtitles inside saved videos. Default: On. Subtitles are still saved as their own file too. |
| 为播放列表创建独立文件夹 | General | Saves a playlist or album in a folder named after it. Default: On. |
| 按播放列表顺序为文件编号 | General | Starts each file with its place in the playlist, like 01 - Title. Default: On. |
| 使用你账号的站点 | General | Opens the sites you have signed in to, so Maglev can use your account for videos that need it. |
| 视频网站 | General | The defaults for links from video and music sites, from sharing and quality to playlists and the reader. |

## 搜索来源

| Option | Section | Notes |
|---|---|---|
| 显示成人来源 | 显示哪些来源 | Lists adult sources under Off so you can turn them on; turning it off switches them all off and drops the Adult category. Default: Off. |
| 在全部中包含成人结果 | 显示哪些来源 | With adult sources on, also mixes their results into All; off keeps them under the Adult chip only. Default: Off. |
| 警示风险来源 | 显示哪些来源 | Marks results from sources known for fake or harmful uploads. Default: On. |
| 清除机器人验证记录 | 显示哪些来源 | Forgets the robot-check passes saved for each site, so you are asked again. It appears only after you pass one. |
| 等待慢速来源 | 搜索行为 | How long Maglev waits for a slow source before giving up on it for that search. Default: 8 s. |
| 每个来源的结果数 | 搜索行为 | The most results taken from each source in one search. Default: 50. |
| 仅可信上传者 | 搜索行为 | Hides Pirate Bay uploads from ordinary members. Default: On. |
| 隐藏无效种子 | 搜索行为 | Leaves out results no one is sharing. Default: On. |
| 显示来源 | 显示来源 | Filters the On and Off lists to the sources for one kind of content, such as Movies or TV. Default: All. |
| 结果名称行数 | 结果 | How many lines a long result name can use in Search; Full name shows all of it. Default: 2 lines. |
| 连接 Jackett 或 Prowlarr | 你自己的搜索站 | Adds a Jackett or Prowlarr server you already run as a Torznab source, so you can search the trackers it supports, private ones included. |

## 速度与做种

| Option | Section | Notes |
|---|---|---|
| 加速模式 | 加速模式 | Uses Wi-Fi and mobile data together to speed up downloads. Default: Off. It uses more battery and mobile data, and stops at your limit, while roaming or while a VPN is on. |
| 移动数据限制 | 加速模式 | Sets how much mobile data Boost mode may use before it stops. Default: 1 GB. Pick between 50 MB and 1 TB, or turn the limit off for No limit. |
| 统计流量 | 加速模式 | Chooses whether the mobile data limit counts per day or per month. Default: Per day. Only shown when a limit is set. |
| 每月计量的开始日 | 加速模式 | Sets the day of the month your plan renews, so the monthly count resets on that day. Default: 1. Only shown when the limit counts per month. |
| 仅在充电时 | 加速模式 | Pauses Boost mode while the phone is not charging. Default: Off. |
| 下载限制 | 速度 | Caps the download speed, or leaves it at No limit. Default: No limit. |
| 上传限制 | 速度 | Caps the upload speed used for sharing, or leaves it at No limit. Default: No limit. |
| 每个种子的连接数 | 速度 | Sets how many peer connections one torrent may use. Default: 60. Enter a whole number from 10 to 500. |
| 进行中的下载 | 队列 | Sets how many torrents download at once; extra torrents wait in the queue. Default: 3. Enter a number from 1 to 100. |
| Torrent 停滞多久后停止 | 队列 | Stops a torrent that finds no one after this long and frees its place in the queue. Default: 10 min. Pick Never to wait with no time limit. |
| 同时做种数量 | 队列 | Sets how many finished torrents share at once. Default: 3. Enter a number from 1 to 100. |
| 完成后停止 | 队列 | Stops a finished torrent instead of sharing it. Default: Off. The two limits below still apply to torrents set to keep sharing in their own options. |
| 上传到文件大小的指定倍数后停止 | 队列 | Stops sharing after you upload this many times the torrent's size. Default: ×1.5. Unlimited turns the ratio limit off, and 1 means one full copy. |
| 做种时长上限 | 队列 | Stops sharing a torrent after this long. Default: 6 hours. Unlimited turns the time limit off. |

## 添加与完成

| Option | Section | Notes |
|---|---|---|
| 完成后关闭 | 下载完成后 | Closes Maglev after the last download finishes. Default: Off. |
| 重启后继续 | 下载完成后 | Continues downloads after the phone restarts or Maglev updates. Default: On. |
| 立即下载分享的链接 | 添加下载 | Starts shared magnets, torrent files and file links at once with all their files, with no card. Default: Off. A torrent file from a file manager still asks which files, and web pages still show the card. |
| 复制链接后询问 | 添加下载 | Asks whether to download a link on your clipboard when you open Maglev. Default: On. Android shows a notice when Maglev reads the clipboard. |
| 每个下载的分卷数 | 链接下载 | Sets how many connections a link download uses. Default: 8. More parts can be faster; some servers refuse many at once and Maglev then uses one. |
| 同时下载的视频片段数 | 链接下载 | Sets how many pieces of a video stream are fetched at once. Default: 6. More can be faster on a fast connection and uses more memory. |
| 重试失败的下载 | 链接下载 | Sets the wait before a failed link download tries again by itself, from 1 to 1440 minutes, or Off. Default: 5 min. Only downloads that failed on a bad connection or a busy server try again. |
| 无限重试 | 链接下载 | Keeps retrying a failed download at the same wait instead of stopping after three tries. Default: Off. Only shown when Retry failed downloads is not Off. |

## 通知

| Option | Section | Notes |
|---|---|---|
| 下载完成提醒 | General | Opens Android's settings for finished-download alerts, where you choose their sound and banners. |
| 状态栏实时进度 | General | Shows download progress at the top of your screen on Android 16 and later. The row opens Android's live update settings for Maglev. |
| 下载通知样式 | General | Chooses whether downloads share one summary notification or get one each, up to five. Default: One summary. |
| 大下载的专属通知 | General | Gives downloads over 1 GB their own notification while the summary is used. Default: Off. Only shown when downloads use one summary. |

## 统计

| Option | Section | Notes |
|---|---|---|
| 统计 | 应用 | Opens Stats: what you downloaded by week, month, year or all time, across Overview, Cargo, Saved, Speed, Blocker and Records. |
| 清除历史 | 应用 | Removes every recorded download, day and month from Stats; your downloaded files stay. It can't be undone. |
| 年度回顾 | 应用 | The Year in review card, offered from 1 December to 31 January, where you pick what it shows and share it. It needs at least one finished download that year. |
| 分享年度卡片 | 应用 | Shares the year card as an image through Android's share sheet, after you pick what it shows. |
| 记录统计 | 应用 | Keeps counting new downloads in Stats on this phone; off stops new counting, and what is kept stays until you forget it. Default: On. |

## 外观

| Option | Section | Notes |
|---|---|---|
| 模式 | General | Sets the look of the app: OLED, Dim, Light or System. Default: OLED. Pick System to follow your phone's dark or light setting. |
| 主题色 | General | Picks the highlight color used for buttons, active states and progress. Default: Lime. |
| 字体 | General | Picks the font style for the interface: Clean, Retro or Mono. Default: Clean. It applies as soon as you pick it. |
| 下载页样式 | General | Chooses how much each download shows on the download page: Compact or Detailed. Default: Compact. Detailed adds amounts, connections and timing. |
| 传输名称行数 | General | Sets how many lines a long transfer name can use on its card, or Full name to show all of it. Default: 2. |
| 文件名行数 | General | Sets how many lines a long file or folder name can use in a torrent's file list, or Full name to show all of it. Default: 2. |
| 速度合计 | General | Shows total download and upload speed above your transfers, with Pause all. Default: Off. |
| 标签页 | General | Chooses which tabs appear in the bar and their order; Transfers and Settings always show. Default: Feeds is hidden. The Assistant tab only appears while the Assistant is on in Settings. |
| 调整标签页顺序 | General | Opens a sheet where you move tabs up or down to change their order. |
| 应用图标 | General | Picks the launcher icon Maglev uses on your home screen. Default: Teal. Android only; the change appears after you leave Maglev. |
| 滑动暂停或移除 | General | Lets you swipe a download right to pause or resume it, or left to remove it from the list. Default: On. Removing a download from the list keeps its files. |
| 振动 | General | Turns short buzzes on taps, on downloads that start and on downloads that finish on or off. Default: On. Notification vibration is set in Android settings instead. |
| 在传输中显示文件类型图标 | General | Shows an icon for the kind of file on each download in Transfers. Default: On. |

## 网络

| Option | Section | Notes |
|---|---|---|
| 仅 Wi-Fi | General | Pauses downloads while you are on mobile data. Default: Off. |
| 移动数据下做种 | General | Lets finished torrents keep uploading on mobile data; with it off, sharing waits for Wi-Fi. Default: Off. |
| 仅通过 VPN 下载 | General | Pauses downloads while no VPN is connected. Default: Off. |
| 高级 | General | Opens the advanced network settings for port, peer finding, proxy, encryption and the IP blocklist. |

## 许可证

| Option | Section | Notes |
|---|---|---|
| 查看许可证 | General | Opens the full GNU General Public License v3.0 text, the license Maglev uses, on GitHub. |
| 使用的开源项目 | General | The open-source projects Maglev is built with, each with its license; tap one to open its page. |

## 语言

| Option | Section | Notes |
|---|---|---|
| 你的语言 | 你的语言 | The languages Maglev tries, first to last, with arrows to reorder and a close button to remove each. Default: Empty, following your phone. |
| 所有语言 | 所有语言 | Search every language and tap one to add it to your list. |

## 助手

| Option | Section | Notes |
|---|---|---|
| 助手 | General | Adds the Assistant tab; when off, the tab is hidden and nothing is sent anywhere. Default: Off. |
| 文本用量 | General | The tokens the Assistant has sent and received on this phone, with input and output on the second line. It appears only after the first use. |
| 再次显示收费提示 | General | Brings back the usage notice the next time you open the Assistant tab. It shows only after you have accepted the notice once. |
| 地址 | 提供商 | The address of the computer running your own OpenAI-compatible server, such as Ollama. It appears for the Custom provider, where http is allowed on a private address. |
| 换提供商或粘贴密钥 | 提供商 | Opens the provider form to choose a provider, paste its API key, pick a model and test it. The key is kept in secure storage. |

## 字幕

| Option | Section | Notes |
|---|---|---|
| 字幕 | General | Shows Find subtitles on videos; off dims every option below and stops lookups. Default: On. |
| 为新视频找字幕 | General | Gets subtitles for new videos in your languages while Maglev is open; turning it on asks first, because video names go to your sources. Default: Off. |
| 语言 | 正在查找 | The languages Maglev looks for, in order, on the Languages screen. Default: Empty, following your phone. |
| 听障字幕 | 正在查找 | Chooses what to do with subtitles that describe sounds: show them next to the others, prefer them, or avoid them. Default: Show both. |
| 字幕来源 | 来源 | Opens the list of subtitle sources, where each one can be turned on or off. |
| OpenSubtitles | 来源 | Opens OpenSubtitles, where you add an API key and can sign in to raise your daily download limit. |
| 字幕隐私 | General | A note that a subtitle lookup sends the video's file name and a fingerprint of the file to the sources you use, and nothing is sent before you tap Find subtitles. |

## 字幕来源

| Option | Section | Notes |
|---|---|---|
| 字幕来源 | General | Each subtitle source with its switch, the languages it finds, and a note when Maglev turned it off. |

## 自动下载

| Option | Section | Notes |
|---|---|---|
| 自动下载新条目 | General | Checks your feeds in the background and adds matching torrents. Default: Off. |
| 检查间隔 | General | How often the background check runs while auto-download is on. Default: 30 min. |
| 添加规则 | 规则 | Opens the rule editor to choose which new feed items are downloaded and from which feeds. |
| 立即检查 | 状态 | Runs a feed check right away instead of waiting for the next one; the status above shows what it found. |
| 打开订阅源 | 规则 | Opens the Feeds tab, where you follow feeds; it replaces Add rule until you follow one. |
| 跳过我已有的剧集 | 规则 | Adds each episode once, even when other qualities of it appear; off adds every matching item. Default: On. |
| 以暂停开始 | 规则 | Added torrents wait until you resume them. Default: Off. |
| 规则已开启 | 规则 | Whether this rule runs; off keeps it in the list but it adds nothing. Default: On. |

## OpenSubtitles

| Option | Section | Notes |
|---|---|---|
| 使用 OpenSubtitles | General | Searches OpenSubtitles by file fingerprint and title. Default: Off until you add an API key. |
| 用于自动字幕 | 今日额度 | Lets automatic subtitle searches for new videos use your OpenSubtitles downloads, up to your daily limit. Default: Off. |

## Storage · Saved folders

| Option | Section | Notes |
|---|---|---|
| 全部清空 | General | Empties the saved folder list after you confirm. Your files stay where they are. |
