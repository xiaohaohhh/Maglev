import React, { useRef, useState } from 'react';
import { Stack } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import type { EncryptionMode } from 'maglev-engine';
import { useSettings } from '../../context/SettingsContext';
import { Banner, Button, ListRow, RadioCard, SectionHeader, Sheet, Toggle } from '../../components/ui';
import type { PixelIconName } from '../../components/PixelIcon';
import { Caption, Card, InputSheet, SettingsPage, parseIntIn } from '../../components/settings/SettingsParts';
import { NetworkRestartBanner, useNetworkStatus } from '../../components/settings/NetworkRestartBanner';
import { networkAdvancedCopy as copy, notices } from '../../constants/copy';
import { blocklistSubtitle } from '../../utils/networkStatus';

type Field = 'port' | 'proxyHost' | 'proxyPort' | 'proxyUser' | 'proxyPass';

// The three encryption choices in the order the sheet shows them, each with its own line.
const ENCRYPTION_CHOICES: { value: EncryptionMode; title: string; detail: string; icon: PixelIconName }[] = [
  { value: 'PREFERRED', title: copy.encryptionPrefer, detail: copy.encryptionPreferDetail, icon: 'shield' },
  { value: 'REQUIRED', title: copy.encryptionRequire, detail: copy.encryptionRequireDetail, icon: 'lock' },
  { value: 'DISABLED', title: copy.encryptionOff, detail: copy.encryptionOffDetail, icon: 'power-off' },
];

