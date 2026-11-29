// Split the Command line arguments field the way a POSIX shell splits words,
// without expansion: whitespace separates arguments, single quotes keep their
// text as it is, and double quotes keep it except that a backslash escapes
// " and \. Outside quotes a backslash keeps the next character.
export function splitArguments(text: string): string[] {
  const words: string[] = [];
  let word = "";
  let started = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (/\s/.test(char)) {
      if (started) words.push(word);
      word = "";
      started = false;
    } else if (char === "'") {
      const end = text.indexOf("'", i + 1);
      if (end === -1) throw new Error("Unterminated ' in command line arguments");
      word += text.slice(i + 1, end);
      started = true;
      i = end;
    } else if (char === '"') {
      started = true;
      for (i++; ; i++) {
        if (i >= text.length) throw new Error('Unterminated " in command line arguments');
        if (text[i] === '"') break;
        if (text[i] === "\\" && (text[i + 1] === '"' || text[i + 1] === "\\")) i++;
        word += text[i];
      }
    } else if (char === "\\" && i + 1 < text.length) {
      word += text[++i];
      started = true;
    } else {
      word += char;
      started = true;
    }
  }
  if (started) words.push(word);
  return words;
}
