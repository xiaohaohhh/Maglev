import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { spacing } from '../../constants/theme';
import { formatBytes } from '../../constants/format';
import { haptic } from '../../constants/haptics';
import { Button, ButtonPair, Sheet } from '../ui';

export interface DeleteSheetProps {
  visible: boolean;
  count: number;
  /** Bytes on disk for the selected transfers, shown before files are deleted. */
  bytes: number;
  onClose: () => void;
  /** `false` removes from the list and keeps the files (undoable). `true` deletes the files. */
  onConfirm: (deleteFiles: boolean) => void;
  /** One more sentence under the first question, such as what else the removal does. */
  note?: string | null;
  /** The caller knows no file exists (a download that failed before its first byte). Zero bytes alone is not proof: a preallocated or partial file still deletes. */
  noFiles?: boolean;
}

/** Remove keeps files and acts at once (the screen offers Undo). Deleting files asks again, with the size. */
export function DeleteSheet({ visible, count, bytes, onClose, onConfirm, note = null, noFiles = false }: DeleteSheetProps) {
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (!visible) setConfirming(false);
  }, [visible]);

  const noun = count === 1 ? '1 transfer' : `${count} transfers`;
  const size = bytes > 0 ? formatBytes(bytes) : null;

  // Nothing on disk: there are no files to keep or delete, so the question is only about the list.
  if (noFiles) {
    return (
      <Sheet visible={visible} onClose={onClose} title={`Remove ${noun}?`} subtitle={note ? `尚未下载文件，没有需要删除的数据。${note}` : '尚未下载文件，无需删除。'}>
        <View style={styles.stack}>
          <ButtonPair>
            <Button label="移除" variant="danger" icon="trash" fullWidth onPress={() => onConfirm(false)} />
            <Button label="取消" variant="ghost" fullWidth onPress={onClose} />
          </ButtonPair>
        </View>
      </Sheet>
    );
  }

  if (confirming) {
    return (
      <Sheet
        visible={visible}
        onClose={onClose}
        title={`Delete ${noun} and files?`}
        subtitle={size ? `将从设备永久删除 ${size} 的文件。` : '这将永久删除已下载的文件。'}
      >
        <View style={styles.stack}>
          <ButtonPair>
            <Button label={size ? `删除 ${size} 的文件` : '删除文件'} variant="danger" icon="trash" fullWidth onPress={() => onConfirm(true)} />
            <Button label="取消" variant="ghost" fullWidth onPress={onClose} />
          </ButtonPair>
        </View>
      </Sheet>
    );
  }

  return (
    <Sheet visible={visible} onClose={onClose} title={`Remove ${noun}?`} subtitle={note ? `已下载的文件可保留在设备上，也可一并删除。${note}` : '可保留设备上的已下载文件，也可一并删除。'}>
      <View style={styles.stack}>
        <ButtonPair>
          <Button
            label="删除文件"
            variant="danger"
            icon="trash"
            fullWidth
            onPress={() => {
              haptic('warn');
              setConfirming(true);
            }}
          />
          <Button label="保留文件" variant="secondary" fullWidth onPress={() => onConfirm(false)} />
        </ButtonPair>
        <Button label="取消" variant="ghost" fullWidth onPress={onClose} />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({ stack: { gap: spacing.sm } });
