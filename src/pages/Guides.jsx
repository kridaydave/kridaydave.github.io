import { ArrowUpRight } from "lucide-react";
import Layout from "../components/Layout.jsx";
import MiniPlanet from "../components/MiniPlanet.jsx";
import { GUIDES } from "../content/pages.js";
import { hueFor, SLUG_TAGS } from "../lib/hues.js";
import { SECTION, SECTION_TITLE } from "../lib/styles.js";

const GUIDE_LIST = [
  {
    num: "001",
    slug: "agents-need-a-machine-you-can-delete",
    href: "guides/agents-need-a-machine-you-can-delete.html",
    tagLabel: "AGENTS · INFRASTRUCTURE",
    tags: "dev architecture",
    title: "Your agent should get a machine you can delete",
    excerpt:
      "What a cloud sandbox is, when your laptop still wins, what the providers charge, and how machines work in Capy.",
  },
];

export default function Guides() {
  return (
    <Layout active="guides" bleed>
      <section className="blog-hero scene-dark" aria-label="Guides">
        <img
          className="blog-hero-img"
          src="/assets/hero/blog-galaxy.webp"
          alt=""
          aria-hidden="true"
        />
        <div className="blog-hero-shade" aria-hidden="true" />
        <div className="blog-hero-inner">
          <p className="blog-hero-kicker">Field notes</p>
          <h1 className="blog-hero-title">Guides</h1>
          <p className="blog-hero-lede">
            Step-by-step writing on running agents across cloud machines and
            the one on your desk.
          </p>
        </div>
      </section>

      <div className="blog-body">
        <section className={SECTION}>
          <h2 className={SECTION_TITLE}>All guides</h2>
          <div className="log-list" data-reveal>
            {GUIDE_LIST.map((item) => (
              <a
                key={item.slug}
                href={item.href}
                className="log-row"
                style={{ "--post-hue": hueFor(item.tags) }}
              >
                <span className="log-dot" aria-hidden="true" />
                <span className="log-avatar" aria-hidden="true">
                  <MiniPlanet hue={hueFor(item.tags)} className="log-planet" />
                </span>
                <div className="log-meta">
                  <span className="log-num">{item.num}</span>
                  <span className="log-date">{GUIDES[item.slug]?.date ?? ""}</span>
                </div>
                <div className="log-main">
                  <div className="log-head">
                    <h3 className="log-title">{item.title}</h3>
                    <span className="log-tag">{item.tagLabel}</span>
                  </div>
                  <p className="log-excerpt">{item.excerpt}</p>
                </div>
                <ArrowUpRight className="log-arrow" size={19} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
