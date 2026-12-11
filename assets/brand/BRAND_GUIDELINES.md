# OpenMicBot — brand identity and design system v1.0

**Status:** adopted brand for documentation, repository artwork and offline reference software. Initial graphic concept was a dark industrial panel, speaker, microscope-style target reticle, linear stage and microphone; the distributable assets here are independently reproducible SVG vectors, not opaque raster-only art.

## Identity

**Name:** OpenMicBot — capitalize exactly this way.  
**Descriptor:** Open-source robotic microphone positioning.  
**Personality:** precise, technically credible, open and approachable; studio technology rather than gaming RGB or heavy machinery.  
**Idea:** speaker cabinet + microphone on a slide + mint-green target reticle. The reticle indicates **positioning**, not verified actual machine alignment.

## Logo family

| Usage | File | Minimum recommendation |
|---|---|---|
| Primary wordmark on dark surfaces | [logo-primary.svg](logo-primary.svg) | 240 px wide |
| Wordmark on light background | [logo-light.svg](logo-light.svg) | 240 px wide |
| Standalone icon, app/sidebar/avatar | [logo-symbol.svg](logo-symbol.svg) | 36 px square |
| Monochrome printing/laser marking | [logo-symbol-mono.svg](logo-symbol-mono.svg) | 36 px |
| Browser tab/favicon | [favicon.svg](favicon.svg) | Standard SVG favicon |
| Repository header | [github-banner.svg](github-banner.svg) | 1280 × 320 viewBox |

The master logo symbol can be used without the text for app icons and toolbars. Do not recolor the mint precision reticle, stretch aspect ratios, add uncontrolled glows or add any "safe for motors" indication to the mark.

**Clear space:** 25% of the symbol width on all sides. Use the horizontal wordmark for headers, the icon for square contexts. Do not use the generated inspiration art as a mechanically accurate CAD drawing.

## Color tokens

| Token | HEX | Use |
|---|---|---|
| Midnight | `#0E1720` | Main background |
| Slate | `#223543` | Cards/panels |
| Slate Elevated | `#30495B` | Controls and overlays |
| Aqua Mint | `#69D5B9` | Active controls, selected targets, positive state |
| Signal Blue | `#78C7FF` | Navigation and linked/help text |
| Warm Copper | `#F2B35D` | Cable/geometry warnings and secondary technical emphasis |
| Mist | `#EEF6FA` | Primary text |
| Muted | `#B7C8D1` | Secondary labels |
| Border | `#47687D` | Panel outlines |
| Danger | `#FFB4A5` | Errors (always paired with text) |
| Focus | `#FFDB91` | Visible keyboard focus |

**Contrast:** test each actual foreground/background pairing. Tokens are intentional and aesthetic, but they are not a blanket WCAG certification. Never encode a collision or motor safety status with color alone.

## Typography

- **Primary:** Inter where installed; default to system UI fonts rather than downloading a remote file. Headings bold, tight tracking, clear number hierarchies.
- **Technical:** JetBrains Mono where installed, then SFMono/Menlo/monospace. Use for X, Y, Z, A, millimeter readings and code/configuration.
- **Tone:** concise, helpful, precise. Avoid implying motion is safe merely because a visual collision preview is green.
- **Spacing:** 4 px base scale; 8/12/18 px radii; interactive controls generally at least 44 px high where layout permits.

## UI components and behavior

Shared stylesheet: [`../../software/brand.css`](../../software/brand.css).  
Machine-specific UIs must add the app header, local favicon and the shared tokens, then use their own per-page layout CSS. The header should visually communicate **offline preview / hardware disabled** if this is a concept-only app.

Recommended patterns: clear labels and units, inline validation, keyboard focus rings, collapsible advanced settings, contrast-safe status text, responsive panels, explicit action names. Avoid neon gradients or excessive shadows on data-intensive screens.

## GitHub and related materials

Place `github-banner.svg` at the very top of the repository README and use relative links to vector assets. README, docs and GitHub issue descriptions use the exact project name and concise descriptor. GitHub's repository avatar/social-preview asset must be set manually in repository settings when desired; this integration does not automatically change repository-level account imagery.

## Distribution & source artwork

SVGs contain editable paths and text; their rendering may slightly vary with installed fonts. The vector artwork is the **maintained source of truth**, with palette and guidelines in `tokens.json`. The external original raster imageboard remains concept inspiration, not a fully traceable editable logo source. No font files are included or distributed.

## QA checklist

- [x] Symbol, wordmark, light variant, monochrome variant, repo banner and SVG favicon provided.
- [x] Shared CSS tokens for offline app pages.
- [x] README and GitHub branding assets connected.
- [ ] Physical browser screenshot QA on Safari/Catalina, Chromium and Firefox.
- [ ] Independent WCAG screen-reader review.
- [ ] Optional GitHub repository avatar/social preview set in GitHub settings.
