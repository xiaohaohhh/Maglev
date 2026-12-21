package com.maglev.engine.share

/** Card copy. Mirrors `quickShareCopy` in constants/copy.ts; scripts/test-quick-share.js keeps the two equal. */
object QuickShareText {
    const val GETTING_DETAILS = "正在获取详情…"
    const val MAGNET_NAME = "磁力链接"
    const val TORRENT_NAME = "种子文件"
    const val ADDING = "正在添加…"
    const val SIZE_UNKNOWN = "大小未知"
    fun fileCount(n: Int) = "$n 个文件"
    const val SAVES_TO = "保存到"
    const val DOWNLOAD = "下载"
    const val DOWNLOAD_ANYWAY = "仍要下载"
    const val OPEN_IN_MAGLEV = "在 Maglev 中打开"
    const val FREE_UP_SPACE = "释放存储空间"
    const val FIND_VIDEOS = "在此页面查找视频"
    const val CLOSE = "关闭"
    const val CANCEL = "取消"
    const val WEB_PAGE = "这是网页链接，不是文件链接"
    const val CHECKING = "正在检查链接…"
    const val SERVER_BUSY = "服务器繁忙"
    const val COULD_NOT_CHECK = "无法检查此链接"
    const val TRY_AGAIN = "重试"
    const val PASTE_ANOTHER = "粘贴其他链接"

    /** The card's title over a share link's own words (`SHARE_*`, http_dl/share_link.rs), short enough for one line. */
    fun shareTitle(code: String): String = when (code) {
        "SHARE_PRIVATE" -> "私密文件"
        "SHARE_QUOTA" -> "今日下载次数已达上限"
        "SHARE_NOT_A_FILE" -> "此链接无法下载"
        "SHARE_FOLDER" -> "此链接指向文件夹"
        "SHARE_GONE" -> "找不到此文件"
        else -> "找不到此文件"
    }
    const val NO_LINK = "分享的内容中没有链接"
    const val COPY_DETAILS = "复制详情"
    const val DETAILS_CLIP_LABEL = "Maglev 分享详情"
    const val DETAILS_COPIED = "已复制，可以粘贴到问题报告中。"
    const val ALREADY_IN = "已在 Maglev 中"
    const val ADD_TO_QUEUE = "加入队列"
    const val ADDED_TO_QUEUE = "已加入队列"
    const val ADDING_TO_QUEUE = "正在加入队列"
    const val ADDED = "已添加到 Maglev"
    const val ADDED_SERVICE_LATER = "已添加到 Maglev，打开应用后开始下载。"
    const val COULD_NOT_ADD = "无法添加，请重试。"
    const val ENGINE_FAILED = "Maglev 无法启动。打开应用后重试。"

    /** The low-space line: the space to free, as formatted by the card. Mirrors `quickShareCopy.notEnoughSpace`. */
    fun notEnoughSpace(shortfall: String, othersPending: Boolean) =
        "存储空间不足。请释放 $shortfall 后再下载。" + if (othersPending) "其他下载任务占用了剩余空间。" else ""

    /** A magnet sent to the default debrid service; it reaches the service a few seconds later. Mirrors `quickShareCopy.sendingTo`. */
    fun sendingTo(service: String) = "正在发送到 $service"

    /** Some files of a share were skipped. [total] is how many the user shared. Mirrors `quickShareCopy.someKept`. */
    fun someKept(kept: Int, total: Int) = "共 $total 个文件，已添加 $kept 个，其余文件无法读取。"

