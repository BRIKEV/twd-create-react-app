import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useFetcher, useLoaderData } from 'react-router';
import SaveBar from './SaveBar';
import Tabs from './Tabs';
import { NotificationsPanel, PreferencesPanel, ProfilePanel } from './panels';
import { getChangedSections, SECTIONS, validateProfile } from './settingsForm';
import './Settings.css';

const PANELS = {
  profile: ProfilePanel,
  notifications: NotificationsPanel,
  preferences: PreferencesPanel,
};

function Settings() {
  const { settings } = useLoaderData();
  const fetcher = useFetcher();
  const formRef = useRef(null);
  const [draft, setDraft] = useState(settings);
  const [active, setActive] = useState('profile');
  const [touched, setTouched] = useState({});
  // The answer of the last save, hidden as soon as something is edited.
  const [dismissed, setDismissed] = useState(null);

  const saving = fetcher.state !== 'idle';
  // The answer arrives before the loader has run again: wait for both.
  const result = saving || fetcher.data === dismissed ? null : fetcher.data;
  const changed = getChangedSections(settings, draft);
  const errors = validateProfile(draft.profile);
  const visibleErrors = Object.fromEntries(
    Object.entries(errors).filter(([field]) => touched[field]),
  );

  const handleChange = (section) => (event) => {
    const { name, type, checked, value } = event.target;
    setDraft((current) => ({
      ...current,
      [section]: { ...current[section], [name]: type === 'checkbox' ? checked : value },
    }));
    setDismissed(fetcher.data);
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
  };

  const handleDiscard = () => {
    setDraft(settings);
    setTouched({});
    setDismissed(fetcher.data);
    document.getElementById(`tab-${active}`).focus();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (saving || changed.length === 0) {
      return;
    }

    const [firstInvalid] = Object.keys(errors);
    if (firstInvalid) {
      // The field may be in a hidden tab: show it before moving the focus there.
      flushSync(() => {
        setActive('profile');
        setTouched({ name: true, email: true, bio: true });
      });
      formRef.current.elements[firstInvalid].focus();
      return;
    }

    const changes = Object.fromEntries(changed.map(({ id }) => [id, draft[id]]));
    fetcher.submit(changes, {
      method: 'PATCH',
      action: '/settings',
      encType: 'application/json',
    });
  };

  return (
    <>
      <h1>Settings</h1>
      <p className="page-intro">Edit any tab, then save everything at once.</p>

      <form ref={formRef} noValidate onSubmit={handleSubmit}>
        <Tabs tabs={SECTIONS} active={active} changed={changed} onSelect={setActive} />

        {SECTIONS.map(({ id }) => {
          const Panel = PANELS[id];
          return (
            <div
              key={id}
              id={`panel-${id}`}
              className="panel settings-panel"
              role="tabpanel"
              aria-labelledby={`tab-${id}`}
              hidden={id !== active}
            >
              <Panel
                values={draft[id]}
                errors={visibleErrors}
                onChange={handleChange(id)}
                onBlur={handleBlur}
              />
            </div>
          );
        })}

        <SaveBar changed={changed} saving={saving} result={result} onDiscard={handleDiscard} />
      </form>
    </>
  );
}

export default Settings;
