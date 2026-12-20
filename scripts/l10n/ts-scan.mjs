import ts from 'typescript';

const COPY_FIELDS = /^(?:[a-z][\w$]*(?:Label|Title|Body|Text|Message|Description)|label|title|subtitle|heading|description|body|detail|text|message|caption|summary|hint|help|placeholder|tooltip|labelLow|labelHigh|accessibilityHint|aria-label|aria-description|aria-valuetext)$/;
const NON_COPY_FIELDS = /^(?:id|key|testID|testId|value|name|mode|kind|type|tag|code|status|state|event|url|uri|href|path|route|protocol|scheme|icon|regexp|regex|pattern|selector|method|mimeType|packageName|className|prompt|systemPrompt|keyword|keywords|aliases|use|avoid)$/i;
const COPY_CONTAINERS = /^(?:copy|notices|banners|emptyStates|[A-Za-z_$][\w$]*(?:Copy|Labels|Messages|Descriptions)|[A-Z][A-Z\d_]*_(?:COPY|LABELS?|MESSAGES|DESCRIPTIONS))$/;
const COPY_FUNCTIONS = /^(?:stateLabel|(?:get|format|render)[A-Z][\w$]*(?:Label|Title|Message|Copy)|[\w$]+(?:Label|Title|Copy))$/;
const COPY_CALLS = new Map([
  ['Alert.alert', [0, 1]],
  ['ToastAndroid.show', [0]],
  ['ToastAndroid.showWithGravity', [0]],
  ['AccessibilityInfo.announceForAccessibility', [0]],
  ['AccessibilityInfo.announceForAccessibilityWithOptions', [0]],
]);
const COPY_TEXT = /[\p{L}]/u;
const STRUCTURAL_TEXT = /^(?:[a-z][a-z\d+.-]*:(?:\/\/|\?|$)|(?:mailto|data|blob|intent|magnet|javascript|urn):|\.{0,2}[\\/]|#[\w-]+$|[\w.-]+\.(?:tsx?|m?js|json|apk|zip|torrent|xml|png|svg)$|(?:application|audio|font|image|text|video)\/[\w.+*-]+$|com\.[\w.]+$)/i;
const JSX_ENTITIES = new Map([
  ['amp', '&'], ['lt', '<'], ['gt', '>'], ['quot', '"'], ['apos', "'"], ['nbsp', '\u00a0'],
  ['ndash', '\u2013'], ['mdash', '\u2014'], ['hellip', '\u2026'], ['middot', '\u00b7'],
  ['lsquo', '\u2018'], ['rsquo', '\u2019'], ['ldquo', '\u201c'], ['rdquo', '\u201d'],
]);

function decodeJsx(text) {
  let unknown = false;
  const decoded = text.replace(/&(#(?:x[0-9a-f]+|\d+)|[a-z][a-z\d]*);/gi, (entity, name) => {
    if (name[0] === '#') {
      const cp = /^#x/i.test(name) ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1));
      if (cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff)) return String.fromCodePoint(cp);
    } else if (JSX_ENTITIES.has(name)) {
      return JSX_ENTITIES.get(name);
    }
    unknown = true;
    return entity;
  });
  return unknown ? null : decoded;
}

function escapeJsx(text) {
  return text.replace(/[&<>{}"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '{': '&#123;', '}': '&#125;', '"': '&quot;', "'": '&apos;',
  })[char]);
}

