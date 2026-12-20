import React from 'react';
import { Field } from './Field';

/** API key. Hidden as you type. It is saved in the phone's secure storage only after the model test passes. */
export function KeyField({ value, onChange, editable = true }: { value: string; onChange: (t: string) => void; editable?: boolean }) {
  return (
    <Field
      label="API 密钥"
      value={value}
      onChangeText={onChange}
      secure
      editable={editable}
      placeholder="粘贴你的密钥"
      caption="保存在此手机的安全存储中，仅发送给对应服务商。"
      testID="assistant-key"
    />
  );
}
