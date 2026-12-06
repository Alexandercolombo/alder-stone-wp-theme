(function (wp) {
	'use strict';

	const el = wp.element.createElement;
	const Fragment = wp.element.Fragment;
	const registerBlockType = wp.blocks.registerBlockType;
	const InspectorControls = wp.blockEditor.InspectorControls;
	const useBlockProps = wp.blockEditor.useBlockProps;
	const PanelBody = wp.components.PanelBody;
	const TextControl = wp.components.TextControl;
	const SelectControl = wp.components.SelectControl;
	const ServerSideRender = wp.serverSideRender;

	registerBlockType('alder-stone/scope-estimator', {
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
						{ title: 'Scope Estimator Settings', initialOpen: true },
						el(TextControl, {
							label: 'Section Heading',
							value: attributes.heading || '',
							onChange: function (value) { setAttributes({ heading: value }); },
						}),
						el(SelectControl, {
							label: 'Default Building Sector',
							value: attributes.defaultTypology || 'Commercial Office',
							options: [
								{ label: 'Commercial Office', value: 'Commercial Office' },
								{ label: 'Adaptive Reuse', value: 'Adaptive Reuse' },
								{ label: 'Civic & Medical', value: 'Civic & Medical' },
								{ label: 'Light Industrial', value: 'Light Industrial' },
							],
							onChange: function (value) { setAttributes({ defaultTypology: value }); },
						})
					)
				),
				el(
					'div',
					blockProps,
					el(ServerSideRender, {
						block: 'alder-stone/scope-estimator',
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
