const identifier = /[\p{L}_][\p{L}\p{Nd}_]*/uy;
const startsIdentifier = /^[\p{L}\p{Nd}_]/u;
const decode = { t: "\t", b: "\b", n: "\n", r: "\r", "'": "'", '"': '"', "\\": "\\", $: "$" };
const encode = new Map(Object.entries(decode).filter(([key]) => key !== "'").map(([key, value]) => [value, `\\${key}`]));

function nameAt(source, i) {
  identifier.lastIndex = i;
  return identifier.exec(source)?.[0];
}

function skipComment(source, start) {
  if (source.startsWith("//", start)) {
    const next = source.indexOf("\n", start + 2);
    return next < 0 ? source.length : next;
  }
  if (!source.startsWith("/*", start)) return start;
  let i = start + 2;
  let depth = 1;
  while (i < source.length && depth) {
    if (source.startsWith("/*", i)) { depth++; i += 2; }
    else if (source.startsWith("*/", i)) { depth--; i += 2; }
    else i++;
  }
  return i;
}

function skipChar(source, i) {
  for (i++; i < source.length && source[i] !== "\n"; i++) {
    if (source[i] === "\\") i++;
    else if (source[i] === "'") return i + 1;
  }
  return i;
}

function interpolationEnd(source, start) {
  if (source[start + 1] !== "{") {
    return start + 1 + (nameAt(source, start + 1)?.length ?? 0);
  }
  let depth = 1;
  let i = start + 2;
  while (i < source.length) {
    const next = skipComment(source, i);
    if (next !== i) { i = next; continue; }
    if (source[i] === '"') i = readString(source, i).end;
    else if (source[i] === "'") i = skipChar(source, i);
    else if (source[i] === "}" && --depth === 0) return i + 1;
    else {
      if (source[i] === "{") depth++;
      i++;
    }
  }
  return start + 1;
}

function readString(source, start) {
  const quote = source.startsWith('"""', start) ? '"""' : '"';
  const raw = quote.length === 3;
  const interpolations = [];
  let text = "";
  let prose = "";
  let valid = true;
  let i = start + quote.length;
  while (i < source.length) {
    if (source.startsWith(quote, i)) {
      return { start, end: i + quote.length, text, prose, interpolations, valid, raw };
    }
    if (!raw && (source[i] === "\n" || source[i] === "\r")) break;
    if (!raw && source[i] === "\\") {
      const unicode = /^\\u([\da-f]{4})/i.exec(source.slice(i, i + 6));
      const escaped = unicode ? String.fromCharCode(parseInt(unicode[1], 16)) : decode[source[i + 1]];
      if (escaped === undefined) valid = false;
      text += escaped ?? "";
      prose += escaped ?? "";
      i += unicode ? 6 : 2;
      continue;
    }
    if (source[i] === "$") {
      const end = interpolationEnd(source, i);
      if (end > i + 1) {
        const template = source.slice(i, end);
        interpolations.push(template);
        text += template;
        i = end;
        continue;
      }
    }
    text += source[i];
    prose += source[i++];
  }
  return { start, end: i, valid: false, raw };
}

function templateKey(value) {
  const simple = /^\$\{([\p{L}_][\p{L}\p{Nd}_]*)\}$/u.exec(value);
  return simple ? `$${simple[1]}` : value;
}

