import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
dayjs.extend(customParseFormat);

const FMT = 'YYYY-MM-DD';

export default function EditorPanel({ selected, onChange, onClose }) {
  const [name, setName] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  useEffect(() => {
    if (!selected) return;
    setName(String(selected.name ?? ''));
    setStart(String(selected.start ?? ''));
    setEnd(String(selected.end ?? ''));
  }, [selected]);

  const validity = useMemo(() => {
    if (!selected) return { ok: false, msg: '' };
    if (!name.trim()) return { ok: false, msg: 'Name is required.' };
    if (!start || !end) return { ok: false, msg: 'Enter YYYY-MM-DD for both dates.' };
    const s = dayjs(start, FMT, true);
    const e = dayjs(end, FMT, true);
    if (!s.isValid() || !e.isValid()) return { ok: false, msg: 'Dates must be valid YYYY-MM-DD.' };
    if (e.isBefore(s)) return { ok: false, msg: 'End must be ≥ Start.' };
    return { ok: true, msg: '' };
  }, [selected, name, start, end]);

  if (!selected) return null;

  const apply = () => {
    if (!validity.ok) return;
    const s = dayjs(start, FMT, true).format(FMT);
    const e = dayjs(end, FMT, true).format(FMT);
    onChange?.({ ...selected, name: name.trim(), start: s, end: e });
  };

  return (
    <div className="timeline__editor">
      <div className="timeline__editor-header">
        <div className="timeline__editor-title">Edit Item</div>
        <button type="button" className="timeline__editor-close" onClick={onClose} aria-label="Close">✕</button>
      </div>

      <label className="timeline__field">
        <span className="timeline__label">Name</span>
        <input
          className="timeline__input"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Feature Alpha"
          autoComplete="off"
          spellCheck={false}
        />
      </label>

      <label className="timeline__field">
        <span className="timeline__label">Start (YYYY-MM-DD)</span>
        <input
          className="timeline__input"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          placeholder="2025-02-02"
          autoComplete="off"
          spellCheck={false}
        />
      </label>

      <label className="timeline__field">
        <span className="timeline__label">End (YYYY-MM-DD)</span>
        <input
          className="timeline__input"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          placeholder="2025-03-09"
          autoComplete="off"
          spellCheck={false}
        />
      </label>

      {!validity.ok && <div className="timeline__hint">{validity.msg}</div>}

      <div className="timeline__editor-actions">
        <button className="timeline__btn" disabled={!validity.ok} onClick={apply}>Apply</button>
      </div>
    </div>
  );
}