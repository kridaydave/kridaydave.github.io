import { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import {
  MetalSticker,
  NoriLaptopSticker,
  PipThinkingSticker,
  StarBurstSticker,
} from "stick-it-up";
import Layout from "../components/Layout.jsx";
import MiniPlanet from "../components/MiniPlanet.jsx";
import { EmptyFilterState } from "../components/FilterBar.jsx";
import CapyDisclosure, { CapyMark } from "../components/CapyDisclosure.jsx";
import { GUIDES } from "../content/pages.js";
import { hueFor } from "../lib/hues.js";
import { linesFromHtml, plainFromHtml, wordCount } from "../lib/text.js";
import { highlight } from "../lib/highlight.jsx";
import { guideHref } from "../lib/guidesHost.js";

const WORDS_PER_MINUTE = 200;

const GUIDE_LIST = Object.values(GUIDES).sort((a, b) =>
  (b.num || "").localeCompare(a.num || "")
);

const INDEX = Object.fromEntries(
  GUIDE_LIST.map((item) => {
    const plain = plainFromHtml(item.body || "");
    const minutes = Math.max(1, Math.ceil(wordCount(plain) / WORDS_PER_MINUTE));
    return [
      item.slug,
      {
        plain,
        lines: linesFromHtml(item.body || ""),
        readTime: `${minutes} min read`,
      },
    ];
  })
);

function getMatchSnippet(lines, fallbackText, tokens) {
  if (!tokens.length) return fallbackText;

  let matchedLine = "";
  for (const line of lines) {
    const lower = line.toLowerCase();
    if (tokens.some((t) => lower.includes(t))) {
      matchedLine = line;
      break;
    }
  }

  const target = matchedLine || fallbackText || "";
  if (!target) return "";

  const lower = target.toLowerCase();
  let firstIdx = -1;
  let matchLen = 0;
  for (const t of tokens) {
    const idx = lower.indexOf(t);
    if (idx !== -1 && (firstIdx === -1 || idx < firstIdx)) {
      firstIdx = idx;
      matchLen = t.length;
    }
  }

  const start = Math.max(0, firstIdx - 50);
  const end = Math.min(target.length, firstIdx + matchLen + 75);
  let snippet = target.slice(start, end).trim();
  if (start > 0) snippet = "..." + snippet;
  if (end < target.length) snippet += "...";
  return snippet;
}

export default function Guides() {
  const [query, setQuery] = useState("");

  const tokens = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query]
  );

  const visible = GUIDE_LIST.map((item) => {
    const indexed = INDEX[item.slug];
    const haystack = `${item.tags} ${item.tag} ${item.month} ${item.title} ${item.desc} ${indexed.plain}`.toLowerCase();
    const matchesSearch = tokens.every((t) => haystack.includes(t));
    return { item, indexed, visible: matchesSearch };
  });

  const visibleCount = visible.filter((v) => v.visible).length;

  return (
    <Layout active="guides" bleed>
      <section className="guides-hero scene-dark" aria-label="Capy Guides">
        <img
          className="guides-hero-img"
          src="/assets/guides.jpg"
          alt=""
          aria-hidden="true"
        />
        <div className="guides-hero-shade" aria-hidden="true" />
        <div className="guides-hero-inner">
          <div className="guides-hero-kicker">
            <CapyMark className="size-4" />
            <span>Capy Ambassador · Monthly guides</span>
          </div>
          <h1 className="blog-hero-title">Guides</h1>
          <p className="blog-hero-lede">
            Practical tutorials and field notes for building with{" "}
            <a
              href="https://capy.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="blog-hero-rss"
            >
              Capy
            </a>
            : parallel subagents, <code>AGENTS.md</code> contracts, review loops,
            and repo setups that hold up in real work.
          </p>
          <CapyDisclosure variant="banner" />

          <div className="guides-sticker-cluster" aria-hidden="true">
            <div className="guides-sticker guides-sticker-a">
              <NoriLaptopSticker size={96} peel />
            </div>
            <div className="guides-sticker guides-sticker-b">
              <MetalSticker size={74} peel />
            </div>
            <div className="guides-sticker guides-sticker-c">
              <StarBurstSticker size={58} peel />
            </div>
          </div>
        </div>
      </section>

      <div className="guides-body">
        <section className="guides-section">
          <div className="guides-search-wrap">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-3"
              aria-hidden="true"
            />
            <input
              type="text"
              className="w-full rounded border border-white/12 bg-surface-1 py-2.5 pr-3.5 pl-10 font-mono text-[13px] leading-[17px] text-ink transition-[border-color,background] duration-200 placeholder:text-ink-3 focus:border-white/30 focus:bg-surface-2 focus:outline-none"
              placeholder="Search guides..."
              aria-label="Search guides"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          <div className="log-list" data-reveal>
            {visible.map(({ item, indexed, visible: shown }) => (
              <a
                key={item.slug}
                href={guideHref(item.slug)}
                className={shown ? "log-row guide-row" : "log-row guide-row hidden"}
                data-tags={item.tags}
                data-title={item.title}
                data-excerpt={item.desc}
                style={{ "--post-hue": hueFor(item.tags || "workflows") }}
              >
                <span className="log-avatar" aria-hidden="true">
                  <MiniPlanet
                    hue={hueFor(item.tags || "workflows")}
                    className="log-planet"
                  />
                </span>
                <div className="log-meta">
                  <span className="log-num">{item.num}</span>
                  <span className="log-date">{item.month || item.date}</span>
                </div>
                <div className="log-main">
                  <div className="log-head">
                    <h3 className="log-title">{highlight(item.title, tokens)}</h3>
                    <span className="log-tag">{item.tag} · {indexed.readTime}</span>
                  </div>
                  <p className="log-excerpt">
                    {highlight(
                      getMatchSnippet(indexed.lines, item.desc, tokens),
                      tokens
                    )}
                  </p>
                </div>
                <ArrowUpRight className="log-arrow" size={19} aria-hidden="true" />
              </a>
            ))}
          </div>

          {visibleCount === 0 && (
            <EmptyFilterState>
              <div className="flex flex-col items-center gap-3">
                <PipThinkingSticker size={72} peel />
                <span>No matching guides found.</span>
              </div>
            </EmptyFilterState>
          )}
        </section>
      </div>
    </Layout>
  );
}
