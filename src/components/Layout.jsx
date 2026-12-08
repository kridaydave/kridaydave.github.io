import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, House, Menu, PenLine, Star, X } from "lucide-react";
import { cn } from "../lib/utils";
import useScrollReveal from "../hooks/useScrollReveal.js";
import ReadingProgress from "./ReadingProgress";
import { guidesIndexHref, isGuidesHost, mainSiteHref } from "../lib/guidesHost.js";

function getNavItems() {
  return [
    { key: "home", label: "Home", href: mainSiteHref("/index.html") },
    { key: "blog", label: "Blog", href: mainSiteHref("/blog.html") },
    { key: "guides", label: "Guides", href: guidesIndexHref() },
    { key: "favorites", label: "Favorites", href: mainSiteHref("/favorites.html") },
  ];
}

/* Icons for the mobile glass menu's items. */
const NAV_ICONS = {
  home: <House size={15} />,
  blog: <PenLine size={15} />,
  guides: <BookOpen size={15} />,
  favorites: <Star size={15} />,
};

/**
 * Pill in the top-left gutter: an arrow that flips to an X on hover. Stays put
 * under 640px, where it hugs the viewport edge instead of the column.
 */
function BackPill({ href, label }) {
  return (
    <a
      href={href}
      aria-label={label}
      className="group fixed top-[60px] left-[max(14px,calc(50%-400px+16px))] z-[9999] inline-flex items-center gap-2 rounded-full border border-white/22 bg-[rgba(14,14,14,0.85)] px-3 py-1.5 font-mono text-xs tracking-[0.05em] text-white shadow-[0_4px_20px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.4)] backdrop-blur-xl backdrop-saturate-[180%] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-px hover:border-sky-400/70 hover:bg-[rgba(26,26,26,0.95)] hover:text-sky-400 hover:shadow-[0_6px_24px_rgba(0,0,0,0.8),0_0_16px_rgba(56,189,248,0.3),inset_0_1px_1px_rgba(255,255,255,0.6)] max-[640px]:top-14 max-[640px]:left-3.5 max-[640px]:px-3 max-[640px]:py-1 max-[640px]:text-[11px] not-dark:bg-[rgba(255,255,255,0.9)] not-dark:text-[#111111] not-dark:border-black/20 not-dark:shadow-[0_4px_16px_rgba(0,0,0,0.15),inset_0_1px_1px_rgba(255,255,255,0.9)]"
    >
      <span className="relative inline-flex size-[13px] items-center justify-center" aria-hidden="true">
        <ArrowLeft className="absolute inset-0 scale-100 rotate-0 opacity-100 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-50 group-hover:rotate-90 group-hover:opacity-0" />
        <X className="absolute inset-0 scale-50 -rotate-90 text-sky-400 opacity-0 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 group-hover:rotate-0 group-hover:opacity-100" />
      </span>
      <span>{label}</span>
    </a>
  );
}

/**
 * Two dashed rules framing the 800px column. The max() collapses them to the
 * viewport edge on narrow screens, which is what the old 768px media query
 * was doing by hand.
 */
function FrameLines() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[1]" aria-hidden="true">
      <div className="absolute inset-y-0 left-[max(0px,calc(50%-400px))] w-px border-l border-dashed border-hair" />
      <div className="absolute inset-y-0 right-[max(0px,calc(50%-400px))] w-px border-r border-dashed border-hair" />
    </div>
  );
}

/**
 * Persistent viewport-edge progressive blur: content dissolves as it
 * leaves at the top of the screen and blurs as it enters at the bottom,
 * on every page. The site's own --background tints the top feather so
 * it reads in both themes.
 */
function EdgeBlurs() {
  return (
    <>
      <div className="edge-blur top" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>
      <div className="edge-blur bottom" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </div>
    </>
  );
}

