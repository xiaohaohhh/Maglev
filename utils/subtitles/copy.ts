/**
 * Plain-English subtitle copy, in one place. Each error has one sentence and
 * one action. Pure.
 */
import { languageName } from './languages.ts';
import type { SubtitleErrorCode } from './payload.ts';

export interface ErrorCopy {
  message: string;
  action: string;
}

export const SETTINGS_TITLE = '字幕';
export const SETTINGS_SWITCH_SUBTITLE = '在视频中显示「查找字幕」';
export const HEARING_OPTIONS = { both: '两种都显示', prefer: '优先显示', avoid: '不优先显示' } as const;
export const PRIVACY_LINE =
  '查找字幕会向你使用的字幕来源发送视频文件名和一段可识别该文件的短代码。字幕来源可以知道你在看什么。点按「查找字幕」前不会发送任何信息。';
export const TURNED_OFF_BY_MAGLEV = '已由 Maglev 关闭';

export const FIND_SUBTITLES = '查找字幕…';
// Shown while a video has no bytes on disk yet. Find subtitles turns on once any of the file is saved.
export const FILE_NOT_STARTED = '文件开始下载后可用';
export const SHEET_TITLE = '字幕';
// The Download bar. It names the language of the tab once a row is chosen.
export const downloadButton = (language: string): string => `下载${language}字幕`;
/** The Download bar's label while sources are still being asked and nothing is chosen. */
export const DOWNLOAD_WAIT = '下载';
/** The Download bar's label once every source has answered and nothing is chosen. */
export const DOWNLOAD_PICK = '选择字幕';
// The "Searching for" row: the name the search uses. The pencil turns on the edit mode.
export const SEARCHING_FOR_LABEL = '搜索名称';
export const CHANGE_NAME_LABEL = '更改搜索名称';
// The edit mode.
export const SEARCH_FOR_LABEL = '搜索名称';
export const USE_FILE_NAME = '改用文件名';
export const TYPE_A_TITLE = '输入标题';
export const SEARCH_BUTTON = '搜索';
export const CANCEL_EDIT_BUTTON = '取消';
export const CLEAR_NAME_LABEL = '清空名称';
/** The one status line under the chips while sources are still being asked. */
export const searchingSources = (asked: number, total: number): string => `正在搜索\u2026 ${asked} / ${total} 个来源`;
const sourcesWord = (n: number): string => `${n} 个来源`;
const noAnswerTail = (n: number): string => (n > 0 ? ` \u00B7 ${n} 个未响应` : '');
/** The one line under the rows once every source has answered. The last part is left out when every source answered. */
export const searchEndLine = (total: number, found: number, noAnswer: number): string => `${sourcesWord(total)} \u00B7 找到 ${found} 条${noAnswerTail(noAnswer)}`;
// Notes under the results. An unfinished file has no fingerprint, so it is matched by name only.
export const NOTE_MATCHED_BY_NAME = '按名称匹配。文件下载完成后可精确匹配。';
export const NOTE_MATCHED_BY_TYPED = '按你输入的名称匹配。';
/** Row tags: a fingerprint match, and a release-name match without one (shown quieter, in the normal row colour). */
export const FITS_THIS_FILE = '匹配此文件';
export const PROBABLY_FITS = '可能匹配';
/** The line above the rows when none of them is for this exact release. The second sentence is the warning. */
export const NOT_THIS_RELEASE = '没有字幕与此版本完全匹配。';
export const TIMING_MAY_BE_OFF = '字幕可能不同步。';
/** The heading when a tab has nothing. */
export const noSubtitlesFound = (language: string): string => `未找到${languageName(language)}字幕`;
/** The detail line under it: what was searched and how many sources were asked. */
export const noResultsDetail = (name: string, total: number, noAnswer: number): string => `搜索「${name}」 \u00B7 ${sourcesWord(total)}${noAnswerTail(noAnswer)}`;
/** The action that opens the sources screen, when some sources are off. */
export const turnOnMoreSources = (k: number): string => `再开启 ${k} 个来源`;
export const OTHER_LANGUAGE_TAB = '其他语言…';
export const HEARING_IMPAIRED_TAG = '听障字幕';