    // The Quick card for a video link. Mirrors `quickShareCopy.video`.
    const val EXPERIMENTAL = "实验性功能"
    const val READING_VIDEO = "正在读取视频…"
    const val LOOKING_FOR_VIDEO = "正在查找此页面上的视频…"
    const val READING_PLAYLIST = "正在读取播放列表…"
    const val STILL_READING = "仍在读取，部分网站需要多等一会儿。"
    const val DOWNLOAD_AFTER_READ = "读取完成后会立即下载。"
    const val GETTING_READY = "正在准备视频下载功能…"
    const val MORE_OPTIONS = "更多选项"
    const val PICK_QUALITY = "选择画质"
    const val READ_THIS_VIDEO = "读取此视频"
    const val PAGE_LINK_TITLE = "这是视频页面链接"
    const val PART_OF_PLAYLIST = "此视频属于播放列表"
    const val GET_PLAYLIST = "获取播放列表"
    const val CHOOSE_VIDEOS = "选择视频"
    const val CHOOSE_SONGS = "选择歌曲"
    const val OPEN_IN_BROWSER = "在 Maglev 浏览器中打开"
    const val UPDATE_NOW = "立即更新"
    const val ADDING_TO_MAGLEV = "正在添加到 Maglev"
    const val SLOW_TITLE = "网站响应超时"
    const val SLOW_BODY = "Maglev 还会再尝试一会儿。你也可以在 Maglev 浏览器中打开此链接。"
    const val PLAYLIST_TITLE = "这是播放列表链接"
    const val PLAYLIST_BODY = "选择要下载的视频。"
    const val TOO_LONG_BODY = "请重试，或在 Maglev 浏览器中打开。"
    const val NO_SPACE_TITLE = "存储空间不足，无法下载此视频"
    const val ALREADY_BODY = "已在传输列表中。"
    const val SHOW = "查看"
    // Download right away: the bar, and the lines a card shows when the share opened it anyway. Mirrors
    // `quickShareCopy.bar` and `quickShareCopy.video` in constants/copy.ts.
    const val BAR_STARTS_LATER = "打开应用后开始下载。"
    const val BAR_ALREADY = "正在添加此视频"
    const val BAR_CANCELLED = "已取消"
    const val UNDO = "撤销"
    const val ASK_HINT = "视频画质设为每次询问。若要直接下载，请在「设置 › 视频网站」选择画质。"
    const val CHANGE = "更改"
    const val NEEDS_NOTIFICATIONS = "直接下载需要通知权限，请在设置中开启。"
    /** The bar's muted line before anything is read: the site and what will be saved, never a claim about the video. */
    fun barLine(site: String, what: String) = "$site · $what"
    const val STORAGE_TITLE = "Maglev 无法保存到你的下载文件夹"
    const val STORAGE_BODY = "请在存储设置中重新选择文件夹。"
    const val OPEN_STORAGE = "存储设置"

    // Sign-in for video sites. Mirrors `signInCopy` in constants/copy.ts (the card's words).
    const val NEEDS_TITLE_SHORT = "需要登录账号"
    const val SIGN_IN_CAPTION = "将在 Maglev 浏览器中打开，登录后请返回这里。"
    const val TRY_WITH_ACCOUNT = "用我的账号重试"
    const val ANOTHER_ACCOUNT = "换一个账号登录"
    const val OTHER_WAYS = "使用 Cookie 文件"
    const val OPEN_COOKIES_FILE = "打开 Cookie 文件"
    const val OPEN_SETTINGS = "打开设置"
    const val OPEN = "打开"
    const val YES = "是"
    const val NO = "否"
    const val YT_RISK = "使用账号大量下载可能导致 YouTube 限制或封禁账号。"
    const val PRIVATE_SIGN_IN_TITLE = "无痕浏览已开启"
    const val PRIVATE_SIGN_IN_BODY = "在此设备上，退出浏览器后登录状态将失效。"
    fun signInTo(site: String) = "登录 $site"
    fun signedInTo(site: String) = "已登录 $site"
    fun askNextTime(site: String) = "下次访问 $site 时自动使用你的账号？"

    /** The site's name in a sentence, or "This site" when the read didn't name one. */
    private fun siteOr(site: String?) = site?.takeIf { it.isNotEmpty() } ?: "此网站"

    /** The quality line before the read: the setting, never a claim about the video. */
    fun upTo(quality: String) = "最高 $quality"

    /** The Video | Audio switch. */
    const val SWITCH_LABEL = "保存为"
    const val VIDEO = "视频"
    const val AUDIO = "音频"
    const val PHOTO = "照片"
    /** On Photo: one photo with its size when the read gave one, or every photo of a carousel. As `photoCopy` in constants/copy.ts. */
    fun youllGetPhoto(width: Int?, height: Int?) = if (width != null && height != null) "将下载照片 · $width × $height" else "将下载此照片"
    fun youllGetAllPhotos(n: Int) = "将下载全部 $n 张照片"
    const val PHOTOS_ONE_BY_ONE = "按原始尺寸依次保存。"
    /** All, for a post of photos and videos: every item, photos as photos and videos as video. As `photoCopy` in constants/copy.ts. */
    const val ALL = "全部"
    fun youllGetEverything(photos: Int, videos: Int) =
        "将保存 " + (if (photos == 1) "1 张照片" else "$photos 张照片") + "和 " + (if (videos == 1) "1 个视频" else "$videos 个视频")
    fun allOneByOne(quality: String) =
        if (quality == "best") "照片使用原图，视频使用最佳画质，依次保存。" else "照片使用原图，视频最高 $quality，依次保存。"

