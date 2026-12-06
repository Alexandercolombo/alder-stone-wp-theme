(function (wp) {
	'use strict';

	const el = wp.element.createElement;
	const Fragment = wp.element.Fragment;
	const registerBlockType = wp.blocks.registerBlockType;
	const InspectorControls = wp.blockEditor.InspectorControls;
	const useBlockProps = wp.blockEditor.useBlockProps;
	const PanelBody = wp.components.PanelBody;
	const TextControl = wp.components.TextControl;
	const ServerSideRender = wp.serverSideRender;

	registerBlockType('alder-stone/project-spec-ledger', {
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
						{ title: 'Project Ledger Specifications', initialOpen: true },
						el(TextControl, {
							label: 'Ledger Title',
							value: attributes.ledgerTitle || '',
							onChange: function (value) { setAttributes({ ledgerTitle: value }); },
						}),
						el(TextControl, {
							label: 'Project Code (leave empty to pull post meta)',
							value: attributes.projectCode || '',
							onChange: function (value) { setAttributes({ projectCode: value }); },
						}),
						el(TextControl, {
							label: 'Sector Override (leave empty to pull as_sector)',
							value: attributes.sector || '',
							onChange: function (value) { setAttributes({ sector: value }); },
						}),
						el(TextControl, {
							label: 'Gross Area',
							value: attributes.squareFootage || '',
							onChange: function (value) { setAttributes({ squareFootage: value }); },
						}),
						el(TextControl, {
							label: 'Schedule Duration',
							value: attributes.schedule || '',
							onChange: function (value) { setAttributes({ schedule: value }); },
						}),
						el(TextControl, {
							label: 'Structural System',
							value: attributes.structuralSystem || '',
							onChange: function (value) { setAttributes({ structuralSystem: value }); },
						}),
						el(TextControl, {
							label: 'Delivery Model',
							value: attributes.deliveryMethod || '',
							onChange: function (value) { setAttributes({ deliveryMethod: value }); },
						}),
						el(TextControl, {
							label: 'Region',
							value: attributes.locationRegion || '',
							onChange: function (value) { setAttributes({ locationRegion: value }); },
						})
					)
				),
				el(
					'div',
					blockProps,
					el(ServerSideRender, {
						block: 'alder-stone/project-spec-ledger',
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