export const NAME_TAKEN_TITLE = '已存在同名字幕。';
export const NAME_TAKEN_ACTIONS = { replace: '替换', keepBoth: '保留两份', cancel: '取消' } as const;
export const KEEP_BOTH_NOTE = '播放器可能不会自动加载第二份字幕。';

/** Copies .2 to .9 all exist. */
export const COPIES_FULL_TITLE = '已有 9 份副本。请选择替换一份或取消。';
/** Every row of this language already failed. */
export const NO_OTHER_ROWS = '此语言没有其他可尝试的字幕。';
/** SAF (file picker) folders. Shown on the menu row and in Settings > Subtitles. */
export const SAF_UNAVAILABLE = '暂不支持通过文件选择器选取的文件夹';

export const NOTICE_CONTINUE = '继续';
export const NOTICE_NOT_NOW = '暂不';

/** Shown instead of "No English subtitles found." when a subtitle in that language already sits next to the video. */
export function alreadyHasCopy(language: string): string {
  return `此视频已有${languageName(language)}字幕。`;
}

/** One-time notice before the first lookup. `names` are the sources that are on. */
export function privacyNotice(names: readonly string[]): string {
  return `查找字幕会向你已开启的字幕来源（${names.join(', ')}）发送此视频的文件名和一段可识别该文件的短代码。这些来源可以知道你在看什么。`;
}

const AMBIGUOUS_PACK = '此文件包含多集字幕，Maglev 无法判断哪一份与你的视频匹配。';
const UNREADABLE_TEXT = 'Maglev 无法读取这份字幕的文字。';
const UNSUPPORTED_FILE = '不支持此字幕文件类型。';

/** "1 video", "2 videos": the noun takes the singular for exactly 1. */
export const plural = (n: number, one: string, many = `${one}s`): string => (n === 1 ? one : many);

export function groupFoundLine(count: number): string {
  return `${count} 条字幕`;
}

export interface CopyArgs {
  /** The source's display name. */
  source?: string;
  /** A language code; shown by its English name. */
  language?: string;
}

/** The sentence and the action for an error code. */
export function errorCopy(code: SubtitleErrorCode, a: CopyArgs = {}): ErrorCopy {
  const source = a.source ?? '此来源';
  switch (code) {
    case 'offline':
      return { message: "未连接网络。", action: '重试' };
    case 'timeout':
    case 'error':
    case 'challenge':
      return { message: `${source}未响应。`, action: '重试' };
    case 'limit':
      return { message: `${source}的今日额度已用完。`, action: '使用其他来源' };
    case 'nothing':
      return { message: a.language ? `${noSubtitlesFound(a.language)}。` : '未找到字幕。', action: '其他语言' };
    case 'missing':
      return { message: "视频文件已不存在。", action: '关闭' };
    case 'CANT_WRITE':
      return { message: "Maglev 无法写入此文件夹。", action: '打开文件夹' };
    case 'NO_SPACE':
      return { message: '空间不足。', action: '关闭' };
    case 'VERIFY_FAILED':
      return { message: "未能正确保存字幕。", action: '重试' };
    case 'unreadable_text':
      return { message: UNREADABLE_TEXT, action: '另选一条' };
    case 'ambiguous_pack':
      return { message: AMBIGUOUS_PACK, action: '另选一条' };
    case 'REPLACE_DENIED':
      // Replace failed because another app (or an earlier install) owns the file. Never say "can't write to this folder" here.
      return { message: '该文件属于另一个应用。改为保存一份副本？', action: NAME_TAKEN_ACTIONS.keepBoth };
    case 'NAME_TAKEN':
      return { message: NAME_TAKEN_TITLE, action: NAME_TAKEN_ACTIONS.replace };
    case 'unsupported_archive':
    default:
      return { message: UNSUPPORTED_FILE, action: '另选一条' };
  }
}

