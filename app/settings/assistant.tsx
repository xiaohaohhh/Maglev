import React from 'react';
import { Stack } from 'expo-router';
import { ListRow, Toggle } from '../../components/ui';
import { View } from 'react-native';
import { Card, Caption, SettingsPage } from '../../components/settings/SettingsParts';
import { spacing } from '../../constants/theme';
import { ExperimentalTag } from '../../components/ui';
import { assistantPrefs, useAssistantPrefs } from '../../utils/prefs/assistantApp';
import { ProviderSection } from '../../components/assistant/provider/ProviderSection';
import { SectionHeader } from '../../components/ui';

const fmt = (n: number) => n.toLocaleString();

export default function AssistantSettings() {
  const p = useAssistantPrefs();
  const used = p.tokensUsed.input + p.tokensUsed.output;
  return (
    <SettingsPage title="助手">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <ListRow
          title="助手"
          subtitle="Adds an Assistant tab. Nothing is sent while it's off."
          accessory={
            <Toggle
              value={p.enabled}
              onValueChange={(v) => assistantPrefs.update({ enabled: v })}
              accessibilityLabel="助手"
            />
          }
        />
        {used > 0 ? (
          <ListRow
            title="文本用量"
            value={fmt(used)}
            subtitle={`已发送 ${fmt(p.tokensUsed.input)} · 已接收 ${fmt(p.tokensUsed.output)}`}
          />
        ) : null}
        {p.warningAcceptedAt ? (
          <ListRow
            title="再次显示收费提示"
            subtitle="下次打开助手标签页时即可看到。"
            onPress={() => assistantPrefs.update({ warningAcceptedAt: null })}
          />
        ) : null}
      </Card>
      <View style={{ gap: spacing.sm }}>
        <ExperimentalTag />
        <Caption>实验性。可能出错，功能也可能变化。</Caption>
      </View>
      <SectionHeader title="提供商" />
      <ProviderSection />
    </SettingsPage>
  );
}
