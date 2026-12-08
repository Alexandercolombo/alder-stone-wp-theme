#!/usr/bin/env node
/**
 * Zero-dependency automated verification suite for the Alder & Stone
 * WordPress Block Theme Concept Specimen.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let passed = 0;
let failed = 0;

function check(name, condition, detail = '') {
	if (condition) {
		passed += 1;
		console.log(`PASS  ${name}`);
	} else {
		failed += 1;
		console.error(`FAIL  ${name}${detail ? ` -> ${detail}` : ''}`);
	}
}

function readText(relPath) {
	return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function exists(relPath) {
	return fs.existsSync(path.join(ROOT, relPath));
}

function collectFiles(dirRel, extFilter = null) {
	const results = [];
	const start = path.join(ROOT, dirRel);
	if (!fs.existsSync(start)) return results;
	function walk(current) {
		for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
			const full = path.join(current, entry.name);
			if (entry.isDirectory()) {
				walk(full);
			} else if (!extFilter || extFilter.includes(path.extname(entry.name))) {
				results.push(path.relative(ROOT, full));
			}
		}
	}
	walk(start);
	return results;
}

// 1. Validate theme.json v3 schema, locked tokens, and v3 override guards
const themeJsonPath = 'wp-theme/alder-stone/theme.json';
check('theme.json exists', exists(themeJsonPath));
let themeJson = null;
try {
	themeJson = JSON.parse(readText(themeJsonPath));
	check('theme.json parses as valid JSON', true);
} catch (err) {
	check('theme.json parses as valid JSON', false, err.message);
}

if (themeJson) {
	check('theme.json uses schema version 3', themeJson.version === 3);
	const paletteColors = (themeJson.settings?.color?.palette || []).map((c) => c.color.toUpperCase());
	check(
		'theme.json includes locked brand palette (#F2F0EC, #FDFCFA, #151718, #B84A27)',
		['#F2F0EC', '#FDFCFA', '#151718', '#B84A27'].every((hex) => paletteColors.includes(hex)),
		`Found: ${paletteColors.join(', ')}`
	);
	check('theme.json disables arbitrary custom colors', themeJson.settings?.color?.custom === false);
	check('theme.json disables core defaultFontSizes', themeJson.settings?.typography?.defaultFontSizes === false);
	check('theme.json disables core defaultSpacingSizes', themeJson.settings?.spacing?.defaultSpacingSizes === false);
}

// 2. Validate style.css WordPress header
const styleCss = readText('wp-theme/alder-stone/style.css');
check('style.css contains valid WordPress Theme Name', /Theme Name:\s*Alder & Stone/.test(styleCss));
check('style.css sets Text Domain: alder-stone', /Text Domain:\s*alder-stone/.test(styleCss));
check('style.css specifies Requires at least: 6.6', /Requires at least:\s*6\.6/.test(styleCss));
check('style.css specifies Requires PHP: 8.1', /Requires PHP:\s*8\.1/.test(styleCss));
check('style.css excludes invalid wp.org architecture tag', !/Tags:[^\n]*\barchitecture\b/i.test(styleCss));
check('style.css includes prefers-reduced-motion media query', /prefers-reduced-motion:\s*reduce/.test(styleCss));

// 3. Validate WordPress FSE block templates & template parts (including required index.html)
const requiredTemplates = [
	'wp-theme/alder-stone/templates/index.html',
	'wp-theme/alder-stone/templates/front-page.html',
	'wp-theme/alder-stone/templates/single-as_project.html',
	'wp-theme/alder-stone/parts/header.html',
	'wp-theme/alder-stone/parts/footer.html',
];
for (const tpl of requiredTemplates) {
	check(`Template exists: ${tpl}`, exists(tpl));
}

const frontPageTpl = readText('wp-theme/alder-stone/templates/front-page.html');
check('front-page.html hero cover uses dimRatio 100 for AAA contrast', /"dimRatio":100/.test(frontPageTpl) && /has-background-dim-100/.test(frontPageTpl));

const singleProjectTpl = readText('wp-theme/alder-stone/templates/single-as_project.html');
check(
	'single-as_project.html avoids duplicating CPT template blocks',
	!singleProjectTpl.includes('wp:alder-stone/project-spec-ledger') && !singleProjectTpl.includes('wp:alder-stone/phase-timeline')
);

// 4. Validate custom Gutenberg blocks (block.json + render.php + editor.js + editor.asset.php)
const blockJsonFiles = collectFiles('wp-theme/alder-stone/blocks', ['.json']);
check('At least 4 custom Gutenberg blocks registered', blockJsonFiles.length >= 4, `Found ${blockJsonFiles.length}`);
for (const bjRel of blockJsonFiles) {
	const data = JSON.parse(readText(bjRel));
	const dir = path.dirname(bjRel);
	const renderRel = path.join(dir, 'render.php');
	const editorJsRel = path.join(dir, 'editor.js');
	const editorAssetRel = path.join(dir, 'editor.asset.php');
	check(`${bjRel} uses apiVersion 3`, data.apiVersion === 3);
	check(`${bjRel} has alder-stone/ block namespace`, typeof data.name === 'string' && data.name.startsWith('alder-stone/'));
	check(`${bjRel} declares editorScript file:./editor.js`, data.editorScript === 'file:./editor.js');
	check(`${bjRel} has companion render.php`, exists(renderRel));
	check(`${bjRel} has companion editor.js`, exists(editorJsRel));
	check(`${bjRel} has companion editor.asset.php`, exists(editorAssetRel));
	if (exists(renderRel)) {
		const renderSrc = readText(renderRel);
		check(`${renderRel} enqueues alder-stone-motion on render`, /wp_enqueue_script\s*\(\s*'alder-stone-motion'\s*\)/.test(renderSrc));
	}
}

const ledgerBlockJson = JSON.parse(readText('wp-theme/alder-stone/blocks/project-spec-ledger/block.json'));
check(
	'project-spec-ledger declares usesContext postId & postType',
	Array.isArray(ledgerBlockJson.usesContext) &&
		ledgerBlockJson.usesContext.includes('postId') &&
		ledgerBlockJson.usesContext.includes('postType')
);
const ledgerDataAttrs = ['projectCode', 'sector', 'squareFootage', 'schedule', 'structuralSystem', 'deliveryMethod', 'locationRegion'];
check(
	'project-spec-ledger data attributes default to empty string so post meta resolves',
	ledgerDataAttrs.every((k) => ledgerBlockJson.attributes?.[k]?.default === '')
);

// 5. Validate PHP files for security, strict types, escaping, and zero WPBakery dependency
const phpFiles = collectFiles('wp-theme/alder-stone', ['.php']);
check('PHP files discovered', phpFiles.length >= 9, `Found ${phpFiles.length}`);

const superglobalRegex = /\$_(GET|POST|REQUEST|COOKIE|FILES|SERVER)\b/;
const wpbakeryDepRegex = /\b(vc_map|WPBakeryShortCode|vc_lean_map)\b/;
for (const phpRel of phpFiles) {
	const src = readText(phpRel);
	check(`${phpRel} declares strict_types=1`, /declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/.test(src));
	check(`${phpRel} checks ABSPATH guard`, /defined\s*\(\s*'ABSPATH'\s*\)/.test(src));
	check(`${phpRel} contains zero raw superglobals`, !superglobalRegex.test(src));
	check(`${phpRel} contains zero WPBakery plugin dependencies`, !wpbakeryDepRegex.test(src));
}

const functionsPhp = readText('wp-theme/alder-stone/functions.php');
check('functions.php registers as_project CPT with show_in_rest', /register_post_type\s*\(\s*'as_project'/.test(functionsPhp) && /'show_in_rest'\s*=>\s*true/.test(functionsPhp));
check('functions.php registers as_sector taxonomy', /register_taxonomy\s*\(\s*'as_sector'/.test(functionsPhp));
check('functions.php checks per-post edit_post capability in meta auth_callback', /current_user_can\s*\(\s*'edit_post'\s*,\s*\$post_id\s*\)/.test(functionsPhp));
check('functions.php flushes rewrite rules on after_switch_theme', /after_switch_theme/.test(functionsPhp) && /flush_rewrite_rules\s*\(\s*\)/.test(functionsPhp));
check('functions.php enqueues shared fonts/styles via enqueue_block_assets', /enqueue_block_assets/.test(functionsPhp));
check('functions.php registers alder-stone-motion via wp_register_script', /wp_register_script\s*\(\s*'alder-stone-motion'/.test(functionsPhp));
check('functions.php dequeues legacy WPBakery assets at priority 100', /add_action\s*\(\s*'wp_enqueue_scripts'[^;]+100\s*\)/.test(functionsPhp));
check('functions.php shortcode fallback uses shortcode_unautop', /shortcode_unautop\s*\(\s*\$content\s*\)/.test(functionsPhp));

const renderFiles = phpFiles.filter((f) => f.endsWith('render.php'));
for (const rRel of renderFiles) {
	const src = readText(rRel);
	check(`${rRel} escapes output with esc_html/esc_attr/wp_kses_post`, /esc_html|esc_attr|wp_kses_post/.test(src));
}

const showcaseRender = readText('wp-theme/alder-stone/blocks/sector-showcase/render.php');
check('sector-showcase/render.php joins meta safely with implode + array_filter', /implode\s*\(\s*' · '\s*,\s*array_filter/.test(showcaseRender));

// 6. Validate reduced-motion support in motion.js and preview/index.html
const motionJs = readText('wp-theme/alder-stone/assets/js/motion.js');
check('motion.js checks prefers-reduced-motion via matchMedia', /prefers-reduced-motion:\s*reduce/.test(motionJs) && /matchMedia/.test(motionJs));
check('motion.js disables CSS transition before optional gsap.fromTo', /node\.style\.transition\s*=\s*'none'/.test(motionJs) && /window\.gsap/.test(motionJs));

// 7. Validate HTML files (preview + 3 slides) for noindex, assets, tag balance, and slide bounds
const htmlFiles = [
	'preview/index.html',
	'slides/slide-1.html',
	'slides/slide-2.html',
	'slides/slide-3.html',
];

function checkHtmlBalance(relPath, content) {
	const cleaned = content
		.replace(/<script[\s\S]*?<\/script>/gi, '')
		.replace(/<style[\s\S]*?<\/style>/gi, '')
		.replace(/<!--[\s\S]*?-->/g, '');
	const tagsToTrack = ['html', 'head', 'body', 'main', 'section', 'header', 'footer', 'aside', 'div', 'table', 'ul', 'ol', 'fieldset'];
	for (const tag of tagsToTrack) {
		const openMatches = cleaned.match(new RegExp(`<${tag}(?:\\s|>|$)`, 'gi')) || [];
		const closeMatches = cleaned.match(new RegExp(`</${tag}>`, 'gi')) || [];
		if (openMatches.length !== closeMatches.length) {
			return `Unbalanced <${tag}>: ${openMatches.length} open vs ${closeMatches.length} close`;
		}
	}
	return null;
}

for (const htmlRel of htmlFiles) {
	check(`HTML file exists: ${htmlRel}`, exists(htmlRel));
	const html = readText(htmlRel);
	check(
		`${htmlRel} contains strict noindex robots meta`,
		/<meta\s+name="robots"\s+content="noindex,\s*nofollow,\s*noarchive,\s*nosnippet">/i.test(html)
	);
	const balanceError = checkHtmlBalance(htmlRel, html);
	check(`${htmlRel} has balanced core HTML tags`, balanceError === null, balanceError || '');

	const imgSrcs = [...html.matchAll(/src="(\.\/assets\/[^"]+)"/g)].map((m) => m[1]);
	for (const src of imgSrcs) {
		const resolved = path.resolve(ROOT, path.dirname(htmlRel), src);
		check(`${htmlRel} local image exists (${src})`, fs.existsSync(resolved));
	}
}

const previewHtml = readText('preview/index.html');
check('preview/index.html enforces global [hidden] display:none rule', /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/.test(previewHtml));
check('preview/index.html includes skip link and inert drawer handling', /class="skip-link"/.test(previewHtml) && /viewLive\.inert\s*=\s*true/.test(previewHtml));
check('preview/index.html implements prefers-reduced-motion CSS and JS', /prefers-reduced-motion:\s*reduce/.test(previewHtml) && /matchMedia/.test(previewHtml));
check('preview/index.html includes Live Site + Gutenberg Editor mode bar', /Live Site View/.test(previewHtml) && /Inside Gutenberg Editor/.test(previewHtml));
check('preview/index.html labels simulated editor walkthrough honestly', /Editor Walkthrough \(Simulated\)/.test(previewHtml));
check('preview/index.html uses accurate 193,900 SF featured total', /193,900 SF/.test(previewHtml) && !/1\.42M SF/.test(previewHtml));
check('preview/index.html uses flat hero scrim without linear-gradient', !/linear-gradient/.test(previewHtml));
check('preview/index.html includes honest concept footer disclaimer', /Concept build for a fictional commercial builder \(Alder &amp; Stone Builders\)/.test(previewHtml));

const slide1Html = readText('slides/slide-1.html');
check('slides/slide-1.html uses accurate 193,900 SF total', /193,900 SF/.test(slide1Html) && !/1\.42M SF/.test(slide1Html));
check('slides/slide-1.html uses flat hero scrim without linear-gradient', !/linear-gradient/.test(slide1Html));

for (const slideRel of ['slides/slide-1.html', 'slides/slide-2.html', 'slides/slide-3.html']) {
	const html = readText(slideRel);
	check(`${slideRel} locks 1600px x 1200px overflow:hidden canvas`, /width:\s*1600px;/.test(html) && /height:\s*1200px;/.test(html) && /overflow:\s*hidden;/.test(html));
	if (slideRel === 'slides/slide-1.html') {
		check(`${slideRel} uses full-bleed dark showcase framing`, /#0F1114/i.test(html) && /padding:\s*34px\s+44px\s+42px;/.test(html));
	} else {
		check(`${slideRel} enforces 72px safe padding`, /padding:\s*72px;/.test(html));
	}
}

// 8. Global copy & policy checks across all public-facing files
const copyFiles = [
	...htmlFiles,
	'README.md',
	'UPWORK-COPY.md',
	'wp-theme/alder-stone/style.css',
	...requiredTemplates,
	...phpFiles,
];

const forbiddenTerms = [
	/\bClaude\b/i,
	/\bCodex\b/i,
	/\bGemini\b/i,
	/\bOpenAI\b/i,
	/\bAnthropic\b/i,
	/\bChatGPT\b/i,
	/\bLLM\b/i,
	/\bAI-generated\b/i,
	/\bOdell\s+Contractors\b/i,
	/\bWordPress\s+6\.7\b/i,
	/\bWP\s+6\.7\b/i,
];

const contactLeakPatterns = [
	/mailto:/i,
	/tel:/i,
	/github\.com/i,
	/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
	/\b\(\d{3}\)\s*\d{3}-\d{4}\b/,
	/\b\d{3}-\d{3}-\d{4}\b/,
];

for (const rel of copyFiles) {
	const content = readText(rel);
	check(`${rel} contains zero em dashes`, !content.includes('\u2014'));

	const foundForbidden = forbiddenTerms.find((rx) => rx.test(content));
	check(`${rel} contains zero forbidden AI/brand/dated-WP terms`, !foundForbidden, foundForbidden ? String(foundForbidden) : '');

	const foundLeak = contactLeakPatterns.find((rx) => rx.test(content));
	check(`${rel} contains zero contact/external repo leaks`, !foundLeak, foundLeak ? String(foundLeak) : '');
}

// 9. Validate UPWORK-COPY.md character limits and 5 skills
const upworkCopy = readText('UPWORK-COPY.md');
const titleMatch = upworkCopy.match(/## Title[^\n]*\n+([^\n]+)/);
const descMatch = upworkCopy.match(/## Description[^\n]*\n+([^\n]+)/);
const skillMatches = [...upworkCopy.matchAll(/^\d+\.\s+(.+)$/gm)];

check('UPWORK-COPY.md Title <= 70 chars', Boolean(titleMatch && titleMatch[1].trim().length <= 70), titleMatch ? `Length: ${titleMatch[1].trim().length}` : 'Missing');
check('UPWORK-COPY.md Description <= 580 chars', Boolean(descMatch && descMatch[1].trim().length <= 580), descMatch ? `Length: ${descMatch[1].trim().length}` : 'Missing');
check('UPWORK-COPY.md lists exactly 5 Upwork skills', skillMatches.length === 5, `Found: ${skillMatches.length}`);

console.log('\n----------------------------------------');
console.log(`VERIFICATION SUMMARY: ${passed} passed, ${failed} failed`);
console.log('----------------------------------------');

if (failed > 0) {
	process.exit(1);
}
