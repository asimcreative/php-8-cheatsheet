# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Fixed

- The offline service worker deleted every cache on the origin when it activated, including the offline copies of other projects on the same `github.io` host. It now removes only old caches of this cheat sheet.
- `npm start` (the local preview server) listened on all network interfaces and served every file in the folder, including `.git`. It now binds to `127.0.0.1` only and answers 404 for any path with a dot segment such as `/.git/config`.

## 1.0.2 - 2026-12-21

### Fixed

- Search highlighting: matches in accented text are now marked. Search already ignored accents (`elan` finds `mb_ucfirst('élan')`), but the yellow highlight compared the raw text and skipped those matches, and a single character such as `İ` turned off highlighting for the whole line.
- Search: a phrase whose closing quote is not typed yet (`"match expr`) now searches for the phrase instead of for the text with a quote in front, which found nothing until the second quote was typed. A lone `"` is ignored.
- CHEATSHEET.md said that the PHP 8.4 entries are "not run by the test suite". CI has run them on PHP 8.4 since 1.0.1. The file now says so and marks only the entries that are really linted and not run.

## 1.0.1 - 2026-12-17

### Fixed

- `npm run verify` now sets `zend.exception_string_param_max_len=15`, so the result no longer depends on php.ini. With the production php.ini the `UnhandledMatchError` message read `Unhandled match case '...'` instead of the value shown on the card.
- The PHP 8.4 entries now run cleanly on PHP 8.4: the property hook validation and asymmetric visibility examples catch the error they demonstrate and print its message, and the `#[\Deprecated]` and implicit nullable entries, which exist to show a deprecation notice, are lint-only. The `#[\Deprecated]` comment now quotes the real message.

### Added

- GitHub Actions CI: `npm test` on Node 22 and 24, and `npm run verify` on PHP 8.3 and 8.4.

## 1.0.0 - 2026-12-16

### Added

- 128 entries in nine sections: PHP 8.0, 8.1, 8.2, 8.3, 8.4, Strings, Arrays, OOP, and Errors and exceptions.
- Real output for every snippet that runs on PHP 8.3, checked by `npm run verify`. PHP 8.4 entries are clearly marked and not run.
- Instant search with accent-insensitive, punctuation-aware matching, category filters with live counts, copy buttons, deep links (`#entry-id`) and shareable search URLs (`?q=enum&cat=php-8-1`).
- Keyboard shortcuts: `/` to search, `Esc` to clear, `Enter` to jump to the first result.
- Dark and light themes, responsive layout, print styles and an offline cache for repeat visits.
- `CHEATSHEET.md`, a plain Markdown version built from `data/php.json`.
- `npm test` suites for the data shape, unique ids, search, highlighter, Markdown sync and page SEO basics.