    /** The quality line before the read, in Audio: the format, never a claim about the video. */
    const val M4A_AUDIO = "M4A 音频"
    const val MP3_AUDIO = "MP3 音频"

    /** The Audio format setting as the line before the read says it: what will be saved, not a claim about the video. */
    fun audioBeforeRead(format: String) = when (format) {
        "best" -> "最佳音质"
        "original" -> "原始音频"
        "opus" -> "Opus 音频"
        "mp3" -> MP3_AUDIO
        else -> M4A_AUDIO
    }
    const val NO_AUDIO = "此视频没有可供 Maglev 保存的音频。"
    const val TALLEST = "此视频的最高画质"
    /** The picked height has no decoder on this phone (every other height is the same, or it was picked by hand). */
    const val WONT_PLAY = "此手机的播放器不支持这种格式。"
    /** The Video quality setting reaches a taller height, but this phone can't play it, so a shorter one is picked. */
    const val TALLER_WONT_PLAY = "此手机无法播放更高分辨率的视频"

    /** "You'll get 1080p video · 252 MB", "You'll get 1080p video · ~252 MB", "You'll get M4A audio · size unknown": what the read says the file will be. */
    /** [size] is already a size label from `VideoSiteInfo.sizeLabel`, null when the site gave none. */
    fun youllGet(what: String, size: String?) = "将保存 $what · ${size ?: SIZE_UNKNOWN}"
    fun videoDescription(height: Int?, soundName: String?): String =
        (height?.let { "${it}p 视频" } ?: VIDEO) + (soundName?.let { "，${it}音轨" } ?: "")
    fun downloadSize(size: String) = "下载 $size"
    /** [line] is the Audio plan's own line ("Opus audio, 160 kbps · ~4.1 MB"): the kind, the bitrate and the size in one. */
    fun youllGetLine(line: String) = "将保存 $line"
    fun postVideos(n: Int) = "此帖子有 $n 个视频，Maglev 将保存第一个。"
    fun playlistMeta(n: Int, music: Boolean = false) =
        if (music) (if (n == 1) "播放列表 · 1 首歌曲" else "播放列表 · $n 首歌曲")
        else if (n == 1) "播放列表 · 1 个视频" else "播放列表 · $n 个视频"
    fun firstOf(shown: Int, total: Int) = "共 $total 项，显示前 $shown 项"
    fun unavailableLine(n: Int, songs: Boolean = false): String {
        val one = if (songs) "首歌曲" else "个视频"
        return if (n == 1) "有 1 $one 无法下载，可能已设为私密或被移除。" else "有 $n $one 无法下载，可能已设为私密或被移除。"
    }
    fun tooLong(host: String) = "$host 响应超时"
    fun freeUp(size: String) = "请释放 $size 空间后再下载。"

    /**
     * Error titles (banner style) per read error code. An unknown code is "Couldn't read this video". [source] only
     * matters for a missing sign-in: the cookies file has nothing for the site, or the browser isn't signed in.
     */
    fun errorTitle(code: String?, source: String? = null, post: Boolean = false): String = when (code) {
        "SITE_NOT_SUPPORTED" -> "这里没有 Maglev 可读取的视频"
        "SITE_STREAM_ONLY" -> "请通过 Maglev 浏览器保存此视频"
        "SITE_NO_FORMAT" -> "Maglev 无法保存此视频"
        "SITE_PROTECTED" -> "此视频受保护"
        "SITE_UNAVAILABLE" -> "此视频无法观看"
        "SITE_NEEDS_LOGIN" -> "需要你的账号"
        "SITE_SIGN_IN_REFUSED" -> "你的账号无法观看此视频"
        "SITE_BLOCKED_WITH_SIGN_IN" -> "YouTube 拒绝了请求"
        "SITE_RATE_LIMITED" -> "请求过多，请稍后再试"
        "SIGN_IN_PRIVATE" -> "无痕浏览已开启"
        "SIGN_IN_BROWSER_UNSUPPORTED" -> "无法使用 Maglev 浏览器"
        "SIGN_IN_MISSING" -> if (source == "file") "Cookie 文件中没有该站点的信息" else "需要登录账号"
        "SIGN_IN_FILE_UNREADABLE" -> "请重新导入 Cookie 文件"
        "SIGN_IN_UNAVAILABLE" -> "无法使用你的账号"
        "SITE_NO_VIDEO" -> "此帖子没有视频"
        "SITE_SNAPCHAT_DOWN" -> "稍后再试 Snapchat"
        "SITE_SNAPCHAT_STORY" -> "Maglev 无法保存此 Snapchat 内容"
        "STREAM_LIVE" -> "这是直播"
        "SITE_UPCOMING" -> "此视频尚未开始"
        "NETWORK" -> "未连接网络"
        "VIDEO_SITES_OUTDATED" -> "视频下载功能需要更新"
        "SITE_JS_ENGINE_FAILED" -> "这台设备无法读取 YouTube 视频"
        "SITE_BLOCKS_READER" -> "此网站正在阻止 Maglev 访问"
        "VIDEO_SITES_UNAVAILABLE" -> "视频网站功能不可用"
        "PLAYLIST_EMPTY" -> "此播放列表没有可下载的视频"
        "LAN_ADDRESS" -> "此地址位于本地网络"
        // A photo post is not a video: the general title names the post instead. As `videoReadErrorTitle` in constants/copy.ts.
        else -> if (post) "无法读取此帖子" else "无法读取此视频"
    }

