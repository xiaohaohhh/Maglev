# v1.7 人工审校清单

维护者已确认 v1.7 全部译文及小轮 4 的 17 条高风险对照。486 条 `draft` 和 46 条 `needs_review` 已转为 `approved`。词典现有 4,230 条 `approved`，其中 137 条继续标记为 `high_risk`，无待审词条。

以下对照为早期审校快照，表内状态和文案记录当时提出的版本；最终状态及译文以 `zh-Hans.json` 为准。译文审校不代替 APK 验证和真机冒烟。

## 高风险审校快照

同一原文可含通用词条和位置专用词条，分别列出，避免遗漏待审记录。文件行号取自上游 v1.7 扫描快照。

| 文件或词条 | 英文原文 | 当前中文 | 状态与风险原因 |
|---|---|---|---|
| constants/copy.ts:1981〔通用〕 | ${host} is on ${list}, a list of sites known for scams and malware. | ${host} 已被列入 ${list}；该列表收录已知涉及诈骗和恶意软件的网站。 | draft：第三方清单的诈骗和恶意软件警示 |
| constants/copy.ts:1028〔通用〕 | Delete files from your phone? | 从手机中删除这些文件？ | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:1450〔通用〕 | Download right away needs notifications. Turn them on in Settings. | 立即下载需要通知权限，请在设置中开启通知。 | draft：系统权限或后台运行 |
| app/(tabs)/settings.tsx:129〔通用〕 | Grant access | 授予访问权限 | draft：系统权限或后台运行 |
| constants/copy.ts:1026〔通用〕 | Remove and delete files | 移除并删除文件 | draft：不可撤销删除、存储位置或访问风险 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/util/TorrentFetcher.kt:98〔通用〕 | That link sent Maglev to a device on your own network or to this phone, so it was not followed. | 此链接将 Maglev 指向本地网络中的设备或这部手机，因此 Maglev 没有继续访问。 | needs_review：本地网络拦截 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/util/TorrentFetcher.kt:98 | That link sent Maglev to a device on your own network or to this phone, so it was not followed. | 此链接将 Maglev 指向本地网络中的设备或这部手机，因此 Maglev 没有继续访问。 | draft：本地网络拦截 |
| constants/copy.ts:720〔通用〕 | The folder was moved or deleted, or access was removed. | 文件夹已移动、被删除，或访问权限已撤销。 | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:1030〔通用〕 | This removes ${count} ${count === 1 ? 'item' : 'items'} and deletes ${size} from your phone. There is no undo. | 此操作将移除 ${count} ${count === 1 ? 'item' : 'items'}，并从手机中删除 ${size} 的文件。此操作无法撤销。 | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:1297〔通用〕 | This removes every recorded download, day and month. Your downloaded files stay. This can't be undone. | 这会清空所有下载记录以及每日和每月统计。已下载的文件会保留。此操作无法撤销。 | draft：不可撤销删除、存储位置或访问风险 |
| app/(tabs)/settings.tsx:129 | Grant access | 授予访问权限 | draft：系统权限或后台运行 |
| app/settings/assistant.tsx:23 | Adds an Assistant tab. Nothing is sent while it's off. | 添加「助手」标签页。关闭时不会发送任何内容。 | draft：向助手服务发送数据的隐私承诺 |
| constants/browserSettingsCopy.ts:136 | Let ${host} send you to this address. | 允许 ${host} 将你跳转到此地址。 | draft：允许站点重定向 |
| constants/clipboardCopy.ts:9 | Maglev reads the clipboard when you open it. Android 12+ shows a notice. | 打开 Maglev 时，它会读取剪贴板。Android 12 及以上版本会显示提示。 | draft：剪贴板隐私及系统通知 |
| constants/copy.ts:720 | The folder was moved or deleted, or access was removed. | 文件夹已移动或删除，或者访问权限已被撤销。 | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:773 | Android may stop downloads to save battery. Allow Maglev to keep running? | Android 可能会为节省电量而停止下载。是否允许 Maglev 保持后台运行？ | draft：系统权限或后台运行 |
| constants/copy.ts:772 | Keep running | 保持后台运行 | draft：系统权限或后台运行 |
| constants/copy.ts:769 | Finished files are saved here. You can change it later in Settings. | 下载完成的文件会保存在这里。之后可以在设置中更改。 | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:768 | Download folder | 下载文件夹 | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:777 | Large downloads can use a lot of your data plan. | 下载大文件可能会消耗大量移动数据。 | draft：移动数据消耗 |
| constants/copy.ts:776 | Download on mobile data? | 使用移动数据下载？ | draft：移动数据消耗 |
| constants/copy.ts:765 | Maglev tells you when a download finishes, and shows progress while it runs in the background. | Maglev 会在下载完成时提醒你，也会在后台下载时显示进度。 | draft：引导页能力说明（位于权限引导流程） |
| constants/copy.ts:764 | Know when it is done | 接收下载完成提醒 | draft：系统权限或后台运行 |
| constants/copy.ts:760 | Share it to Maglev, or paste it here. Torrents work too. | 将链接分享给 Maglev，或粘贴到这里。也支持种子。 | draft：引导页能力说明（位于权限引导流程） |
| constants/copy.ts:761 | Search many sources at once, find videos in the browser, and follow feeds for new releases. | 同时搜索多个来源，在浏览器中查找视频，或通过订阅源追踪更新。 | draft：引导页能力说明（位于权限引导流程） |
| constants/copy.ts:759 | Download almost any link | 下载来自各种链接的内容 | draft：引导页能力说明（位于权限引导流程） |
| constants/copy.ts | This removes ${count} items and deletes ${size} from your phone. There is no undo. | 将移除 ${count} 个任务，并从手机中删除 ${size} 的文件。此操作无法撤销。 | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:1028 | Delete files from your phone? | 要从手机中删除文件吗？ | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:1026 | Remove and delete files | 移除并删除文件 | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:1297 | This removes every recorded download, day and month. Your downloaded files stay. This can't be undone. | 将清除所有下载统计，包括每日和每月记录。已下载的文件会保留。此操作无法撤销。 | draft：不可撤销删除、存储位置或访问风险 |
| constants/copy.ts:1450 | Download right away needs notifications. Turn them on in Settings. | 立即下载需要通知权限。请在设置中开启通知。 | draft：系统权限或后台运行 |
| constants/copy.ts:1617 | To install updates, allow Maglev to install apps. | 要安装更新，请允许 Maglev 安装应用。 | draft：安装应用权限（官方 APK 自更新入口停用） |
| constants/copy.ts:1981 | ${host} is on ${list}, a list of sites known for scams and malware. | ${host} 位于 ${list}。该列表收录了已知涉及诈骗和恶意软件的站点。 | draft：第三方清单的诈骗和恶意软件警示 |

