/** Copy for bookmarks and the browser start page. Kept apart from copy.ts so it lands without touching shared files. */
/** 4982 -> "4,982". Written out because Intl isn't something every phone's JS engine ships. */
function groupDigits(n: number): string {
  return String(Math.max(0, Math.floor(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export const bookmarkCopy = {
  section: '书签',
  sectionLabel: '书签',
  frequent: '常访问的网站',
  frequentLabel: '常访问的网站',
  recent: '最近访问',
  recentLabel: '最近访问的页面',
  seeAll: '查看全部',
  seeAllLabel: '查看全部历史记录',
  seeAllBookmarksLabel: '查看全部书签',
  screenTitle: '书签',
  menuRow: '书签',
  searchPlaceholder: '搜索书签',
  searchLabel: '搜索书签',
  noResults: { title: '没有匹配结果', body: '试试其他关键词，或输入部分网址。' },
  moreLabel: (title: string | number) => `${title} 的选项`,
  empty: { title: '还没有书签', body: '打开网页后，可在页面菜单中添加书签。' },
  savedIndicator: '已添加书签',
  tileHint: '点按打开页面，长按查看更多选项。',
  menu: { openNewTab: '在新标签页打开', moveToTop: '移到顶部', rename: '重命名', remove: '移除书签' },
  sheet: {
    addTitle: '添加书签',
    editTitle: '编辑书签',
    nameLabel: '名称',
    addressLabel: '网址',
    save: '保存',
    cancel: '取消',
  },
  toggle: { add: '添加书签', remove: '移除书签', addSubtitle: '将此页面保存到起始页。', removeSubtitle: '已保存到起始页。' },
  menuButtonLabel: '书签选项',
  transfer: {
    importRow: '导入书签',
    importSubtitle: '从 HTML 文件或 Safari 导出的 ZIP 文件导入。',
    exportRow: '导出书签',
    exportSubtitle: '将书签保存为 HTML 文件。',
    importLabel: '导入书签',
  },
  /** One line after an import or export. Plain counts, no jargon. */
  importResult: {
    notBookmarks: '这不是书签文件。请在其他浏览器中将书签导出为 HTML 文件。',
    empty: '此文件中没有书签。',
    unreadable: 'Maglev 无法读取此文件。',
    tooBig: '文件太大，无法作为书签文件导入。',
    zipNoEntry: '此 ZIP 中没有书签文件。请在其他浏览器中将书签导出为 HTML 文件。',
    zipUnreadable: 'Maglev 无法打开此 ZIP 文件。',
    importing: '正在导入书签…',
    undoGone: '这些书签已被移除。',
    pickAnother: '选择其他文件',
    full: (cap: number) => `书签已满，Maglev 最多保存 ${groupDigits(cap)} 条。`,
    allThere: (n: number) => `这 ${groupDigits(n)} 条书签已存在。`,
    fileTooLong: (limit: number) => `只读取了文件中的前 ${groupDigits(limit)} 条链接。`,
    added: (added: number, duplicates: number, overCap: number, cap: number, fileLimit: number = 0) => {
      const head = `已添加 ${groupDigits(added)} 条书签。`;
      const dup = duplicates > 0 ? `另有 ${groupDigits(duplicates)} 条已存在。` : '';
      const rest = overCap > 0 ? `其余未导入，Maglev 最多保存 ${groupDigits(cap)} 条。` : '';
      return head + dup + rest + (fileLimit > 0 ? bookmarkCopy.importResult.fileTooLong(fileLimit) : '');
    },
  },
  exportResult: {
    saved: (count: number) => `已保存 ${groupDigits(count)} 条书签。`,
    folder: '无法保存文件，请重新选择文件夹。',
    downloadRoot: 'Android 不允许应用直接保存到 Download。请选择或创建子文件夹，例如 Download/Maglev。',
    picker: 'Maglev 无法打开文件夹选择器。',
    pickFolder: '重新选择文件夹',
  },
  notices: {
    added: '已添加书签。',
    exists: '此页面已添加到书签。',
    full: '书签已满，请先移除一条。',
    invalid: '只有网页可以添加到书签。',
    removed: (title: string) => `已移除“${title}”。`,
    undo: '撤销',
  },
} as const;
