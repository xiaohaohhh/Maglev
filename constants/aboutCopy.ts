import { REPO_URL } from '../components/settings/StarTicket';

export const LICENCE_URL = `${REPO_URL}/blob/main/LICENSE`;

export const SPONSORS_URL = 'https://github.com/sponsors/Kaos599';
export const KOFI_URL = 'https://ko-fi.com/kaos599';
export const REDDIT_URL = 'https://www.reddit.com/r/MaglevDownloader/';
export const UPI_ID = 'dayal.28@superyes';

export const aboutExtrasCopy = {
  tagline: '视频、文件、磁力链接和种子，几乎什么链接都能下载。',
  edition: '简体中文汉化版 · 基于 Maglev v1.6',
  licence: { title: '开源许可证', value: 'GPL-3.0', hint: '打开许可证页面' },
  website: { title: '官方网站', hint: '在浏览器中打开 Maglev 网站' },
  privacy: { title: '隐私政策', hint: '在浏览器中打开隐私政策' },
  reddit: { title: 'Reddit 社区', subtitle: 'r/MaglevDownloader', hint: '打开 Maglev 的 Reddit 社区' },
  sections: { help: '帮助', community: '社区', legal: '法律信息' },
  releaseNotes: '版本说明',
  openFailed: '无法打开此链接，请在浏览器中重试。',
  releaseNotesFor: (version: string) => `${version} 版本说明`,
  licences: {
    title: '许可证',
    intro: 'Maglev 是基于 GNU 通用公共许可证 v3.0 发布的自由软件。',
    read: '阅读许可证',
    readHint: '在 GitHub 上打开许可证全文',
    builtWith: '使用的开源项目',
    rowHint: '打开项目页面',
  },
  debugLog: {
    title: '导出调试日志',
    subtitle: '用于提交问题报告',
    dialogTitle: '分享调试日志？',
    dialogBody: '日志可能包含文件名和网站地址。请只发送给你信任的人。',
    share: '分享',
    cancel: '取消',
    failed: '无法生成调试日志。',
  },
  notes: {
    title: '更新内容',
    none: '此版本暂无更新说明。',
    sectionTitle: (title: string) => {
      switch (title) {
        case "What's new":
          return '新增内容';
        case "What's changed":
          return '内容调整';
        case "What's fixed":
          return '问题修复';
        default:
          return title;
      }
    },
  },
  support: {
    // The row on the About list.
    row: { title: '支持 Maglev', subtitle: '帮助 Maglev 保持免费且无广告', hint: '查看支持 Maglev 的方式' },
    sheetTitle: '支持 Maglev',
    intro:
      'Maglev 免费开源，没有广告或付费版本。你的支持能帮助我们修复问题、在真实设备上测试，并开发大家需要的功能。',
    sponsors: {
      title: 'GitHub 赞助',
      subtitle: '按月或一次性支持',
      hint: '打开 GitHub Sponsors',
      linkCopied: '无法打开链接，已复制链接。',
      linkFailed: (url: string) => `无法打开链接：${url}`,
    },
    kofi: {
      title: 'Ko-fi',
      subtitle: '一次性赞助',
      hint: '打开 Ko-fi',
      linkCopied: '无法打开链接，已复制链接。',
      linkFailed: (url: string) => `无法打开链接：${url}`,
    },
    upi: {
      title: 'UPI',
      subtitle: '扫码或复制 UPI ID',
      hint: '显示 UPI 二维码和 ID',
      back: '返回',
      backHint: '返回支持方式',
      copied: '已复制 ID',
      copyFailed: `UPI ID: ${UPI_ID}`,
      qrLabel: `${UPI_ID} 的 UPI 二维码`,
      copy: '复制 ID',
      note: '扫描此二维码，或将 ID 复制到支付应用中。',
    },
    ticket: {
      top: '免费 · 无广告 · 开源',
      title: '喜欢 Maglev？支持我们',
      body: '可通过 GitHub Sponsors、Ko-fi 或 UPI 支持。每一份心意都能帮助项目继续发展。',
      stub: '赞助',
      label: '喜欢 Maglev？支持我们',
      hint: '打开支持方式',
    },
  },
  carousel: {
    region: '推广内容，共 2 项',
    slide: (n: number, total: number, name: string) => `第 ${n} 项，共 ${total} 项：${name}`,
    starName: '在 GitHub 上为 Maglev 加星',
    supportName: '支持 Maglev',
    indicator: (n: number, total: number) => `推广内容，第 ${n} 项，共 ${total} 项`,
    position: (n: number, total: number) => `${n}/${total}`,
  },
} as const;