// ---------------------------------------------------------------- the "Added" message and requests

/** The switch's line in Settings > Subtitles. */
export const AUTO_NEW_VIDEOS_SUBTITLE = 'Maglev 打开时查找你所选语言的字幕';

/** The confirm sheet for the Settings switch. It always shows, because names go out in the background. */
export const AUTO_CONFIRM_TITLE = '要为新视频获取字幕吗？';
export const AUTO_CONFIRM_BODY =
  'Maglev 打开时，会把你新添加的视频名称发送给你的字幕来源，并在找到匹配的字幕时保存。只有相近结果时，会等你选择。';
export const AUTO_CONFIRM_TURN_ON = '开启';
export const AUTO_CONFIRM_NOT_NOW = NOTICE_NOT_NOW;

/** The sheet's text. When the one-time notice was never accepted, it comes first and Turn on accepts both. */
export function autoConfirmBody(needsNotice: boolean, names: readonly string[]): string {
  return needsNotice ? `${privacyNotice(names)}\n\n${AUTO_CONFIRM_BODY}` : AUTO_CONFIRM_BODY;
}

/** Results only in languages the user didn't pick. */
export const foundInOtherOnly = (language: string): string => `仅找到${languageName(language)}字幕`;

/** What TalkBack says for the card icon, by state. */
export const CARD_ICON_WORDS = {
  getting: '正在获取字幕',
  saved: '字幕已保存',
  'needs-look': '字幕：请选择一条',
  none: '未找到字幕',
} as const;

// The multi-video sheet.
/** "Subtitles for 1 video", "Subtitles for 23 episodes". The singular is used for 1. */
export const multiTitle = (n: number, episodes = false): string => `${n} ${episodes ? '集' : '个视频'}的字幕`;
export const USES_YOUR_LANGUAGES = '使用你选择的字幕语言';
export const CHANGE_LANGUAGES = '更改';
const MULTI_BUTTON_NONE = '获取字幕';
export const multiButton = (k: number): string => (k <= 0 ? MULTI_BUTTON_NONE : `为 ${k} 项获取字幕`);
export const SKIP_LABEL = '跳过';
/** Appended to a row whose title and detail match an earlier row's: " · 2nd", " · 3rd", " · 4th", " · 11th", " · 21st". */
export function ordinalSuffix(n: number): string {
  return ` \u00B7 第 ${n} 项`;
}
export const nonVideoOne = (name: string): string => `${name} 是音乐，不会获取字幕。`;
export const nonVideoMany = (k: number): string => `另外 ${k} 项不是视频，不会获取字幕。`;

/** A phase in words. */
export const PHASE_WORDS = {
  queued: '等待文件',
  searching: '正在获取\u2026',
  saved: '已保存',
  'needs-pick': '找到相近结果 \u00B7 请选择',
  none: '未找到 \u00B7 编辑名称',
  'has-already': '已有字幕',
  offline: '未连接网络',
  limited: '已达到来源的使用上限',
  skipped: '已跳过',
  failed: '来源未响应',
  unavailable: '无法保存到此处',
} as const;

/** Summary line of status mode, e.g. "2 saved \u00B7 1 needs you". Empty when nothing to say. */
export function statusSummary(c: { saved: number; needsYou: number; waiting: number }): string {
  const parts: string[] = [];
  if (c.saved > 0) parts.push(`已保存 ${c.saved} 项`);
  if (c.needsYou > 0) parts.push(`${c.needsYou} 项待处理`);
  if (c.waiting > 0) parts.push(`${c.waiting} 项正在获取`);
  return parts.join(' \u00B7 ');
}

