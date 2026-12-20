import React from 'react';
import { Stack } from 'expo-router';
import { useSettings } from '../../context/SettingsContext';
import { ListRow, Toggle } from '../../components/ui';
import { Card, SettingsPage, parseIntIn } from '../../components/settings/SettingsParts';
import { SliderSetting } from '../../components/settings/SliderSetting';

// Every 5%; a typed value can be any whole percent and the thumb rests on the nearest stop.
const CUTOFF_STOPS = Array.from({ length: 21 }, (_, i) => i * 5);

export default function PowerSettings() {
  const { settings, updateSettings } = useSettings();
  const p = settings.power;
  const set = (patch: Partial<typeof p>) => updateSettings((prev) => ({ power: { ...prev.power, ...patch } }));
  return (
    <SettingsPage title="电源">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <ListRow
          title="仅充电时"
          subtitle="仅插电时下载。"
          accessory={<Toggle value={p.downloadOnlyWhileCharging} onValueChange={(v) => set({ downloadOnlyWhileCharging: v })} accessibilityLabel="仅充电时" />}
        />
      </Card>
      <Card>
        <SliderSetting
          label="低于时暂停"
          caption="电池低于此水平时下载暂停。"
          stops={CUTOFF_STOPS}
          value={p.batteryCutoffThreshold}
          format={(v) => (v === 0 ? "关闭" : `${v}%`)}
          onChange={(v) => set({ batteryCutoffThreshold: v })}
          typing={{
            title: "低于时暂停",
            subtitle: "输入 0 至 100 的电量百分比，0 表示关闭。",
            unit: '%',
            toText: String,
            parse: (raw) => parseIntIn(raw, 0, 100),
            error: "请输入 0 至 100 的整数。",
          }}
        />
      </Card>
    </SettingsPage>
  );
}
