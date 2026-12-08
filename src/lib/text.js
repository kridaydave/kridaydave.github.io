/** Strip tags/entities from a stored HTML fragment into plain searchable text. */
export function plainFromHtml(html) {
  const text = html
    .replace(/<\/(p|h2|h3|li|pre|ul|blockquote|figcaption)>/gi, "\n")
    .replace(/<[^>]+>/g, "");
  return decodeText(text).replace(/[ \t]+/g, " ").trim();
}

/** Split a fragment into paragraph-ish lines (search snippets, copy-as-markdown). */
export function linesFromHtml(html) {
  const lines = [];
  const re =
    /<(p|h2|h3|li)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  while ((m = re.exec(html))) {
    const line = stripTags(m[2]).trim();
    if (line) lines.push(line);
  }
  return lines;
}

export function stripTags(html) {
  return decodeText(String(html).replace(/<[^>]+>/g, ""));
}

export function decodeText(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n))
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&larr;/g, "\u2190")
    .replace(/&nearr;/g, "\u2197");
}

export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Convert an authored article HTML fragment into clean Markdown. */
export function markdownFromHtml(html) {
  if (!html) return "";
  let out = String(html);

  // Preserve fenced code blocks and click-to-copy command blocks first.
  const blocks = [];
  const stash = (md) => {
    const id = `__MD_BLOCK_${blocks.length}__`;
    blocks.push(md);
    return `\n\n${id}\n\n`;
  };

  out = out.replace(
    /<div[^>]*class="[^"]*project-cmd[^"]*"[^>]*data-copy="([^"]*)"[^>]*>[\s\S]*?<\/div>/gi,
    (_, cmd) => stash(`\`\`\`bash\n${decodeText(cmd).trim()}\n\`\`\``)
  );
  out = out.replace(
    /<pre[^>]*>\s*<code[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi,
    (_, code) => stash(`\`\`\`\n${decodeText(code).trim()}\n\`\`\``)
  );

  // Tables -> Markdown pipe tables.
  out = out.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_, inner) => {
    const rows = [...inner.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((r) =>
      [...r[1].matchAll(/<(th|td)[^>]*>([\s\S]*?)<\/\1>/gi)].map((c) =>
        stripTags(c[2]).replace(/\s+/g, " ").trim()
      )
    );
    if (!rows.length) return "";
    const [head, ...body] = rows;
    const sep = head.map(() => "---");
    const lines = [
      `| ${head.join(" | ")} |`,
      `| ${sep.join(" | ")} |`,
      ...body.map((r) => `| ${r.join(" | ")} |`),
    ];
    return stash(lines.join("\n"));
  });

  // Inline formatting.
  out = out.replace(/<a[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, label) => {
    const clean = stripTags(label).trim();
    return clean ? `[${clean}](${href})` : href;
  });
  out = out.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, (_, c) => `\`${decodeText(c)}\``);
  out = out.replace(/<strong[^>]*>([\s\S]*?)<\/strong>/gi, (_, s) => `**${stripTags(s)}**`);
  out = out.replace(/<em[^>]*>([\s\S]*?)<\/em>/gi, (_, s) => `*${stripTags(s)}*`);

  // Block structure.
  out = out.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, h) => `\n\n## ${stripTags(h).trim()}\n\n`);
  out = out.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, h) => `\n\n### ${stripTags(h).trim()}\n\n`);
  out = out.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, li) => `- ${stripTags(li).replace(/\s+/g, " ").trim()}\n`);
  out = out.replace(/<\/?ul[^>]*>/gi, "\n");
  out = out.replace(/<div[^>]*class="[^"]*post-note[^"]*"[^>]*>([\s\S]*?)<\/div>/gi, (_, note) => {
    const text = stripTags(note).replace(/\s+/g, " ").trim();
    return `\n\n> ${text}\n\n`;
  });
  out = out.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, (_, p) => `\n\n${stripTags(p).replace(/\s+/g, " ").trim()}\n\n`);

  out = decodeText(out.replace(/<[^>]+>/g, ""));
  out = out.replace(/__MD_BLOCK_(\d+)__/g, (_, i) => blocks[Number(i)] || "");
  return out.replace(/\n{3,}/g, "\n\n").trim();
}