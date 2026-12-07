# Security policy

## Reporting a vulnerability

Please report security issues privately through GitHub's "Report a vulnerability" button on the Security tab of this repository, rather than a public issue. You can expect an initial reply within a few days.

## Scope

GitInfoGraphics generates SVG from untrusted Markdown and repository metadata, and the studio inlines that SVG into a page. Issues of interest include script or attribute injection in generated SVG, unsafe URL handling, and anything that leaks data from the studio's local storage or sends a GitHub token to a non-GitHub host.

## Design notes

- All text is escaped; links are restricted to `http(s)`; logos must be embedded image data URLs.
- The CLI only sends a GitHub token to `api.github.com` and `raw.githubusercontent.com`.
- The studio stores projects in `localStorage` only and has no server component.
