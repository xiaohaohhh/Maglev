/**
 * Pure view helpers for the chat (no React, no expo, no engine): tool to label/icon, the "Steps" summary,
 * the "What's inside" summary, a tiny safe text formatter, token wording and the starter prompts.
 * Everything here is plain English and total: unknown input degrades to a sensible fallback, never throws.
 */
import type { ChatPhase, FileKind, ProgressStep, ResultDetailsView, ScreenTarget } from './runtime.ts';

/** Icon names this file may ask for. All exist in components/icons.generated.ts. */
export type ViewIcon =
  | 'search'
  | 'folder'
  | 'transfers'
  | 'storage'
  | 'file'
  | 'warning'
  | 'clock'
  | 'check'
  | 'file-video'
  | 'file-audio'
  | 'file-image'
  | 'file-archive'
  | 'file-doc'
  | 'file-app';

export interface ToolMeta {
  icon: ViewIcon;
  /** While it runs: "Searching". */
  running: string;
  /** Finished: "Searched". */
  done: string;
  /** Did not finish: "Couldn't search". */
  failed: string;
}

const META: Record<string, ToolMeta> = {
  search_torrents: { icon: 'search', running: '正在搜索', done: '已搜索', failed: '搜索失败' },
  browse_torrents: { icon: 'search', running: '正在浏览资源', done: '已浏览资源', failed: '无法浏览资源' },
  get_result_details: { icon: 'folder', running: '正在查看结果', done: '已查看结果', failed: '无法查看结果' },
  parse_release_name: { icon: 'file-doc', running: '正在分析文件名', done: '已分析文件名', failed: '无法分析文件名' },
  get_free_space: { icon: 'storage', running: '正在检查存储空间', done: '已检查存储空间', failed: '无法检查存储空间' },
  list_transfers: { icon: 'transfers', running: '正在查看下载', done: '已查看下载', failed: '无法查看下载' },
  get_transfer_details: { icon: 'transfers', running: '正在查看下载详情', done: '已查看下载详情', failed: '无法查看下载详情' },
  explain_error: { icon: 'warning', running: '正在分析问题', done: '已分析问题', failed: '无法分析问题' },
};

const FALLBACK: ToolMeta = { icon: 'check', running: '处理中', done: '已完成', failed: '未能完成' };

function toolMeta(tool: string | undefined): ToolMeta {
  return (tool && META[tool]) || FALLBACK;
}

/** The label for one step, by state. Falls back to the step's own text when the tool is unknown. */
export function stepLabel(step: ProgressStep): string {
  const known = step.tool ? META[step.tool] : undefined;
  if (!known) return step.text;
  const base = step.state === 'running' ? known.running : step.state === 'failed' ? known.failed : known.done;
  if (step.tool === 'search_torrents') {
    const n = /(\d+)\s+sources?/i.exec(step.text);
    if (n) return `${base} ${n[1]} 个来源`;
  }
  return base;
}

/** The step's icon: a warning when it failed, else the tool's icon. */
export function stepIcon(step: ProgressStep): ViewIcon {
  return step.state === 'failed' ? 'warning' : toolMeta(step.tool).icon;
}

/** The expanded line: the plain detail if the app gave one, else the step's own text when it says more than the label. */
export function stepDetail(step: ProgressStep): string {
  if (step.detail) return step.detail;
  const query = step.tool === 'search_torrents' ? /^(?:Searching:|正在搜索[：:])\s*(.+)$/i.exec(step.text ?? '') : null;
  if (query) return `搜索内容：${query[1]}`;
  return step.tool && META[step.tool] ? '' : step.text && step.text !== stepLabel(step) ? step.text : '';
}

/**
 * One line for the collapsed "Steps" header: "Searched 4 sources · Looked inside r1".
 * While a step runs it names that step instead, so the header always says what is happening.
 */
export function stepsSummary(steps: ProgressStep[]): string {
  if (steps.length === 0) return '';
  const running = steps.filter((s) => s.state === 'running');
  if (running.length > 0) return `${stepLabel(running[running.length - 1])}…`;
  const seen = new Set<string>();
  const parts: string[] = [];
  for (const s of steps) {
    if (s.state === 'failed') continue;
    const l = stepLabel(s);
    if (!seen.has(l)) {
      seen.add(l);
      parts.push(l);
    }
  }
  const failed = steps.filter((s) => s.state === 'failed').length;
  if (parts.length > 3) parts.splice(3, parts.length - 3, `另有 ${parts.length - 3} 项`);
  if (failed > 0) parts.push(`${failed} 项失败`);
  return parts.join(' · ');
}

/**
 * Whether the "Steps" list is open. The user's own choice (`true`/`false`) always wins; with none, it opens by
 * itself while a step runs so its progress is visible, and rests closed once the turn is over.
 */
export function traceOpen(userChoice: boolean | null, steps: ProgressStep[]): boolean {
  return userChoice ?? stepsRunning(steps);
}

