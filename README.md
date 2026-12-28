# Xgo JSON Formatter v1000.0

Format, minify, validate and explore JSON — entirely on your own device.

**Suggested price: US$19** · Local preview build, not yet published for sale.

## What it does

- **Format** — pretty-print JSON with 2-space, 4-space or tab indent
- **Minify** — strip all unnecessary whitespace, with bytes saved
- **Validate** — clear valid/invalid result, with the error's line and column
- **Tree view** — collapsible, expandable view of objects and arrays
- **Stats** — key count, maximum depth, size in bytes, total values
- **Copy / download / reuse** output, load a sample, clear everything

## Privacy & honest limits

- 100% local and offline: no network calls, no external scripts, no accounts,
  no analytics. Your JSON never leaves your device.
- Still avoid pasting passwords, API keys, tokens or private records into any
  tool, and clear the box on shared devices.
- Very large files (many MB) may be slow or hit browser memory limits.
- Duplicate keys keep the last value (standard `JSON.parse` behaviour).
- Numbers use JavaScript precision; huge integers may lose exact digits.
- Comments and trailing commas are not valid JSON and are reported as errors.
- Error locations come from the parser message where possible; a few
  malformed inputs can only be located approximately.

## Use

Open `index.html` in any modern browser. No install, no build step, works
offline — save the file and open it anywhere. Phone-first dark terminal UI
with a left scrolling icon rail.

## Test

```sh
node test.js
```

Runs 80+ checks over the page structure and the real formatting logic.

## Licence

© Joel Garland / Xgo. All Rights Reserved — see `LICENSE`.
Nobody codes on this project without asking first: pull request only, and
moelzy merges. See `CONTRIBUTING.md`.

## Style + picture guide
- Big transparent 3D realistic icon (`icon.webp`, AI-generated illustration) behind the title writing, spacey 3D icon buttons, smaller clearer font.
- Labelled SVG picture diagram in Guide/Help: Paste JSON → Format it → Fix errors → Copy result.
