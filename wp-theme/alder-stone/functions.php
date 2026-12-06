<?php
/**
 * Alder & Stone Block Theme Functions
 *
 * Registers the as_project custom post type, as_sector taxonomy,
 * native Gutenberg custom blocks, block-level conditional motion scripts,
 * and legacy page-builder bloat cleanup.
 *
 * @package AlderStone
 */

declare(strict_types=1);

namespace AlderStone\Theme;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const THEME_VERSION = '1.0.0';

/**
 * Configure block theme supports and editor styles.
 */
function setup_theme(): void {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'editor-styles' );
	add_editor_style(
		array(
			'style.css',
			'assets/css/blocks.css',
		)
	);

	// Remove core remote patterns to keep the inserter focused on project blocks.
	remove_theme_support( 'core-block-patterns' );
}
add_action( 'after_setup_theme', __NAMESPACE__ . '\\setup_theme' );

/**
 * Strip unnecessary legacy WordPress front-end bloat (emoji scripts, oEmbed discovery).
 */
function strip_legacy_bloat(): void {
	remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
	remove_action( 'wp_print_styles', 'print_emoji_styles' );
	remove_action( 'admin_print_scripts', 'print_emoji_detection_script' );
	remove_action( 'admin_print_styles', 'print_emoji_styles' );
	remove_action( 'wp_head', 'wp_oembed_add_discovery_links' );
	remove_action( 'wp_head', 'wp_oembed_add_host_js' );
	remove_action( 'wp_head', 'wp_generator' );
	remove_action( 'wp_head', 'wlwmanifest_link' );
	remove_action( 'wp_head', 'rsd_link' );
}
add_action( 'init', __NAMESPACE__ . '\\strip_legacy_bloat' );

/**
 * Register clean fallback handlers for legacy WPBakery shortcodes during content migration.
 * Prevents raw bracketed shortcodes from rendering if archived posts are still being converted.
 */
function register_legacy_shortcode_fallbacks(): void {
	$legacy_tags = array(
		'vc_row',
		'vc_row_inner',
		'vc_column',
		'vc_column_inner',
		'vc_column_text',
	);

	foreach ( $legacy_tags as $tag ) {
		if ( ! shortcode_exists( $tag ) ) {
			add_shortcode(
				$tag,
				static function ( $atts = array(), ?string $content = null ): string {
					if ( null === $content || '' === trim( $content ) ) {
						return '';
					}

					return do_shortcode( shortcode_unautop( $content ) );
				}
			);
		}
	}
}
add_action( 'init', __NAMESPACE__ . '\\register_legacy_shortcode_fallbacks', 20 );

/**
 * Register the Commercial Project custom post type and Sector taxonomy.
 */
