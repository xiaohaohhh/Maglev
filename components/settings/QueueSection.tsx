import React from 'react';
import type { PeerTimeoutMins, SeedingDurationLimit, SeedingRatioLimit } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { ListRow, Toggle } from '../ui';
import { Card, ChipGroup, parseIntIn } from './SettingsParts';
import { SliderSetting } from './SliderSetting';

// Slider stops for the two queue sizes. The engine takes any whole number, but nobody runs more than 100 at once.
const COUNT_STOPS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50, 75, 100];
const COUNT_MAX = 100;
const countTyping = (title: string) => ({
  title,
  subtitle: `请输入 1 到 ${COUNT_MAX} 之间的数字。`,
  toText: String,
  parse: (raw: string) => parseIntIn(raw, 1, COUNT_MAX),
  error: `Enter a whole number from 1 to ${COUNT_MAX}.`,
});

const RATIOS: { value: SeedingRatioLimit; label: string }[] = [
  { value: 0, label: '无限制' },
  { value: 1.0, label: '×1' },
  { value: 1.5, label: '×1.5' },
  { value: 2.0, label: '×2' },
  { value: 3.0, label: '×3' },
];
const DURATIONS: { value: SeedingDurationLimit; label: string }[] = [
  { value: 0, label: '无限制' },
  { value: 3600, label: '1 小时' },
  { value: 21600, label: '6 小时' },
  { value: 86400, label: '24 小时' },
];

const stopCopy = {
  title: '完成后停止',
  subtitle: '种子完成后停止做种。',
  limitsWhileOn: '仅适用于在单独选项中设为继续做种的种子。',
} as const;

const PEER_TIMEOUTS: { value: PeerTimeoutMins; label: string }[] = [
  { value: 10, label: '10 分钟' },
  { value: 30, label: '30 分钟' },
  { value: 60, label: '1 小时' },
  { value: 360, label: '6 小时' },
  { value: 0, label: '从不' },
];

/** Active downloads, sharing at once and seeding limits. Rendered on Settings > Speed and sharing. */
export function QueueSection() {
  const { settings, updateSettings } = useSettings();
  const b = settings.bandwidth;

  const set = (field: 'maxActiveDownloads' | 'maxActiveUploads') => (n: number) =>
    updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, [field]: n } }));

  return (
    <>
      <Card>
        <SliderSetting
          label="进行中的下载"
          caption="多余的种子在队列中等待。"
          stops={COUNT_STOPS}
          value={b.maxActiveDownloads}
          format={String}
          onChange={set('maxActiveDownloads')}
          typing={countTyping('Active downloads')}
        />
        <SliderSetting
          label="同时做种数量"
          stops={COUNT_STOPS}
          value={b.maxActiveUploads}
          format={String}
          onChange={set('maxActiveUploads')}
          typing={countTyping('Sharing at once')}
        />
        <ChipGroup
          label="Stop a stuck torrent after"
          caption="It frees its place in the queue and is tried again every hour. Or tap Keep trying."
          options={PEER_TIMEOUTS}
          value={b.peerTimeoutMins}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, peerTimeoutMins: v } }))}
        />
      </Card>
      <Card>
        <ListRow
          title={stopCopy.title}
          subtitle={stopCopy.subtitle}
          accessory={
            <Toggle
              value={b.stopWhenDone}
              onValueChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, stopWhenDone: v } }))}
              accessibilityLabel={stopCopy.title}
            />
          }
        />
        {/* Kept, and still changeable, while the switch is on: a torrent set to keep sharing in its own options
            still stops at these limits. The captions say so. */}
        <ChipGroup
          label="Share until I have uploaded this many times the size"
          caption={b.stopWhenDone ? stopCopy.limitsWhileOn : '×1 means one full copy, ×2 means two.'}
          options={RATIOS}
          value={b.seedingRatioLimit}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, seedingRatioLimit: v } }))}
        />
        <ChipGroup
          label="做种时长上限"
          caption={b.stopWhenDone ? stopCopy.limitsWhileOn : '做种达到此时长后停止。'}
          options={DURATIONS}
          value={b.seedingDurationLimitSeconds}
          onChange={(v) => updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, seedingDurationLimitSeconds: v } }))}
        />
      </Card>
    </>
  );
}