/** The words next to the working squares, or null when the turn already shows its own progress. */
export function workingLabel(phase: ChatPhase | undefined): string | null {
  return phase === 'thinking' ? '思考中\u2026' : null;
}

/** True when any step is still running. */
export function stepsRunning(steps: ProgressStep[]): boolean {
  return steps.some((s) => s.state === 'running');
}

// ---------------------------------------------------------------- What's inside

const KIND_ORDER: FileKind[] = ['video', 'audio', 'subtitle', 'image', 'archive', 'app', 'book', 'text', 'other'];
const KIND_WORDS: Record<FileKind, string> = {
  video: ' 个视频',
  audio: ' 个音频文件',
  subtitle: ' 个字幕文件',
  image: ' 张图片',
  archive: ' 个压缩包',
  app: ' 个应用',
  book: ' 本书',
  text: ' 个文本文件',
  other: ' 个其他文件',
};

/** "1 video · 3 subtitles · 4.2 GB". Uses the total from the file list, never the .torrent's own size. */
export function kindsSummary(d: ResultDetailsView): string {
  const parts: string[] = [];
  for (const k of KIND_ORDER) {
    const n = d.kinds?.[k] ?? 0;
    if (n > 0) parts.push(`${n}${KIND_WORDS[k]}`);
  }
  if (parts.length === 0 && d.fileCount > 0) parts.push(`${d.fileCount} 个文件`);
  if (d.totalText) parts.push(d.totalText);
  return parts.join(' · ');
}

const KIND_ICON: Record<FileKind, ViewIcon> = {
  video: 'file-video',
  audio: 'file-audio',
  subtitle: 'file-doc',
  image: 'file-image',
  archive: 'file-archive',
  app: 'file-app',
  book: 'file-doc',
  text: 'file-doc',
  other: 'file',
};

export function kindIcon(kind: FileKind): ViewIcon {
  return KIND_ICON[kind] ?? 'file';
}

// ---------------------------------------------------------------- light formatting

export interface Span {
  text: string;
  bold?: boolean;
}
export type Block =
  | { type: 'p'; spans: Span[] }
  | { type: 'ul'; items: Span[][] }
  | { type: 'ol'; items: Span[][] };

