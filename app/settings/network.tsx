import React, { useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { useSettings } from '../../context/SettingsContext';
import { IconButton, ListRow, Toggle } from '../../components/ui';
import { Caption, Card, InputSheet, SettingsPage } from '../../components/settings/SettingsParts';
import { NetworkRestartBanner, useNetworkStatus } from '../../components/settings/NetworkRestartBanner';
import { networkAdvancedCopy as advanced } from '../../constants/copy';

type Field = 'ssid';

export default function NetworkSettings() {
  const { settings, updateSettings } = useSettings();
  const router = useRouter();
  const { restartPending, busy, restart } = useNetworkStatus();
  const n = settings.network;
  const [field, setField] = useState<Field | null>(null);

  const set = (patch: Partial<typeof n>) => updateSettings((prev) => ({ network: { ...prev.network, ...patch } }));
  const sw = (label: string, value: boolean, onValueChange: (v: boolean) => void) => (
    <Toggle value={value} onValueChange={onValueChange} accessibilityLabel={label} />
  );

  return (
    <SettingsPage title="网络">
      <Stack.Screen options={{ headerShown: false }} />
      <NetworkRestartBanner restartPending={restartPending} busy={busy} onRestart={() => void restart()} />

      <Card>
        <ListRow
          title="仅 Wi-Fi"
          subtitle="移动数据时暂停下载。"
          accessory={sw("仅 Wi-Fi", n.wifiOnly, (v) => set({ wifiOnly: v }))}
        />
        <ListRow
          title="移动数据下做种"
          subtitle="关闭后，已完成的种子会停止上传，直到连接 Wi-Fi。"
          accessory={sw("移动数据下做种", n.seedOnMobileData, (v) => set({ seedOnMobileData: v }))}
        />
        <ListRow
          title="仅通过 VPN 下载"
          subtitle="未连 VPN 时暂停。"
          accessory={sw("仅通过 VPN 下载", n.vpnOnly, (v) => set({ vpnOnly: v }))}
        />
        <ListRow
          title="仅在这些网络"
          subtitle="将下载限定在你列出的 Wi-Fi。"
          accessory={sw("仅在这些网络", n.ssidWhitelistEnabled, (v) => set({ ssidWhitelistEnabled: v }))}
        />
        {n.ssidWhitelistEnabled ? (
          <>
            {n.allowedSsids.map((name) => (
              <ListRow
                key={name}
                title={name}
                accessory={
                  <IconButton
                    icon="close"
                    size={16}
                    accessibilityLabel={`移除 ${name}`}
                    onPress={() => set({ allowedSsids: n.allowedSsids.filter((x) => x !== name) })}
                  />
                }
              />
            ))}
            <ListRow icon="plus" title="添加网络名称" onPress={() => setField('ssid')} />
          </>
        ) : null}
      </Card>
      {n.ssidWhitelistEnabled ? <Caption tone="warning">需要位置权限才能工作</Caption> : null}

      <Card>
        <ListRow
          title={advanced.rowTitle}
          subtitle={advanced.rowSubtitle}
          onPress={() => router.push('/settings/network-advanced' as never)}
        />
      </Card>
      <InputSheet
        visible={field === 'ssid'}
        title="添加网络名称"
        subtitle="按显示的名称输入 Wi-Fi 名称。"
        initial=""
        validate={(r) =>
          !r ? "请输入网络名称。" : n.allowedSsids.includes(r) ? "此网络已在列表中。" : null
        }
        submitLabel="添加"
        onClose={() => setField(null)}
        onSubmit={(r) => {
          set({ allowedSsids: [...n.allowedSsids, r] });
          setField(null);
        }}
      />
    </SettingsPage>
  );
}
