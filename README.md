# Encoder — URL & Base64 Tool

A minimal, browser-only web utility for encoding and decoding:

- **URLs** using `encodeURIComponent` and `decodeURIComponent`
- **Base64** strings with full UTF-8 support (standard and URL-safe Base64)

Live demo: [raul.viigipuu.ee/apps/encoder](https://raul.viigipuu.ee/apps/encoder/)

## Features

- Encode and decode URL or UTF-8 Base64 strings
- Swap result back to input or clear fields in one click
- Inline validation errors (never mixed into the copyable output)
- One-click copy to clipboard with fallback
- Zero dependencies — plain HTML, CSS, and JavaScript

## Usage

Open `public/index.html` in a browser.

## Deployment

Before uploading a release, update local CSS, JavaScript, and favicon URLs with a
new cache-busting version and regenerate `upload_map.json`:

```sh
jbang update.java
deploy_ftp
```

## License

MIT License — see [LICENSE](LICENSE) for details.
