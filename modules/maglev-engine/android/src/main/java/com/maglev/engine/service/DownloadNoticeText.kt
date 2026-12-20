package com.maglev.engine.service

/**
 * Every word the download notifications show, with no Android types so JVM tests can check them (the twin of
 * `QueueText` for the video queue). The model decides which line applies; this object only spells it.
 */
object DownloadNoticeText {
    /** U+00B7 with a space each side, the separator in every line. */
    const val SEP = " · "
    private const val ELLIPSIS = "…"
    private const val UP = "↑"
    private const val DOWN = "↓"

    /** Longest name shown in a row before it is cut in the middle. */
    const val NAME_MAX = 40

    const val STOP_MAGLEV = "Stop Maglev"
    const val OPEN = "打开"
    const val PAUSE_ALL = "全部暂停"
    const val RESUME_ALL = "全部继续"
    const val STOP_BOOST = "关闭加速模式"
    const val UNLOCK_TO_SEE_MORE = "解锁后查看更多"
    const val EACH_HAS_OWN = "每个任务单独显示通知"

    /** The same text the app shows (`SpeedText`, twin of `formatSpeed`). */
    fun speed(bps: Long): String = SpeedText.format(bps)

    /** "12 min" style, without the word "left". Null when unknown. */
    fun eta(secs: Long): String? = when {
        secs < 0 -> null
        secs < 60 -> "under 1 min"
        secs < 3600 -> "${(secs + 59) / 60} min"
        secs < 86_400 -> {
            val h = secs / 3600
            val m = (secs % 3600) / 60
            if (m == 0L) "$h h" else "$h 小时 $m 分钟"
        }
        else -> "${secs / 86_400} d ${(secs % 86_400) / 3600} h"
    }

    /** "about 4 min left"; "under 1 min left" is already approximate, so it takes no "about". Null when unknown. */
    fun etaAbout(secs: Long): String? {
        val e = eta(secs) ?: return null
        return if (secs < 60) "$e left" else "约剩 $e"
    }

    /**
     * A name longer than [NAME_MAX] is cut in the middle so the extension stays: the result is exactly [NAME_MAX]
     * characters. A surrogate pair is never split.
     */
    fun cutName(name: String, max: Int = NAME_MAX): String {
        if (name.length <= max) return name
        val keep = max - 1
        var head = (keep + 1) / 2
        var tail = keep - head
        if (head > 0 && Character.isHighSurrogate(name[head - 1])) head--
        if (tail > 0 && Character.isLowSurrogate(name[name.length - tail])) tail--
        return name.substring(0, head) + ELLIPSIS + name.substring(name.length - tail)
    }

    // region summary

    /** One download: the name is the title. */
    fun oneText(pct: Int, bps: Long, etaSecs: Long): String = listOfNotNull(
        if (pct >= 0) "$pct%" else null,
        speed(bps),
        eta(etaSecs)?.let { "$it left" },
    ).joinToString(SEP)

    /** "3 on the way · 12.4 MB/s · about 4 min left". */
    fun severalTitle(count: Int, bps: Long, etaSecs: Long): String =
        listOfNotNull("$count on the way", speed(bps), etaAbout(etaSecs)).joinToString(SEP)

    /** "2 on the way · 1 saved". */
    fun savedTitle(onWay: Int, saved: Int): String = "$onWay on the way$SEP$saved saved"

    /** "9.1 MB/s · about 3 min left". */
    fun speedEtaText(bps: Long, etaSecs: Long): String =
        listOfNotNull(speed(bps), etaAbout(etaSecs)).joinToString(SEP)

    /** "1 on the way · 1 seeding · 1 reading", with any 0 part left out and a saved count last. */
    fun mixedTitle(onWay: Int, seeding: Int, reading: Int, saved: Int): String = listOfNotNull(
        if (onWay > 0) "$onWay on the way" else null,
        if (seeding > 0) "$seeding seeding" else null,
        if (reading > 0) "$reading reading" else null,
        if (saved > 0) "$saved saved" else null,
    ).joinToString(SEP)

    /** "2.1 MB/s down · 180 KB/s up"; empty when nothing moves. */
    fun mixedText(downBps: Long, upBps: Long): String = listOfNotNull(
        if (downBps > 0) "${speed(downBps)} down" else null,
        if (upBps > 0) "${speed(upBps)} up" else null,
    ).joinToString(SEP)

    fun everyOwnTitle(count: Int): String = "$count 个下载任务进行中"

    // endregion

    // region rows

    fun rowDownloading(name: String, pct: Int, bytesSoFar: Long): String =
        cutName(name) + SEP + (if (pct >= 0) "$pct%" else CompletionPolicy.size(bytesSoFar))

    fun rowSeeding(name: String, upBps: Long): String = cutName(name) + SEP + "做种 $UP ${speed(upBps)}"
    fun rowReading(host: String): String = cutName(host) + SEP + "正在读取$ELLIPSIS"
    fun rowQueued(name: String): String = cutName(name) + SEP + "等待中"
    fun rowChecking(name: String): String = cutName(name) + SEP + "正在校验$ELLIPSIS"
    fun rowLooking(name: String): String = cutName(name) + SEP + "正在获取种子信息$ELLIPSIS"
    fun moreRow(count: Int): String = "另有 $count 个"

    // endregion

    // region states with no downloads on the way

    /**
     * Nothing runs and something waits on a rule. It wins over a pause by you: those downloads go on by themselves, which
     * is the news, and a download you paused by hand stays paused whatever this notification says.
     */
    private fun rulesOnly(s: TransferSummary) = s.busy == 0 && s.pausedByRules > 0

