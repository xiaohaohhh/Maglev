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
    body: "从免费来源为已下载的视频查找并保存字幕，无需账号。",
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
    note: 'Video links are new and some sites may fail. If one does, tell us with Report a bug in Settings › About.',
  },
  '1.3': {
    title: '重大更新',
    body: '视频下载能力全面升级，还有更多新功能：',
    icon: 'play',
    tryRoute: '/add-torrent',
    tryLabel: '试试添加链接',
    points: [
      'Share a video and download it without leaving your app',
      'Save sound in best quality, Opus, M4A or MP3',
      'Download playlists, and videos from almost any site',
      'Sign in for videos that need your account',
      'Give a stuck download a new link',
      'Sort new downloads into folders by type',
    ],
    note: 'Plus many smaller improvements and fixes. Read the release notes to see everything.',
    notesLabel: '查看全部更新',
  },
  '1.4': {
    title: '全新广告拦截与 Debrid',
    body: "Maglev 浏览器可有效拦截广告，种子也可以通过 TorBox 下载：",
    icon: 'shield',
    tryRoute: '/settings/browser-blocklists',
    tryLabel: '查看过滤列表',
    experimental: true,
    points: [
      "Built on Brave's blocking engine, with uBlock Origin's lists",
      'Hides leftover ad boxes and fixes sites that fight blockers',
      'Download torrents through TorBox, a debrid service',
      'Pictures on every video in a playlist',
      'More tips in Settings › Tips',
    ],
    note: "Debrid is experimental and needs a paid plan with the service. TorBox Free accounts can't be used from apps. Turn it on in Settings › Debrid services.",
    notesLabel: '查看全部更新',
  },
  '1.5': {
    title: '加速模式：同时使用 Wi-Fi 和移动数据',
    body: '链接和视频下载可同时使用两种网络，加快下载速度。你可以设置移动数据的每日或每月用量上限。',
    icon: 'bandwidth',
    tryRoute: '/settings/speed',
    tryLabel: '开启加速模式',
    note: 'Plus a lot more. See the release notes for everything new.',
    notesLabel: '查看全部更新',
  },
};
