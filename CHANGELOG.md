# Changelog

## 1.0.0

First public release of the CLI, the three engine packages and the GitHub Action.

### Added
- `gitinfographics` CLI: SVG and PNG output, GitHub token support, single dependency-free bundle.
- Reusable composite GitHub Action (`uses: benneberg/gitinfographics@v1`).
- Golden-file determinism tests and SVG security regression tests.
- Consumer smoke test that installs the packed tarballs into an empty project.

### Changed
- The studio, CLI and npm packages now share one engine (previously three diverging copies).
- The generated GitHub Action workflow now runs the published CLI and actually writes the SVGs.
- Web fonts are self-hosted instead of loaded from Google Fonts.
- Multi-tab sync is described as such (it does not sync between devices).

### Fixed
- Repo URLs and logo data are validated before being written into the SVG (a crafted `url` could inject script or event attributes into inlined output).
- Feature titles no longer split inside hyphenated names ("Multi-tab", "Zero-DOM").
- Prose such as "from the" is no longer detected as a Docker base image.
- Markdown links and code in table cells are cleaned; raw layout HTML is stripped.
- Building a spec no longer mutates the parsed document.
- The studio no longer unregisters service workers or deletes caches of other apps on the same origin.
- Web manifest paths work under a sub-path such as `/gitinfographics/`.
- `window.confirm` / `alert` replaced by in-app dialogs.