    internal fun reasonLabel(reason: String?): String = when (reason) {
        "battery" -> "battery"
        "charging_only" -> "charging"
        "storage_full" -> "释放存储空间"
        "storage_unavailable" -> "SD 卡可用"
        "network_unvalidated" -> "internet"
        "vpn_required" -> "VPN"
        else -> "Wi-Fi"
    }

    /**
     * The title for every state the new lines above don't cover: seeding only, paused, waiting on a rule, the schedule,
     * checking, looking for info, waiting for a slot. The same words as before the summary was redone.
     */
    fun stateTitle(s: TransferSummary): String {
        val name = s.primaryName?.takeIf { it.isNotBlank() } ?: "下载任务"
        return when {
            s.downloading == 1 -> name
            s.downloading > 1 -> "$name +${s.downloading - 1} more"
            s.seeding > 0 -> if (s.seeding == 1) "Seeding 1 torrent" else "Seeding ${s.seeding} torrents"
            rulesOnly(s) && s.ruleReason == "seed_metered" -> "Paused: seeding waits for Wi-Fi"
            rulesOnly(s) && s.ruleReason == "storage_full" -> StorageGuard.PAUSED_TITLE
            rulesOnly(s) -> "Paused: waiting for ${reasonLabel(s.ruleReason)}"
            s.busy == 0 && s.pausedBySchedule > 0 -> "Scheduled pause"
            s.busy == 0 && s.pausedByUser > 0 -> if (s.pausedByUser == 1) "Paused · 1 download" else "Paused · ${s.pausedByUser} downloads"
            else -> "Maglev"
        }
    }

    /** "3 downloads will go on by themselves". */
    fun goOnByThemselves(count: Int): String =
        if (count == 1) "1 download will go on by itself" else "$count downloads will go on by themselves"

    /** Empty string means no content text. */
    fun stateText(s: TransferSummary): String = when {
        s.downloading == 1 -> oneText(s.downloadingPct, s.downBps, s.primaryEtaSecs)
        s.downloading > 1 -> "${s.downloading} downloading$SEP$DOWN ${speed(s.downBps)}"
        s.seeding > 0 -> "$UP ${speed(s.upBps)}"
        rulesOnly(s) && s.ruleReason == "storage_full" -> StorageGuard.PAUSED_TEXT
        rulesOnly(s) && s.ruleReason == "vpn_required" -> "Turn on your VPN to go on"
        rulesOnly(s) -> goOnByThemselves(s.pausedByRules)
        s.busy == 0 && s.pausedBySchedule > 0 -> s.scheduleResumeAt?.let { "$it 恢复下载" } ?: ""
        s.lookingForInfo -> "Looking for torrent info$ELLIPSIS"
        s.checking > 0 -> "Checking files$ELLIPSIS"
        s.queued > 0 -> "Waiting for a free slot"
        // Resume all starts only what Pause all stopped, so it is offered (and named) only when Pause all stopped something.
        s.pausedByAll > 0 -> "Tap Resume all to continue"
        else -> ""
    }

    // endregion

    // region followed items' own notices

    const val PAUSE = "暂停"
    const val RESUME = "继续"
    const val CANCEL = "取消"
    const val CHILD_QUEUED = "正在排队"
    const val CHILD_CHECKING = "正在校验文件$ELLIPSIS"
    const val CHILD_LOOKING = "正在获取种子信息$ELLIPSIS"
    const val CHILD_FINISHING = "正在完成文件保存$ELLIPSIS"

    /** "Paused · 45%"; just "Paused" when the size is unknown. */
    fun childPaused(pct: Int): String = if (pct >= 0) "已暂停$SEP$pct%" else "已暂停"

    /** "Waiting for Wi-Fi · 45%": a rule holds it and it goes on by itself. */
    fun childWaitingRule(reason: String?, pct: Int): String {
        val w = "等待 ${reasonLabel(reason)}"
        return if (pct >= 0) "$w$SEP$pct%" else w
    }

    // endregion

    // region lock screen (public versions)

    /** "3 on the way · 12.4 MB/s": no names. */
    fun publicOnWay(count: Int, bps: Long): String = "$count on the way$SEP${speed(bps)}"

    /** A followed or child notification. */
    fun publicChild(pct: Int): String = if (pct >= 0) "1 个下载任务$SEP$pct%" else "1 个下载任务"

    // endregion

    // region batch done

    /** The sound line. [stopped] and [paused] are the batch's items that didn't make it. */
    fun batchTitle(saved: List<String>, stopped: Int, paused: Int): String = when {
        stopped == 0 && paused == 0 && saved.size == 1 -> saved[0]
        stopped == 0 && paused == 0 -> "All saved$SEP${saved.size} files"
        else -> listOfNotNull(
            "${saved.size} saved",
            if (stopped > 0) "$stopped stopped" else null,
            if (paused > 0) "$paused paused" else null,
        ).joinToString(SEP)
    }

    /** "Saved · 1.4 GB" for one file, else the names, comma-separated. */
    fun batchText(saved: List<String>, sizeBytes: Long, single: Boolean): String =
        if (single) (if (sizeBytes > 0) "已保存$SEP${CompletionPolicy.size(sizeBytes)}" else "已保存") else saved.joinToString(", ")

    /** The notice for a finished file that could not be moved into the person's folder. Same words as the row. */
    const val COPY_FAILED = "无法保存到所选文件夹，请在存储设置中重新选择。"
    const val STORAGE_SETTINGS = "存储设置"

    /** Names in the expanded view: up to 5. */
    const val BATCH_LINES = 5

    fun batchPublic(savedCount: Int, allSaved: Boolean): String = when {
        savedCount == 1 -> "1 file saved"
        allSaved -> "All saved$SEP$savedCount files"
        else -> "$savedCount files saved"
    }

    // endregion
}
