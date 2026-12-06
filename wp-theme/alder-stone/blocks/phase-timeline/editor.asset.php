<?php
/**
 * Script dependency manifest for Construction Phase Timeline editor script.
 *
 * @package AlderStone
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

return array(
	'dependencies' => array(
		'wp-blocks',
		'wp-element',
		'wp-block-editor',
		'wp-components',
		'wp-server-side-render',
	),
	'version'      => '1.0.0',
);
