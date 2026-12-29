export function TextField({ label, name, error, hint, as: Control = 'input', ...props }) {
  const noteId = `${name}-note`;
  const note = error || hint;

  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <Control
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={note ? noteId : undefined}
        {...props}
      />
      {note && (
        <p id={noteId} className={error ? 'field-error' : 'field-hint'}>
          {note}
        </p>
      )}
    </div>
  );
}

export function Switch({ label, hint, name, checked, onChange }) {
  return (
    <div className="switch-row">
      <div>
        <label htmlFor={name}>{label}</label>
        <p id={`${name}-hint`} className="field-hint">
          {hint}
        </p>
      </div>
      <input
        id={name}
        name={name}
        type="checkbox"
        role="switch"
        className="switch"
        aria-describedby={`${name}-hint`}
        checked={checked}
        onChange={onChange}
      />
    </div>
  );
}

export function RadioGroup({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="radio-group">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={onChange}
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
