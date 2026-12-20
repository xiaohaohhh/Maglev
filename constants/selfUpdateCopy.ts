// Words for the parts that update themselves with no app update: the video page reader and the ad block
// list. Only About and the licences name yt-dlp.

export const videoSitesCopy = {
  /** "Version 2026.11.23 · checked 2 h ago". */
  readerLine: (version: string | null, checked: string | null) =>
    `Version ${version ?? 'built in'} · ${checked ? `checked ${checked}` : 'not checked yet'}`,
  /** Under the reader line while the copy that came with the app still runs. */
  builtIn: '仍是应用自带的版本，站点会拒绝。它在 Wi-Fi 下更新，或点按立即检查。',
  results: {
    blocked: '你的网络设置正在拦截此下载。',
    rolledBack: "最新版本无法在此手机上运行，Maglev 已保留可用版本。点击立即检查以重试。",
    /** Under the rolled-back line: which kind of failure it was. The run's own text stays in the debug log. */
    rolledBackError: '运行因错误而停止。',
    rolledBackTimeout: '运行超时。',
    failed: (why: string | null) => (why ? `上次检查未完成：${why}` : "上次检查未完成，Maglev 将稍后重试。"),
  },
  notices: {
    updated: (version: string | null) => `Updated the video reader to ${version ?? 'the newest version'}`,
    current: (version: string | null) => `The video reader is up to date${version ? ` (${version})` : ''}`,
    rolledBack: "The newest video reader didn't run on this phone, so Maglev kept the one that works.",
    blocked: '你的网络设置正在拦截此下载。',
    failed: "Couldn't update the video reader. Check your connection.",
  },
  /** The add screen, after a read failed on the copy that came with the app. */
  add: {
    updateNow: '立即更新',
    updateFailed: "无法更新视频支持组件，请检查网络连接后重试。",
  },
} as const;
