import React from 'react';
import { Card } from './SettingsParts';
import { SliderSetting } from './SliderSetting';
import {
  DownloadParts,
  PART_CHOICES,
  STREAM_CHUNK_CHOICES,
  StreamChunks,
  useLinkDownloadPrefs,
} from '../../utils/prefs/linkDownloads';

/** Parts per download: links, video sites, the browser and playlists, and the video stream parts fetched at once that go with it. Rendered on Settings > Downloads. */
export function PartsSection() {
  const [prefs, update] = useLinkDownloadPrefs();
  return (
    <Card>
      <SliderSetting
        label="每个下载的分卷数"
        caption="增加分段数可能加快下载速度。有些服务器只允许单段下载。"
        stops={PART_CHOICES}
        value={prefs.downloadParts}
        format={String}
        onChange={(v) => update({ downloadParts: v as DownloadParts })}
      />
      <SliderSetting
        label="同时下载的视频片段数"
        caption="适用于从网站下载的视频。在高速网络下可以加快下载，但会占用更多内存。"
        stops={STREAM_CHUNK_CHOICES}
        value={prefs.streamChunks}
        format={String}
        onChange={(v) => update({ streamChunks: v as StreamChunks })}
      />
    </Card>
  );
}