/** Bold spans from **x**. Links and images collapse to their label, code ticks and stray markers are dropped. */
export function parseInline(raw: string): Span[] {
  const text = raw
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`+/g, '')
    .replace(/__(.+?)__/g, '**$1**');
  const out: Span[] = [];
  const re = /\*\*([^*]+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1], bold: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out.map((s) => (s.bold ? s : { text: s.text.replace(/\*\*/g, '') })).filter((s) => s.text.length > 0);
}

/**
 * Paragraphs, "- " / "* " bullet lists, "1." numbered lists and **bold**. Headings become bold lines.
 * Nothing else is interpreted: no links, no images, no HTML. Safe on partial text while it streams.
 */
export function parseLight(text: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { type: 'ul' | 'ol'; items: Span[][] } | null = null;
  const flushPara = () => {
    if (para.length > 0) {
      blocks.push({ type: 'p', spans: parseInline(para.join(' ')) });
      para = [];
    }
  };
  const flushList = () => {
    if (list) {
      blocks.push(list);
      list = null;
    }
  };
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const t = line.trim();
    if (t === '') {
      flushPara();
      flushList();
      continue;
    }
    const bullet = /^[-*•]\s+(.*)$/.exec(t);
    const num = /^\d+[.)]\s+(.*)$/.exec(t);
    const head = /^#{1,6}\s+(.*)$/.exec(t);
    if (bullet || num) {
      flushPara();
      const type = bullet ? 'ul' : 'ol';
      if (list && list.type !== type) flushList();
      if (!list) list = { type, items: [] };
      list.items.push(parseInline((bullet ?? num)![1]));
    } else if (head) {
      flushPara();
      flushList();
      blocks.push({ type: 'p', spans: parseInline(head[1]).map((s) => ({ ...s, bold: true })) });
    } else {
      flushList();
      para.push(t);
    }
  }
  flushPara();
  flushList();
  return blocks.filter((b) => (b.type === 'p' ? b.spans.length > 0 : b.items.length > 0));
}

// ---------------------------------------------------------------- empty state and composer

/** One-tap prompts on the empty chat. */
export const SUGGESTIONS: readonly string[] = [
  '这周有哪些新电影？',
  '现在有哪些热门剧集？',
  '我的下载为什么卡住了？',
  'WEB-DL 是什么意思？',
  '推荐一本好书',
  '如何下载游戏？',
];

/** 950 -> "950", 12400 -> "12.4k", 2300000 -> "2.3M". */
export function compactCount(n: number): string {
  const v = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  if (v < 1000) return String(v);
  if (v < 1_000_000) return `${(v / 1000).toFixed(v < 100_000 ? 1 : 0).replace(/\.0$/, '')}k`;
  return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
}

/** "12.4k tokens used" in plain words. Zero reads "No tokens used yet". */
export function tokensLine(used: { input: number; output: number }): string {
  const total = (used?.input ?? 0) + (used?.output ?? 0);
  return total > 0 ? `文本用量：${compactCount(total)}` : '尚无文本用量';
}

/** The model chip's text: the model if known, else the provider. */
export function modelChipText(modelName: string | undefined, providerName: string): string {
  return modelName?.trim() || providerName;
}

// ---------------------------------------------------------------- links to screens

export interface AppRoute {
  pathname: string;
  params?: Record<string, string>;
}

const SETTINGS_PATH: Record<NonNullable<Extract<ScreenTarget, { screen: 'settings' }>['section']>, string> = {
  storage: '/settings/storage',
  network: '/settings/network',
  assistant: '/settings/assistant',
  search_providers: '/settings/search-providers',
  schedule: '/settings/scheduling',
  speed: '/settings/speed',
  downloads: '/settings/downloads',
  notifications: '/settings/notifications',
};

/**
 * ScreenTarget to an expo-router route. The Transfers and Search tabs keep their filter and query in local state
 * and take no route params, so those open the tab itself. Downloads from links (ids "dl_..." or the runner's
 * "dl:..." form) have no route of their own (a sheet on Transfers), so they open Transfers. Unknown shapes fall back to Transfers.
 */
export function routeForTarget(t: ScreenTarget): AppRoute {
  switch (t?.screen) {
    case 'transfer':
      if (typeof t.id === 'string' && t.id && !t.id.startsWith('dl_') && !t.id.startsWith('dl:')) return { pathname: '/torrent/[id]', params: { id: t.id } };
      return { pathname: '/' };
    case 'search':
      return typeof t.query === 'string' && t.query.trim() ? { pathname: '/search', params: { q: t.query.trim() } } : { pathname: '/search' };
    case 'add_download':
      return { pathname: '/add-download' };
    case 'settings':
      return { pathname: (t.section && SETTINGS_PATH[t.section]) || '/settings' };
    case 'transfers':
      return typeof t.filter === 'string' && t.filter ? { pathname: '/', params: { filter: t.filter } } : { pathname: '/' };
    default:
      return { pathname: '/' };
  }
}

/** Speech for a question once it is answered or shown. */
export function questionLabel(question: string, answered?: string): string {
  return answered ? `${question} 你选择了 ${answered}。` : `${question} 请选择一个答案。`;
}

// ---------------------------------------------------------------- "What the Assistant can do" sheet

export const CAPABILITIES_TITLE = '助手能做什么？';

export const CAN_DO: readonly string[] = [
  '查找下载资源，并比较画质、大小和分享人数。',
  '解释文件名中的术语，例如 WEB-DL 或 x265。',
  '添加前查看种子包含的文件。',
  '查看下载状态并说明任务为何停滞。',
  '准备添加、暂停、选择文件或移除操作，等你确认后再执行。',
  '带你前往相应页面或设置。',
];

export const CANT_DO: readonly string[] = [
  '未经你点按确认，不会更改任何内容。每项操作都会先显示确认卡片。',
  '不会记住之前的对话。离开 Maglev 或点按清空后，对话就会结束。',
  '不会凭记忆判断最新资源，会通过搜索查找。',
  '无法判断文件是否安全，也不能提供所在地的法律意见。',
];

export const CAPABILITIES_NOTE =
  '免费模型能力有限，可能误解问题、中途停止或选错结果。确认前请检查每张卡片。';

/** The collapsed "Technical details" lines. `contextLabel` is optional and skipped when empty. */
export function capabilitiesFacts(info: { modelName?: string; providerName: string; contextLabel?: string }): string[] {
  const model = info.modelName?.trim() || (/openrouter/i.test(info.providerName) ? '自动（任意免费模型）' : '服务商默认模型');
  const context = info.contextLabel?.trim() ? ` 上下文长度：${info.contextLabel.trim()}。` : '';
  return [
    `模型：${model}（${info.providerName}）。${context}`,
    '每条消息最多使用 6 次模型请求、8 次工具调用和 2 张操作卡片，其中最多 1 张可删除内容。',
    '可用工具：按标题搜索、浏览最新或热门资源、查看结果详情、列出下载、向你提问、打开页面、提议添加或更改任务。',
    '模型只能看到已启用搜索来源返回的名称、大小、分享人数和文件列表，以及你的下载名称，不会看到你的文件。',
    '卡片上的事实由 Maglev 计算，而不是模型编造；每次工具调用也会先经过检查。',
    '小型模型有时会跳过搜索、编造细节或发送无效的工具调用。Maglev 会拒绝无效调用，但模型文字仍可能出错。',
    'OpenRouter 免费模型有调用频率限制（每分钟约 20 次；账户余额低于 10 美元时每天约 50 次），一条消息可能会消耗多次请求。',
  ];
}

/** Open the sheet on first sight: chat is ready and the user never closed it before. */
export function shouldAutoOpenCapabilities(gate: string, seenAt: number | null): boolean {
  return gate === 'ready' && seenAt === null;
}
