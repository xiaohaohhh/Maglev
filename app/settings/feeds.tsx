import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import { Stack, useIsFocused, useRouter } from 'expo-router';
import { maglevEngine } from 'maglev-engine';
import type { FeedAutomationStatus, FeedRule } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { Button, ListRow, SectionHeader, Toggle } from '../../components/ui';
import { Caption, Card, ChipGroup, SettingsPage } from '../../components/settings/SettingsParts';
import { RuleEditorSheet } from '../../components/feeds/RuleEditorSheet';
import { sameFields } from '../../components/transfers/snapshots';
import { Feed, FeedItem, fetchFeed, loadFeeds, relativeTime } from '../../utils/feeds';
import { feedBackgroundErrorCopy } from '../../utils/feedErrorCopy';
import { INTERVALS, newFeedRule, updateFeedAutomation, useFeedAutomation } from '../../utils/prefs/feedAutomation';
import { useForegroundPoll } from '../../utils/useForegroundPoll';
import { useOpenFeeds } from '../../components/tabs/useOpenFeeds';
const STATUS_REFRESH_MS = 20_000;
/** Let the push transition finish before reading storage or calling native (InteractionManager is gone from RN 0.88). */
const SETTLE_MS = 250;

function ruleSubtitle(r: FeedRule, feeds: Feed[]): string {
  const where = r.feedIds.length === 0 ? '所有订阅源' : feeds.filter((f) => r.feedIds.includes(f.id)).map((f) => f.name).join('、') || '订阅源已移除';
  return `${r.include.trim() || '任意内容'} · ${where}`;
}