    /**
     * The error's body. An unknown code gets the failed read's. [site] is the site that asked for an account
     * (`details.site`) and [source] where the account would have come from (`details.source`); neither is ever yt-dlp's text.
     */
    fun errorBody(code: String?, site: String? = null, source: String? = null, post: Boolean = false): String = when (code) {
        // [post] is a link to a post site (`VideoHosts.isPostLink`): its words say "post", as `videoSiteErrorMessage` does.
        "SITE_NOT_SUPPORTED" -> "这里没有 Maglev 可读取的视频。请在 Maglev 浏览器中打开页面查找视频。"
        "SITE_STREAM_ONLY" -> "此网站将视频拆成小片段传输。请在 Maglev 浏览器中打开并播放，再到“查找视频”中点按视频。"
        "SITE_NO_FORMAT" -> "此网站提供的视频格式暂不支持保存。请在 Maglev 浏览器中打开，查找其他可下载版本。"
        "SITE_PROTECTED" -> "此视频受到网站保护，Maglev 无法保存。"
        "SITE_UNAVAILABLE" -> "视频可能是私有内容、已删除，或在你所在地区被屏蔽。"
        "SITE_NEEDS_LOGIN" -> "${siteOr(site)} 仅向已登录的用户显示此${if (post) "帖子" else "视频"}。"
        "SITE_SIGN_IN_REFUSED" ->
            if (post) "你的${if (site != null) " $site " else ""}账号无法查看此帖子。帖子可能仅限会员查看或已设为私密。"
            else "你的${if (site != null) " $site " else ""}账号无法观看此视频。视频可能仅限会员观看或已设为私密。"
        "SITE_BLOCKED_WITH_SIGN_IN" -> "即使使用你的账号，YouTube 仍拒绝播放此视频。重新登录也无济于事，请稍后重试。"
        "SITE_RATE_LIMITED" -> {
            val s = site?.trim()?.ifEmpty { null }
            if (s != null && s != "youtube.com") "$s 正在限制你的账号或连接，请稍后重试。"
            else "YouTube 正在限制你的账号或连接，最长可能持续一小时。请稍后重试。"
        }
        "SIGN_IN_PRIVATE" -> "请关闭无痕浏览后再使用账号。在此手机上，关闭无痕浏览也会退出 Maglev 浏览器中的所有网站账号。"
        "SIGN_IN_BROWSER_UNSUPPORTED" -> "此手机上的 Maglev 浏览器无法共享登录状态。"
        "SIGN_IN_MISSING" ->
            if (source == "file") "导入的 Cookie 文件没有 ${site ?: "此网站"} 的登录信息。" else "${siteOr(site)} 仅向已登录的用户显示此${if (post) "帖子" else "视频"}。"
        "SIGN_IN_FILE_UNREADABLE" -> "Maglev 无法再打开已导入的 Cookie 文件。"
        "SIGN_IN_UNAVAILABLE" -> "Maglev 暂时无法使用你的账号，请重试。"
        "SITE_NO_VIDEO" -> "此帖子中没有视频。请在 Maglev 浏览器中打开查看。"
        "SITE_SNAPCHAT_DOWN" -> "暂时无法下载 Snapchat 内容。Maglev 会自动更新视频解析器，请稍后重试。"
        "SITE_SNAPCHAT_STORY" -> "无法保存 Snapchat 故事和个人主页。"
        "STREAM_LIVE" -> "直播结束后，Maglev 就能保存。"
        "SITE_UPCOMING" -> "请在视频发布后重试。"
        "READ_TIMEOUT" -> "网站未及时响应，请重试。"
        "NETWORK" -> "请连接互联网后重试。"
        "VIDEO_SITES_OUTDATED" -> "视频网站已拒绝应用自带的旧版解析器。Maglev 会在连接 Wi-Fi 后自动更新，你也可以点按“立即更新”。"
        "SITE_JS_ENGINE_FAILED" -> "YouTube 所需的 Maglev 组件无法在这部手机上运行。重新安装 Maglev 可能解决此问题。"
        "SITE_BLOCKS_READER" -> "此网站暂时不允许 Maglev 读取此页面。请在 Maglev 浏览器中打开。"
        "VIDEO_SITES_UNAVAILABLE" -> "此版本不支持视频网站功能。"
        "PLAYLIST_EMPTY" -> "播放列表为空，或其中的视频均已设为私密或被移除。"
        "LAN_ADDRESS" -> "Maglev 不会读取本地网络地址上的视频。"
        else -> if (post) "无法读取此帖子，请重试。" else "网站暂时出错，请重试。"
    }
}

