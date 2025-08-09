import React, { useMemo, useState } from 'react';
import ReactDOM from 'react-dom/client';
import timelineItems from './timelineItems.js';
import Timeline from './components/Timeline/Timeline.jsx';

function App() {
  const [items, setItems] = useState(timelineItems);
  const [selected, setSelected] = useState(null);

  const selectedObj = useMemo(() => {
    if (!selected) return null;
    return items.find(i => i.id === selected.id) || null;
  }, [selected, items]);

	return (
		<div style={{ padding: 20 }}>
			<h1>Timeline</h1>
			  <Timeline
        items={items}
        onItemsChange={setItems}
        selectedItem={selectedObj}
        onSelectItem={setSelected}
        showRange={true}
      />
		</div>
	);
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
