/**
 * Shared utility strings for primitives that appear on nearly every page.
 * Tailwind would otherwise have the same 40-character string copy-pasted in
 * twenty files, and a padding change would mean twenty edits.
 */

/** A page band: dashed rule on top, generous padding, nothing else. */
export const SECTION =
  "border-t border-dashed border-hair px-4 py-6 max-[480px]:px-3 max-[480px]:py-5";

/** The serif page/section heading. */
export const SECTION_TITLE =
  "mb-[18px] font-serif text-[36px] font-normal text-ink";

/**
 * The band an article sits in: the same top rule as SECTION, but with the
 * extra headroom that clears the fixed navbar and the deep bottom padding
 * that closes a long read. Port of the legacy `.section` + `.post-section`
 * pair.
 */
export const ARTICLE_SECTION =
  "border-t border-dashed border-hair px-4 pt-[140px] pb-20 max-[480px]:px-3";