/**
 * What a read error offers: Maglev's browser, a new read, Close, the video support update, or Open (Download options for
 * the link, where the sign-in block is).
 */
enum class ErrorStep { BROWSER, RETRY, CLOSE, UPDATE, OPEN }

/**
 * The main and second action for each read error. Mirrors `videoSiteErrorAction` in utils/videoSites.ts: Try again
 * only where a second read can work, Maglev's browser where it can still save the video, Close where neither helps.
 * Any code not listed is a failed read.
 */
object VideoErrorSteps {
    fun of(code: String?): Pair<ErrorStep, ErrorStep?> = when (code) {
        // A sign-in code opens Download options, which reads again and shows the code's block (RATE_LIMITED has no way on).
        "SITE_NEEDS_LOGIN", "SITE_SIGN_IN_REFUSED", "SITE_BLOCKED_WITH_SIGN_IN", "SIGN_IN_PRIVATE", "SIGN_IN_MISSING",
        "SIGN_IN_FILE_UNREADABLE", "SIGN_IN_BROWSER_UNSUPPORTED", "SIGN_IN_UNAVAILABLE" -> ErrorStep.OPEN to ErrorStep.CLOSE
        "SITE_RATE_LIMITED" -> ErrorStep.CLOSE to null
        "SITE_NOT_SUPPORTED", "SITE_NO_FORMAT", "SITE_STREAM_ONLY", "SITE_UNAVAILABLE", "SITE_NO_VIDEO", "PLAYLIST_EMPTY" ->
            ErrorStep.BROWSER to ErrorStep.CLOSE
        "SITE_PROTECTED", "SITE_UPCOMING", "SITE_SNAPCHAT_DOWN", "SITE_SNAPCHAT_STORY", "LAN_ADDRESS", "VIDEO_SITES_UNAVAILABLE" -> ErrorStep.CLOSE to null
        "STREAM_LIVE", "SITE_JS_ENGINE_FAILED", "SITE_BLOCKS_READER" -> ErrorStep.CLOSE to ErrorStep.BROWSER
        "VIDEO_SITES_OUTDATED" -> ErrorStep.UPDATE to ErrorStep.CLOSE
        "NETWORK" -> ErrorStep.RETRY to ErrorStep.CLOSE
        else -> ErrorStep.RETRY to ErrorStep.BROWSER
    }

    /**
     * The one action a background job's notification and its Transfers line offer, as `VideoJob.action` names it.
     * Mirrors `videoJobAction` in utils/videoSites.ts. Every code has one: where the card would only close, a job that
     * may be out by now offers Try again, a post with nothing to save opens it in Maglev's browser, and the rest Show
     * (Transfers, where the line explains and can be dismissed). A full or lost download folder opens Storage settings.
     */
    fun jobAction(code: String?): String = when (code) {
        "SITE_UPCOMING" -> "try_again"
        "SITE_PROTECTED", "LAN_ADDRESS", "VIDEO_SITES_UNAVAILABLE", "SITE_RATE_LIMITED" -> "show"
        "PERMISSION", "DISK_FULL" -> "storage"
        else -> {
            val (main, second) = of(code)
            when (if (main != ErrorStep.CLOSE) main else second ?: ErrorStep.CLOSE) {
                ErrorStep.BROWSER -> "open_browser"
                ErrorStep.RETRY -> "try_again"
                ErrorStep.UPDATE -> "update"
                ErrorStep.OPEN -> "open"
                ErrorStep.CLOSE -> "show"
            }
        }
    }
}
