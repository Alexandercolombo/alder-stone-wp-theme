(function (wp) {
	'use strict';

	const el = wp.element.createElement;
	const Fragment = wp.element.Fragment;
	const registerBlockType = wp.blocks.registerBlockType;
	const InspectorControls = wp.blockEditor.InspectorControls;
	const useBlockProps = wp.blockEditor.useBlockProps;
	const PanelBody = wp.components.PanelBody;
	const TextControl = wp.components.TextControl;
	const RangeControl = wp.components.RangeControl;
	const ServerSideRender = wp.serverSideRender;

	registerBlockType('alder-stone/sector-showcase', {
		edit: function (props) {
			const attributes = props.attributes;
			const setAttributes = props.setAttributes;
			const blockProps = useBlockProps();

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: 'Portfolio Showcase Settings', initialOpen: true },
						el(TextControl, {
							label: 'Section Heading',
							value: attributes.heading || '',
							onChange: function (value) { setAttributes({ heading: value }); },
						}),
						el(RangeControl, {
							label: 'Projects to Display',
							value: attributes.postsPerPage || 4,
							min: 1,
							max: 12,
							onChange: function (value) { setAttributes({ postsPerPage: value }); },
						})
					)
				),
				el(
					'div',
					blockProps,
					el(ServerSideRender, {
						block: 'alder-stone/sector-showcase',
						attributes: attributes,
					})
				)
			);
		},
		save: function () {
			return null;
		},
	});
})(window.wp);
