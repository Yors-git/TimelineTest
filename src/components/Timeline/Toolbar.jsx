import React from 'react';
import { formatDate } from '../../utils/dateMath';

export default function Toolbar({ showRange, domainStart, domainEnd, onZoomIn, onZoomOut, onReset }) {
  return (
    <div className="timeline__toolbar">
      <button className="timeline__btn" type="button" onClick={onZoomOut} aria-label="Zoom out">−</button>
      <button className="timeline__btn" type="button" onClick={onZoomIn} aria-label="Zoom in">+</button>
      <button className="timeline__btn" type="button" onClick={onReset} aria-label="Reset zoom">Reset</button>
      {showRange && (
        <div className="timeline__range">
          <span className="timeline__range-start">{formatDate(domainStart)}</span>
          <span className="timeline__range-sep">→</span>
          <span className="timeline__range-end">{formatDate(domainEnd)}</span>
        </div>
      )}
    </div>
  );
}