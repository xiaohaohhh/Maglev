package com.maglev.engine.videosites

import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** The queue result's words and its notification id, kept pure so a plain result never needs a hand to clear it. */
class VideoNoticesTest {
    private fun counts(total: Int, added: Int) = QueueText.Counts(total, added, total - added)

    @Test fun aFinishedQueueWithEverythingInIsOnlyAConfirmation() {
        assertTrue(QueueText.allAdded("done", counts(total = 2, added = 2)))
        assertTrue(QueueText.allAdded("done", counts(total = 1, added = 1)))
    }

    @Test fun aFailedEntryNeedsAttention() {
        assertFalse(QueueText.allAdded("done", counts(total = 5, added = 3)))
    }

    @Test fun storageFullAndStoppedAlwaysNeedAttention() {
        // The queue can end with every add in and still be a result the user has to read.
        assertFalse(QueueText.allAdded("full", counts(total = 2, added = 2)))
        assertFalse(QueueText.allAdded("stopped", counts(total = 2, added = 2)))
    }

    @Test fun anEmptyQueueIsNotAConfirmation() {
        assertFalse(QueueText.allAdded("done", counts(total = 0, added = 0)))
    }

    @Test fun alreadyInMaglevCountsAsAdded() {
        val q = JSONObject().put(
            "entries",
            JSONArray()
                .put(JSONObject().put("result", "added"))
                .put(JSONObject().put("result", "duplicate")),
        )
        assertEquals(QueueText.Counts(2, 1, 0, already = 1), QueueText.counts(q))
        assertTrue(QueueText.allAdded("done", QueueText.counts(q)))
    }

    @Test fun aPlaylistSaysWhatWasAlreadyInMaglevApartFromWhatItAdded() {
        // Adding the same playlist again adds nothing: the result must not read as 11 new downloads.
        assertEquals("已添加 0/11 项。已有 11 项在 Maglev 中。", QueueText.result("done", QueueText.Counts(11, 0, 0, already = 11)))
        assertEquals("已添加 2/5 项。已有 2 项在 Maglev 中。1 项无法下载。", QueueText.result("done", QueueText.Counts(5, 2, 1, already = 2)))
        assertEquals("已停止，已添加 1/4 项。已有 1 项在 Maglev 中。", QueueText.result("stopped", QueueText.Counts(4, 1, 2, already = 1)))
        // A batch keeps its own words: a link already in Transfers counts as in.
        assertEquals("已添加全部 3 个链接。", QueueText.result("done", QueueText.Counts(3, 1, 0, already = 2), batch = true))
    }

    @Test fun theResultWordsStayAsTheyWere() {
        assertEquals("已添加 1 个链接。", QueueText.result("done", counts(total = 1, added = 1), batch = true))
        assertEquals("已添加全部 3 个链接。", QueueText.result("done", counts(total = 3, added = 3), batch = true))
        assertEquals("已添加 3/5 项。2 项无法添加。", QueueText.result("done", counts(total = 5, added = 3), batch = true))
        assertEquals("已添加 1 个视频。", QueueText.result("done", counts(total = 1, added = 1)))
        assertEquals("已添加全部 3 个视频。", QueueText.result("done", counts(total = 3, added = 3)))
        assertEquals("已添加 3/5 项。2 项无法下载。", QueueText.result("done", counts(total = 5, added = 3)))
        assertEquals("存储空间已满，已添加 2/3 项。", QueueText.result("full", counts(total = 3, added = 2)))
        assertEquals("已停止，已添加 2/3 项。", QueueText.result("stopped", counts(total = 3, added = 2)))
    }

    @Test fun aConfirmationSharesOneIdAndAProblemKeepsItsQueueId() {
        assertEquals(VideoNotices.ID_ADDED, VideoNotices.resultId("queue-a", allAdded = true))
        assertEquals(VideoNotices.ID_ADDED, VideoNotices.resultId("queue-b", allAdded = true))
        assertEquals(VideoNotices.idFor("queue-a"), VideoNotices.resultId("queue-a", allAdded = false))
        assertFalse(VideoNotices.idFor("queue-a") == VideoNotices.ID_ADDED)
    }
}
