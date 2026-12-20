// Plain-English glossary for the release-name tokens (BluRay, WEB-DL, x265 and so on).
// Pure TypeScript: no React, no engine, no network.
// Every key the parser can emit (TOKEN_KEYS in releaseName.ts) has one entry here.
// Quality tokens set chip: true and show as chips. Other keys set chip: false so the UI hides them.
// Copy never explains one term inside brackets of another: the UI links other terms as chips.

import { TOKEN_KEYS, type ParsedRelease } from './releaseName.ts';

export type TokenKey = (typeof TOKEN_KEYS)[number];

export interface GlossaryEntry {
  label: string;      // short chip text, e.g. "x265"
  plain: string;      // under 40 words, everyday English
  tradeoff?: string;  // one sentence: what you gain and what you lose
  phoneNote?: string; // one sentence about playback on a phone
  aka?: string[];     // other names people search for, e.g. "HEVC" for H.265
  chip: boolean;      // false hides the key from the UI
}

export type Chip = GlossaryEntry & { key: TokenKey };

export const GLOSSARY: Record<TokenKey, GlossaryEntry> = {
  // Sources: where the picture came from.
  cam: {
    label: 'CAM',
    plain: '有人在影院用摄像机拍摄的版本。画面常会晃动或被观众挡住，声音来自现场麦克风，可能带有观众噪音。',
    tradeoff: '通常是网上最早出现的版本，但画面和声音都比较差。',
    phoneNote: '任何屏幕上效果都不好。',
    aka: ['HDCAM'],
    chip: true,
  },
  ts: {
    label: 'TS',
    plain: '和 CAM 一样在影院拍摄，但声音直接从影院音响系统录制。画面仍然较差。',
    tradeoff: '声音比 CAM 好，但画面依然较差。',
    phoneNote: '任何屏幕上效果都不好。',
    aka: ['TELESYNC'],
    chip: true,
  },
  tc: {
    label: 'TC',
    plain: '从影院使用的胶片拷贝而来。现在比较少见，画质差异也很大。',
    tradeoff: '有时画质不错，但来源少见且质量不稳定。',
    phoneNote: '不如选择流媒体版本。',
    aka: ['TELECINE'],
    chip: true,
  },
  scr: {
    label: 'SCR',
    plain: '发送给影评人和评奖人员的审看版本，通常带有水印。画质一般不如正式发行版。',
    tradeoff: '可以较早看到，但画质通常较差。',
    phoneNote: '建议选择流媒体或光盘版本。',
    aka: ['SCREENER'],
    chip: true,
  },
  hdtv: {
    label: 'HDTV',
    plain: '从电视广播录制而来，画质尚可，但画面可能带有台标和广告。',
    tradeoff: '通常比光盘版小，但可能带有台标和广告。',
    phoneNote: '手机空间紧张时可以考虑。',
    chip: true,
  },
  webdl: {
    label: 'WEB-DL',
    plain: '直接从流媒体服务获取，没有重新编码。画面通常干净，也没有台标。',
    tradeoff: '画质清晰、体积适中，但清晰度取决于服务本身提供的画面。',
    phoneNote: '适合手机观看。',
    aka: ['WEBDL'],
    chip: true,
  },
  webrip: {
    label: 'WEBRip',
    plain: '录制流媒体播放画面后再重新编码。通常比直接获取的 WEB-DL 稍模糊一些。',
    tradeoff: '通常比 WEB-DL 稍模糊，但文件也可能更小。',
    phoneNote: '手机上观看没有问题。',
    chip: true,
  },
  web: {
    label: 'WEB',
    plain: '流媒体来源的版本，但名称没有说明是录制版还是直接获取版。在没有更多信息前，可按 WEBRip 看待。',
    tradeoff: '来源不明确，画质可能稍差。',
    phoneNote: '手机上观看没有问题。',
    chip: true,
  },
  bluray: {
    label: 'BluRay',
    plain: '从蓝光光盘重新编码而来。通常以较小体积保留不错的画质，但编码不佳时可能不如 WEB-DL。',
    tradeoff: '通常比流媒体版本更清晰，但文件也更大。',
    phoneNote: '文件大小合适时，适合手机观看。',
    aka: ['Blu-ray'],
    chip: true,
  },
  remux: {
    label: 'REMUX',
    plain: '未重新编码，直接将光盘中的视频和音频封装为新文件。画质最高，但文件通常有 20 GB 或更大。',
    tradeoff: '画质最高，但对手机来说体积过大，通常没有必要。',
    phoneNote: '对大多数手机来说太大。',
    chip: true,
  },
  dvdrip: {
    label: 'DVDRip',
    plain: '从 DVD 拷贝而来，属于标清画质。画面比高清更模糊，但文件通常较小。',
    tradeoff: '文件小，但清晰度明显低于高清。',
    phoneNote: '手机空间非常紧张时可以考虑。',
    chip: true,
  },
  hdrip: {
    label: 'HDRip',
    plain: '从其他版本（通常是流媒体版）重新编码而来。虽然名称里有 HDR，但并不代表支持 HDR。画质通常一般。',
    tradeoff: '画质通常一般，不包含 HDR 色彩。',
    phoneNote: '手机上观看没有问题。',
    chip: true,
  },

  // Resolutions: the number of lines of picture.
  '480p': {
    label: '480p',
    plain: '标清画质，文件小但画面偏软。手机空间紧张时，小屏幕上看还可以。',
    tradeoff: '文件最小，但清晰度明显低于 720p。',
    phoneNote: '仅在空间非常紧张时选择。',
    aka: ['SD'],
    chip: true,
  },
  '576p': {
    label: '576p',
    plain: '标清画质，比 480p 多一些细节，常见于欧洲电视节目。',
    tradeoff: '比 480p 稍清晰，但文件更大。',
    phoneNote: '适合小屏幕观看。',
    aka: ['SD'],
    chip: true,
  },
  '720p': {
    label: '720p',
    plain: '720 行画面的高清格式。以较小体积获得清晰画面，手机上看起来也不错。',
    tradeoff: '文件大约比 1080p 小三分之一，但在大屏幕上细节较少。',
    phoneNote: '适合手机观看。',
    aka: ['HD'],
    chip: true,
  },
  '1080p': {
    label: '1080p',
    plain: '1080 行画面的全高清格式，通常是手机观看的理想选择：画面清晰，文件大小也适中。',
    tradeoff: '大屏幕上比 720p 更清晰；手机上差异较小，文件却更大。',
    phoneNote: '手机观看通常首选。',
    aka: ['FHD', 'Full HD'],
    chip: true,
  },
  '2160p': {
    label: '2160p',
    plain: '4K 超高清，像素数量是 1080p 的四倍，通常还带有 HDR，文件体积较大。',
    tradeoff: '细节最多，但文件很大，手机屏幕通常看不出差异。',
    phoneNote: '很少有手机屏幕能显示出额外细节。',
    aka: ['4K', 'UHD'],
    chip: true,
  },
  '4320p': {
    label: '4320p',
    plain: '8K 超高清，像素数量是 4K 的四倍。非常少见且文件巨大，几乎没有手机屏幕能显示这些细节。',
    tradeoff: '手机无法显示额外细节，文件体积却非常大。',
    phoneNote: '手机上没有实际用途。',
    aka: ['8K'],
    chip: true,
  },

  // Video codecs and encoders.
  avc: {
    label: 'H.264',
    plain: '较早出现、兼容性最好的视频格式，所有 Android 手机都能播放。',
    tradeoff: '几乎所有设备都能播放，但同等画质下文件比 H.265 大。',
    phoneNote: '任何手机都能流畅播放。',
    aka: ['AVC'],
    chip: true,
  },
  hevc: {
    label: 'H.265',
    plain: '较新的格式。同等画质下，文件通常比 H.264 小约 25% 到 40%。',
    tradeoff: '同等画质下文件更小，但部分旧手机和电视无法流畅播放。',
    phoneNote: '近几年生产的大多数手机都能流畅播放。',
    aka: ['HEVC'],
    chip: true,
  },
  av1: {
    label: 'AV1',
    plain: '较新的免授权费用格式，文件体积小。新手机可用视频芯片解码，旧手机则要靠主处理器，速度较慢且更耗电。',
    tradeoff: '文件小，但只有较新的手机能流畅播放。',
    phoneNote: '只有较新的手机芯片能流畅播放。',
    chip: true,
  },
  xvid: {
    label: 'XviD',
    plain: '较旧的视频格式，几乎所有设备都能播放，但相同文件大小下画质不如新格式。',
    tradeoff: '兼容性好，但文件体积和画质不太划算。',
    phoneNote: '建议选择较新的格式。',
    chip: true,
  },
  vp9: {
    label: 'VP9',
    plain: 'Google 推出的视频格式，YouTube 等网站会使用，大多数手机都能播放。',
    tradeoff: '画质和文件大小比较均衡，但下载中不如 H.265 常见。',
    phoneNote: '大多数手机都能播放。',
    chip: true,
  },
  mpeg2: {
    label: 'MPEG-2',
    plain: '较旧的光盘和电视格式，常见于 DVD 和电视广播。手机通常通过软件解码，速度较慢且更耗电。',
    tradeoff: '旧光盘中很常见，但画质对应的文件体积较大。',
    phoneNote: '手机上播放可能较慢。',
    aka: ['MPEG2', 'H.262'],
    chip: true,
  },
  vc1: {
    label: 'VC-1',
    plain: '微软推出的旧式光盘和电视格式，部分光盘及录像中会用到。手机通常靠软件解码，速度较慢且更耗电。',
    tradeoff: '可用于旧光盘，但许多手机解码较慢。',
    phoneNote: '手机上播放可能较慢。',
    aka: ['VC1', 'WMV9'],
    chip: true,
  },
  x264: {
    label: 'x264',
    plain: '免费的 H.264 编码器名称。带有 x264 标记的文件经过重新编码，不是原始视频流。',
    tradeoff: '兼容性好，但重新编码可能损失一些原始细节。',
    phoneNote: '任何手机都能流畅播放。',
    chip: true,
  },
  x265: {
    label: 'x265',
    plain: '免费的 H.265 编码器名称。带有 x265 标记的文件经过重新编码，细节取决于上传者的编码设置。',
    tradeoff: '同等画质下文件更小，但实际细节取决于上传者的设置。',
    phoneNote: '近几年生产的大多数手机都能流畅播放。',
    chip: true,
  },

  // Bit depth.
  '8bit': {
    label: '8-bit',
    plain: '每种颜色使用 8 位，这是大多数视频的标准色深，几乎所有播放器和屏幕都支持。',
    tradeoff: '兼容性最好，但暗部渐变可能出现色带。',
    phoneNote: '任何手机都能播放。',
    chip: true,
  },
  '10bit': {
    label: '10-bit',
    plain: '每种颜色能显示更多层次，天空和阴影的渐变更平滑。',
    tradeoff: '画面渐变更平滑，但旧手机和电视可能无法解码 10 位 H.264。',
    phoneNote: '大多数手机都能播放，尤其是搭配 H.265 时。',
    chip: true,
  },
  hi10p: {
    label: 'Hi10P',
    plain: '使用 10 位色深编码的 H.264，常见于动漫。许多手机的视频芯片不支持，需由主处理器解码，因此速度较慢且更耗电。',
    tradeoff: '色彩渐变更平滑，但许多手机播放会很慢。',
    phoneNote: '手机上通常播放较慢，建议选择 8 位或 H.265 版本。',
    aka: ['Hi10'],
    chip: true,
  },

  // HDR formats.
  hdr: {
    label: 'HDR',
    plain: '高光更亮，色彩范围更广。没有 HDR 的屏幕上，播放器会转换画面，通常仍能正常观看。',
    tradeoff: '画面更鲜艳，但文件通常更大。',
    phoneNote: '支持 HDR 的手机屏幕才能完整显示。',
    chip: true,
  },
  hdr10: {
    label: 'HDR10',
    plain: '最常见的 HDR 格式，整部影片使用同一组亮度设置。Android 要求标注支持高动态范围的手机同时支持它。',
    tradeoff: '兼容性最好的 HDR 格式。',
    phoneNote: '支持 HDR 的手机可以播放。',
    chip: true,
  },
  hdr10plus: {
    label: 'HDR10+',
    plain: '亮度设置可随场景变化的 HDR10。Android 不强制支持，不兼容时播放器会退回普通 HDR10。',
    tradeoff: '兼容的屏幕上画面略好，不兼容时也不会影响播放。',
    phoneNote: '大多数手机会自动退回 HDR10。',
    aka: ['HDR10 Plus'],
    chip: true,
  },
  hlg: {
    label: 'HLG',
    plain: '主要用于电视直播的广播 HDR 格式。Android 要求支持 HDR10 的手机也支持它。',
    tradeoff: '主要用于电视直播。',
    phoneNote: '支持 HDR 的手机可以播放。',
    aka: ['Hybrid Log-Gamma'],
    chip: true,
  },
  sdr: {
    label: 'SDR',
    plain: '标准动态范围，也就是普通的亮度和色彩范围，所有屏幕和播放器都能使用。',
    tradeoff: '兼容性最好，但画面不如 HDR 鲜艳。',
    phoneNote: '所有手机都能播放。',
    chip: true,
  },
  dv: {
    label: 'Dolby Vision',
    plain: 'Dolby 推出的 HDR 格式，有多个版本。并非所有手机都支持；部分文件没有备用画面，不支持的播放器可能显示绿色或紫色。',
    tradeoff: '兼容的屏幕上画面鲜艳，但部分手机和播放器无法正确显示。',
    phoneNote: '需要手机和播放器都支持 Dolby Vision，否则建议选择 HDR10 版本。',
    aka: ['DoVi', 'DV'],
    chip: true,
  },

  // Audio codecs and layouts.
  aac: {
    label: 'AAC',
    plain: '常见且高效的音频格式，所有手机和播放器都能使用。',
    tradeoff: '体积小且兼容性好，但细节不如无损音频。',
    phoneNote: '所有手机都能播放。',
    chip: true,
  },
  ac3: {
    label: 'AC3',
    plain: 'Dolby Digital 环绕声格式，通过压缩控制体积。VLC 和 mpv 可以播放，MX Player 需要额外插件。',
    tradeoff: '体积较小的环绕声格式，但细节不如新格式。',
    phoneNote: '可用 VLC 和 mpv 播放。',
    aka: ['Dolby Digital'],
    chip: true,
  },
  eac3: {
    label: 'DD+',
    plain: 'Dolby Digital Plus，较新且效率更高的环绕声格式。流媒体服务常用它传输 Atmos。',
    tradeoff: '同等体积下优于普通 Dolby Digital，但旧播放器可能需要额外解码包。',
    phoneNote: '可用 VLC 和 mpv 播放。',
    aka: ['E-AC-3', 'DDP'],
    chip: true,
  },
  dts: {
    label: 'DTS',
    plain: '常见于光盘的 DTS 环绕声格式，经过压缩以减小体积。大多数播放器都支持，部分播放器需要插件。',
    tradeoff: '比立体声更有环绕感，但经过压缩。',
    phoneNote: '可用 VLC 和 mpv 播放。',
    chip: true,
  },
  dtshd: {
    label: 'DTS-HD',
    plain: '高音质光盘音轨，是 DTS 环绕声的一种。文件很大，而手机通常会将其混合为立体声，多出的数据大多用不上。',
    tradeoff: '家庭影院上音效出色，但手机上大多无法发挥，文件却很大。',
    phoneNote: '手机通常会将其混合为立体声，不太值得占用这么多空间。',
    chip: true,
  },
  truehd: {
    label: 'TrueHD',
    plain: 'Dolby 的无损光盘音轨，通常包含 Atmos。文件很大，而手机通常会将其混合为立体声，多出的数据大多用不上。',
    tradeoff: '家庭影院上可保留完整音质，但手机上文件体积不太划算。',
    phoneNote: '手机通常会将其混合为立体声，不太值得占用这么多空间。',
    aka: ['Dolby TrueHD'],
    chip: true,
  },
  flac: {
    label: 'FLAC',
    plain: '无损音频格式，保留原始音质，体积比未压缩音频小，几乎所有手机都能播放。',
    tradeoff: '保留完整音质，但文件比有损压缩格式大。',
    phoneNote: '几乎所有手机都能播放。',
    chip: true,
  },
  opus: {
    label: 'Opus',
    plain: '现代高效的音频格式，文件小且音质不错，较新的 Android 手机可以播放。',
    tradeoff: '体积小、音质清晰，但部分旧播放器不支持。',
    phoneNote: '较新的 Android 手机可以播放。',
    chip: true,
  },
  mp3: {
    label: 'MP3',
    plain: '较旧但兼容性广的音频格式，适合大多数聆听场景，但会损失少量细节。',
    tradeoff: '兼容性最好，但每兆字节保留的细节不如新格式。',
    phoneNote: '任何手机都能播放。',
    aka: ['MPEG-1 Layer 3'],
    chip: true,
  },
  atmos: {
    label: 'Atmos',
    plain: '带有高度信息的环绕声格式，在手机上会以普通立体声播放。',
    tradeoff: '家庭影院上可呈现完整的三维音效，在手机上则是普通声音。',
    phoneNote: '手机上会以普通立体声或环绕声播放。',
    aka: ['Dolby Atmos'],
    chip: true,
  },
  channels: {
    label: '声道',
    plain: '音频包含的扬声器声道数。例如，5.1 表示五个主声道加一个低音炮，2.0 则是立体声。',
    phoneNote: '手机会将环绕声混合为立体声，因此 2.0 就够了。',
    chip: false,
  },

  // Languages and subtitles.
  multi: {
    label: '多音轨',
    plain: '文件中包含多种语言的音轨，例如英语和法语。可在播放器中选择所需语言。',
    tradeoff: '可选择的语言更多，文件通常也会稍大。',
    aka: ['MULTi'],
    chip: true,
  },
  hardsub: {
    label: '硬字幕',
    plain: '字幕已经压进画面，无法关闭或更改样式。如果需要字幕没问题，否则建议选择带独立字幕文件的版本。',
    tradeoff: '字幕会一直显示，无法选择关闭。',
    aka: ['HC'],
    chip: true,
  },

  // Release flags and editions: not quality chips.
  proper: {
    label: 'PROPER',
    plain: '其他小组重新发布的版本，用来修复早期版本中的问题，通常二者中这个版本更好。',
    chip: false,
  },
  repack: {
    label: 'REPACK',
    plain: '同一小组重新发布该版本，以修复首版中的问题。',
    chip: false,
  },
  rerip: {
    label: 'RERIP',
    plain: '重新采集的版本，用来替换较早的版本，通常是为了修复问题。',
    chip: false,
  },
  internal: {
    label: 'iNTERNAL',
    plain: '仅在某个发布小组内部分享的版本，或为避免被当作重复资源而添加的标记。这不是警告。',
    chip: false,
  },
  extended: {
    label: 'EXTENDED',
    plain: '电影的加长版，包含院线上映版删去的场景。',
    chip: false,
  },
  remastered: {
    label: 'REMASTERED',
    plain: '从原始胶片修复而来，颜色可能与旧版本不同。',
    chip: false,
  },
  hybrid: {
    label: 'HYBRID',
    plain: '由多个来源合成，部分内容可能来自不同版本。',
    chip: false,
  },
  '3d': {
    label: '3D',
    plain: '适用于 3D 屏幕、带有立体深度的版本，在手机上很少用得上。',
    chip: false,
  },

  // Non-quality name parts: hidden from the UI.
  service: {
    label: '服务',
    plain: '资源来源的流媒体服务，例如 Amazon 或 Netflix。',
    chip: false,
  },
  year: {
    label: '年',
    plain: '电影或剧集的上映年份，可用于区分翻拍作品和续集。',
    chip: false,
  },
  season: {
    label: '季',
    plain: '剧集的季数，文件名中通常写作 S02。',
    chip: false,
  },
  episode: {
    label: '剧集',
    plain: '一季中的集数，文件名中通常写作 E05。',
    chip: false,
  },
  complete: {
    label: '完整套装',
    plain: '一个下载中包含整季内容，而不是单集。',
    chip: false,
  },
  group: {
    label: '分组',
    plain: '制作并发布该资源的小组名称，不代表资源质量。',
    chip: false,
  },
  extension: {
    label: '文件类型',
    plain: '文件名最后的扩展名，例如视频的 mkv 或程序的 exe。',
    chip: false,
  },
};

/** The glossary entry for one token key, or undefined for a key it does not know. */
export function explain(key: string): GlossaryEntry | undefined {
  return Object.prototype.hasOwnProperty.call(GLOSSARY, key) ? GLOSSARY[key as TokenKey] : undefined;
}

/**
 * Ordered chips for a parsed release: quality tokens only, in the order they
 * appear in the name, one chip per key. Never throws.
 */
export function chipsFor(parsed: Pick<ParsedRelease, 'tokens'>): Chip[] {
  const seen = new Set<string>();
  const out: Chip[] = [];
  for (const token of parsed.tokens ?? []) {
    if (seen.has(token.key)) continue;
    const entry = explain(token.key);
    if (!entry || !entry.chip) continue;
    seen.add(token.key);
    out.push({ ...entry, key: token.key as TokenKey });
  }
  return out;
}