function renderString(translation, token, original) {
  if (translation === token.text) return original;
  const pending = new Map();
  for (const template of token.interpolations) {
    const key = templateKey(template);
    pending.set(key, (pending.get(key) ?? 0) + 1);
  }
  const templates = [...pending.keys()].sort((a, b) => b.length - a.length);
  let order = 0;
  let result = '"';
  for (let i = 0; i < translation.length;) {
    if (translation[i] === "$") {
      const end = interpolationEnd(translation, i);
      const exact = translation.slice(i, end);
      // A translated word can begin immediately after a simple Kotlin variable.
      const template = exact.startsWith("${")
        ? templateKey(exact)
        : templates.find(key => translation.startsWith(key, i) && !key.startsWith("${")
          && !/^[A-Za-z0-9_]/.test(translation.slice(i + key.length)));
      if (template && pending.get(template) > 0) {
        if (template !== templateKey(token.interpolations[order++])) throw new Error("Kotlin interpolation order changed");
        const written = exact.startsWith("${") ? exact : template;
        i += written.length;
        pending.set(template, pending.get(template) - 1);
        result += !written.startsWith("${") && startsIdentifier.test(translation.slice(i))
          ? `\${${written.slice(1)}}`
          : written;
        continue;
      }
    }
    const char = translation[i++];
    result += encode.get(char) ?? (/[\x00-\x1f]/.test(char) ? `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}` : char);
  }
  if ([...pending.values()].some(Boolean)) throw new Error("Kotlin interpolation changed");
  return result + '"';
}

function tokenize(source) {
  const tokens = [];
  const symbol = /^(?:==[=]?|!=[=]?|->|\?:|\+=|::|<=|>=)/;
  for (let start = 0; start < source.length;) {
    const commentEnd = skipComment(source, start);
    if (commentEnd !== start) { start = commentEnd; continue; }
    if (/\s/.test(source[start])) { start++; continue; }
    if (source[start] === "'") { start = skipChar(source, start); continue; }
    if (source[start] === '"') {
      const token = readString(source, start);
      tokens.push({ ...token, value: "<string>" });
      start = token.end;
      continue;
    }
    const value = nameAt(source, start) ?? symbol.exec(source.slice(start, start + 3))?.[0] ?? source[start];
    tokens.push({ value, start, end: start + value.length });
    start += value.length;
  }
  return tokens;
}

const directSlots = new Map([
  ["setTitle", [0]], ["setMessage", [0]], ["setText", [0]], ["setHint", [0]],
  ["setContentTitle", [0]], ["setContentText", [0]], ["setSubText", [0]],
  ["setSummaryText", [0]], ["setContentDescription", [0]], ["setPositiveButton", [0]],
  ["setNegativeButton", [0]], ["setNeutralButton", [0]], ["bigText", [0]],
  ["NotificationChannel", [1]], ["createChooser", [1]], ["addAction", [1]],
  ["makeText", [1]], ["newPlainText", [0]],
]);
const errorSlots = new Set(["reject", "failure", "failed", "UpdateException", "SubtitleException", "VideoSitesException"]);
const fields = /^(?:title|text|message|description|subtitle|label|hint|contentDescription|publicTitle|publicText|buttonLabel|errorMessage)$/;
const copyFiles = /^(?:QuickShareText|CompletionPolicy|DownloadNoticeText|TileModel|StorageHealth|StorageGuard|RestartEntry|DebridAlerts|Notifications|VideoNotices|UpdateNotices|VideoSiteInfo|AudioLadder|SafStorageManager)\.kt$/;
const copyFunctions = /^(?:subText|videoDescription|downloadSize|bodyWithSize|quickActionLabel|notificationText)$/;
const copyConstants = /(?:_TITLE|_TEXT|_NOTICE|_MESSAGE|_NOTE|_LABEL|_DESCRIPTION)$/;
const comparison = /^(?:===?|!==?)$/;
const codeCall = /^(?:Log\..*|.*Logger\..*|.*\.(?:get|put|optString|has|contains|startsWith|endsWith|matches|replace|split)|getString|getBoolean|getInt|optString|optBoolean|Function|AsyncFunction|Events|Name|Regex|Intent|Uri\.parse|Signature|MessageDigest)$/;
const codeField = /^(?:id|key|action|code|mime|format|status|state|tag|uri|url|channelId|path|wire|method|scheme|host|[A-Z0-9_]*(?:_ID|_KEY|_ACTION|_TAG|_URL|_MIME|_PREFIX|_SUFFIX|_PATTERN))$/;
const control = new Set(["if", "when", "for", "while", "catch", "switch"]);

