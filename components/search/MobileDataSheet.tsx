import React from 'react';
import { Button, ButtonPair, Sheet } from '../ui';

export interface MobileDataSheetProps {
  /** The line from oneTapAddNote, or null when closed. */
  note: string | null;
  onConfirm: () => void;
  onClose: () => void;
}

/** One quiet question before a one-tap add on mobile data. */
export function MobileDataSheet({ note, onConfirm, onClose }: MobileDataSheetProps) {
  return (
    <Sheet visible={!!note} onClose={onClose} title="使用移动数据添加？" subtitle={note ? `${note} 仍要添加？` : undefined}>
      <ButtonPair>
        <Button label="仍要添加" fullWidth onPress={onConfirm} />
        <Button label="取消" variant="secondary" fullWidth onPress={onClose} />
      </ButtonPair>
    </Sheet>
  );
}