function register_content_types(): void {
	register_post_type(
		'as_project',
		array(
			'labels'       => array(
				'name'          => __( 'Projects', 'alder-stone' ),
				'singular_name' => __( 'Project', 'alder-stone' ),
				'add_new_item'  => __( 'Add Commercial Project', 'alder-stone' ),
				'edit_item'     => __( 'Edit Project', 'alder-stone' ),
				'view_item'     => __( 'View Project', 'alder-stone' ),
				'search_items'  => __( 'Search Projects', 'alder-stone' ),
				'not_found'     => __( 'No projects found.', 'alder-stone' ),
			),
			'public'       => true,
			'has_archive'  => true,
			'show_in_rest' => true,
			'menu_icon'    => 'dashicons-building',
			'rewrite'      => array(
				'slug'       => 'projects',
				'with_front' => false,
			),
			'supports'     => array(
				'title',
				'editor',
				'thumbnail',
				'excerpt',
				'custom-fields',
				'revisions',
			),
			'template'     => array(
				array( 'alder-stone/project-spec-ledger' ),
				array(
					'core/paragraph',
					array(
						'placeholder' => __( 'Document the architectural brief, site constraints, and structural approach.', 'alder-stone' ),
					),
				),
				array( 'alder-stone/phase-timeline' ),
			),
		)
	);

	register_taxonomy(
		'as_sector',
		array( 'as_project' ),
		array(
			'labels'            => array(
				'name'          => __( 'Sectors', 'alder-stone' ),
				'singular_name' => __( 'Sector', 'alder-stone' ),
				'search_items'  => __( 'Search Sectors', 'alder-stone' ),
				'all_items'     => __( 'All Sectors', 'alder-stone' ),
				'edit_item'     => __( 'Edit Sector', 'alder-stone' ),
				'add_new_item'  => __( 'Add New Sector', 'alder-stone' ),
			),
			'public'            => true,
			'hierarchical'      => true,
			'show_in_rest'      => true,
			'show_admin_column' => true,
			'rewrite'           => array(
				'slug'       => 'sector',
				'with_front' => false,
			),
		)
	);

	$meta_keys = array(
		'_as_project_code',
		'_as_sqft',
		'_as_schedule',
		'_as_structural_system',
		'_as_delivery_method',
		'_as_location_region',
	);

	foreach ( $meta_keys as $meta_key ) {
		register_post_meta(
			'as_project',
			$meta_key,
			array(
				'show_in_rest'      => true,
				'single'            => true,
				'type'              => 'string',
				'default'           => '',
				'sanitize_callback' => 'sanitize_text_field',
				'auth_callback'     => static fn ( bool $allowed, string $key, int $post_id ): bool => current_user_can( 'edit_post', $post_id ),
			)
		);
	}
}
add_action( 'init', __NAMESPACE__ . '\\register_content_types' );

/**
 * Flush rewrite rules cleanly on theme activation so /projects/ and /sector/ routes resolve immediately.
 */
function activate_theme_rewrites(): void {
	register_content_types();
	flush_rewrite_rules();
}
add_action( 'after_switch_theme', __NAMESPACE__ . '\\activate_theme_rewrites' );

/**
 * Register native custom Gutenberg blocks from their block.json manifests.
 */
function register_custom_blocks(): void {
	$block_dirs = array(
		'project-spec-ledger',
		'phase-timeline',
		'sector-showcase',
		'scope-estimator',
	);

	foreach ( $block_dirs as $dir ) {
		$path = get_theme_file_path( 'blocks/' . $dir );
		if ( file_exists( $path . '/block.json' ) ) {
			register_block_type( $path );
		}
	}
}
add_action( 'init', __NAMESPACE__ . '\\register_custom_blocks' );

/**
 * Enqueue typography and block styles in both the front-end and the block editor canvas.
 */
function enqueue_shared_block_assets(): void {
	wp_enqueue_style(
		'alder-stone-fonts',
		'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Syne:wght@600;700;800&display=swap',
		array(),
		null
	);

	wp_enqueue_style(
		'alder-stone-blocks',
		get_theme_file_uri( 'assets/css/blocks.css' ),
		array( 'alder-stone-fonts' ),
		THEME_VERSION
	);
}
add_action( 'enqueue_block_assets', __NAMESPACE__ . '\\enqueue_shared_block_assets' );

/**
 * Enqueue front-end stylesheet and register conditional motion script.
 * Motion-bearing blocks call wp_enqueue_script( 'alder-stone-motion' ) inside their render.php.
 */
function register_frontend_assets(): void {
	wp_enqueue_style(
		'alder-stone-style',
		get_stylesheet_uri(),
		array( 'alder-stone-fonts' ),
		THEME_VERSION
	);

	wp_register_script(
		'alder-stone-motion',
		get_theme_file_uri( 'assets/js/motion.js' ),
		array(),
		THEME_VERSION,
		array(
			'in_footer' => true,
			'strategy'  => 'defer',
		)
	);
}
add_action( 'wp_enqueue_scripts', __NAMESPACE__ . '\\register_frontend_assets' );

/**
 * Dequeue legacy WPBakery front-end styles and scripts at high priority if a legacy plugin remains active.
 */
function dequeue_legacy_builder_assets(): void {
	wp_dequeue_style( 'js_composer_front' );
	wp_dequeue_script( 'wpb_composer_front_js' );
}
add_action( 'wp_enqueue_scripts', __NAMESPACE__ . '\\dequeue_legacy_builder_assets', 100 );
