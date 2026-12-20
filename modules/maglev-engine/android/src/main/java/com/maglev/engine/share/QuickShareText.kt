package com.maglev.engine.share

/** Card copy. Mirrors `quickShareCopy` in constants/copy.ts; scripts/test-quick-share.js keeps the two equal. */
object QuickShareText {
    const val GETTING_DETAILS = "正在获取详情…"
    const val MAGNET_NAME = "磁力链接"
    const val TORRENT_NAME = "种子文件"
    const val ADDING = "正在添加…"
    const val SIZE_UNKNOWN = "大小未知"
    const val SAVES_TO = "Saves to"
    const val DOWNLOAD = "Download"
    const val DOWNLOAD_ANYWAY = "Download anyway"
    const val OPEN_IN_MAGLEV = "Open in Maglev"
    const val FREE_UP_SPACE = "Free up space"
    const val FIND_VIDEOS = "Find videos on this page"
    const val CLOSE = "Close"
    const val CANCEL = "Cancel"
    const val WEB_PAGE = "This is a web page, not a file"
    const val CHECKING = "Checking the link…"
    const val SERVER_BUSY = "The server is busy"
    const val COULD_NOT_CHECK = "Couldn't check this link"
    const val TRY_AGAIN = "Try again"
    const val PASTE_ANOTHER = "Paste another link"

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
    const val DETAILS_COPIED = "已复制，可以粘贴到问题报告中。"
    const val ALREADY_IN = "已在 Maglev 中"
    const val ADD_TO_QUEUE = "Add to queue"
    const val ADDED_TO_QUEUE = "Added to queue"
    const val ADDING_TO_QUEUE = "Adding to queue"
    const val ADDED = "Added to Maglev"
    const val ADDED_SERVICE_LATER = "Added to Maglev. It starts when you open the app."
    const val COULD_NOT_ADD = "Couldn't add that. Try again."
    const val ENGINE_FAILED = "Maglev couldn't start. Open the app and try again."

    /** The low-space line: the space to free, as formatted by the card. Mirrors `quickShareCopy.notEnoughSpace`. */
    fun notEnoughSpace(shortfall: String, othersPending: Boolean) =
        "存储空间不足。请释放 $shortfall 后再下载。" + if (othersPending) "其他下载任务占用了剩余空间。" else ""

    /** A magnet sent to the default debrid service; it reaches the service a few seconds later. Mirrors `quickShareCopy.sendingTo`. */
    fun sendingTo(service: String) = "正在发送到 $service"

    /** Some files of a share were skipped. [total] is how many the user shared. Mirrors `quickShareCopy.someKept`. */
    fun someKept(kept: Int, total: Int) = "Added $kept of $total files. The rest couldn't be read."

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
    const val SLOW_BODY = "Maglev keeps trying for a little longer. You can also open it in Maglev's browser."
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
    const val STORAGE_TITLE = "Maglev 无法保存到下载文件夹"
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
    const val PHOTOS_ONE_BY_ONE = "完整大小，逐个保存。"
    /** All, for a post of photos and videos: every item, photos as photos and videos as video. As `photoCopy` in constants/copy.ts. */
    const val ALL = "全部"
    fun youllGetEverything(photos: Int, videos: Int) =
        "You'll get " + (if (photos == 1) "1 photo" else "$photos photos") + " and " + (if (videos == 1) "1 video" else "$videos videos")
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
    const val WONT_PLAY = "This phone's player can't play this format."
    /** The Video quality setting reaches a taller height, but this phone can't play it, so a shorter one is picked. */
    const val TALLER_WONT_PLAY = "Taller sizes won't play on this phone"

    /** "You'll get 1080p video · 252 MB", "You'll get 1080p video · ~252 MB", "You'll get M4A audio · size unknown": what the read says the file will be. */
    /** [size] is already a size label from `VideoSiteInfo.sizeLabel`, null when the site gave none. */
    fun youllGet(what: String, size: String?) = "You'll get $what · ${size ?: "size unknown"}"
    /** [line] is the Audio plan's own line ("Opus audio, 160 kbps · ~4.1 MB"): the kind, the bitrate and the size in one. */
    fun youllGetLine(line: String) = "将保存 $line"
    fun postVideos(n: Int) = "此帖子有 $n 个视频，Maglev 将保存第一个。"
    fun playlistMeta(n: Int, music: Boolean = false) =
        if (music) (if (n == 1) "Playlist · 1 song" else "播放列表 · $n 个视频")
        else if (n == 1) "Playlist · 1 video" else "Playlist · $n videos"
    fun firstOf(shown: Int, total: Int) = "Showing the first $shown of $total"
    fun unavailableLine(n: Int, songs: Boolean = false): String {
        val one = if (songs) "song" else "video"
        return if (n == 1) "1 $one can't be downloaded. It's private or removed." else "$n ${one}s can't be downloaded. They're private or removed."
    }
    fun tooLong(host: String) = "$host 响应超时"
    fun freeUp(size: String) = "请释放 $size 空间后再下载。"

