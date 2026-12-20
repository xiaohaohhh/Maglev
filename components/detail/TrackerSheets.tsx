import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, touch, type } from '../../constants/theme';
import { Button, ButtonPair, Sheet, TextField } from '../ui';

interface AddProps {
  visible: boolean;
  onClose: () => void;
  /** True while `addTrackers` is in flight. */
  busy: boolean;
  /** The text in the box. The machine owns it. */
  text: string;
  onTextChange: (text: string) => void;
  /** The message under the field: a bad line, an empty paste, or the engine's answer. */
  error: string | null;
  /** How many addresses the paste holds that will be added. */
  count: number;
  onSubmit: () => void;
}

/** Add tracker: paste one address per line. A bad line names itself and blocks the whole add. */
export function AddTrackerSheet({ visible, onClose, busy, text, onTextChange, error, count, onSubmit }: AddProps) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);

  return (
    <Sheet
      visible={visible}
      onClose={() => !busy && onClose()}
      title="添加追踪器"
      subtitle="每行一个地址。使用 http://、https:// 或 udp://。"
    >
      <TextField
        onSurface
        value={text}
        onChangeText={onTextChange}
        mono
        multiline
        minLines={4}
        maxLines={8}
        autoFocus
        keyboardType="url"
        editable={!busy}
        placeholder={'udp://tracker.example.org:1337/announce\nhttps://tracker.example.org/announce'}
        error={error ?? undefined}
        accessibilityLabel="追踪器地址，每行一个"
      />
      <View style={s.actions}>
        <Button label="取消" variant="ghost" disabled={busy} onPress={onClose} />
        <Button label={count > 1 ? `添加 ${count}` : '添加'} loading={busy} disabled={busy} onPress={onSubmit} />
      </View>
    </Sheet>
  );
}

interface RemoveProps {
  /** The address to remove, or null when the sheet is closed. */
  url: string | null;
  /** True when it is the only tracker the torrent has. */
  last: boolean;
  busy: boolean;
  onClose: () => void;
  onRemove: () => void;
}

/** Confirm before a tracker goes. */
export function RemoveTrackerSheet({ url, last, busy, onClose, onRemove }: RemoveProps) {
  const { colors } = useTheme();
  const s = useMemo(() => makeStyles(colors), [colors]);
  return (
    <Sheet visible={url !== null} onClose={() => !busy && onClose()} title="移除此追踪器？">
      <Text style={s.body}>{url ?? ''}</Text>
      <Text style={s.body}>
        {last
          ? '这是最后一个追踪器，移除后仍可发现节点，但可能需要更长时间。'
          : 'Maglev 将停止向此追踪器请求节点，其他追踪器会继续工作。'}
      </Text>
      <View style={s.stack}>
        <ButtonPair>
        <Button label="移除" variant="danger" fullWidth loading={busy} onPress={onRemove} />
        <Button label="取消" variant="ghost" fullWidth disabled={busy} onPress={onClose} />
        </ButtonPair>
      </View>
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: spacing.sm,
      marginTop: spacing.lg,
      minHeight: touch.min,
    },
    body: { ...type.body, fontSize: type.size.base, color: c.textMuted },
    stack: { gap: spacing.sm, marginTop: spacing.lg },
  });
