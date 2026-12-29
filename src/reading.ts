export function stackedControls(width: number, height: number) {
  return width <= 440 || (width <= 880 && height > 540);
}

// The camera and the printed lines use the same projected circle in CSS pixels.
export function readingFrame(width: number, height: number) {
  return {
    radius: Math.max(0.9 * width, 1.14 * height, 600),
    top: height <= 540 ? 64 : Math.max(112, height * 0.15),
  };
}

export function paginate(text: string, widths: number[], measure: (text: string) => number) {
  const pages: string[][] = [[]];
  let page = pages[0];
  function add(line: string) {
    page.push(line);
    if (page.length === widths.length) {
      page = [];
      pages.push(page);
    }
  }
  for (const paragraph of text.split(/\n+/)) {
    let line = "";
    for (const word of paragraph.split(/ +/)) {
      if (!word) continue;
      const next = line ? line + " " + word : word;
      if (measure(next) <= widths[page.length]) {
        line = next;
        continue;
      }
      if (line) add(line);
      line = "";
      for (const letter of word) {
        if (line && measure(line + letter) > widths[page.length]) {
          add(line);
          line = "";
        }
        line += letter;
      }
    }
    if (line) add(line);
  }
  if (!page.length && pages.length > 1) pages.pop();
  return pages;
}