    /**
     * Error titles (banner style) per read error code. An unknown code is "Couldn't read this video". [source] only
     * matters for a missing sign-in: the cookies file has nothing for the site, or the browser isn't signed in.
     */
    fun errorTitle(code: String?, source: String? = null, post: Boolean = false): String = when (code) {
        "SITE_NOT_SUPPORTED" -> "No video Maglev can read here"
        "SITE_STREAM_ONLY" -> "请通过 Maglev 浏览器保存此视频"
        "SITE_NO_FORMAT" -> "Maglev 无法保存此视频"
        "SITE_PROTECTED" -> "此视频受保护"
        "SITE_UNAVAILABLE" -> "此视频无法观看"
        "SITE_NEEDS_LOGIN" -> "需要你的账号"
        "SITE_SIGN_IN_REFUSED" -> "你的账号无法观看此视频"
        "SITE_BLOCKED_WITH_SIGN_IN" -> "YouTube 已拦截"
        "SITE_RATE_LIMITED" -> "请求过多，请稍后再试"
        "SIGN_IN_PRIVATE" -> "无痕浏览已开启"
        "SIGN_IN_BROWSER_UNSUPPORTED" -> "无法使用 Maglev 浏览器"
        "SIGN_IN_MISSING" -> if (source == "file") "不在你的 Cookies 文件中" else "需要登录账号"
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
        "SITE_BLOCKS_READER" -> "This site is blocking Maglev"
        "VIDEO_SITES_UNAVAILABLE" -> "Video sites aren't available"
        "PLAYLIST_EMPTY" -> "Nothing to download in this playlist"
        "LAN_ADDRESS" -> "This address is on your own network"
        // A photo post is not a video: the general title names the post instead. As `videoReadErrorTitle` in constants/copy.ts.
        else -> if (post) "Couldn't read this post" else "Couldn't read this video"
    }

    /**
     * The error's body. An unknown code gets the failed read's. [site] is the site that asked for an account
     * (`details.site`) and [source] where the account would have come from (`details.source`); neither is ever yt-dlp's text.
     */
    fun errorBody(code: String?, site: String? = null, source: String? = null, post: Boolean = false): String = when (code) {
        // [post] is a link to a post site (`VideoHosts.isPostLink`): its words say "post", as `videoSiteErrorMessage` does.
        "SITE_NOT_SUPPORTED" -> "这里没有 Maglev 可读取的视频。请在 Maglev 浏览器中打开页面查找视频。"
        "SITE_STREAM_ONLY" -> "此网站将视频拆成小片段传输。请在 Maglev 浏览器中打开并播放，再到“查找视频”中点按视频。"
        "SITE_NO_FORMAT" -> "The site offers it in a way Maglev can't save yet. Open it in Maglev's browser to look for another copy."
        "SITE_PROTECTED" -> "此视频受到网站保护，Maglev 无法保存。"
        "SITE_UNAVAILABLE" -> "视频可能是私有内容、已删除，或在你所在地区被屏蔽。"
        "SITE_NEEDS_LOGIN" -> "${siteOr(site)} only shows this ${if (post) "post" else "video"} to people who are signed in."
        "SITE_SIGN_IN_REFUSED" ->
            if (post) "Your ${if (site != null) "$site " else ""}account can't see this post. It may be for members only or private."
            else "Your ${if (site != null) "$site " else ""}account can't watch this video. It may be for members only or private."
        "SITE_BLOCKED_WITH_SIGN_IN" -> "YouTube blocked this video even with your account. Signing in again won't help. Try again later."
        "SITE_RATE_LIMITED" -> {
            val s = site?.trim()?.ifEmpty { null }
            if (s != null && s != "youtube.com") "$s is limiting your account or connection for now. Try again later."
            else "YouTube is limiting your account or connection for up to an hour. Try again later."
        }
        "SIGN_IN_PRIVATE" -> "Turn off private browsing to use your account. On this phone, turning it off also signs you out of every site in Maglev's browser."
        "SIGN_IN_BROWSER_UNSUPPORTED" -> "Maglev's browser can't share its sign-in on this phone."
        "SIGN_IN_MISSING" ->
            if (source == "file") "The cookies file you imported has nothing for ${site ?: "this site"}." else "${siteOr(site)} only shows this ${if (post) "post" else "video"} to people who are signed in."
        "SIGN_IN_FILE_UNREADABLE" -> "Maglev 暂时无法使用你的账号，请重试。"
        "SIGN_IN_UNAVAILABLE" -> "此帖子中没有视频。请在 Maglev 浏览器中打开查看。"
        "SITE_NO_VIDEO" -> "There's no video in this post. Open it in Maglev's browser to see it."
        "SITE_SNAPCHAT_DOWN" -> "Snapchat isn't working right now. Maglev updates its video reader on its own, so try again later."
        "SITE_SNAPCHAT_STORY" -> "Snapchat stories and profiles can't be saved."
        "STREAM_LIVE" -> "Maglev can save it once the stream has ended."
        "SITE_UPCOMING" -> "Try again once it's out."
        "READ_TIMEOUT" -> "请连接互联网后重试。"
        "NETWORK" -> "Connect to the internet, then try again."
        "VIDEO_SITES_OUTDATED" -> "Video support still runs the version that came with the app, and sites refuse it. Maglev gets the new one by itself on Wi-Fi, or tap Update now."
        "SITE_JS_ENGINE_FAILED" -> "YouTube needs a part of Maglev that doesn't run on this phone. Reinstalling Maglev may fix it."
        "SITE_BLOCKS_READER" -> "This site isn't letting Maglev read this page right now. Open it in Maglev's browser instead."
        "VIDEO_SITES_UNAVAILABLE" -> "Video sites aren't available in this build."
        "PLAYLIST_EMPTY" -> "It's empty, or every video in it is private or removed."
        "LAN_ADDRESS" -> "Maglev doesn't read video from addresses on your own network."
        else -> if (post) "Couldn't read this post. Try again." else "Something went wrong on the site's side. Try again."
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
