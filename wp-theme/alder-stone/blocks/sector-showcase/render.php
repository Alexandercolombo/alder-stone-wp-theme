<?php
/**
 * Server-side render callback for the Commercial Sector Showcase block.
 *
 * @package AlderStone
 * @var array<string, mixed> $attributes Block attributes.
 */

declare(strict_types=1);

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

wp_enqueue_script( 'alder-stone-motion' );

$heading        = isset( $attributes['heading'] ) && is_string( $attributes['heading'] )
	? $attributes['heading']
	: __( 'Selected Commercial Portfolio', 'alder-stone' );
$posts_per_page = isset( $attributes['postsPerPage'] ) ? max( 1, min( 12, (int) $attributes['postsPerPage'] ) ) : 4;

$query = new WP_Query(
	array(
		'post_type'              => 'as_project',
		'posts_per_page'         => $posts_per_page,
		'post_status'            => 'publish',
		'no_found_rows'          => true,
		'update_post_meta_cache' => true,
		'update_post_term_cache' => true,
	)
);

$wrapper_attributes = get_block_wrapper_attributes(
	array(
		'class' => 'as-sector-showcase',
	)
);
?>
<section <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<h2 class="wp-block-heading"><?php echo esc_html( $heading ); ?></h2>
	<div class="as-sector-showcase__grid">
		<?php if ( $query->have_posts() ) : ?>
			<?php
			while ( $query->have_posts() ) :
				$query->the_post();
				$project_id = get_the_ID();
				$sqft       = trim( (string) get_post_meta( $project_id, '_as_sqft', true ) );
				$schedule   = trim( (string) get_post_meta( $project_id, '_as_schedule', true ) );
				$region     = trim( (string) get_post_meta( $project_id, '_as_location_region', true ) );
				$terms      = get_the_terms( $project_id, 'as_sector' );
				$sector     = ( is_array( $terms ) && ! empty( $terms ) ) ? trim( (string) $terms[0]->name ) : '';
				$meta_line  = implode( ' · ', array_filter( array( $sector, $region, $sqft, $schedule ), 'strlen' ) );
				?>
				<article class="as-project-card" data-as-reveal="true">
					<?php if ( has_post_thumbnail() ) : ?>
						<a class="as-project-card__media" href="<?php echo esc_url( get_permalink() ); ?>">
							<?php the_post_thumbnail( 'large', array( 'loading' => 'lazy' ) ); ?>
						</a>
					<?php endif; ?>
					<div class="as-project-card__body">
						<h3>
							<a href="<?php echo esc_url( get_permalink() ); ?>"><?php echo esc_html( get_the_title() ); ?></a>
						</h3>
						<?php if ( '' !== $meta_line ) : ?>
							<p class="as-mono-meta"><?php echo esc_html( $meta_line ); ?></p>
						<?php endif; ?>
					</div>
				</article>
			<?php endwhile; ?>
			<?php wp_reset_postdata(); ?>
		<?php else : ?>
			<p><?php echo esc_html__( 'Publish projects under the Commercial Projects post type to populate this showcase.', 'alder-stone' ); ?></p>
		<?php endif; ?>
	</div>
</section>
