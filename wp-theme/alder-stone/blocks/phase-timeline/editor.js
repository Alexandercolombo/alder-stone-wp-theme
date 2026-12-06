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

	registerBlockType('alder-stone/phase-timeline', {
		edit: function (props) {
			const attributes = props.attributes;
			const setAttributes = props.setAttributes;
			const blockProps = useBlockProps();
			const phases = Array.isArray(attributes.phases) ? attributes.phases : [];

			function updatePhaseField(index, field, value) {
				const next = phases.map(function (item, idx) {
					if (idx !== index) return item;
					return Object.assign({}, item, { [field]: value });
				});
				setAttributes({ phases: next });
			}

			return el(
				Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: 'Timeline Heading & Stages', initialOpen: true },
						el(TextControl, {
							label: 'Section Heading',
							value: attributes.heading || '',
							onChange: function (value) { setAttributes({ heading: value }); },
						}),
						phases.map(function (phase, idx) {
							return el(
								PanelBody,
								{
									key: phase.code || String(idx),
									title: (phase.code || String(idx + 1)) + ' ' + (phase.title || 'Stage'),
									initialOpen: idx === 0,
								},
								el(TextControl, {
									label: 'Stage Title',
									value: phase.title || '',
									onChange: function (value) { updatePhaseField(idx, 'title', value); },
								}),
								el(TextControl, {
									label: 'Window',
									value: phase.duration || '',
									onChange: function (value) { updatePhaseField(idx, 'duration', value); },
								}),
								el(TextControl, {
									label: 'Milestone Gate',
									value: phase.gate || '',
									onChange: function (value) { updatePhaseField(idx, 'gate', value); },
								})
							);
						})
					)
				),
				el(
					'div',
					blockProps,
					el(ServerSideRender, {
						block: 'alder-stone/phase-timeline',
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
