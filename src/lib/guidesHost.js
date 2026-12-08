const GUIDES_HOSTS = new Set(["guides.kridaydave.com", "guides.localhost"]);
const MAIN_ORIGIN = "https://kridaydave.com";

export function isGuidesHost() {
  if (typeof window === "undefined") return false;
  return GUIDES_HOSTS.has(window.location.hostname);
}

export function guidesIndexHref() {
  return isGuidesHost() ? "/" : "/guides.html";
}

export function guideHref(slug) {
  return isGuidesHost() ? `/${slug}` : `/guides/${slug}.html`;
}

export function mainSiteHref(path = "/index.html") {
  if (!isGuidesHost()) return path;
  if (path === "/" || path === "/index.html") return MAIN_ORIGIN;
  return `${MAIN_ORIGIN}${path.replace(/\.html$/, "")}`;
}
