<?php
/**
 * Server-side render callback for the Construction Phase Timeline block.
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
	: __( 'Four-Stage Delivery Discipline', 'alder-stone' );

$phases = isset( $attributes['phases'] ) && is_array( $attributes['phases'] )
	? $attributes['phases']
	: array();

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'as-phase-timeline',
	)
);
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<h2 class="wp-block-heading"><?php echo esc_html( $heading ); ?></h2>
	<ol class="as-phase-timeline__grid">
		<?php foreach ( $phases as $phase ) : ?>
			<?php
			if ( ! is_array( $phase ) ) {
				continue;
			}
			$code     = isset( $phase['code'] ) ? (string) $phase['code'] : '';
			$title    = isset( $phase['title'] ) ? (string) $phase['title'] : '';
			$duration = isset( $phase['duration'] ) ? (string) $phase['duration'] : '';
			$summary  = isset( $phase['summary'] ) ? (string) $phase['summary'] : '';
			$gate     = isset( $phase['gate'] ) ? (string) $phase['gate'] : '';
			?>
			<li class="as-phase-timeline__step" data-as-reveal="true">
				<h3 class="as-phase-timeline__heading"><span class="as-phase-timeline__index"><?php echo esc_html( $code ); ?></span> <?php echo esc_html( $title ); ?></h3>
				<div class="as-mono-meta"><?php echo esc_html( $duration ); ?></div>
				<p class="as-phase-timeline__summary"><?php echo wp_kses_post( $summary ); ?></p>
				<div class="as-phase-timeline__meta"><?php echo esc_html( $gate ); ?></div>
			</li>
		<?php endforeach; ?>
	</ol>
</section>