export default function AutoDownloadSettings() {
  const router = useRouter();
  const focused = useIsFocused();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [auto] = useFeedAutomation();
  const { open: openFeeds, dialog: openFeedsDialog } = useOpenFeeds();
  // The saved feed list is read after the transition, not during the first render.
  const [loadedFeeds, setFeeds] = useState<Feed[] | null>(null);
  const feeds = useMemo(() => loadedFeeds ?? [], [loadedFeeds]);
  const [itemsByFeed, setItemsByFeed] = useState<Record<string, FeedItem[] | undefined>>({});
  const [status, setStatus] = useState<FeedAutomationStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [editing, setEditing] = useState<{ rule: FeedRule; isNew: boolean } | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setFeeds(loadFeeds()), SETTLE_MS);
    return () => clearTimeout(t);
  }, []);

  // Load the feeds once so the rule editor can preview matches.
  useEffect(() => {
    let alive = true;
    for (const f of feeds) {
      fetchFeed(f.url)
        .then((p) => {
          if (alive) setItemsByFeed((prev) => ({ ...prev, [f.id]: p.items.map((i) => ({ ...i, feedId: f.id })) }));
        })
        .catch(() => {
          if (alive) setItemsByFeed((prev) => ({ ...prev, [f.id]: [] }));
        });
    }
    return () => {
      alive = false;
    };
  }, [feeds]);

  const checkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusedRef = useRef(focused);
  focusedRef.current = focused;

  const refresh = useCallback(async (isAlive: () => boolean = () => true) => {
    try {
      const next = await maglevEngine.getFeedAutomationStatus();
      if (!isAlive()) return;
      setStatus((prev) => (prev && sameFields(prev, next) ? prev : next));
    } catch {
      if (!isAlive()) return;
      setStatus((prev) => (prev === null ? prev : null));
    }
  }, []);

  useForegroundPoll(refresh, {
    enabled: focused,
    intervalMs: STATUS_REFRESH_MS,
    initialDelayMs: SETTLE_MS,
  });

  useEffect(() => {
    if (!focused && checkTimerRef.current !== null) {
      clearTimeout(checkTimerRef.current);
      checkTimerRef.current = null;
    }
  }, [focused]);

  useEffect(() => {
    return () => {
      if (checkTimerRef.current !== null) {
        clearTimeout(checkTimerRef.current);
        checkTimerRef.current = null;
      }
    };
  }, []);

  const checkNow = async () => {
    setChecking(true);
    try {
      await maglevEngine.runFeedCheckNow();
      // The check runs in the background; look again once it has had time to start.
      if (checkTimerRef.current !== null) clearTimeout(checkTimerRef.current);
      checkTimerRef.current = setTimeout(() => {
        checkTimerRef.current = null;
        if (focusedRef.current && AppState.currentState === 'active') void refresh();
      }, 2500);
    } catch {
      // Status below keeps showing the last known state.
    } finally {
      setChecking(false);
    }
  };

  const saveRule = (rule: FeedRule) => {
    updateFeedAutomation((p) => ({
      rules: p.rules.some((r) => r.id === rule.id) ? p.rules.map((r) => (r.id === rule.id ? rule : r)) : [...p.rules, rule],
    }));
    setEditing(null);
  };

  const deleteRule = (id: string) => {
    updateFeedAutomation((p) => ({ rules: p.rules.filter((r) => r.id !== id) }));
    setEditing(null);
  };

  return (
    <SettingsPage title="自动下载">
      <Stack.Screen options={{ headerShown: false }} />
      <Card>
        <ListRow
          icon="feeds"
          title="自动下载新条目"
          subtitle="在后台检查你的订阅源并添加匹配的种子。"
          accessory={
            <Toggle
              value={auto.enabled}
              onValueChange={(enabled) => updateFeedAutomation({ enabled })}
              accessibilityLabel="自动下载新条目"
            />
          }
        />
      </Card>

      <ChipGroup
        label="检查间隔"
        options={INTERVALS.map((m) => ({ value: m, label: `${m} 分钟` }))}
        value={auto.intervalMins}
        onChange={(intervalMins) => updateFeedAutomation({ intervalMins })}
      />

      <View style={styles.section}>
        <SectionHeader title="规则" />
        {loadedFeeds !== null && feeds.length === 0 ? (
          <Caption>你尚未添加订阅源，请先在订阅页面添加，再到这里创建规则。</Caption>
        ) : null}
        {auto.rules.length === 0 ? (
          feeds.length > 0 ? <Caption>还没有规则。规则决定下载哪些新条目。</Caption> : null
        ) : (
          <Card>
            {auto.rules.map((r) => (
              <ListRow
                key={r.id}
                title={r.name || '未命名规则'}
                subtitle={ruleSubtitle(r, feeds)}
                value={r.enabled ? undefined : "关闭"}
                onPress={() => setEditing({ rule: r, isNew: false })}
              />
            ))}
          </Card>
        )}
        {feeds.length > 0 ? (
          <Button label="添加规则" icon="plus" variant="secondary" onPress={() => setEditing({ rule: newFeedRule(), isNew: true })} />
        ) : (
          <Button label="打开订阅源" icon="feeds" variant="secondary" onPress={openFeeds} />
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader title="状态" />
        <Card>
          <ListRow title="上次检查" value={status?.lastRunAt ? relativeTime(status.lastRunAt) : "尚无记录"} />
          <ListRow title="已添加" value={String(status?.addedTotal ?? 0)} />
          <ListRow title="等待添加" value={String(status?.pending ?? 0)} />
        </Card>
        {status?.lastError ? (
          <Text style={styles.error} accessibilityRole="alert">
            {feedBackgroundErrorCopy(status.lastError)}
          </Text>
        ) : null}
        <Button label="立即检查" icon="recheck" variant="secondary" loading={checking} onPress={checkNow} />
      </View>

      {editing ? (
        <RuleEditorSheet
          visible
          rule={editing.rule}
          isNew={editing.isNew}
          feeds={feeds}
          itemsByFeed={itemsByFeed}
          onClose={() => setEditing(null)}
          onSave={saveRule}
          onDelete={() => deleteRule(editing.rule.id)}
        />
      ) : null}
      {openFeedsDialog}
    </SettingsPage>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    section: { gap: spacing.sm },
    error: { ...type.body, fontSize: type.size.md, color: c.danger },
  });
