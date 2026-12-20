// How many search sources actually answered. Pure: no React, no IO.
import type { SourceStatus } from './types';
import { API_KEY_REFUSED_MESSAGE, REFUSED_MESSAGE } from './http.ts';

/**
 * A source answered when it returned a list (with or without hits). A source that is still searching,
 * timed out, failed, was blocked or sits behind a Cloudflare check has not answered.
 */
function hasAnswered(s: SourceStatus): boolean {
  return s.state === 'done' || s.state === 'empty';
}

export interface SourceTally {
  total: number;
  answered: number;
  /** Sources that need the user to pass a Cloudflare check (they have not answered). */
  needsCheck: number;
  /** Sources that gave up: timeout, error or blocked. */
  failed: number;
}

export function tallySources(sources: SourceStatus[]): SourceTally {
  let answered = 0;
  let needsCheck = 0;
  let failed = 0;
  for (const s of sources) {
    if (hasAnswered(s)) answered++;
    else if (s.state === 'challenge') needsCheck++;
    else if (s.state === 'timeout' || s.state === 'error' || s.state === 'blocked') failed++;
  }
  return { total: sources.length, answered, needsCheck, failed };
}

/** 需要快速检查或未响应的来源摘要。 */
export function unansweredNote(t: SourceTally): string {
  const parts: string[] = [];
  if (t.needsCheck > 0) parts.push(`${t.needsCheck} 个来源需要快速检查`);
  if (t.failed > 0) parts.push(`${t.failed} 个来源未响应`);
  return parts.join(' · ');
}

/**
 * 搜索结果下方显示来源响应情况。需要快速检查的来源视为未响应。
 */
export function sourcesLine(t: SourceTally): { text: string; bad: boolean } | null {
  if (t.total === 0 || t.answered >= t.total) return null;
  if (t.answered === 0) return { text: '没有来源响应', bad: true };
  return { text: `${t.answered}/${t.total} 个来源已响应`, bad: false };
}

/** True when no source answered at all (and there was at least one). */
export function allFailed(t: SourceTally): boolean {
  return t.total > 0 && t.answered === 0 && t.needsCheck + t.failed === t.total;
}

/** 搜索结果数量及未响应来源摘要。 */
export function resultsSummary(count: number, t: SourceTally, stopped: boolean): string {
  const base = `${stopped ? '已停止 · ' : ''}${count} 个结果`;
  const note = unansweredNote(t);
  return note ? `${base} · ${note}` : base;
}

/** A plain reason a source did not answer. Built from the state and the message the search already keeps. */
export function unansweredReason(s: SourceStatus): string {
  if (s.state === 'timeout') return '响应超时';
  if (s.state === 'blocked') {
    if (s.message === API_KEY_REFUSED_MESSAGE) return '来源拒绝了搜索，请检查 API 密钥。';
    return s.message === REFUSED_MESSAGE ? '来源拒绝了搜索。' : '被机器人验证拦截。';
  }
  if (s.state === 'challenge') return '需要快速检查';
  const m = s.message ?? '';
  if (m === 'Down for maintenance' || m === '来源正在维护。') return '来源正在维护。';
  if (m === 'Not answering right now' || m === '来源暂时无响应。' || /^HTTP(?: 错误)? 5\d\d$/.test(m)) return '来源暂时无响应。';
  if (/network|failed to fetch|offline|connection|dns|resolve|timed? ?out/i.test(m)) return '网络未连接。';
  return '来源未响应。';
}

export interface UnansweredSource {
  providerId: string;
  name: string;
  reason: string;
}

/** The sources that did not answer, with their names and reasons, for the sheet behind the note. */
export function unansweredSources(sources: SourceStatus[], nameOf: (id: string) => string): UnansweredSource[] {
  return sources
    .filter((s) => s.state !== 'searching' && !hasAnswered(s))
    .map((s) => ({ providerId: s.providerId, name: nameOf(s.providerId), reason: unansweredReason(s) }));
}

/** After the user closes the "needs a quick check" line, it stays away this long. */
const FIX_HINT_QUIET_MS = 24 * 60 * 60 * 1000;

/** Show the fix line when a source needs a check and the user has not closed it in the last 24 hours. */
export function shouldShowFixHint(now: number, dismissedAt: number, needsCheck: number): boolean {
  if (needsCheck <= 0) return false;
  if (!dismissedAt || dismissedAt > now) return true;
  return now - dismissedAt >= FIX_HINT_QUIET_MS;
}

/** Providers that need a check after a search: the ones now behind a check, plus earlier ones that did not answer this time. */
export function nextNeedsCheck(previous: string[], sources: SourceStatus[]): string[] {
  const behind = sources.filter((s) => s.state === 'challenge').map((s) => s.providerId);
  const answered = new Set(sources.filter(hasAnswered).map((s) => s.providerId));
  return [...new Set([...previous.filter((id) => !answered.has(id)), ...behind])];
}
