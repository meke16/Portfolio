// Helpers that turn free-form project content (as typed in the admin panel)
// into clean data for the public Projects section.

// Canonical spelling for common technologies, keyed by lowercase name.
const TECH_NAMES = {
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  php: "PHP",
  mysql: "MySQL",
  postgresql: "PostgreSQL",
  postgres: "PostgreSQL",
  jquery: "jQuery",
  bootstrap: "Bootstrap",
  react: "React",
  "react native": "React Native",
  "react router": "React Router",
  vite: "Vite",
  laravel: "Laravel",
  filament: "Filament",
  livewire: "Livewire",
  "alpine.js": "Alpine.js",
  alpinejs: "Alpine.js",
  tailwind: "Tailwind CSS",
  tailwindcss: "Tailwind CSS",
  "tailwind css": "Tailwind CSS",
  firebase: "Firebase",
  firestore: "Firestore",
  "firebase firestore": "Firestore",
  inertia: "Inertia.js",
  "inertia js": "Inertia.js",
  "inertia.js": "Inertia.js",
  docker: "Docker",
  render: "Render",
  vercel: "Vercel",
  json: "JSON",
  "shadcn ui": "shadcn/ui",
  shadcn: "shadcn/ui",
  "framer motion": "Framer Motion",
  "node.js": "Node.js",
  nodejs: "Node.js",
  node: "Node.js",
  html: "HTML",
  css: "CSS",
};

/** "php, js(jQuery), MYSQL" -> ["PHP", "JavaScript", "jQuery", "MySQL"] (deduplicated). */
export function parseTech(technologies) {
  const raw = Array.isArray(technologies) ? technologies : String(technologies || "").split(",");
  const seen = new Set();
  const out = [];
  for (const part of raw.flatMap((t) => String(t).split(/[()]/))) {
    const name = part.trim().replace(/\s+/g, " ");
    if (!name) continue;
    const canonical = TECH_NAMES[name.toLowerCase()] || name;
    const key = canonical.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(canonical);
  }
  return out;
}

const BULLET_RE = /^(\s*)(?:[-*•●▪◦]|\d+[.)])\s+(.*)$/;
const HEADING_RE = /^\s*#{1,6}\s+(.*)$/;
// A line at least this long that ends without punctuation was probably
// hard-wrapped by an editor or terminal, so the next line continues it.
const WRAP_WIDTH = 55;

/** Was `raw` (the previous line, untrimmed) cut off mid-sentence? */
function isWrapped(raw) {
  const text = raw.trim();
  if (!text) return false;
  const sentenceEnd = /[.:!?]$/.test(text);
  if (/\s{2,}$/.test(raw) && raw.length >= 60) return true; // terminal paste: padded to the column width
  if (sentenceEnd) return false;
  return /\s$/.test(raw) || text.length >= WRAP_WIDTH; // "…well-structured \nlayout"
}

function indentWidth(ws) {
  return ws.replace(/\t/g, "    ").length;
}

/**
 * Parse lightweight markdown into blocks:
 *   { type: "heading", text }
 *   { type: "paragraph", lines: [string] }  (lines = intentional line breaks)
 *   { type: "list", items: [{ text, children: [string] }] }
 */
export function parseRichText(input) {
  const lines = String(input || "").replace(/\r\n?/g, "\n").split("\n");
  const blocks = [];
  let para = null;
  let list = null;
  let lastItem = null; // { item, child?: index } — target for wrapped continuation lines
  let prevRaw = ""; // previous line, untrimmed (trailing spaces are a wrap signal)

  const closePara = () => { para = null; };
  const closeList = () => { list = null; lastItem = null; };

  for (const line of lines) {
    if (!line.trim()) {
      closePara();
      lastItem = null;
      prevRaw = "";
      continue;
    }

    const heading = line.match(HEADING_RE);
    if (heading) {
      closePara();
      closeList();
      blocks.push({ type: "heading", text: heading[1].trim() });
      prevRaw = "";
      continue;
    }

    const bullet = line.match(BULLET_RE);
    if (bullet) {
      closePara();
      const indent = indentWidth(bullet[1]);
      const text = bullet[2].trim();
      if (!list) {
        list = { type: "list", baseIndent: indent, items: [] };
        blocks.push(list);
      }
      const parent = list.items[list.items.length - 1];
      if (indent > list.baseIndent && parent) {
        parent.children.push(text);
        lastItem = { item: parent, child: parent.children.length - 1 };
      } else {
        const item = { text, children: [] };
        list.items.push(item);
        lastItem = { item };
      }
      prevRaw = line;
      continue;
    }

    const text = line.trim();
    const wrapped = isWrapped(prevRaw);

    // Wrapped continuation of a list item.
    if (lastItem && wrapped) {
      if (lastItem.child !== undefined) {
        lastItem.item.children[lastItem.child] += ` ${text}`;
      } else {
        lastItem.item.text += ` ${text}`;
      }
      prevRaw = line;
      continue;
    }

    closeList();
    if (para && wrapped) {
      para.lines[para.lines.length - 1] += ` ${text}`;
    } else if (para) {
      para.lines.push(text);
    } else {
      para = { type: "paragraph", lines: [text] };
      blocks.push(para);
    }
    prevRaw = line;
  }

  return blocks.map(({ baseIndent, ...block }) => block);
}

/** Strip inline markdown markers for plain-text previews. */
export function plainText(text) {
  return String(text || "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/** Short preview: the first paragraph, or the first list items if there is none. */
export function excerpt(description) {
  const blocks = parseRichText(description);
  const para = blocks.find((b) => b.type === "paragraph");
  if (para) return plainText(para.lines.join(" "));
  const list = blocks.find((b) => b.type === "list");
  if (list) return plainText(list.items.map((i) => i.text).join(" · "));
  return plainText(blocks.map((b) => b.text || "").join(" "));
}
