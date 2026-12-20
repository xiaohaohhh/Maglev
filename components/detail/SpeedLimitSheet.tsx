import React, { useState } from 'react';
import type { TorrentLimits } from 'maglev-engine';
import { SPEED_PRESET_MAP } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { Caption, ChipGroup, BYTES_PER_MB, InputSheet, formatLimit } from '../settings/SettingsParts';
import { Sheet } from '../ui';

const KB = 1024;
const CUSTOM = -1;
const PRESETS = [
  { value: 0, label: '无限制' },
  { value: 512 * KB, label: '512 KB/s' },
  { value: BYTES_PER_MB, label: '1 MB/s' },
  { value: 5 * BYTES_PER_MB, label: '5 MB/s' },
  { value: CUSTOM, label: '自定义' },
] as const;

type Dir = 'down' | 'up';

interface Props {
  visible: boolean;
  onClose: () => void;
  limits: TorrentLimits;
  /** Applied right away, no Save button. */
  onChange: (limits: TorrentLimits) => void;
  /** 'download' is for one link download: only a download limit, no upload field. */
  mode?: 'both' | 'download';
}

/** Overall limit from settings in bytes per second, 0 = none. */
function useGlobalLimit(dir: Dir): number {
  const { settings } = useSettings();
  const b = settings.bandwidth;
  const preset = dir === 'down' ? b.downloadPreset : b.uploadPreset;
  const custom = dir === 'down' ? b.downloadLimitBytesPerSec : b.uploadLimitBytesPerSec;
  return preset === 'CUSTOM' ? custom : SPEED_PRESET_MAP[preset];
}

function groupValue(bps: number, customPicked: boolean): number {
  if (customPicked) return CUSTOM;
  return PRESETS.some((p) => p.value === bps) ? bps : CUSTOM;
}

/** Per-torrent download and upload limits. The overall limit still applies. */
export function SpeedLimitSheet({ visible, onClose, limits, onChange, mode = 'both' }: Props) {
  const [custom, setCustom] = useState<Dir | null>(null);
  const [customPicked, setCustomPicked] = useState<Record<Dir, boolean>>({ down: false, up: false });
  const globalDown = useGlobalLimit('down');
  const globalUp = useGlobalLimit('up');
  const bps = (dir: Dir) => (dir === 'down' ? limits.downBps : limits.upBps);
  const globalOf = (dir: Dir) => (dir === 'down' ? globalDown : globalUp);

  const set = (dir: Dir, value: number) =>
    onChange(dir === 'down' ? { downBps: value, upBps: limits.upBps } : { downBps: limits.downBps, upBps: value });

  const pick = (dir: Dir, value: number) => {
    if (value === CUSTOM) {
      setCustom(dir);
      return;
    }
    setCustomPicked((p) => ({ ...p, [dir]: false }));
    set(dir, value);
  };

  const caption = (dir: Dir) => {
    const own = bps(dir);
    if (own <= 0) return undefined;
    const base = `${mode === 'download' ? '此下载' : '此种子'}：${formatLimit(own)}`;
    return globalOf(dir) > 0 ? `${base}。全局限速仍然生效。` : `${base}。`;
  };

  return (
    <>
      <Sheet visible={visible && custom === null} onClose={onClose} title="速度限制" subtitle={mode === 'download' ? "仅用于此下载" : "仅用于此种子"}>
        <ChipGroup
          label="下载"
          caption={caption('down')}
          options={PRESETS}
          value={groupValue(limits.downBps, customPicked.down)}
          onChange={(v) => pick('down', v)}
        />
        {mode !== 'download' ? (
        <ChipGroup
          label="上传"
          caption={caption('up')}
          options={PRESETS}
          value={groupValue(limits.upBps, customPicked.up)}
          onChange={(v) => pick('up', v)}
        />
        ) : null}
        {(mode === 'download' ? globalDown > 0 : globalDown > 0 || globalUp > 0) ? (
          <Caption>设置中的总限制仍生效。两者取更低。</Caption>
        ) : null}
      </Sheet>
      <InputSheet
        visible={visible && custom !== null}
        title={custom === 'up' ? "自定义上传限制" : "自定义下载限制"}
        subtitle="输入 0.1 到 1000 MB/s 的速度。"
        initial={custom && bps(custom) > 0 ? String(Math.round((bps(custom) / BYTES_PER_MB) * 10) / 10) : ''}
        unit="MB/s"
        numeric
        decimal
        validate={(raw) => {
          const n = Number(raw);
          return raw !== '' && Number.isFinite(n) && n >= 0.1 && n <= 1000 ? null : "请输入 0.1 至 1000 的数字。";
        }}
        onClose={() => setCustom(null)}
        onSubmit={(raw) => {
          if (custom) {
            setCustomPicked((p) => ({ ...p, [custom]: true }));
            set(custom, Math.round(Number(raw) * BYTES_PER_MB));
          }
          setCustom(null);
        }}
      />
    </>
  );
}
