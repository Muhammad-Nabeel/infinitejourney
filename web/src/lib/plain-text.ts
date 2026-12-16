/** A block of long text: a heading, a paragraph or a bulleted list (policies, About, plain-format blog posts). */
export type Block = { h2: string } | { p: string } | { ul: string[] };

/*
 * The plain text format staff write long text in (policies, About):
 *   ## Heading        a heading
 *   - item            a list item (consecutive lines form one list)
 *   (blank line)      starts a new paragraph
 * No HTML is accepted or produced, so nothing needs sanitising.
 */

export function textToBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  for (const chunk of text.replace(/\r\n/g, "\n").split(/\n\s*\n/)) {
    let para: string[] = [];
    let list: string[] = [];
    const flush = () => {
      if (para.length) blocks.push({ p: para.join(" ") });
      if (list.length) blocks.push({ ul: list });
      para = [];
      list = [];
    };
    for (const raw of chunk.split("\n")) {
      const line = raw.trim();
      if (!line) continue;
      if (line.startsWith("## ")) {
        flush();
        blocks.push({ h2: line.slice(3).trim() });
      } else if (/^[-*] /.test(line)) {
        if (para.length) flush();
        list.push(line.slice(2).trim());
      } else {
        if (list.length) flush();
        para.push(line);
      }
    }
    flush();
  }
  return blocks;
}

export function blocksToText(blocks: Block[]): string {
  return blocks.map((b) => ("h2" in b ? `## ${b.h2}` : "p" in b ? b.p : b.ul.map((x) => `- ${x}`).join("\n"))).join("\n\n");
}
