import React from 'react';
import { makeClipId } from '../../utils/dateMath';

export default function BodySvg({
	canvasWidth,
	bodyHeight,
	laneHeight,
	lanes,
	gridWeekXs,
	monthMarks,
	xFor,
	wFor,
	pxPerDay,
	selectedItem,
	onSelectItem
}) {
	return (
		<svg
			className='timeline__body-svg'
			width={canvasWidth}
			height={bodyHeight}
			viewBox={`0 0 ${canvasWidth} ${bodyHeight}`}
			preserveAspectRatio='none'
		>
			{gridWeekXs.map((x, i) => (
				<line
					key={`w-${i}`}
					className='timeline__grid-line'
					x1={x}
					y1={0}
					x2={x}
					y2={bodyHeight}
				/>
			))}
			{monthMarks.map((m, i) => (
				<line
					key={`m-${i}`}
					className='timeline__grid-line timeline__grid-line--month'
					x1={m.tickX}
					y1={0}
					x2={m.tickX}
					y2={bodyHeight}
				/>
			))}

			{lanes.map((lane, laneIdx) => {
				const yTop = laneIdx * laneHeight;
				return (
					<g key={laneIdx} className='timeline__lane-group'>
						<line
							className='timeline__lane-divider'
							x1={0}
							y1={yTop + laneHeight}
							x2={canvasWidth}
							y2={yTop + laneHeight}
						/>
						{lane.map(it => {
							const x = xFor(it.start);
							const w = wFor(it.start, it.end);
							const y = yTop + (laneHeight - 24) / 2;
							const clipId = makeClipId(it);
							return (
								<g
									key={String(it.id ?? `${it.name}-${it.start}-${it.end}`)}
									className='timeline__item-group'
									role='button'
									tabIndex={0}
									onClick={() => onSelectItem?.(it)}
								>
									<rect
										className='timeline__item-rect'
										x={x}
										y={y}
										width={w}
										height={24}
										rx={6}
										ry={6}
									/>
									<title>{`${it.name} (${it.start} → ${it.end})`}</title>
									<clipPath id={clipId}>
										<rect
											x={x + 6}
											y={y}
											width={Math.max(0, w - 12)}
											height={24}
											rx={6}
											ry={6}
										/>
									</clipPath>
									<text
										className='timeline__item-text'
										x={x + 8}
										y={y + 16}
										clipPath={`url(#${clipId})`}
									>
										{it.name}
									</text>
								</g>
							);
						})}
					</g>
				);
			})}
		</svg>
	);
}
