import type { PixelIconName } from '../components/PixelIcon';

/**
 * New-feature highlight after an update. Only versions with a headline
 * feature have an entry. Keys are "major.minor".
 */
export interface Highlight {
  title: string;
  body: string;
  icon: PixelIconName;
  /** Where the primary button goes. */
  tryRoute: string;
  tryLabel: string;
  /** Shows the Experimental tag under the title. */
  experimental?: boolean;
  /** One muted line after the body text. */
  note?: string;
  /**
   * Short lines under the body, one per headline change, for a release with more than one. Each line is a few words:
   * the card names the changes, and the release notes explain them.
   */
  points?: readonly string[];
  /** Replaces "All release notes" on the third button, for a release whose notes hold much more than the card. */
  notesLabel?: string;
}

export const HIGHLIGHTS: Record<string, Highlight> = {
  '0.30': {
    title: '字幕',
    body: '从免费来源为已下载的视频查找并保存字幕，无需账号。',
    icon: 'subtitles',
    tryRoute: '/settings/subtitles',
    tryLabel: '设置字幕',
  },
  '1.0': {
    title: '几乎所有链接都能下载',
    body: '分享或粘贴 YouTube、X 或 Instagram 链接并选择画质。普通文件、磁力链接和种子也都能照常下载。',
    icon: 'link',
    tryRoute: '/add-torrent',
    tryLabel: '试试添加链接',
    experimental: true,
    note: '视频链接是新功能，部分网站可能无法使用。如遇问题，请前往“设置 › 关于”报告。',
  },
  '1.3': {
    title: '重大更新',
    body: '视频下载能力全面升级，还有更多新功能：',
    icon: 'play',
    tryRoute: '/add-torrent',
    tryLabel: '试试添加链接',
    experimental: true,
    points: [
      '分享视频，无需离开当前应用即可下载',
      '以最佳音质或 Opus、M4A、MP3 格式保存音频',
      '下载播放列表和几乎所有网站上的视频',
      '登录后下载需要账号的视频',
      '为卡住的下载更换链接',
      '按文件类型将新下载内容分类到文件夹',
    ],
    note: '此外还有许多改进和修复，详情请查看更新日志。',
    notesLabel: '查看全部更新',
  },
  '1.4': {
    title: '全新广告拦截与 Debrid',
    body: 'Maglev 浏览器可有效拦截广告，种子也可以通过 TorBox 下载：',
    icon: 'shield',
    tryRoute: '/settings/browser-blocklists',
    tryLabel: '查看过滤列表',
    experimental: true,
    points: [
      '使用 Brave 的拦截引擎和 uBlock Origin 过滤列表',
      '隐藏残留广告区域，改善与拦截器冲突的网站',
      '通过 Debrid 服务 TorBox 下载种子',
      '为播放列表中的每个视频显示图片',
      '更多技巧请查看“设置 › 使用技巧”',
    ],
    note: 'Debrid 仍属实验功能，需要服务商的付费套餐。TorBox 免费账号无法在应用中使用。请前往“设置 › Debrid 服务”开启。',
    notesLabel: '查看全部更新',
  },
  '1.5': {
    title: '加速模式：同时使用 Wi-Fi 和移动数据',
    body: '链接和视频下载可同时使用两种网络，加快下载速度。你可以设置移动数据的每日或每月用量上限。',
    icon: 'bandwidth',
    tryRoute: '/settings/speed',
    tryLabel: '开启加速模式',
    note: '还有更多改进和修复，查看更新日志了解详情。',
    notesLabel: '查看全部更新',
  },
};