function escapeJs(text, delimiter) {
  const escaped = JSON.stringify(text).slice(1, -1)
    .replace(/\u2028/gu, '\\u2028').replace(/\u2029/gu, '\\u2029');
  if (delimiter === '"') return escaped;
  const unquoted = escaped.replace(/\\"/g, '"');
  return delimiter === '`'
    ? unquoted.replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
    : unquoted.replace(/'/g, "\\'");
}

function nameOf(node) {
  return node && (ts.isIdentifier(node) || ts.isStringLiteral(node) || ts.isJsxNamespacedName(node))
    ? node.getText().replace(/^['"]|['"]$/g, '') : '';
}

function copyObject(node) {
  for (let child = node, parent = child.parent; parent; child = parent, parent = parent.parent) {
    if (ts.isPropertyAssignment(parent)) {
      if (parent.initializer !== child || NON_COPY_FIELDS.test(nameOf(parent.name))) return false;
    } else if (ts.isVariableDeclaration(parent)) {
      return parent.initializer === child && !!parent.name &&
        COPY_CONTAINERS.test(nameOf(parent.name));
    } else if (!(ts.isParenthesizedExpression(parent) || ts.isAsExpression(parent) ||
        ts.isSatisfiesExpression(parent) || ts.isObjectLiteralExpression(parent) ||
        ts.isArrayLiteralExpression(parent))) {
      return false;
    }
  }
  return false;
}

function copySlot(node) {
  for (let child = node, parent = child.parent; parent; child = parent, parent = parent.parent) {
    if (ts.isArrayLiteralExpression(parent) && ts.isPropertyAssignment(parent.parent) &&
        ts.isObjectLiteralExpression(parent.parent.parent) &&
        ts.isVariableDeclaration(parent.parent.parent.parent) &&
        /(?:EXTS?|EXTENSIONS)$/.test(nameOf(parent.parent.parent.parent.name))) return '';
    if (ts.isJsxAttribute(parent)) {
      return parent.initializer === child && COPY_FIELDS.test(nameOf(parent.name)) ? 'jsx-attribute' : '';
    }
    if (ts.isJsxExpression(parent)) {
      if (parent.dotDotDotToken || parent.expression !== child) return '';
      if (ts.isJsxElement(parent.parent) || ts.isJsxFragment(parent.parent)) {
        return isCodeJsx(parent) ? '' : 'jsx-child';
      }
      continue;
    }
    if (ts.isPropertyAssignment(parent)) {
      const name = nameOf(parent.name);
      if (parent.initializer !== child || NON_COPY_FIELDS.test(name)) return '';
      if (COPY_FIELDS.test(name)) return 'copy-field';
      return copyObject(parent) ? 'copy-object' : '';
    }
    if (ts.isVariableDeclaration(parent)) {
      return copyObject(child) ? 'copy-object' : '';
    }
    if (ts.isCallExpression(parent)) {
      return COPY_CALLS.get(parent.expression.getText())?.includes(parent.arguments.indexOf(child)) ? 'copy-call' : '';
    }
    if (ts.isConditionalExpression(parent) && child !== parent.condition) continue;
    if (ts.isBinaryExpression(parent)) {
      const kind = parent.operatorToken.kind;
      if (kind === ts.SyntaxKind.QuestionQuestionToken || kind === ts.SyntaxKind.BarBarToken ||
          (kind === ts.SyntaxKind.AmpersandAmpersandToken && parent.right === child)) continue;
    }
    if (ts.isParenthesizedExpression(parent) || ts.isAsExpression(parent) ||
        ts.isSatisfiesExpression(parent) || ts.isArrayLiteralExpression(parent)) continue;
    if (ts.isArrowFunction(parent) && parent.body === child) {
      if (copyObject(parent)) return 'copy-object';
      if (ts.isVariableDeclaration(parent.parent) && COPY_FUNCTIONS.test(nameOf(parent.parent.name))) return 'copy-return';
    }
    if (ts.isReturnStatement(parent)) {
      let enclosing = parent.parent;
      while (enclosing && !ts.isFunctionLike(enclosing)) enclosing = enclosing.parent;
      if (enclosing && COPY_FUNCTIONS.test(nameOf(enclosing.name))) return 'copy-return';
      if (enclosing && copyObject(enclosing)) return 'copy-object';
    }
    return '';
  }
  return '';
}

function isCodeJsx(node) {
  return /^(?:style|script)$/.test(node.parent.openingElement?.tagName.getText() ?? '');
}

function jsTemplate(node, source, input) {
  const parts = [node.head.text];
  const tokens = [];
  let opener = node.head.end - 2;
  for (const { literal } of node.templateSpans) {
    const closer = literal.getStart(source);
    tokens.push(input.slice(opener, closer + 1));
    parts.push(literal.text);
    opener = literal.end - 2;
  }
  const counts = new Map();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  const longestFirst = [...counts.keys()].sort((a, b) => b.length - a.length);
  return {
    text: parts.map((part, i) => part + (tokens[i] ?? '')).join(''),
    visible: parts.join(''),
    render(value) {
      const remaining = new Map(counts);
      let result = '`';
      let offset = 0;
      let index = 0;
      while (offset < value.length) {
        const next = value.indexOf('${', offset);
        if (next < 0) break;
        result += escapeJs(value.slice(offset, next), '`');
        const token = longestFirst.find((candidate) => value.startsWith(candidate, next));
        if (!token || !remaining.get(token)) throw new Error('Template placeholder changed');
        if (token !== tokens[index++]) throw new Error('Template evaluation order changed');
        result += token;
        remaining.set(token, remaining.get(token) - 1);
        offset = next + token.length;
      }
      if ([...remaining.values()].some(Boolean)) throw new Error('Template placeholder missing');
      return result + escapeJs(value.slice(offset), '`') + '`';
    },
  };
}

function segment(node) {
  const name = node.name ? nameOf(node.name) : node.tagName?.getText() ??
    node.openingElement?.tagName.getText() ?? '';
  const clause = ts.isCaseClause(node) && ts.isStringLiteral(node.expression) ? `:${node.expression.text}` : '';
  return `${ts.SyntaxKind[node.kind]}${name ? `:${encodeURIComponent(name)}` : ''}${clause ? encodeURIComponent(clause) : ''}`;
}

/**
 * Find source literals with syntactic evidence of display use. Offsets are UTF-16.
 * The path uses names and sibling ordinals, never translated literal text.
 */
export function scanTs(input, file) {
  const source = ts.createSourceFile(file, input, ts.ScriptTarget.Latest, true);
  if (source.parseDiagnostics.length) return [];
  const found = [];

  function visit(node, context) {
    const slot = ts.isJsxText(node) ? (isCodeJsx(node) ? '' : 'jsx-text') :
      ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)
        ? copySlot(node) : '';
    if (slot) {
      let start = node.getStart(source);
      let end = node.end;
      let candidate;
      if (ts.isJsxText(node)) {
        const raw = input.slice(node.pos, node.end);
        const trimmed = raw.trim();
        start = node.pos + raw.indexOf(trimmed);
        end = start + trimmed.length;
        candidate = { text: decodeJsx(trimmed), render: escapeJsx };
      } else if (ts.isTemplateExpression(node)) {
        candidate = jsTemplate(node, source, input);
      } else {
        const delimiter = input[start];
        candidate = slot === 'jsx-attribute' && ts.isJsxAttribute(node.parent)
          ? { text: decodeJsx(node.text), render: (value) => `${delimiter}${escapeJsx(value)}${delimiter}` }
          : { text: node.text, render: (value) => `${delimiter}${escapeJs(value, delimiter)}${delimiter}` };
      }
      const visible = candidate.visible ?? candidate.text;
      if (visible && COPY_TEXT.test(visible) && !STRUCTURAL_TEXT.test(visible.trim())) {
        found.push({
          start, end, text: candidate.text, context: `${context}/${slot}`,
          render: candidate.render, highConfidence: true,
        });
        // A template owns its expressions as opaque placeholders.
        return;
      }
    }

    const siblings = new Map();
    ts.forEachChild(node, (child) => {
      const key = segment(child);
      const ordinal = siblings.get(key) ?? 0;
      siblings.set(key, ordinal + 1);
      visit(child, `${context}/${key}[${ordinal}]`);
    });
  }

  visit(source, '');
  return found;
}
