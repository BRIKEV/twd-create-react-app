import { useRef } from 'react';

// Tabs with the keyboard support of the WAI-ARIA pattern: one tab stop, and
// the arrows, Home and End to move between tabs.
function Tabs({ tabs, active, changed, onSelect }) {
  const listRef = useRef(null);

  const handleKeyDown = (event) => {
    const current = tabs.findIndex(({ id }) => id === active);
    const targets = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = targets[event.key];

    if (next === undefined) {
      return;
    }
    event.preventDefault();
    onSelect(tabs[next].id);
    listRef.current.children[next].focus();
  };

  return (
    <div
      ref={listRef}
      className="tabs"
      role="tablist"
      aria-label="Settings sections"
      onKeyDown={handleKeyDown}
    >
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          id={`tab-${id}`}
          type="button"
          role="tab"
          aria-selected={id === active}
          aria-controls={`panel-${id}`}
          tabIndex={id === active ? 0 : -1}
          onClick={() => onSelect(id)}
        >
          {label}
          {changed.some((section) => section.id === id) && (
            <span className="tab-dot" role="img" aria-label="(edited)" />
          )}
        </button>
      ))}
    </div>
  );
}

export default Tabs;