## 文案变更

本节保留原先 46 条 `needs_review` 的对照。旧文依据阶段 2A 的位置匹配；对原生扫描器因分支移位而误配的行，已按旧版错误码或条件分支重新核对。

| 文件 | 旧英文 | 新英文 | 建议中文 |
|---|---|---|---|
| modules/maglev-engine/android/src/main/java/com/maglev/engine/videosites/VideoNotices.kt:249 | ${n.notAdded} couldn't be downloaded. |  ${n.notAdded} couldn't be downloaded. |  有 ${n.notAdded} 项无法下载。 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/service/TileModel.kt:26 | 无同义旧提示；原分支显示 No transfers | ${s.notStarted} not started | ${s.notStarted} 项未开始 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:233 | ${siteOr(site)} only shows this ${if (post) "post" else "video"} to people who are signed in.〔原文不变，扫描位置偏移〕 | ${siteOr(site)} only shows this ${if (post) "post" else "video"} to people who are signed in. | ${siteOr(site)} 仅向已登录的用户显示此内容（${if (post) "post" else "video"}）。 |
| constants/copy.ts:461 | Don't keep history or open tabs, and clear cookies and cached pages from sites you visit when you leave the browser. Site storage and third-party cookies can stay. | No history or tabs kept. Cookies are cleared when you leave. Site storage and third-party cookies can stay. | 不会保留浏览记录或标签页。离开时会清除 Cookie。网站存储的数据和第三方 Cookie 可能仍会保留。 |
| components/settings/RetrySection.tsx:11 | Off: stop after 3 tries. | Off: stops after 3 tries. | 关闭后，尝试 3 次便停止。 |
| components/assistant/provider/OpenRouterSignIn.tsx:20 | One key for many models. You sign in on openrouter.ai, then paste the code it shows you. | One account works with many AI models. You sign in on openrouter.ai, then paste the code it shows you. | 一个账号可使用多种 AI 模型。请先在 openrouter.ai 登录，然后粘贴页面上显示的代码。 |
| constants/browserSettingsCopy.ts:70；constants/tipsCopy.ts:111 | Opens the secure version of a site when there is one. | Opens the secure version of a site first, and falls back to http if it fails. | 优先通过 HTTPS 打开网站，失败后改用 HTTP。 |
| app/settings/video-sites.tsx:128 | Maglev takes this height, or the closest one below it. HDR versions are their own choices on the download screen and are never picked for you. | Or the closest one below it. Picks a normal (SDR) version when there is one. | 没有时选择低于且最接近该画质的选项。有普通（SDR）版本时优先选择。 |
| constants/browserSettingsCopy.ts:117 | Pages load with ads and trackers. Lists still update, so they are ready when you turn it back on. | Pages load with ads and trackers. | 打开网页时会加载广告和跟踪器。 |
| constants/tipsCopy.ts:86 | Paste a link to a video page, or share it to Maglev. Maglev lists the qualities and you pick one. Experimental: some sites may fail. | Paste a link to a video page, or share it to Maglev. Maglev lists the qualities and you pick one. Some sites may fail. | 粘贴视频页面链接，或将链接分享到 Maglev。Maglev 会列出画质供你选择。部分网站可能无法下载。 |
| constants/browserSettingsCopy.ts:58 | Pop-ups never open. Site settings and Blocked pop-ups count them. | Pop-ups never open. | 不打开任何弹出窗口。 |
| components/settings/RetrySection.tsx:10 | Keep trying | Retry with no limit | 无限重试 |
| constants/tipsCopy.ts:91 | Share or paste a song, album or playlist link from YouTube Music, SoundCloud or JioSaavn. It saves as audio. For an album or playlist, tick the songs you want. | Share or paste a song, album or playlist link from YouTube Music, SoundCloud, Bandcamp, Audiomack or JioSaavn. It saves as audio. For an album or playlist, tick the songs you want. | 分享或粘贴来自 YouTube Music、SoundCloud、Bandcamp、Audiomack 或 JioSaavn 的歌曲、专辑或播放列表链接，即可保存为音频。下载专辑或播放列表时，可勾选想保存的歌曲。 |
| components/settings/QueueSection.tsx:98 | Share until I have uploaded N× the size | Share until I have uploaded this many times the size | 上传到文件大小的指定倍数后停止 |
| constants/copy.ts:480 | Cookies sign you out of sites. Clearing them also resets the checks Search passed with Cloudflare. | Signs you out of sites and resets site checks passed in Search. | 退出所有网站的登录状态，并重置在搜索中已通过的网站验证。 |
| constants/browserSettingsCopy.ts:114 | Sites where "Blocking on this site" is off. Turn it off from a page's ⋮ menu, in Site settings. Remove a site to block on it again. | Sites with blocking off. Remove one to block it again. | 这些网站已关闭拦截。从列表中移除某个网站即可重新拦截。 |
| components/settings/QueueSection.tsx:76 | Give up on a stuck torrent after | Stop a stuck torrent after | Torrent 停滞多久后停止 |
| app/settings/interface.tsx:77 | System follows your phone's dark or light setting. | System follows your phone. | 选择「跟随系统」时使用手机的设置。 |
| constants/browserSettingsCopy.ts:66 | Tells every site you visit, through Global Privacy Control. Sites that read it on their server only see it when you open an address yourself. | Tells every site you visit. Some only see it on pages you open yourself. | 向你访问的每个网站发送此信号。有些网站只会在你亲自打开页面时收到。 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/util/TorrentFetcher.kt:102 | That link is not valid.〔原文不变，扫描位置偏移〕 | That link is not valid. | 此链接无效。 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/util/TorrentFetcher.kt:98 | 无；v1.7 新增本地网络拦截提示 | That link sent Maglev to a device on your own network or to this phone, so it was not followed. | 此链接将 Maglev 指向本地网络中的设备或这部手机，因此 Maglev 没有继续访问。 |
| constants/selfUpdateCopy.ts:21 | The newest yt-dlp didn't run on this phone, so Maglev kept the one that works. | The newest video reader didn't run on this phone, so Maglev kept the one that works. | 最新版视频读取组件无法在这部手机上运行，Maglev 保留了可用的版本。 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/util/TorrentFetcher.kt:100 | The server took too long to answer.〔原文不变，扫描位置偏移〕 | The server took too long to answer. | 服务器响应超时。 |
| constants/selfUpdateCopy.ts:20 | yt-dlp is up to date${version ? ` (${version})` : ''} | The video reader is up to date${version ? ` (${version})` : ''} | 视频读取组件已是最新版本${version ? ` (${version})` : ''} |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:236 | There's no video in this post. Open it in Maglev's browser to see it.〔原文不变，扫描位置偏移〕 | There's no video in this post. Open it in Maglev's browser to see it. | 这条帖子没有视频。可在 Maglev 浏览器中查看帖子。 |
| constants/debridSettingsCopy.ts:47 | TorBox Free accounts can't be used from apps. TorBox's website still works. A paid TorBox plan lets Maglev use it. | TorBox Free doesn't work in apps. A paid plan does. | TorBox 免费套餐不支持在应用内使用，付费套餐支持。 |
| app/settings/interface.tsx:166 | Shows total download and upload speed above your transfers, with Pause all. | Total speed and Pause all, above Transfers. | 在传输列表上方显示总速度和「全部暂停」。 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:240；modules/maglev-engine/android/src/main/java/com/maglev/engine/videosites/VideoSites.kt:1290 | Try again once it's out.〔原文不变，扫描位置偏移〕 | Try again once it's out. | 请在发布后重试。 |
| app/settings/storage.tsx:22 | Turning this off shows only new files. Files already hidden show up the next time they are scanned. | Turn it off and new files show in gallery apps at once. Older ones can take a while to appear. | 关闭后，新文件会立即显示在相册应用中。旧文件可能需要等一会儿才会出现。 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:230 | Turn off private browsing to use your account. On this phone, turning it off also signs you out of every site in Maglev's browser.〔原文不变，扫描位置偏移〕 | Turn off private browsing to use your account. On this phone, turning it off also signs you out of every site in Maglev's browser. | 请关闭无痕浏览以使用你的账号。在这部手机上，关闭无痕浏览也会退出 Maglev 浏览器中所有已登录的网站。 |
| components/settings/VideoSiteUpdates.tsx:84 | Keep video sites working | Update automatically | 自动更新 |
| components/settings/VideoSiteUpdates.tsx:90 | Keep video sites working | Update the video reader automatically | 自动更新视频读取组件 |
| constants/selfUpdateCopy.ts:19 | Updated yt-dlp to ${version ?? 'the newest version'} | Updated the video reader to ${version ?? 'the newest version'} | 已将视频读取组件更新到 ${version ?? 'the newest version'} |
| constants/browserSettingsCopy.ts:69；constants/tipsCopy.ts:111 | Try https first | Use https when possible | 尽可能使用 HTTPS |
| constants/selfUpdateCopy.ts:7 | yt-dlp ${version ?? 'built in'} · ${checked ? `checked ${checked}` : 'not checked yet'} | Version ${version ?? 'built in'} · ${checked ? `checked ${checked}` : 'not checked yet'} | 版本 ${version ?? 'built in'} · ${checked ? `checked ${checked}` : 'not checked yet'} |
| constants/browserSettingsCopy.ts:150 | Hides video and audio under 1 MB and images under 50 KB in the list of found files. | Video and audio under 1 MB, images under 50 KB. | 视频和音频小于 1 MB，图片小于 50 KB。 |
| components/settings/VideoSiteUpdates.tsx:105 | Video site helper | Video reader | 视频读取组件 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:202 | Video sites aren't available〔原文不变，扫描位置偏移〕 | Video sites aren't available | 视频网站功能不可用 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:246 | Video sites aren't available in this build.〔原文不变，扫描位置偏移〕 | Video sites aren't available in this build. | 此版本不支持视频网站功能。 |
| components/settings/PartsSection.tsx:26 | Video stream chunks at once | Video stream parts at once | 同时下载的视频片段数 |
| components/settings/VideoSiteUpdates.tsx:80 | Keeping video sites working | Video support | 视频支持 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:243 | Video support still runs the version that came with the app, and sites refuse it. Maglev gets the new one by itself on Wi-Fi, or tap Update now.〔原文不变，扫描位置偏移〕 | Video support still runs the version that came with the app, and sites refuse it. Maglev gets the new one by itself on Wi-Fi, or tap Update now. | 视频读取组件仍在使用应用自带的版本，网站已拒绝访问。Maglev 会在连接 Wi-Fi 时自动获取新版，你也可以点按「立即更新」。 |
| constants/browserSettingsCopy.ts:78 | Pages open in Maglev's browser. File and video links open a card where you can download them. | Web pages open in Maglev's browser. File and video links open a download card. | 网页会在 Maglev 浏览器中打开。文件和视频链接会打开下载卡片。 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:228 | YouTube is limiting your account or connection for up to an hour. Try again later.〔原文不变，扫描位置偏移〕 | YouTube is limiting your account or connection for up to an hour. Try again later. | YouTube 正在限制你的账号或连接，最长可能持续一小时。请稍后重试。 |
| modules/maglev-engine/android/src/main/java/com/maglev/engine/share/QuickShareText.kt:244 | YouTube needs a part of Maglev that doesn't run on this phone. Reinstalling Maglev may fix it.〔原文不变，扫描位置偏移〕 | YouTube needs a part of Maglev that doesn't run on this phone. Reinstalling Maglev may fix it. | YouTube 所需的 Maglev 组件无法在这部手机上运行。重新安装 Maglev 可能解决此问题。 |
| components/settings/QueueSection.tsx:99 | Stop sharing after you upload this many times the size. 1.0 means one full copy. | ×1 means one full copy, ×2 means two. | ×1 表示上传一份完整副本，×2 表示上传两份。 |

