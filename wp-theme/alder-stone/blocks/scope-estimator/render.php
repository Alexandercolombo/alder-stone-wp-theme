<?php
/**
 * Server-side render callback for the Commercial Scope Estimator block.
 *
 * Outputs a non-contact architectural scoping matrix and trade checklist.
 *
 * @package AlderStone
 * @var array<string, mixed> $attributes Block attributes.
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

wp_enqueue_script( 'alder-stone-motion' );

$heading = isset( $attributes['heading'] ) && is_string( $attributes['heading'] )
	? $attributes['heading']
	: __( 'Scope a Commercial Project', 'alder-stone' );

$default_typology = isset( $attributes['defaultTypology'] ) && is_string( $attributes['defaultTypology'] )
	? $attributes['defaultTypology']
	: __( 'Commercial Office', 'alder-stone' );

$deliverables = array(
	__( 'Site feasibility & geotechnical soils verification', 'alder-stone' ),
	__( 'Open-book trade package bid leveling (Divisions 03 through 26)', 'alder-stone' ),
	__( 'BIM clash coordination & structural steel shop drawing review', 'alder-stone' ),
	__( 'Critical-path schedule with municipal inspection hold points', 'alder-stone' ),
);

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class'          => 'as-scope-estimator',
		'data-as-reveal' => 'true',
		'data-typology'  => $default_typology,
	)
);
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<h2 class="wp-block-heading"><?php echo esc_html( $heading ); ?></h2>
	<div class="as-scope-estimator__grid">
		<div>
			<p><?php echo esc_html__( 'Benchmark typology, structural system, and gross area to preview indicative pre-construction milestones and trade packages.', 'alder-stone' ); ?></p>
			<p class="as-mono-meta"><?php echo esc_html( sprintf( __( 'Default Program: %s', 'alder-stone' ), $default_typology ) ); ?></p>
		</div>
		<ul>
			<?php foreach ( $deliverables as $item ) : ?>
				<li><?php echo esc_html( $item ); ?></li>
			<?php endforeach; ?>
		</ul>
	</div>
</section>
