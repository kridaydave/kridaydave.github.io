const AMBASSADOR_URL = "https://capy.ai/ambassadors";

export function CapyMark({ className = "size-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.25" strokeDasharray="3 2.5" opacity="0.55" />
      <circle cx="9.2" cy="11.2" r="3.4" fill="#7BA9E5" fillOpacity="0.88" />
      <circle cx="14.9" cy="12.8" r="2.7" fill="#CE7492" fillOpacity="0.85" />
      <circle cx="12" cy="12" r="1.1" fill="#ffffff" />
    </svg>
  );
}

export default function CapyDisclosure({ variant = "banner" }) {
  if (variant === "inline") {
    return (
      <aside
        aria-label="Capy Ambassador disclosure"
        className="guide-disclosure-inline"
      >
        <CapyMark className="size-4 shrink-0 text-ink-3" />
        <p>
          <strong>Capy Ambassador disclosure:</strong> I receive Capy Max free
          through the{" "}
          <a
            href={AMBASSADOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="post-link"
          >
            Capy Ambassador program
          </a>
          . Every workflow, setup, and opinion in this guide is my own.
        </p>
      </aside>
    );
  }

  return (
    <div className="guides-disclosure" role="note" aria-label="Capy Ambassador disclosure">
      <span className="guides-disclosure-dot" aria-hidden="true" />
      <p>
        Disclosure: I am a{" "}
        <a
          href={AMBASSADOR_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="guides-disclosure-link"
        >
          Capy Ambassador
        </a>{" "}
        and get Capy Max free through the program. Everything published here is
        tested in my own repos.
      </p>
    </div>
  );
}
