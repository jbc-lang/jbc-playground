import { Terminal } from "@xterm/xterm";

export type Screen = {
  write(text: string): void;
  reset(): void;
  resize(columns: number, rows: number): void;
  restyle(): void;
};

const smallest = 4;
const largest = 40;

// A fixed grid of columns by rows, with the font sized so that the whole grid
// fits the host element. xterm's fit addon does the opposite: it keeps the
// font and changes the grid.
export function openScreen(host: HTMLElement, columns: number, rows: number): Screen {
  function colors() {
    const style = getComputedStyle(host);
    const background = style.getPropertyValue("--editor").trim();
    const foreground = style.getPropertyValue("--text").trim();
    return {
      background,
      foreground,
      cursor: foreground,
      cursorAccent: background,
      selectionBackground: style.getPropertyValue("--border").trim(),
    };
  }

  const terminal = new Terminal({
    cols: columns,
    rows,
    // The program writes a line feed alone at the end of a line.
    convertEol: true,
    // Output only: INPUT reads the Standard input field.
    disableStdin: true,
    cursorBlink: false,
    fontFamily: getComputedStyle(host).getPropertyValue("--mono").trim(),
    fontSize: 14,
    theme: colors(),
  });
  terminal.open(host);
  const screenElement = host.querySelector<HTMLElement>(".xterm-screen")!;
  let pending = 0;

  // The grid's size follows the font size in steps, since xterm rounds a
  // cell to whole pixels, so this measures and corrects over a few frames.
  function fit(passes = 4) {
    const width = host.clientWidth;
    const height = host.clientHeight;
    const grid = screenElement.getBoundingClientRect();
    if (!width || !height || !grid.width || !grid.height) return;
    const size = terminal.options.fontSize!;
    const scale = Math.min(width / grid.width, height / grid.height);
    let next = Math.max(smallest, Math.min(largest, Math.floor(size * scale)));
    if (next === size && scale < 1 && size > smallest) next = size - 1;
    if (next === size) return;
    terminal.options.fontSize = next;
    if (passes > 1) {
      cancelAnimationFrame(pending);
      pending = requestAnimationFrame(() => fit(passes - 1));
    }
  }

  new ResizeObserver(() => fit()).observe(host);
  fit();

  // A program draws a screen with many short writes, which arrive as many
  // messages. Writing each at once lets the terminal paint a screen that is
  // half new and half old, so they are gathered until the program pauses.
  const quiet = 8;
  const longest = 50;
  let held = "";
  let heldSince = 0;
  let timer: number | undefined;

  function flush() {
    window.clearTimeout(timer);
    timer = undefined;
    if (held) terminal.write(held);
    held = "";
  }

  return {
    write(text) {
      const now = performance.now();
      if (!held) heldSince = now;
      held += text;
      window.clearTimeout(timer);
      if (now - heldSince >= longest) flush();
      else timer = window.setTimeout(flush, quiet);
    },
    reset() {
      window.clearTimeout(timer);
      timer = undefined;
      held = "";
      terminal.reset();
    },
    resize(nextColumns, nextRows) {
      terminal.resize(nextColumns, nextRows);
      fit();
    },
    restyle() {
      terminal.options.theme = colors();
    },
  };
}
