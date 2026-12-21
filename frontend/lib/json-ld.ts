/**
 * Serialize structured data for <script type="application/ld+json">.
 *
 * JSON.stringify alone is not script-safe: a string value containing
 * "</script>" would terminate the script element and inject markup.
 * Escaping "<" as < keeps the JSON valid (parsers decode it) while
 * making breakout impossible. Use for every JSON-LD block, especially
 * ones carrying admin-editable site-settings values.
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}
