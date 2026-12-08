import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "span",
  "a",
  "img",
  "ul",
  "ol",
  "li",
  "blockquote",
  "hr",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "div",
  "figure",
  "figcaption",
  "font",
];

const SAFE_COLOR_REGEX = /^[#a-zA-Z0-9(),.\s%-]+$/;
const SAFE_FONT_FAMILY_REGEX = /^[a-zA-Z0-9,'"\s_-]+$/;
const SAFE_FONT_SIZE_REGEX = /^(\d+(\.\d+)?(px|em|rem|%)|[a-z-]+)$/i;

/**
 * Sanitizes admin-authored rich HTML using an HTML-parser allowlist
 * (prevents entity-encoded javascript: URLs, event handlers, and nested-tag XSS).
 */
export function sanitizeRichHtml(rawHtml: string): string {
  if (!rawHtml || !rawHtml.trim()) return "";

  return sanitizeHtml(rawHtml, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      "*": ["style", "align"],
      a: ["href", "target", "rel", "title"],
      img: ["src", "alt", "title", "width", "height"],
      font: ["color", "face", "size"],
      td: ["colspan", "rowspan", "align", "style"],
      th: ["colspan", "rowspan", "align", "style"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: {
      img: ["http", "https", "data"],
    },
    allowProtocolRelative: false,
    allowedStyles: {
      "*": {
        color: [SAFE_COLOR_REGEX],
        "background-color": [SAFE_COLOR_REGEX],
        "text-align": [/^(left|right|center|justify)$/i],
        "font-family": [SAFE_FONT_FAMILY_REGEX],
        "font-size": [SAFE_FONT_SIZE_REGEX],
        "font-weight": [/^(normal|bold|bolder|lighter|[1-9]00)$/i],
        "font-style": [/^(normal|italic|oblique)$/i],
        "text-decoration": [/^(none|underline|line-through)$/i],
      },
    },
    transformTags: {
      a: (tagName, attribs) => {
        const next: sanitizeHtml.Attributes = { ...attribs };
        if (next.target === "_blank") {
          next.rel = "noopener noreferrer";
        } else {
          delete next.target;
        }
        return { tagName, attribs: next };
      },
      img: (tagName, attribs) => {
        const src = (attribs.src || "").trim();
        if (
          src.toLowerCase().startsWith("data:") &&
          !/^data:image\/(png|jpe?g|webp|gif);base64,/i.test(src)
        ) {
          return { tagName: "span", attribs: {} };
        }
        return { tagName, attribs };
      },
    },
    disallowedTagsMode: "discard",
  }).trim();
}
