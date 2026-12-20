import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { FeedRule } from 'maglev-engine';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, radius, spacing, type } from '../../constants/theme';
import { Button, Chip, ListRow, Sheet, TextField, Toggle } from '../ui';
import type { Feed, FeedItem } from '../../utils/feeds';
import { isInvalidPattern, matchItem } from '../../utils/feedRules';

const PREVIEW_MAX = 8;

export interface RuleEditorSheetProps {
  visible: boolean;
  rule: FeedRule;
  isNew: boolean;
  feeds: Feed[];
  /** Items from the feeds as currently loaded, by feed id. Missing means not loaded yet. */
  itemsByFeed: Record<string, FeedItem[] | undefined>;
  onClose: () => void;
  onSave: (rule: FeedRule) => void;
  onDelete?: () => void;
}

export function RuleEditorSheet({ visible, rule, isNew, feeds, itemsByFeed, onClose, onSave, onDelete }: RuleEditorSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [draft, setDraft] = useState<FeedRule>(rule);

  useEffect(() => {
    if (visible) setDraft(rule);
  }, [visible, rule]);

  const set = (patch: Partial<FeedRule>) => setDraft((d) => ({ ...d, ...patch }));
  const allFeeds = draft.feedIds.length === 0;
  const toggleFeed = (id: string) =>
    set({ feedIds: draft.feedIds.includes(id) ? draft.feedIds.filter((f) => f !== id) : [...draft.feedIds, id] });

  const watched = allFeeds ? feeds : feeds.filter((f) => draft.feedIds.includes(f.id));
  const loaded = watched.some((f) => itemsByFeed[f.id]);
  const matches = useMemo(() => {
    const out: FeedItem[] = [];
    for (const f of watched) {
      for (const item of itemsByFeed[f.id] ?? []) if (matchItem(draft, item.title).match) out.push(item);
    }
    return out;
  }, [watched, itemsByFeed, draft]);

  const badInclude = isInvalidPattern(draft.include);
  const badExclude = isInvalidPattern(draft.exclude);
  const noInclude = draft.include.trim() === '';
  const canSave = !noInclude && !badInclude && !badExclude;

  return (
    <Sheet visible={visible} onClose={onClose} title={isNew ? "新建规则" : "编辑规则"} scroll={false}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.field}>
          <TextField
            onSurface
            label="名称"
            value={draft.name}
            onChangeText={(name) => set({ name })}
            placeholder="例如：我的剧 1080p"
            size="lg"
            accessibilityLabel="规则名称"
          />
        </View>

        <Text style={styles.label}>要追更的订阅源</Text>
        <View style={styles.wrap}>
          <Chip label="全部订阅源" selected={allFeeds} onPress={() => set({ feedIds: [] })} />
          {feeds.map((f) => (
            <Chip key={f.id} label={f.name} selected={draft.feedIds.includes(f.id)} onPress={() => toggleFeed(f.id)} />
          ))}
        </View>

        <View style={styles.field}>
          <TextField
            onSurface
            label="标题必须包含"
            value={draft.include}
            onChangeText={(include) => set({ include })}
            placeholder="显示名称 1080p"
            mono
            size="lg"
            help="每个词都要出现。高级用法：用 /正则表达式/ 匹配标题，例如 /1080p|2160p/。"
            error={badInclude ? "此表达式无效，无法匹配内容。" : noInclude && draft.include !== '' ? "请至少输入一个关键词。" : undefined}
            accessibilityLabel="标题必须包含的词"
          />
        </View>

        <View style={styles.field}>
          <TextField
            onSurface
            label="跳过包含"
            value={draft.exclude}
            onChangeText={(exclude) => set({ exclude })}
            placeholder="例如：1080p"
            mono
            size="lg"
            help="任意一个词就足够跳过。"
            error={badExclude ? "此表达式无效，无法跳过内容。" : undefined}
            accessibilityLabel="跳过标题的词"
          />
        </View>

        <View style={styles.toggles}>
          <ListRow
            title="跳过我已有的剧集"
            subtitle="每集只取一次，即使出现其他画质。"
            accessory={
              <Toggle
                value={draft.episodes === 'new_only'}
                onValueChange={(on) => set({ episodes: on ? 'new_only' : 'all' })}
                accessibilityLabel="跳过我已有的剧集"
              />
            }
          />
          <ListRow
            title="以暂停开始"
            subtitle="添加的种子等待你继续。"
            accessory={<Toggle value={draft.startPaused} onValueChange={(startPaused) => set({ startPaused })} accessibilityLabel="以暂停开始" />}
          />
          <ListRow
            title="规则已开启"
            accessory={<Toggle value={draft.enabled} onValueChange={(enabled) => set({ enabled })} accessibilityLabel="规则已开启" />}
          />
        </View>

        <Text style={styles.label}>预览</Text>
        {watched.length === 0 ? (
          <Text style={styles.hint}>在订阅源标签页加一个订阅源，看看此规则会抓到什么。</Text>
        ) : !loaded ? (
          <Text style={styles.hint}>正在加载订阅源</Text>
        ) : noInclude ? (
          <Text style={styles.hint}>至少加一个词以查看匹配。</Text>
        ) : matches.length === 0 ? (
          <Text style={styles.hint}>你的订阅源当前没有匹配项。</Text>
        ) : (
          <View style={styles.preview} accessibilityLiveRegion="polite">
            <Text style={styles.previewCount}>{`当前匹配 ${matches.length} 项`}</Text>
            {matches.slice(0, PREVIEW_MAX).map((m) => (
              <Text key={`${m.feedId}:${m.id}`} style={styles.previewItem} numberOfLines={2}>
                {m.title}
              </Text>
            ))}
            {matches.length > PREVIEW_MAX ? <Text style={styles.hint}>{`还有 ${matches.length - PREVIEW_MAX} 项`}</Text> : null}
          </View>
        )}
        <Text style={styles.hint}>检查订阅源时新条目被添加。已在订阅源中的条目不下载。</Text>

        <View style={styles.actions}>
          {onDelete && !isNew ? <Button label="删除" variant="danger" onPress={onDelete} /> : null}
          <View style={styles.spacer} />
          <Button label="取消" variant="ghost" onPress={onClose} />
          <Button
            label="保存"
            disabled={!canSave}
            onPress={() => onSave({ ...draft, name: draft.name.trim() || draft.include.trim().slice(0, 40) })}
          />
        </View>
      </ScrollView>
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    label: { ...type.body, fontSize: type.size.md, color: c.textMuted, marginTop: spacing.md, marginBottom: spacing.sm },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
    field: { marginTop: spacing.md },
    hint: { ...type.body, fontSize: type.size.sm, color: c.textMuted, marginTop: spacing.xs },
    toggles: { marginTop: spacing.md },
    preview: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: c.border, backgroundColor: c.bg },
    previewCount: { ...type.bodyStrong, fontSize: type.size.md, color: c.accentText },
    previewItem: { ...type.mono, fontSize: type.size.sm, color: c.text },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xl },
    spacer: { flex: 1 },
  });
