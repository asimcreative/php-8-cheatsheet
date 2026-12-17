# PHP 8 Cheat Sheet

[![CI](https://github.com/asimcreative/php-8-cheatsheet/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/php-8-cheatsheet/actions/workflows/ci.yml)

Every PHP 8.0, 8.1, 8.2, 8.3 and 8.4 feature with a tiny example and its real output, plus the string, array, OOP and error-handling functions you look up every week. Instant search, works offline, no tracking.

**Live demo: https://asimcreative.github.io/php-8-cheatsheet/**

Prefer plain text? The whole sheet is also in [CHEATSHEET.md](CHEATSHEET.md).

## Why this one

- **Verified examples.** Every snippet is linted and executed by `npm run verify`, and the output block on each card is the real output, not a guess. CI runs the verifier on PHP 8.3 and 8.4.
- **Honest about 8.4.** Property hooks, asymmetric visibility, `array_find()` and the rest of PHP 8.4 are marked **PHP 8.4+**. The verifier skips them on PHP 8.3; on PHP 8.4 (in CI) it lints and runs them, except the two cards that exist to show a deprecation notice, which are only linted. Their results are shown as comments rather than output blocks.
- **Fast to use.** Press <kbd>/</kbd> and type: `enum`, `?->`, `readonly`, `hooks`, `array_find`. Filter by version or topic, copy any snippet in one click, and link straight to a card (`#match-expression`).
- **No build step, no dependencies.** Plain HTML, CSS and ES modules. Nothing loads from a CDN.

## Contents

| Section | Highlights |
| --- | --- |
| PHP 8.0 | named arguments, `match`, nullsafe `?->`, constructor promotion, union types, attributes, `str_contains()` |
| PHP 8.1 | enums, readonly properties, first-class callables, `new` in initializers, intersection types, `never`, fibers |
| PHP 8.2 | readonly classes, DNF types, `true`/`null`/`false` types, `Random\Randomizer`, `#[\SensitiveParameter]` |
| PHP 8.3 | typed class constants, `#[\Override]`, `json_validate()`, dynamic constant fetch, `str_increment()` |
| PHP 8.4 | property hooks, asymmetric visibility, `new` without parentheses, `array_find()`/`array_any()`/`array_all()`, `#[\Deprecated]`, lazy objects |
| Strings | `sprintf()`, `number_format()`, multibyte functions, regex, heredoc, escaping, password hashing |
| Arrays | map/filter/reduce, `array_column()`, sorting, merge vs `+`, destructuring, spread, generators |
| OOP | interfaces, traits, `static` vs `self`, magic methods, closures, `ArrayAccess`, namespaces |
| Errors and exceptions | `finally`, multi-catch, custom exceptions, chaining, the `Throwable` tree, `strict_types`, handlers |

## Run locally

Requires Node.js 22+. PHP 8.3+ is only needed for `npm run verify`.

```bash
git clone https://github.com/asimcreative/php-8-cheatsheet.git
cd php-8-cheatsheet
npm start          # http://localhost:8080
```

Browsers block ES modules and `fetch()` on `file://` URLs, so open the page through `npm start` (or any static server, e.g. `php -S localhost:8080`) rather than double-clicking `index.html`.

| Command | What it does |
| --- | --- |
| `npm start` | Serve the site locally with a tiny zero-dependency Node server |
| `npm test` | Check the data shape, unique ids, search and highlighter, and that `CHEATSHEET.md` is in sync |
| `npm run verify` | Lint and run every PHP snippet your PHP version supports and compare the output |
| `npm run verify -- --update` | Same, but write the real output back into `data/php.json` |
| `npm run build` | Regenerate `CHEATSHEET.md` from `data/php.json` |

## Project layout

```
index.html            page shell and SEO tags
css/styles.css        dark and light themes
js/app.js             rendering, filters, copy buttons, deep links, keyboard shortcuts
js/search.js          search and text helpers (pure, unit tested)
js/highlight.js       tiny syntax highlighter
js/entry.js           how a PHP entry is searched and rendered
data/php.json         all content: the single source of truth
CHEATSHEET.md         Markdown version, built from the JSON
scripts/              local server, Markdown builder, PHP verifier
tests/                node:test suites
sw.js                 offline cache for repeat visits
```

## Contributing

Corrections and new entries are welcome.

1. Edit `data/php.json`. Each entry has an `id` (kebab-case, unique), `category`, `title`, `summary`, `code` (without the `<?php` tag), optional `since`, `output`, `notes` and `tags`.
2. For runnable snippets add `"output": ""` and run `npm run verify -- --update` to fill in the real output.
3. Run `npm run build` to refresh `CHEATSHEET.md`, then `npm test`.
4. Open a pull request explaining what changed and why. Links to the PHP manual or RFCs help.

Keep examples tiny and self-contained: one idea per card, runnable on its own.

## License

Code is released under the [MIT License](LICENSE). The cheat sheet content (`data/php.json` and `CHEATSHEET.md`) is licensed under [CC BY 4.0](LICENSE-CONTENT).

PHP is a trademark of The PHP Group. This project is not affiliated with The PHP Group.

---

Built by [Muhammad Asim Saleem](https://www.asimsaleem.dev).
