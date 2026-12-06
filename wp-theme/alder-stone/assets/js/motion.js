/**
 * Alder & Stone Subtle Architectural Motion Runtime
 *
 * Keeps content visible by default (never trapping elements at opacity: 0).
 * Uses IntersectionObserver + optional GSAP enhancement with exponential ease-out,
 * disables CSS transition before GSAP animates, and strictly honors prefers-reduced-motion.
 */
(function () {
	'use strict';

	const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

	function isReducedMotionPreferred() {
		if (document.documentElement.dataset.reducedMotion === 'true') {
			return true;
		}
		return Boolean(
			window.matchMedia && window.matchMedia(REDUCED_QUERY).matches
		);
	}

	function settleImmediately(nodes) {
		document.documentElement.classList.remove('as-motion-active');
		nodes.forEach(function (node) {
			node.classList.remove('is-entering');
			node.classList.add('is-settled');
			node.style.transform = '';
			node.style.transition = '';
			node.style.transitionDelay = '';
		});
	}

	function initArchitecturalMotion() {
		const revealNodes = Array.from(
			document.querySelectorAll('[data-as-reveal]')
		);

		if (revealNodes.length === 0) {
			return;
		}

		if (isReducedMotionPreferred()) {
			settleImmediately(revealNodes);
			return;
		}

		if (!('IntersectionObserver' in window)) {
			settleImmediately(revealNodes);
			return;
		}

		document.documentElement.classList.add('as-motion-active');

		const useGsap =
			typeof window.gsap !== 'undefined' &&
			typeof window.gsap.fromTo === 'function';

		const settleNode = function (node, staggerIndex) {
			const delaySec = Math.min(staggerIndex * 0.055, 0.22);
			if (useGsap) {
				node.style.transition = 'none';
				window.gsap.fromTo(
					node,
					{ y: 14 },
					{
						y: 0,
						duration: 0.7,
						delay: delaySec,
						ease: 'expo.out',
						clearProps: 'transform,transition',
						onComplete: function () {
							node.classList.remove('is-entering');
							node.classList.add('is-settled');
						},
					}
				);
			} else {
				node.style.transitionDelay = delaySec.toFixed(3) + 's';
				requestAnimationFrame(function () {
					node.classList.remove('is-entering');
					node.classList.add('is-settled');
				});
			}
		};

		const observer = new IntersectionObserver(
			function (entries) {
				let batchIndex = 0;
				entries.forEach(function (entry) {
					if (!entry.isIntersecting) {
						return;
					}
					settleNode(entry.target, batchIndex);
					batchIndex += 1;
					observer.unobserve(entry.target);
				});
			},
			{
				rootMargin: '0px 0px -6% 0px',
				threshold: 0.08,
			}
		);

		revealNodes.forEach(function (node) {
			const rect = node.getBoundingClientRect();
			if (rect.top > window.innerHeight * 0.95) {
				node.classList.add('is-entering');
				observer.observe(node);
			} else {
				node.classList.add('is-settled');
			}
		});

		if (window.matchMedia) {
			const media = window.matchMedia(REDUCED_QUERY);
			const onPreferenceChange = function (event) {
				if (event.matches) {
					observer.disconnect();
					settleImmediately(revealNodes);
				}
			};
			if (typeof media.addEventListener === 'function') {
				media.addEventListener('change', onPreferenceChange);
			}
		}
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initArchitecturalMotion);
	} else {
		initArchitecturalMotion();
	}
})();
