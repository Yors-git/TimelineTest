import React, { useMemo, useCallback, useRef, useState } from 'react';
import assignLanes from '../../assignLanes';
import useMeasure from '../../hooks/useMeasure';
import {
	DAY_MS,
	parseDate,
	getRange,
	startOfMonth,
	addMonths
} from '../../utils/dateMath';

import Toolbar from './Toolbar';
import AxisSvg from './AxisSvg';
import BodySvg from './BodySvg';
import EditorPanel from './EditorPanel';

import './timeline.css';

export default function Timeline({
	items,
	onItemsChange,
	laneHeight = 36,
	minBarPx = 8,
	padDays = 3,
	minWidth = 600,
	showRange = true,
	contentPadding = 24,
	axisHeight = 44,
	selectedItem,
	onSelectItem,
	minZoom = 1,
	maxZoom = 32
}) {
	const [outerRef, { width: outerMeasured }] = useMeasure();
	const outerWidth = Math.max(outerMeasured, minWidth);

	const canvasRef = useRef(null);

	const lanes = useMemo(() => assignLanes(items), [items]);
	const bodyHeight = lanes.length * laneHeight;

	const { min, max } = useMemo(() => getRange(items), [items]);
	const baseStart = useMemo(
		() => new Date(+min - padDays * DAY_MS),
		[min, padDays]
	);
	const baseEnd = useMemo(
		() => new Date(+max + padDays * DAY_MS),
		[max, padDays]
	);
	const baseSpanDays = Math.max(1, Math.ceil((+baseEnd - +baseStart) / DAY_MS));

	const [zoom, setZoom] = useState(1);

	const overscrollPx = 96;
	const leftPad = contentPadding + overscrollPx;
	const rightPad = contentPadding + overscrollPx;

	const pxPerDay1x = (outerWidth - contentPadding * 2) / baseSpanDays;
	const pxPerDay = Math.max(0.001, pxPerDay1x * zoom);

	const canvasWidth = Math.max(
		Math.ceil(leftPad + baseSpanDays * pxPerDay + rightPad),
		outerWidth
	);

	const xFor = date => {
		const d = +(date instanceof Date ? date : parseDate(date));
		const days = Math.max(0, (d - +baseStart) / DAY_MS);
		return leftPad + days * pxPerDay;
	};
	const wFor = (start, end) => {
		const s = +(start instanceof Date ? start : parseDate(start));
		const e = +(end instanceof Date ? end : parseDate(end));
		const days = Math.max(0, (e - s) / DAY_MS);
		return Math.max(minBarPx, days * pxPerDay);
	};

	const gridWeekXs = useMemo(() => {
		const xs = [];
		for (let t = +baseStart; t <= +baseEnd; t += 7 * DAY_MS) {
			xs.push(leftPad + ((t - +baseStart) / DAY_MS) * pxPerDay);
		}
		return xs;
	}, [baseStart, baseEnd, pxPerDay, leftPad]);

	const monthMarks = useMemo(() => {
		const marks = [];
		const mStart = startOfMonth(baseStart);
		const mEndExclusive = addMonths(startOfMonth(baseEnd), 1);
		for (let m = mStart; +m < +mEndExclusive; m = addMonths(m, 1)) {
			const next = addMonths(m, 1);
			const tickX = leftPad + ((+m - +baseStart) / DAY_MS) * pxPerDay;

			const labelX = tickX + 4;

			const label = new Intl.DateTimeFormat('en', {
				month: 'short',
				year: 'numeric',
				timeZone: 'UTC'
			}).format(m);
			marks.push({ tickX, labelX, label });
		}
		return marks;
	}, [baseStart, baseEnd, pxPerDay, leftPad, rightPad, canvasWidth]);

	const getScrollLeft = () =>
		canvasRef.current ? canvasRef.current.scrollLeft : 0;
	const setScrollLeft = x => {
		if (!canvasRef.current) return;
		const viewport = canvasRef.current.clientWidth || outerWidth;
		const max = Math.max(0, canvasWidth - viewport);
		canvasRef.current.scrollLeft = Math.min(Math.max(0, x), max);
	};

	const daysAtScreenX = screenX => {
		const rect = canvasRef.current?.getBoundingClientRect();
		if (!rect) return 0;
		const viewportX = screenX - rect.left;
		return (getScrollLeft() + viewportX - leftPad) / pxPerDay;
	};

	const applyZoom = (screenX, factor) => {
		const newZoom = Math.min(maxZoom, Math.max(minZoom, zoom * factor));
		if (newZoom === zoom) return;

		const focusDays = daysAtScreenX(screenX);
		const newPxPerDay = Math.max(0.001, pxPerDay1x * newZoom);
		const rect = canvasRef.current?.getBoundingClientRect();
		const viewportX = rect ? screenX - rect.left : outerWidth / 2;
		const newScroll = focusDays * newPxPerDay - (viewportX - leftPad);

		setZoom(newZoom);
		requestAnimationFrame(() => setScrollLeft(newScroll));
	};

	const [lastMouseScreenX, setLastMouseScreenX] = useState(null);
	const selectedMidScreenX = useMemo(() => {
		if (!selectedItem || !canvasRef.current) return null;
		const rect = canvasRef.current.getBoundingClientRect();
		const midCanvasX =
			xFor(selectedItem.start) + wFor(selectedItem.start, selectedItem.end) / 2;
		return rect.left + (midCanvasX - getScrollLeft());
	}, [selectedItem, xFor, wFor, zoom]);

	const zoomIn = () =>
		applyZoom(
			selectedMidScreenX ?? lastMouseScreenX ?? window.innerWidth / 2,
			1.2
		);
	const zoomOut = () =>
		applyZoom(
			selectedMidScreenX ?? lastMouseScreenX ?? window.innerWidth / 2,
			1 / 1.2
		);
	const zoomReset = () => {
		setZoom(1);
		requestAnimationFrame(() => setScrollLeft(0));
	};

	const onWheel = useCallback(
		e => {
			if (!e.ctrlKey) return;
			e.preventDefault();
			applyZoom(e.clientX, Math.pow(1.0018, -e.deltaY));
		},
		[applyZoom]
	);

	const onMouseMove = useCallback(e => setLastMouseScreenX(e.clientX), []);
	const onMouseLeave = useCallback(() => setLastMouseScreenX(null), []);

	const viewportW = canvasRef.current?.clientWidth || outerWidth;
	const visStartDays = Math.max(0, (getScrollLeft() + 0 - leftPad) / pxPerDay);
	const visEndDays = Math.max(
		0,
		(getScrollLeft() + viewportW - leftPad) / pxPerDay
	);
	const visibleStart = new Date(+baseStart + visStartDays * DAY_MS);
	const visibleEnd = new Date(+baseStart + visEndDays * DAY_MS);

	const handleSelectItem = useCallback(
		it => onSelectItem?.(it),
		[onSelectItem]
	);
	const handleEditItem = useCallback(
		updated => {
			if (!onItemsChange) return;
			const next = items.map(it => (it.id === updated.id ? updated : it));
			onItemsChange(next);
		},
		[items, onItemsChange]
	);

	const showEditor = Boolean(selectedItem);

	return (
		<div
			ref={outerRef}
			className='timeline'
			tabIndex={0}
			onKeyDown={e => {
				const tag = e.target.tagName;
				const isInput =
					tag === 'INPUT' || tag === 'TEXTAREA' || e.target.isContentEditable;
				if (isInput) return;

				if (e.key === '+' || e.key === '=') {
					e.preventDefault();
					zoomIn();
				} else if (e.key === '-' || e.key === '_') {
					e.preventDefault();
					zoomOut();
				} else if (e.key === '0') {
					e.preventDefault();
					zoomReset();
				}
			}}
		>
			<Toolbar
				showRange={showRange}
				domainStart={visibleStart}
				domainEnd={visibleEnd}
				onZoomIn={zoomIn}
				onZoomOut={zoomOut}
				onReset={zoomReset}
			/>
			<div className='timeline__main'>
				<div
					ref={canvasRef}
					className='timeline__canvas'
					onWheel={onWheel}
					onMouseMove={onMouseMove}
					onMouseLeave={onMouseLeave}
				>
					<div
						className='timeline__strip'
						style={{ width: `${canvasWidth}px` }}
					>
						<AxisSvg
							canvasWidth={canvasWidth}
							axisHeight={axisHeight}
							monthMarks={monthMarks}
						/>
						<BodySvg
							canvasWidth={canvasWidth}
							bodyHeight={bodyHeight}
							laneHeight={laneHeight}
							lanes={lanes}
							gridWeekXs={gridWeekXs}
							monthMarks={monthMarks}
							xFor={xFor}
							wFor={wFor}
							pxPerDay={pxPerDay} // <-- Explicitly pass pxPerDay
							selectedItem={selectedItem} // <-- Explicitly pass selectedItem
							onSelectItem={handleSelectItem}
						/>
					</div>
				</div>

				{showEditor && (
					<EditorPanel
						selected={selectedItem}
						onChange={handleEditItem}
						onClose={() => onSelectItem?.(null)}
					/>
				)}
			</div>
		</div>
	);
}