// The Subtitles row on the download page.
export const ROW_LABEL = '字幕';
export const ROW_NOT_STARTED = FILE_NOT_STARTED;
export const ROW_NOT_ASKED = '尚未搜索';
export const ROW_QUEUED_NO_LIST = '收到文件列表后开始';
export const ROW_QUEUED = '等待文件';
export const ROW_SEARCHING = '正在获取字幕…';
export const ROW_CLOSE_MATCH = '找到相近结果';
export const ROW_NONE = '尚未找到匹配的字幕';
export const ROW_OFFLINE = '等待联网';
export const ROW_LIMITED = '有来源正忙 · 稍后重试';
export const ROW_SKIPPED = '已跳过';
// Row states for a run that failed, cannot save, or needs the user.
export const ROW_FAILED = '来源未响应';
export const ROW_UNAVAILABLE = '无法将字幕保存到此文件夹';
export const ROW_NEEDS_OK = '等待你确认';
export const ROW_BUTTONS = {
  find: '查找',
  cancel: '取消',
  change: '更改',
  pick: '选择',
  // While the automatic search is still going: open the sheet and choose from what has come in.
  pickNow: '立即选择',
  editName: '编辑名称',
  findMore: '查找更多',
  seeAll: '查看全部',
  tryAgain: '重试',
  review: '查看',
  getSubtitles: '获取字幕',
} as const;
export const rowSaved = (language: string): string => `${languageName(language)} · 已保存`;
export const rowSavedNoLanguage = '已保存';
export const rowHasAlready = (language: string | null): string => (language ? `已有${languageName(language)}字幕` : '已有字幕');
/** Season pack: "8 of 10 saved · 2 need you". */
export function rowPackLine(c: { saved: number; total: number; needYou: number }): string {
  const base = `已保存 ${c.saved} / ${c.total} 项`;
  return c.needYou > 0 ? `${base} · ${c.needYou} 项待处理` : base;
}
/** What TalkBack reads: "Subtitles, {line}, button {label}". */
export const rowLabel = (line: string, button: string | null): string => (button ? `${ROW_LABEL}，${line}，${button}按钮` : `${ROW_LABEL}，${line}`);

// ---------------------------------------------------------------- sources that are off

export const TURN_ON_MORE_SOURCES = '开启更多来源';
export const MORE_SOURCES = '更多来源';

/** The sheet's line. When the video is anime and an anime source is off, it names that source. */
export function offSourcesLine(k: number, animeName: string | null = null): string {
  const line = `另有 ${k} 个字幕来源未开启`;
  if (!animeName) return line;
  return k === 1 ? `${line}（${animeName}）` : `${line}，包括 ${animeName}`;
}

/** The multi-video sheet's summary tail, joined to the status summary. */
export const offSourcesTail = (k: number): string => `${k} 个来源未开启`;

/** The page row's line: "No match yet · 2 sources off". */
export const rowNoneOff = (k: number): string => `${ROW_NONE} \u00B7 ${offSourcesTail(k)}`;

// ---------------------------------------------------------------- a season

/** The main line of an episode row. */
export const episodeMain = (code: string, title: string): string => (title ? `${code} \u00B7 ${title}` : code);
/** "Saved · English". */
export const episodeSaved = (language: string | null): string => (language ? `已保存 \u00B7 ${languageName(language)}` : '已保存');
/** The button in the status sheet. */
export const useBestMatchFor = (k: number): string => `为 ${k} 项使用最匹配的字幕`;
/** The page row's button. */
export const USE_BEST_MATCH = '使用最匹配的字幕';
/** While it runs. */
export const bulkProgress = (i: number, k: number): string => `正在保存 ${i} / ${k} 项\u2026`;
/** The line after it finished. The second part is left out when nothing is left. */
export function bulkResult(saved: number, stillNeed: number): string {
  const head = `已保存 ${saved} 项。`;
  return stillNeed > 0 ? `${head}还有 ${stillNeed} 项待处理。` : head;
}
