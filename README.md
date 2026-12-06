# Alder & Stone Builders: WordPress Block Theme Concept Specimen

Concept build for a fictional Southwest commercial construction and design-build firm ("Alder & Stone Builders"). This repository demonstrates custom WordPress 6.6+ Full Site Editing (FSE) architecture, native Gutenberg custom blocks with zero-build `editor.js` controls, locked `theme.json` v3 design tokens, block-level conditional script loading, and reduced-motion-safe architectural reveals without WPBakery or third-party page-builder bloat.

## Repository Layout

- `wp-theme/alder-stone/`: Installable WordPress Block Theme (`style.css`, `theme.json`, `functions.php`, `templates/index.html`, `templates/front-page.html`, `templates/single-as_project.html`, `parts/header.html`, `parts/footer.html`, 4 dynamic server-rendered blocks with `editor.js` + `editor.asset.php`, conditional motion script).
- `preview/index.html`: Self-contained interactive static preview with a top mode bar switching between **Live Site View** (working sector filter, accessible modal project spec drawer, interactive phase timeline, non-contact scope estimator, reduced-motion toggle) and **Inside Gutenberg Editor** (simulated editor walkthrough with live block inspector and serialized block markup preview).
- `slides/slide-1.html`, `slides/slide-2.html`, `slides/slide-3.html`: Three `1600x1200` Upwork gallery showcase slides with `72px` safe padding.
- `tests/verify.mjs`: Zero-dependency Node.js verification suite validating theme JSON schema, FSE template requirements, block editor scripts, PHP security hygiene, accessibility rules, HTML balance, and Upwork copy compliance.
- `UPWORK-COPY.md`: Ready-to-paste Upwork portfolio title, role, description (under 580 characters), and 5 Upwork skills.

## WordPress Theme Engineering Highlights

1. **Zero Page-Builder Lock-In (`theme.json` v3 + Native Blocks)**
   - Ships required `templates/index.html` alongside `front-page.html` and `single-as_project.html` for full WordPress 6.6+ FSE compatibility.
   - Registers the `as_project` Custom Post Type and `as_sector` taxonomy with `show_in_rest => true`, typed post meta fields (`_as_project_code`, `_as_sqft`, `_as_schedule`, `_as_structural_system`, `_as_delivery_method`, `_as_location_region`) with empty defaults and per-post `edit_post` authorization, plus `after_switch_theme` rewrite flushing.
   - Locks brand palette (`#F2F0EC`, `#FDFCFA`, `#151718`, `#B84A27`, `#D5D0C7`), fluid typography (`Syne`, `IBM Plex Sans`, `IBM Plex Mono`, `"defaultFontSizes": false`), and spacing scale (`"defaultSpacingSizes": false`) inside `theme.json` v3.
   - Includes safe migration fallback handlers for legacy `[vc_row]` and `[vc_column]` shortcodes (`do_shortcode( shortcode_unautop( $content ) )`) and priority-100 WPBakery asset dequeues.

2. **Four Server-Rendered Gutenberg Blocks (`apiVersion: 3`) with Zero-Build Editor Controls**
   - `alder-stone/project-spec-ledger`: Uses `usesContext: ["postId", "postType"]`, empty attribute defaults so explicit attribute -> post meta -> taxonomy -> fallback resolution works cleanly, and `InspectorControls` + `ServerSideRender`.
   - `alder-stone/phase-timeline`: Renders the four-stage delivery sequence (Pre-Construction, Permitting & Sitework, Structural & Envelope, Commissioning & Handover) with `wp_kses_post()` and `esc_html()`.
   - `alder-stone/sector-showcase`: Queries published `as_project` entries with `WP_Query`, escaped permalinks, and multibyte-safe `implode(' · ', array_filter(...))` metadata joins.
   - `alder-stone/scope-estimator`: Outputs a non-contact commercial scoping checklist and milestone benchmark block.

3. **Block-Level Conditional Motion & Reduced-Motion Safety**
   - `functions.php` registers `alder-stone-motion` on `wp_enqueue_scripts`, and each motion-bearing block's `render.php` calls `wp_enqueue_script( 'alder-stone-motion' )` so the script loads inside templates, parts, archives, and synced patterns only when needed.
   - `assets/js/motion.js` keeps content visible by default (never trapping elements at `opacity: 0`), disables CSS transitions before invoking optional `window.gsap.fromTo`, and strictly obeys `window.matchMedia('(prefers-reduced-motion: reduce)')`.

## Local Verification

Run the automated test suite from this directory:

```bash
node tests/verify.mjs
```
