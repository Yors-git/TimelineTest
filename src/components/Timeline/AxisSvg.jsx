import React from 'react';

export default function AxisSvg({ canvasWidth, axisHeight, monthMarks }) {
	return (
		<svg
			className='timeline__axis-svg'
			width={canvasWidth}
			height={axisHeight}
			viewBox={`0 0 ${canvasWidth} ${axisHeight}`}
			preserveAspectRatio='none'
		>
			<rect
				className='timeline__axis-bg'
				x='0'
				y='0'
				width={canvasWidth}
				height={axisHeight}
			/>
			<line
				className='timeline__axis-border'
				x1='0'
				y1={axisHeight - 0.5}
				x2={canvasWidth}
				y2={axisHeight - 0.5}
			/>
			{monthMarks.map((m, i) => (
				<g key={i}>
					<line
						className='timeline__axis-tick'
						x1={m.tickX}
						y1={axisHeight - 10}
						x2={m.tickX}
						y2={axisHeight}
					/>
					<text
						className='timeline__axis-label'
						x={m.labelX}
						y={axisHeight - 14}
						textAnchor='start'
					>
						{m.label}
					</text>
				</g>
			))}
		</svg>
	);
}
