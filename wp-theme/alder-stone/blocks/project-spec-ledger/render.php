<?php
/**
 * Server-side render callback for the Project Spec Ledger block.
 *
 * Resolution order: explicit block attribute -> as_project post meta -> taxonomy -> fallback.
 *
 * @package AlderStone
 * @var array<string, mixed> $attributes Block attributes.
 * @var string               $content    Block inner content.
 * @var WP_Block             $block      Block instance.
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

wp_enqueue_script( 'alder-stone-motion' );

$post_id = isset( $block->context['postId'] ) ? (int) $block->context['postId'] : (int) get_the_ID();

$meta_or_attr = static function ( string $meta_key, string $attr_key, string $fallback ) use ( $post_id, $attributes ): string {
	if ( isset( $attributes[ $attr_key ] ) && is_string( $attributes[ $attr_key ] ) && '' !== trim( $attributes[ $attr_key ] ) ) {
		return trim( $attributes[ $attr_key ] );
	}
	if ( $post_id > 0 ) {
		$meta_value = get_post_meta( $post_id, $meta_key, true );
		if ( is_string( $meta_value ) && '' !== trim( $meta_value ) ) {
			return trim( $meta_value );
		}
	}
	return $fallback;
};

$sector_value = isset( $attributes['sector'] ) && is_string( $attributes['sector'] ) ? trim( $attributes['sector'] ) : '';
if ( '' === $sector_value && $post_id > 0 ) {
	$terms = get_the_terms( $post_id, 'as_sector' );
	if ( is_array( $terms ) && ! empty( $terms ) && isset( $terms[0]->name ) ) {
		$sector_value = (string) $terms[0]->name;
	}
}
if ( '' === $sector_value ) {
	$sector_value = __( 'Unassigned', 'alder-stone' );
}

$ledger_title = isset( $attributes['ledgerTitle'] ) && is_string( $attributes['ledgerTitle'] ) && '' !== trim( $attributes['ledgerTitle'] )
	? trim( $attributes['ledgerTitle'] )
	: __( 'Project Specification Ledger', 'alder-stone' );

$pending           = __( 'TBD', 'alder-stone' );
$project_code      = $meta_or_attr( '_as_project_code', 'projectCode', $pending );
$square_footage    = $meta_or_attr( '_as_sqft', 'squareFootage', $pending );
$schedule          = $meta_or_attr( '_as_schedule', 'schedule', $pending );
$structural_system = $meta_or_attr( '_as_structural_system', 'structuralSystem', $pending );
$delivery_method   = $meta_or_attr( '_as_delivery_method', 'deliveryMethod', $pending );
$location_region   = $meta_or_attr( '_as_location_region', 'locationRegion', $pending );

$cells = array(
	array(
		'label' => __( 'Sector', 'alder-stone' ),
		'value' => $sector_value,
	),
	array(
		'label' => __( 'Gross Area', 'alder-stone' ),
		'value' => $square_footage,
	),
	array(
		'label' => __( 'Schedule Duration', 'alder-stone' ),
		'value' => $schedule,
	),
	array(
		'label' => __( 'Structural System', 'alder-stone' ),
		'value' => $structural_system,
	),
	array(
		'label' => __( 'Delivery Model', 'alder-stone' ),
		'value' => $delivery_method,
	),
	array(
		'label' => __( 'Region', 'alder-stone' ),
		'value' => $location_region,
	),
);

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class'          => 'as-spec-ledger',
		'data-as-reveal' => 'true',
	)
);
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<div class="as-spec-ledger__header">
		<h2 class="as-spec-ledger__title"><?php echo esc_html( $ledger_title ); ?></h2>
		<span class="as-spec-ledger__code"><?php echo esc_html( $project_code ); ?></span>
	</div>
	<dl class="as-spec-ledger__grid">
		<?php foreach ( $cells as $cell ) : ?>
			<div class="as-spec-ledger__cell">
				<dt class="as-spec-ledger__label"><?php echo esc_html( $cell['label'] ); ?></dt>
				<dd class="as-spec-ledger__value"><?php echo esc_html( $cell['value'] ); ?></dd>
			</div>
		<?php endforeach; ?>
	</dl>
</section>
