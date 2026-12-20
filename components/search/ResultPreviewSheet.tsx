import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '../../context/ThemeContext';
import { ThemeColors, spacing, type } from '../../constants/theme';
import { formatBytes } from '../../constants/format';
import { haptic } from '../../constants/haptics';
import { dismissClip } from '../../utils/prefs/clipboard';
import { Button, Sheet } from '../ui';
import { useCopied } from '../motion';
import { copiedCopy } from '../../constants/copy';
import { sharingHint, sharingWords } from './sharing';

export interface ResultPreview {
  name: string;
  sizeBytes?: number;
  seeders?: number;
  leechers?: number;
  age: string;
  via: string;
  detailUrl?: string;
  added: boolean;
}

export interface ResultPreviewSheetProps {
  result: ResultPreview | null;
  onClose: () => void;
  onAdd: () => void;
  onOpenInBrowser: () => void;
  /** What Share and Copy pass on: a magnet link, a direct file link, or nothing (the buttons hide). */
  linkKind: 'magnet' | 'file' | null;
  /** Gives the link, fetching it first when the list page had none. Rejects on failure or when `signal` aborts. */
  getLink: (signal: AbortSignal) => Promise<string>;
}

type Action = 'share' | 'copy';

/** A closer look at one result before adding it. */
export function ResultPreviewSheet({ result, onClose, onAdd, onOpenInBrowser, linkKind, getLink }: ResultPreviewSheetProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [busy, setBusy] = useState<Action | null>(null);
  const [failed, setFailed] = useState(false);
  const [copiedNow, flashCopied] = useCopied();
  // Dots and the "Getting…" line only after a short wait, so a link that is already known doesn't flash them.
  const [slow, setSlow] = useState(false);
  const ctl = useRef<AbortController | null>(null);
  // Set synchronously on the first tap and held until the share sheet closes: two quick taps read the same `busy`
  // state, and `busy` is cleared before the sheet opens, so without this a double tap opened two sheets.
  const inFlight = useRef(false);
  const open = !!result;
  // Closing the sheet (or showing another result) drops any fetch in flight.
  useEffect(() => {
    return () => {
      ctl.current?.abort();
      ctl.current = null;
      setBusy(null);
      setSlow(false);
      setFailed(false);
    };
  }, [open, result?.name]);

  const run = useCallback(
    async (action: Action) => {
      if (inFlight.current || !linkKind) return;
      inFlight.current = true;
      const wait = new AbortController();
      ctl.current = wait;
      const timer = setTimeout(() => wait.abort(), 15000);
      const slowTimer = setTimeout(() => setSlow(true), 200);
      setBusy(action);
      setFailed(false);
      try {
        const link = await getLink(wait.signal);
        if (ctl.current !== wait) return;
        if (action === 'share') {
          setBusy(null);
          await Share.share({ message: link }).catch(() => {});
        } else {
          await Clipboard.setStringAsync(link);
          // Copied to pass on, not to add: Transfers shouldn't then offer "Download the copied link?" for it.
          dismissClip(link);
          haptic('done');
          setBusy(null);
          // The Copy button's own icon says it; the sheet stays open so the check is seen.
          flashCopied(copiedCopy.link);
        }
      } catch {
        // A closed sheet cleared `ctl`; only a live attempt (including a 15 s timeout) shows the retry line.
        if (ctl.current === wait) {
          setBusy(null);
          setFailed(true);
        }
      } finally {
        inFlight.current = false;
        clearTimeout(timer);
        clearTimeout(slowTimer);
        setSlow(false);
      }
    },
    [linkKind, getLink, flashCopied],
  );

  const noun = linkKind === 'file' ? '链接' : '磁力链接';
  const hint = result ? sharingHint(result.seeders) : null;
  const lines: [string, string][] = result
    ? [
        ["大小", result.sizeBytes ? formatBytes(result.sizeBytes) : "未知"],
        ['分享情况', sharingWords(result.seeders, result.leechers)],
        ['来源', result.via],
        ['发布时间', result.age ? `${result.age}前` : '未知'],
      ]
    : [];
  return (
    <Sheet visible={!!result} onClose={onClose} title={result?.name ?? ''}>
      <View style={styles.stack}>
        {lines.map(([k, v]) => (
          <View key={k} style={styles.line}>
            <Text style={styles.key}>{k}</Text>
            <Text style={styles.value}>{v}</Text>
          </View>
        ))}
        {hint ? <Text style={styles.warn}>{hint}</Text> : null}
        <Button label={result?.added ? '已添加' : '添加'} icon="download" fullWidth disabled={result?.added} onPress={onAdd} />
        {linkKind || result?.detailUrl ? (
          <View style={styles.row}>
            {linkKind ? (
              <>
                <View style={styles.cell}>
                  <Button label="分享" icon="share" variant="secondary" fullWidth stacked loading={busy === 'share' && slow} disabled={!!busy && busy !== 'share'} accessibilityLabel={`分享${noun}`} onPress={() => void run('share')} />
                </View>
                <View style={styles.cell}>
                  <Button label="复制" icon={copiedNow ? 'check' : 'copy'} variant="secondary" fullWidth stacked loading={busy === 'copy' && slow} disabled={!!busy && busy !== 'copy'} accessibilityLabel={`复制${noun}`} onPress={() => void run('copy')} />
                </View>
              </>
            ) : null}
            {result?.detailUrl ? (
              <View style={styles.cell}>
                <Button label="打开页面" icon="network" variant="secondary" fullWidth stacked accessibilityLabel="在浏览器中打开来源页面" onPress={onOpenInBrowser} />
              </View>
            ) : null}
          </View>
        ) : null}
        {busy && slow ? <Text style={styles.note}>正在获取{noun}…</Text> : failed ? <Text style={styles.fail}>无法获取{noun}，请重试。</Text> : null}
      </View>
    </Sheet>
  );
}

const makeStyles = (c: ThemeColors) =>
  StyleSheet.create({
    stack: { gap: spacing.sm },
    line: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
    key: { ...type.body, fontSize: type.size.md, color: c.textMuted },
    value: { ...type.mono, fontSize: type.size.md, color: c.text, flexShrink: 1, textAlign: 'right' },
    row: { flexDirection: 'row', gap: spacing.sm },
    cell: { flex: 1, minWidth: 0 },
    note: { ...type.body, fontSize: type.size.md, color: c.textMuted },
    fail: { ...type.body, fontSize: type.size.md, color: c.danger },
    warn: { ...type.body, fontSize: type.size.md, color: c.warning },
  });
