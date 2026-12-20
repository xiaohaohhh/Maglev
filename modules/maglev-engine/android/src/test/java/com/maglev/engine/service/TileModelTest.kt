package com.maglev.engine.service

import org.junit.Assert.assertEquals
import org.junit.Test

class TileModelTest {
    private fun m(s: TransferSummary?) = TileModel.from(s)

    @Test fun engineNotRunning() =
        assertEquals(TileModel(TileUiState.INACTIVE, "暂无传输", TileTap.OPEN_APP), m(null))

    @Test fun noTorrents() =
        assertEquals(TileModel(TileUiState.INACTIVE, "暂无传输", TileTap.OPEN_APP), m(TransferSummary()))

    @Test fun downloading() = assertEquals(
        TileModel(TileUiState.ACTIVE, "2 项正在下载 · 4.10 MB/s", TileTap.PAUSE_ALL),
        m(TransferSummary(downloading = 2, downBps = (4.1 * 1024 * 1024).toLong())),
    )

    @Test fun seedingOnly() =
        assertEquals(TileModel(TileUiState.ACTIVE, "正在做种 3 项", TileTap.PAUSE_ALL), m(TransferSummary(seeding = 3)))

    @Test fun downloadingBeatsSeeding() = assertEquals(
        TileModel(TileUiState.ACTIVE, "1 项正在下载 · 10 B/s", TileTap.PAUSE_ALL),
        m(TransferSummary(downloading = 1, seeding = 2, downBps = 10)),
    )

    @Test fun queuedCountsAsActive() =
        assertEquals(TileModel(TileUiState.ACTIVE, "正在排队", TileTap.PAUSE_ALL), m(TransferSummary(queued = 1)))

    @Test fun pausedByUser() =
        assertEquals(TileModel(TileUiState.INACTIVE, "已暂停", TileTap.RESUME_ALL), m(TransferSummary(pausedByUser = 2)))

    @Test fun pausedByWifiRule() = assertEquals(
        TileModel(TileUiState.INACTIVE, "等待 Wi-Fi", TileTap.RESUME_ALL),
        m(TransferSummary(pausedByRules = 1, ruleReason = "wifi_only")),
    )

    @Test fun pausedByBatteryRule() = assertEquals(
        TileModel(TileUiState.INACTIVE, "电量不足", TileTap.RESUME_ALL),
        m(TransferSummary(pausedByRules = 1, ruleReason = "battery")),
    )

    @Test fun userPauseBeatsRule() = assertEquals(
        TileModel(TileUiState.INACTIVE, "已暂停", TileTap.RESUME_ALL),
        m(TransferSummary(pausedByUser = 1, pausedByRules = 1, ruleReason = "wifi_only")),
    )

    @Test fun scheduledPause() =
        assertEquals(TileModel(TileUiState.INACTIVE, "按计划暂停", TileTap.RESUME_ALL), m(TransferSummary(pausedBySchedule = 1)))
}
