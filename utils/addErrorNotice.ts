import { empty } from '../constants/copy.ts';

/** Button labels (buttons are not sentences, so they live here and not in the copy voice lint). */
export const START_ENGINE_LABEL = '启动下载器';
const PICK_FOLDER_LABEL = '重新选择文件夹';

const ENGINE_ERROR_COPY: Readonly<Record<string, string>> = {
  DUPLICATE: '已在传输列表中。',
  INVALID_SOURCE: '此来源无效，请检查链接后重试。',
  FILE_UNREADABLE: '无法读取此文件，请重新选择文件。',
  METADATA_TIMEOUT: '获取种子信息超时，请重试。',
  NOT_FOUND: '找不到此内容，可能已被移除。',
  DISK_FULL: '存储空间不足，请腾出空间后重试。',
  PERMISSION: '无法访问或写入此文件夹，请重新选择文件夹。',
  FILES_MISSING: '部分文件缺失，请修复后重试。',
  NETWORK: '无法连接网络，请检查网络后重试。',
  UNSUPPORTED: '当前无法完成此操作。',
  INVALID_ARGUMENT: '提供的信息无效，请检查后重试。',
  INVALID_STATE: '当前状态下无法完成此操作，请稍后重试。',
  NOT_READY: '当前尚未准备好，请稍后重试。',
  INTERNAL: '操作失败，请重试。',
  ENGINE_UNAVAILABLE: '下载器暂时不可用，请重试。',
  NO_APP: '没有可打开此文件的应用。',
  COPY_FAILED: '无法保存文件，请重试。',
  STORAGE_UNAVAILABLE: '下载文件夹不可用，请重新选择文件夹。',
  FILE_TOO_LARGE: '文件超过所选文件夹的大小限制。',
  CHECKSUM_MISMATCH: '文件校验未通过，请重新下载。',
  HTTP_STATUS: '服务器返回错误，请稍后重试。',
};

/** Keep engine diagnostics at the boundary; show a Chinese message in the interface. */
export function engineErrorBody(code?: string, message?: string | null, fallback = '操作失败，请重试。'): string {
  if (message && /[\u3400-\u9fff]/.test(message)) return message;
  return (code && ENGINE_ERROR_COPY[code.toUpperCase()]) || fallback;
}

export interface AddNotice {
  tone: 'info' | 'danger';
  title: string;
  body?: string;
  actionLabel?: string;
  onAction?: () => void;
  /** How long the notice stays, when longer than the default. */
  durationMs?: number;
}

/** True when an add failed because the native engine is stopped and the automatic restart did not work. */
export function isEngineStopped(e: unknown): boolean {
  const x = e as { code?: string; engineStopped?: boolean } | null;
  return x?.code === 'NOT_INITIALIZED' || x?.engineStopped === true;
}

/** A stopped-engine notice uses a known Chinese reason, never a raw Android exception. */
export function engineStoppedBody(e: unknown): string {
  const x = e as { code?: string; message?: string; debugMessage?: string } | null;
  const m = x?.debugMessage ?? x?.message;
  if (x?.code === 'PERMISSION') return 'Maglev 无法访问此文件夹。';
  if (x?.code === 'DISK_FULL') return '存储空间不足，请腾出空间后重试。';
  if (x?.code === 'STORAGE_UNAVAILABLE' || /folder (?:is not available|unavailable|not found)/i.test(m ?? '')) {
    return '下载文件夹不可用，请重新选择文件夹。';
  }
  if (x?.code === 'NOT_INITIALIZED' && (!m || /isn't running/.test(m))) return empty.engineStopped.noReason;
  if (m && /[\u3400-\u9fff]/.test(m)) return m;
  return empty.engineStopped.noReason;
}

/**
 * Maps an engine add failure to plain copy. The Error carries `.code`.
 * `startEngine` (when given) becomes the "Start the downloader" button of the stopped-engine notice.
 */
export function addErrorNotice(
  e: unknown,
  startEngine?: () => void,
): { duplicate: boolean; notice: AddNotice } {
  const code = (e as { code?: string } | null)?.code;
  if (code === 'DUPLICATE') {
    return { duplicate: true, notice: { tone: 'info', title: '已在你的列表中' } };
  }
  if (code === 'INVALID_SOURCE') {
    return { duplicate: false, notice: { tone: 'danger', title: '此链接不是有效种子' } };
  }
  if (isEngineStopped(e)) {
    return {
      duplicate: false,
      notice: {
        tone: 'danger',
        title: empty.engineStopped.title,
        body: engineStoppedBody(e),
        ...(startEngine ? { actionLabel: START_ENGINE_LABEL, onAction: startEngine, durationMs: 12_000 } : {}),
      },
    };
  }
  const error = e as { code?: string; message?: string } | null;
  const message = engineErrorBody(error?.code, error?.message, '稍后再试。');
  return { duplicate: false, notice: { tone: 'danger', title: '无法添加种子', body: message } };
}

export type EngineFailureAction = 'startEngine' | 'pickFolder';

/**
 * What the "engine failed to start" screen offers first. A permission or storage failure goes to the folder
 * picker ("Pick folder again"); everything else restarts.
 */
export function engineFailureAction(code?: string): { action: EngineFailureAction; label: string } {
  if (code === 'PERMISSION' || code === 'DISK_FULL' || code === 'STORAGE_UNAVAILABLE') {
    return { action: 'pickFolder', label: PICK_FOLDER_LABEL };
  }
  return { action: 'startEngine', label: START_ENGINE_LABEL };
}
