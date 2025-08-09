# Timeline Component

## Overview

This project implements a horizontal, lane-based timeline for visualizing items between start and end dates.
The layout is space-efficient — items are assigned to the fewest possible lanes using assignLanes so that non-overlapping events share the same lane.

## Additional features:
	•	Zoom in/out using mouse wheel (with Ctrl) or keyboard (+ / -).
	•	Zoom focuses on the selected item.
	•	Horizontal scroll to navigate through zoomed content.
	•	Selectable items — click to open an edit panel.
	•	Inline editing of name, start date, and end date.
	•	Monthly and weekly grid lines for better date context.
	•	Responsive sizing using ResizeObserver (useMeasure hook).


## How it works
	1.	Lane assignment
        The assignLanes function sorts items by start date and assigns them to the earliest lane that is free when the item starts.
	2.	Domain & zoom
        useTimelineDomain tracks the currently visible date range (domainStart / domainEnd) and exposes methods to zoom in/out and reset.
	3.	Positioning items
        Dates are converted to pixels using the current domain and container width, so zooming changes the scale without modifying the underlying data.
	4.	Rendering
      •	AxisSvg: Renders month ticks and labels.
      •	BodySvg: Draws lanes, grid lines, and event bars.
      •	EditorPanel: Shows a form to edit the selected item.

## Running locally
`npm install`

`npm start`

## Usage

```javascript 
import Timeline from './components/Timeline/Timeline';
import timelineItems from './timelineItems';

function App() {
  const [items, setItems] = useState(timelineItems);
  const [selectedItem, setSelectedItem] = useState(null);

  return (
    <Timeline
      items={items}
      onItemsChange={setItems}
      selectedItem={selectedItem}
      onSelectItem={setSelectedItem}
    />
  );
}
```

## Controls
	•	Zoom in/out
	•	Mouse: Ctrl + wheel
	•	Keyboard: + and -
	•	Toolbar buttons
	•	Reset zoom: 0 or toolbar reset button
	•	Select item: Click a bar
	•	Edit item: Change name or dates in the editor panel, click Save
	•	Scroll: Mouse/trackpad horizontal scroll or scrollbar

## What I like about this implementation
	•	Separation of concerns: Domain logic in hooks, SVG rendering in dedicated components.
	•	Scalable layout: Works with small or large datasets.
	•	Zoom focus: Zooms toward cursor or selected item, making navigation intuitive.
	•	Space-efficient lanes: Reduces vertical height for large timelines.

## What I would change if I were to do it again
	•	Add drag-and-drop.
	•	Improve editing UX with a better date picker or inline date parsing.
	•	Make grid lines responsive to zoom level (show days when zoomed in, years when zoomed out).
	•	Smooth animated transitions for zoom and scroll changes.

## Design decisions
	•	SVG instead of HTML/CSS bars for precise, scalable rendering and easier control over zoom/scroll.
	•	Chose a custom useTimelineDomain hook to encapsulate date range logic.
	•	Used ResizeObserver via useMeasure to keep the timeline responsive without manual resize listeners.
	•	Month labels are centered over visible ranges and clamped to avoid overflowing the container.

## How I would test this with more time
	•	Unit tests for:
	•	assignLanes logic
	•	xFor / wFor pixel calculations
	•	Zoom and domain range updates
	•	Integration tests with React Testing Library for:
	•	Selecting and editing items
	•	Zoom and scroll behavior
	•	Rendering of axis ticks and labels
	•	Visual regression tests with tools like Playwright to ensure layout stability.