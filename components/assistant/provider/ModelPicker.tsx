import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../../constants/theme';
import { ListRow, SegmentedControl, Sheet } from '../../ui';
import { kvGet, kvSet } from '../../../utils/prefs/kv';
import {
  AUTO_MODEL,
  contextLabel,
  loadModels,
  shortModelName,
  type ModelEntry,
  type ModelList,
  type ModelsFetch,
} from '../../../utils/assistant/models';
import { Field } from './Field';

type Tab = 'free' | 'paid';

interface Row {
  id: string;
  name: string;
  detail: string;
}

/**
 * OpenRouter's model picker: a row with the current model, opening a sheet with search, Free / Paid and one row
 * per model (name, memory size, "Uses tools"). The list is OpenRouter's live list, cached for a day (utils/assistant/models.ts).
 */
export function ModelPicker({
  value,
  displayName,
  onChange,
  editable = true,
}: {
  value: string;
  displayName: string;
  onChange: (id: string, name: string | null) => void;
  editable?: boolean;
}) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  const { height } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('free');
  const [query, setQuery] = useState('');
  const [list, setList] = useState<ModelList | null>(null);

  useEffect(() => {
    if (!open || list) return;
    let alive = true;
    loadModels({ fetch: fetch as unknown as ModelsFetch, kv: { getItem: kvGet, setItem: kvSet } }).then((l) => {
      if (alive) setList(l);
    });
    return () => {
      alive = false;
    };
  }, [open, list]);

  const rows = useMemo<Row[]>(() => {
    const q = query.trim().toLowerCase();
    const toRow = (m: ModelEntry): Row => ({
      id: m.id,
      name: shortModelName(m.name),
      detail: [contextLabel(m.contextLength), "支持工具调用"].filter(Boolean).join(' · '),
    });
    const source = list ? (tab === 'free' ? list.free : list.paid) : [];
    const out: Row[] = [];
    if (tab === 'free') out.push({ id: AUTO_MODEL.id, name: AUTO_MODEL.name, detail: "由 OpenRouter 自动选择免费模型 · 支持工具调用" });
    for (const m of source) out.push(toRow(m));
    const found = q ? out.filter((r) => r.name.toLowerCase().includes(q) || r.id.toLowerCase().includes(q)) : out;
    // A typed model id that is not on the list can still be used.
    if (q && /^[^\s/]+\/[^\s]+$/.test(query.trim()) && !out.some((r) => r.id.toLowerCase() === q)) {
      found.push({ id: query.trim(), name: query.trim(), detail: "使用此模型名称" });
    }
    return found;
  }, [list, tab, query]);

  const pick = useCallback(
    (r: Row) => {
      const custom = r.detail === '使用此模型名称';
      onChange(r.id, r.id === AUTO_MODEL.id || custom ? null : r.name);
      setOpen(false);
      setQuery('');
    },
    [onChange],
  );

  return (
    <View style={s.wrap}>
      <ListRow
        title="模型"
        value={displayName}
        onPress={() => setOpen(true)}
        disabled={!editable}
        accessibilityLabel={`模型，${displayName}`}
        accessibilityHint="打开模型列表"
        testID="assistant-model-picker"
      />
      <Sheet visible={open} onClose={() => setOpen(false)} title="选择模型" subtitle="免费模型可能较慢且有每日限额。" scroll={false}>
        <View style={s.sheetBody}>
          <Field label="搜索" value={query} onChangeText={setQuery} placeholder="名称或 提供商/名称" testID="assistant-model-search" />
          <SegmentedControl
            options={[
              { value: 'free', label: '免费' },
              { value: 'paid', label: '付费' },
            ]}
            value={tab}
            onChange={setTab}
            accessibilityLabel="免费或付费模型"
            testID="assistant-model-tabs"
          />
          <FlatList
            style={{ maxHeight: height * 0.4 }}
            data={rows}
            keyExtractor={(r) => r.id}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={s.empty}>{list ? "没有匹配的模型。" : "正在加载模型。"}</Text>}
            renderItem={({ item }) => (
              <ListRow
                title={item.name}
                subtitle={item.detail}
                selected={item.id === value}
                onPress={() => pick(item)}
                testID={`assistant-model-${item.id}`}
              />
            )}
          />
        </View>
      </Sheet>
    </View>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    wrap: { gap: spacing.sm },
    sheetBody: { gap: spacing.md, flexShrink: 1 },
    empty: { ...type.body, fontSize: type.size.md, color: c.textMuted, paddingVertical: spacing.lg },
  });
