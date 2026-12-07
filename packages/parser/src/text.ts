/**
 * Strips markdown links, bold, italics, code fences, blockquotes, bullets, and URLs
 */
export function cleanMarkdownText(s: string): string {
  if (!s) return '';
  return s
    // Strip leading blockquotes
    .replace(/^>+\s*/, '')
    // Strip raw HTML tags that READMEs use for layout (<details>, <summary>, <img>, <br> ...).
    // Only well-known HTML tag names are removed, so prose such as Array<string> survives.
    .replace(/<\/?(?:details|summary|p|div|span|br|hr|img|picture|source|a|b|i|u|em|strong|center|sub|sup|kbd|code|pre|h[1-6]|table|thead|tbody|tr|td|th|ul|ol|li)\b[^>]*>/gi, ' ')
    // Strip markdown links [label](url) -> label
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Strip bare angle links <https://...>
    .replace(/<https?:\/\/[^>]+>/g, '')
    // Strip bold & italic markers
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    // Strip inline code `code` -> code
    .replace(/`([^`]+)`/g, '$1')
    // Strip leading list bullet chars or checkboxes (requires space so **bold is preserved)
    .replace(/^(\s*[-*+•]|\s*\d+\.)\s+/, '')
    .replace(/^\[[ xX]\]\s*/, '')
    // Clean any stray asterisks
    .replace(/\*+/g, '')
    // Clean redundant spaces
    .replace(/\s+/g, ' ')
    .trim();
}