function messageLike(prose, strong) {
  const value = prose.trim();
  if (!/[\p{L}]/u.test(value) || /^https?:|^magnet:|^content:|^[\\/]|^[\w.-]+[/\\][\w.-]+$/i.test(value)) return false;
  if (!strong && /^(?:[A-Z][A-Z0-9_]+|[a-z][a-z0-9_-]+|[\w-]+(?:\.[\w-]+)+)$/.test(value)) return false;
  return true;
}

export function scanKotlin(source, file) {
  if (/(?:^|[/\\])(?:tests?|androidTest|testFixtures)(?:[/\\]|$)|Tests?\.kt$/i.test(file)) return [];
  const basename = file.split(/[/\\]/).at(-1);
  const tokens = tokenize(source);
  const result = [];
  const frames = [];
  const seen = new Map();
  let declaration = "file";
  let property;
  for (const [i, token] of tokens.entries()) {
    const prev = tokens[i - 1];
    const next = tokens[i + 1];
    const value = token.value;
    if (/^(?:class|object|interface|fun)$/.test(value) && next && nameAt(next.value, 0) === next.value) {
      declaration = next.value;
      property = undefined;
    } else if (/^(?:val|var)$/.test(value)) {
      property = next?.value;
    } else if (prev && /[\r\n]/.test(source.slice(prev.end, token.start)) && !["=", "?:", "->"].includes(prev.value)) {
      property = undefined;
    }
    if (["(", "[", "{"].includes(value)) {
      const owner = prev?.value;
      const receiver = tokens[i - 2]?.value === "." ? tokens[i - 3]?.value : undefined;
      const call = value === "(" && owner && nameAt(owner, 0) === owner && !control.has(owner) ? owner : undefined;
      frames.push({ value, owner, call, receiver, index: 0, empty: true, named: undefined });
      continue;
    }
    const frame = frames.at(-1);
    if ([")", "]", "}"].includes(value)) { frames.pop(); continue; }
    if (value === ",") {
      if (frame) { frame.index++; frame.empty = true; frame.named = undefined; }
      property = undefined;
      continue;
    }
    if (frame?.empty && next?.value === "=") frame.named = value;
    if (frame) frame.empty = false;
    if (value !== "<string>") continue;
    const argument = frame?.call ? frame : undefined;
    const slot = argument?.named ?? argument?.index;
    const field = prev?.value === "=" ? tokens[i - 2]?.value : property;
    const stem = `${declaration}:${argument ? `${argument.receiver ? `${argument.receiver}.` : ""}${argument.call}[${slot}]` : field ?? "literal"}`;
    const index = (seen.get(stem) ?? 0) + 1;
    seen.set(stem, index);
    if (!token.valid || token.raw || token.interpolations.some(template => token.prose.includes(templateKey(template))
      || token.prose.includes(template)) || next?.value === "->" || next?.value === "to"
        || comparison.test(prev?.value ?? "") || comparison.test(next?.value ?? "")
        || frame?.value === "[" || control.has(frame?.owner) || codeField.test(field ?? "")
        || (argument && codeCall.test(argument.receiver ? `${argument.receiver}.${argument.call}` : argument.call))) continue;
    if (argument && errorSlots.has(argument.call) && slot !== 1 && slot !== "message") continue;
    if (argument && directSlots.has(argument.call) && !directSlots.get(argument.call).includes(slot) && !fields.test(String(slot))) continue;
    const strong = (argument && (directSlots.get(argument.call)?.includes(slot) || errorSlots.has(argument.call)
      || fields.test(String(slot)))) || fields.test(field ?? "") || copyConstants.test(field ?? "");
    const copy = copyFiles.test(basename) || copyFunctions.test(declaration)
      || (basename === "UpdateNotices.kt" && argument?.call === "post");
    if ((!strong && !copy) || !messageLike(token.prose, strong)) continue;
    result.push({
      start: token.start,
      end: token.end,
      text: token.text,
      context: `${stem}#${index}`,
      render: translation => renderString(translation, token, source.slice(token.start, token.end)),
      kotlinInterpolations: token.interpolations,
      highConfidence: Boolean(strong),
    });
  }
  return result;
}
