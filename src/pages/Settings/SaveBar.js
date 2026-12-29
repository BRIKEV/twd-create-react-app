const joinLabels = (sections) =>
  new Intl.ListFormat('en').format(sections.map(({ label }) => label));

function SaveBar({ changed, saving, result, onDiscard }) {
  const dirty = changed.length > 0;
  const visible = dirty || Boolean(result?.ok);

  return (
    <div className={`save-bar${visible ? ' save-bar-visible' : ''}`}>
      {/* Always in the page, so screen readers announce each change. */}
      <p role="status">
        {dirty && `Unsaved changes in ${joinLabels(changed)}`}
        {!dirty && result?.ok && 'All changes saved'}
      </p>
      {dirty && (
        <div className="save-bar-actions">
          <button
            type="button"
            className="button button-secondary button-small"
            disabled={saving}
            onClick={onDiscard}
          >
            Discard
          </button>
          <button type="submit" className="button button-small" disabled={saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      )}
      {dirty && result?.error && (
        <p className="error-message" role="alert">
          {result.error}
        </p>
      )}
    </div>
  );
}

export default SaveBar;