## 历史插值残差

[历史插值残差](residual-report.md) 中的 `MISSING_AT_ANCHOR` 和 `AMBIGUOUS` 是候选差异块，不是已确认的用户可见漏翻。按恢复、重译、回放覆盖、非 UI、上游移除或待核查记录出处；未判定项不得记作已解决。

- 初始 373 个插值候选：329 个 TypeScript/JavaScript、44 个 Kotlin。另有 10 个块已被上游移除，不计入 373。
- TypeScript 结构比对确认 4 块可无损恢复（统计概览、Debrid 卡片、通用文案、字幕各一处），另有 1 块旧译已存在，尚不能证明它来自通用回放。其余 324 块未按这条保守规则判定。
- Kotlin 复扫给出 1 块原位仍缺译和 24 块歧义。与初次扫描的分类并非一一对应，不把差值当作恢复数。原位缺译是 `SafStorageManager.kt` 的同名文件夹处理建议。未运行 Kotlin 单测或真机验证。
- 本次增量门禁的 55 处已消除（TypeScript 41、Kotlin 14）。该门禁不覆盖未改原文、扫描器未识别文案或所有插值内部字符串。
- 最新全量回归：133 通过、0 跳过、72 失败。剩余失败包含旧英文期望和仍需核实的功能契约，当前不是可发布基线。
