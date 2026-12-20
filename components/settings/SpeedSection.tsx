import React, { useState } from 'react';
import { SPEED_PRESET_MAP } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { ListRow } from '../ui';
import { BYTES_PER_MB, Card, InputSheet, parseIntIn } from './SettingsParts';
import { SliderSetting } from './SliderSetting';

/**
 * Slider stops in MB/s. Infinity is the last stop: No limit. 1, 2, 5 and 10 are the old preset buttons, so a saved
 * preset lands exactly on its stop.
 */
const SPEED_STOPS = [0.25, 0.5, 1, 2, 3, 5, 7.5, 10, 15, 20, 30, 50, 75, 100, Infinity];
const MIN_MB = 0.1;
const MAX_MB = 1000;

const formatMb = (mb: number) => (mb === Infinity ? "不限速" : `${parseFloat(mb.toFixed(2))} MB/s`);

/** Typed MB/s in [0.1, 1000], or null. A comma works as the decimal mark. */
function parseMb(raw: string): number | null {
  const t = raw.trim().replace(',', '.');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= MIN_MB && n <= MAX_MB ? n : null;
}

/** Download and upload limits and connections per torrent. Rendered on Settings > Speed and sharing. */
export function SpeedSection() {
  const { settings, updateSettings, setSpeedPreset } = useSettings();
  const b = settings.bandwidth;
  const [conns, setConns] = useState(false);

  // A preset keeps its number in SPEED_PRESET_MAP; only Custom stores the bytes itself. Both keys keep their types,
  // so a saved value and a backup read the same as before.
  const toMb = (preset: keyof typeof SPEED_PRESET_MAP, customBps: number) => {
    const bps = preset === 'CUSTOM' ? customBps : SPEED_PRESET_MAP[preset];
    return bps > 0 ? bps / BYTES_PER_MB : Infinity;
  };
  const save = (dir: 'download' | 'upload') => (mb: number) =>
    mb === Infinity ? setSpeedPreset(dir, 'UNLIMITED') : setSpeedPreset(dir, 'CUSTOM', Math.round(mb * BYTES_PER_MB));
  const typing = (title: string) => ({
    title,
    subtitle: "输入 0.1 至 1000 MB/s 的速度，将滑块拖至最右端可取消限速。",
    unit: 'MB/s',
    decimal: true,
    toText: (mb: number) => (mb === Infinity ? '' : String(parseFloat(mb.toFixed(2)))),
    parse: parseMb,
    error: "请输入 0.1 至 1000 的数字。",
  });

  return (
    <>
      <Card>
        <SliderSetting
          label="下载限制"
          stops={SPEED_STOPS}
          value={toMb(b.downloadPreset, b.downloadLimitBytesPerSec)}
          format={formatMb}
          onChange={save('download')}
          typing={typing("下载限制")}
        />
        <SliderSetting
          label="上传限制"
          stops={SPEED_STOPS}
          value={toMb(b.uploadPreset, b.uploadLimitBytesPerSec)}
          format={formatMb}
          onChange={save('upload')}
          typing={typing("上传限制")}
        />
      </Card>
      <Card>
        <ListRow title="每个种子的连接数" value={String(b.maxConnectionsPerTorrent)} onPress={() => setConns(true)} />
      </Card>

      <InputSheet
        visible={conns}
        title="每个种子的连接数"
        subtitle="输入 10 到 500 的数字。"
        initial={String(b.maxConnectionsPerTorrent)}
        numeric
        validate={(raw) => (parseIntIn(raw, 10, 500) === null ? "请输入 10 至 500 的整数。" : null)}
        onClose={() => setConns(false)}
        onSubmit={(raw) => {
          const n = parseIntIn(raw, 10, 500);
          if (n !== null) updateSettings((prev) => ({ bandwidth: { ...prev.bandwidth, maxConnectionsPerTorrent: n } }));
          setConns(false);
        }}
      />
    </>
  );
}