/** Torrent internals: port, peer finding, proxy and the IP block list. The everyday network rules stay on Network. */
export default function NetworkAdvancedSettings() {
  const { settings, updateSettings } = useSettings();
  const { restartPending, blocklist, busy, restart } = useNetworkStatus();
  const n = settings.network;
  const [field, setField] = useState<Field | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [encryptionOpen, setEncryptionOpen] = useState(false);
  const encryptionRowRef = useRef(null);

  const set = (patch: Partial<typeof n>) => updateSettings((prev) => ({ network: { ...prev.network, ...patch } }));
  const setProxy = (patch: Partial<typeof n.proxy>) =>
    updateSettings((prev) => ({ network: { ...prev.network, proxy: { ...prev.network.proxy, ...patch } } }));
  const sw = (label: string, value: boolean, onValueChange: (v: boolean) => void) => (
    <Toggle value={value} onValueChange={onValueChange} accessibilityLabel={label} />
  );

  const pickBlocklist = async () => {
    setFileError(null);
    try {
      const res = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
      if (res.canceled || !res.assets?.[0]) return;
      const path = res.assets[0].uri.replace(/^file:\/\//, '');
      set({ ipFilterPath: path, ipFilterEnabled: true });
    } catch {
      setFileError(notices.inline.readFileFailed);
    }
  };

  const proxyHostValue = n.proxy.host || '—';
  const blocklistName = n.ipFilterPath ? decodeURIComponent(n.ipFilterPath.split('/').pop() ?? '') : '';
  const blocklistLine = blocklistSubtitle(blocklistName, n.ipFilterEnabled && n.ipFilterPath ? blocklist : null);
  const encryption = ENCRYPTION_CHOICES.find((o) => o.value === n.encryption) ?? ENCRYPTION_CHOICES[0];

  return (
    <SettingsPage title={copy.pageTitle}>
      <Stack.Screen options={{ headerShown: false }} />
      <NetworkRestartBanner restartPending={restartPending} busy={busy} onRestart={() => void restart()} />

      <SectionHeader title="连接" />
      <Card>
        <ListRow title="入站端口" value={String(n.listeningPort)} onPress={() => setField('port')} />
        <ListRow title="UPnP" subtitle="在路由器上开放此端口。" accessory={sw('UPnP', n.upnpEnabled, (v) => set({ upnpEnabled: v }))} />
        <ListRow title="DHT" subtitle="无需追踪器即可查找节点。" accessory={sw('DHT', n.dhtEnabled, (v) => set({ dhtEnabled: v }))} />
        <ListRow title="本地节点发现" subtitle="在你的 Wi-Fi 中找节点。" accessory={sw("本地节点发现", n.lsdEnabled, (v) => set({ lsdEnabled: v }))} />
      </Card>

      <SectionHeader title="代理" />
      <Card>
        <ListRow title="SOCKS5 代理" accessory={sw("SOCKS5 代理", n.proxy.enabled, (v) => setProxy({ enabled: v, type: 'SOCKS5' }))} />
        {n.proxy.enabled ? (
          <>
            <ListRow title="主机" value={proxyHostValue} onPress={() => setField('proxyHost')} />
            <ListRow title="端口" value={String(n.proxy.port)} onPress={() => setField('proxyPort')} />
            <ListRow title="用户名" value={n.proxy.username || '无'} onPress={() => setField('proxyUser')} />
            <ListRow title="密码" value={n.proxy.password ? '••••••' : "无"} onPress={() => setField('proxyPass')} />
          </>
        ) : null}
      </Card>
      <Caption>仅节点与网页流量</Caption>

      <SectionHeader title="加密" />
      <Card>
        <ListRow title={copy.encryptionTitle} subtitle={encryption.title} pressableRef={encryptionRowRef} onPress={() => setEncryptionOpen(true)} />
      </Card>
      <Caption>{copy.encryptionCaption}</Caption>

      <SectionHeader title="IP 黑名单" />
      <Card>
        <ListRow
          title="拦截不良地址"
          subtitle={blocklistLine.text}
          subtitleTone={blocklistLine.danger ? 'danger' : undefined}
          accessory={sw("拦截不良地址", n.ipFilterEnabled && !!n.ipFilterPath, (v) => set({ ipFilterEnabled: v && !!n.ipFilterPath }))}
        />
      </Card>
      {fileError ? <Banner tone="danger" title={fileError} actionLabel="重试" onAction={pickBlocklist} /> : null}
      <Button label={n.ipFilterPath ? "选择其他文件" : "选择拦截列表文件"} variant="secondary" onPress={pickBlocklist} />

      <Sheet visible={encryptionOpen} onClose={() => setEncryptionOpen(false)} title={copy.encryptionTitle} returnFocusRef={encryptionRowRef} testID="encryption-sheet">
        {ENCRYPTION_CHOICES.map((o) => (
          <RadioCard
            key={o.value}
            title={o.title}
            description={o.detail}
            icon={o.icon}
            selected={encryption.value === o.value}
            accessibilityLabel={`${o.title}. ${o.detail}`}
            onPress={() => {
              if (encryption.value !== o.value) set({ encryption: o.value });
              setEncryptionOpen(false);
            }}
            testID={`encryption-${o.value}`}
          />
        ))}
        <Caption>{copy.encryptionNote}</Caption>
      </Sheet>
      <InputSheet
        visible={field === 'port'}
        title="入站端口"
        subtitle="输入 1024 到 65535 的端口。"
        initial={String(n.listeningPort)}
        numeric
        validate={(r) => (parseIntIn(r, 1024, 65535) === null ? "请输入 1024 至 65535 的整数。" : null)}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          const v = parseIntIn(r, 1024, 65535);
          if (v !== null) set({ listeningPort: v });
          setField(null);
        }}
      />
      <InputSheet
        visible={field === 'proxyHost'}
        title="代理主机"
        initial={n.proxy.host}
        placeholder="127.0.0.1"
        validate={(r) => (/^[A-Za-z0-9.\-]+$/.test(r) ? null : "请输入主机名或 IP 地址。")}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          setProxy({ host: r });
          setField(null);
        }}
      />
      <InputSheet
        visible={field === 'proxyPort'}
        title="代理端口"
        subtitle="输入 1 到 65535 的端口。"
        initial={String(n.proxy.port)}
        numeric
        validate={(r) => (parseIntIn(r, 1, 65535) === null ? "请输入 1 至 65535 的整数。" : null)}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          const v = parseIntIn(r, 1, 65535);
          if (v !== null) setProxy({ port: v });
          setField(null);
        }}
      />
      <InputSheet
        visible={field === 'proxyUser'}
        title="代理用户名"
        subtitle="留空表示无。"
        initial={n.proxy.username ?? ''}
        validate={() => null}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          setProxy({ username: r || undefined });
          setField(null);
        }}
      />
      <InputSheet
        visible={field === 'proxyPass'}
        title="代理密码"
        subtitle="留空表示无。"
        initial={n.proxy.password ?? ''}
        secure
        validate={() => null}
        onClose={() => setField(null)}
        onSubmit={(r) => {
          setProxy({ password: r || undefined });
          setField(null);
        }}
      />
    </SettingsPage>
  );
}
