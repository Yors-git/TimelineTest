import { useCallback, useEffect, useMemo, useState } from 'react';
import { DAY_MS } from '../utils/dateMath';

export default function useTimelineDomain(baseStart, baseEnd, {
  minZoomDays = 3,
  contentPadding = 24,
  innerWidth = 1000,
} = {}) {
  const [domainStart, setDomainStart] = useState(baseStart);
  const [domainEnd, setDomainEnd] = useState(baseEnd);

  useEffect(() => {
    setDomainStart(baseStart);
    setDomainEnd(baseEnd);
  }, [baseStart, baseEnd]);

  const clampDomainToBase = useCallback((startMs, endMs) => {
    const minSpan = minZoomDays * DAY_MS;

    if (endMs - startMs < minSpan) {
      const mid = (startMs + endMs) / 2;
      startMs = mid - minSpan / 2;
      endMs = mid + minSpan / 2;
    }

    const baseStartMs = +baseStart;
    const baseEndMs = +baseEnd;

    if (startMs < baseStartMs) {
      const shift = baseStartMs - startMs;
      startMs += shift; endMs += shift;
    }
    if (endMs > baseEndMs) {
      const shift = endMs - baseEndMs;
      startMs -= shift; endMs -= shift;
    }
    if (endMs <= startMs) endMs = startMs + minSpan;

    return [new Date(startMs), new Date(endMs)];
  }, [baseStart, baseEnd, minZoomDays]);

  const applyZoom = useCallback((focusX, factor) => {
    const currentStart = +domainStart;
    const currentEnd = +domainEnd;
    const span = currentEnd - currentStart;

    const innerX = Math.min(Math.max(focusX - contentPadding, 0), innerWidth);
    const focusTime = currentStart + (innerX / innerWidth) * span;

    const newSpan = span / factor;
    const rel = (focusTime - currentStart) / span;
    const newStart = focusTime - rel * newSpan;
    const newEnd = newStart + newSpan;

    const [s, e] = clampDomainToBase(newStart, newEnd);
    setDomainStart(s);
    setDomainEnd(e);
  }, [domainStart, domainEnd, innerWidth, contentPadding, clampDomainToBase]);

  const handlers = useMemo(() => ({
    zoom(focusX, factor) { applyZoom(focusX, factor); },
    zoomIn(centerX) { applyZoom(centerX, 1.2); },
    zoomOut(centerX) { applyZoom(centerX, 1 / 1.2); },
    reset() { setDomainStart(baseStart); setDomainEnd(baseEnd); },
  }), [applyZoom, baseStart, baseEnd]);

  return { domainStart, domainEnd, setDomainStart, setDomainEnd, handlers };
}