function Navbar({ active, homeMode }) {
  const navItems = getNavItems();
  const activeKey = homeMode ? "home" : active;
  const onGuides = activeKey === "guides" || isGuidesHost();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen]);

  const activeLabel = navItems.find((i) => i.key === activeKey)?.label ?? "";

  return (
    <header
      ref={navRef}
      className={cn(
        "site-nav-wrap",
        scrolled && "is-scrolled",
        onGuides && "is-guides"
      )}
    >
      <nav aria-label="Main navigation" className="site-nav">
        <a
          href={homeMode ? "#top" : mainSiteHref("/index.html")}
          className="site-nav-brand"
        >
          <span className="site-nav-wordmark">Kriday</span>
          {onGuides && (
            <span className="site-nav-context">
              <span className="site-nav-slash" aria-hidden="true">/</span>
              guides
            </span>
          )}
        </a>

        <span className="site-nav-sep" aria-hidden="true" />

        <div className="site-nav-links" role="list">
          {navItems.map((item) => {
            const isActive = item.key === activeKey;
            const href = homeMode && item.key === "home" ? "#top" : item.href;
            return (
              <a
                key={item.key}
                role="listitem"
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "site-nav-link",
                  isActive && "is-active",
                  isActive && item.key === "guides" && "is-guides-active"
                )}
              >
                {isActive && <span className="site-nav-dot" aria-hidden="true" />}
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>

        <button
          type="button"
          className="site-nav-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((v) => !v)}
        >
          {activeLabel && <span className="site-nav-current">{activeLabel}</span>}
          <span className="site-nav-toggle-icon" aria-hidden="true">
            {menuOpen ? <X size={15} /> : <Menu size={15} />}
          </span>
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-nav-drawer" className="site-nav-drawer">
          {navItems.map((item) => {
            const isActive = item.key === activeKey;
            const href = homeMode && item.key === "home" ? "#top" : item.href;
            return (
              <a
                key={item.key}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "site-nav-drawer-item",
                  isActive && "is-active",
                  isActive && item.key === "guides" && "is-guides-active"
                )}
                onClick={() => setMenuOpen(false)}
              >
                <span className="site-nav-drawer-icon" aria-hidden="true">
                  {NAV_ICONS[item.key]}
                </span>
                <span>{item.label}</span>
                {isActive && <span className="site-nav-dot ml-auto" aria-hidden="true" />}
              </a>
            );
          })}
        </div>
      )}
    </header>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  const onGuides = isGuidesHost();
  return (
    <footer className="relative z-[2] mx-auto w-full max-w-column border-x border-t border-dashed border-hair bg-column px-4 pt-6 pb-8 text-center text-[13px] text-ink-3 backdrop-blur-[14px] [&_p+p]:mt-1 [&_strong]:font-semibold [&_strong]:text-ink-2">
      <p>
        Designed &amp; Developed by <strong>Kriday Dave</strong>
      </p>
      {onGuides && (
        <p className="font-mono text-[11px] tracking-[0.04em] text-ink-3/85">
          Capy Ambassador · Free Capy Max plan ·{" "}
          <a
            href="https://kridaydave.com"
            className="underline decoration-dotted underline-offset-[3px] hover:text-ink"
          >
            kridaydave.com
          </a>
        </p>
      )}
      <p>
        &copy; <span id="year">{year}</span> All rights reserved.
      </p>
    </footer>
  );
}

/* --- Instant prefetch on hover / touch (port of initPrefetch) --- */
const prefetched = new Set();

function prefetchHref(url) {
  if (!url || prefetched.has(url)) return;
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.origin !== window.location.origin) return;
    if (parsed.pathname === window.location.pathname) return;
    prefetched.add(parsed.href);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = parsed.href;
    link.as = "document";
    document.head.appendChild(link);
  } catch (e) {}
}

function initPrefetch() {
  const onEnter = (e) => {
    const anchor = e.target.closest && e.target.closest("a");
    if (anchor && anchor.href && !anchor.target) prefetchHref(anchor.href);
  };
  document.addEventListener("pointerenter", onEnter, { passive: true, capture: true });
  document.addEventListener("touchstart", onEnter, { passive: true, capture: true });
  return () => {
    document.removeEventListener("pointerenter", onEnter, { capture: true });
    document.removeEventListener("touchstart", onEnter, { capture: true });
  };
}

/**
 * Which hash section the reader is looking at. Returns the hash so the Navbar
 * can render the active dot from state, rather than the old version poking
 * classList on the DOM behind React's back.
 */
function useScrollSpy(enabled) {
  const [activeHash, setActiveHash] = useState("#top");

  useEffect(() => {
    if (!enabled) return;

    function update() {
      const scrollPos = window.scrollY;
      const atBottom =
        scrollPos + window.innerHeight >= document.documentElement.scrollHeight - 80;

      if (atBottom) {
        setActiveHash("#contact");
        return;
      }
      const contactEl = document.querySelector("#contact");
      const aboutEl = document.querySelector("#about");
      if (contactEl && scrollPos + 180 >= contactEl.offsetTop) {
        setActiveHash("#contact");
      } else if (aboutEl && scrollPos + 180 >= aboutEl.offsetTop) {
        setActiveHash("#about");
      } else {
        setActiveHash("#top");
      }
    }

    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [enabled]);

  return activeHash;
}

export default function Layout({
  active,
  homeMode = false,
  bleed = false,
  edgeBlurs = true,
  scrollSpy = false,
  progress = false,
  back = null,
  children,
}) {
  const spyHash = useScrollSpy(scrollSpy);
  const mainRef = useRef(null);

  useScrollReveal(mainRef);

  useEffect(() => {
    return initPrefetch();
  }, []);

  const fullBleed = homeMode || bleed;

  return (
    <>
      {progress && <ReadingProgress />}
      {/* text-dense pages opt out: backdrop smear over bright paragraphs
          reads as a glow, not a dissolve */}
      {edgeBlurs && <EdgeBlurs />}
      {/* the frame lines sit at the old column edges; full-bleed pages
          cross them with content, where they read as stray rules */}
      {!bleed && <FrameLines />}
      <Navbar active={active} homeMode={homeMode} spyHash={spyHash} />
      {back && <BackPill href={back.href} label={back.label} />}
      <main
        id="top"
        ref={mainRef}
        className={cn(
          "relative z-[2] mx-auto flex w-full flex-col",
          fullBleed && "home bg-transparent",
          !fullBleed &&
            "max-w-column border-x border-dashed border-hair bg-column px-4 pt-[76px] shadow-[0_0_0_1px_var(--column-bg)] backdrop-blur-[14px] max-[480px]:px-4"
        )}
      >
        {children}
      </main>
      <Footer />
    </>
  );
}