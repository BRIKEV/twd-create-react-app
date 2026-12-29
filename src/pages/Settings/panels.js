import { RadioGroup, Switch, TextField } from './fields';
import { BIO_LIMIT } from './settingsForm';

const DAYS = [
  { value: 'monday', label: 'Monday' },
  { value: 'friday', label: 'Friday' },
  { value: 'sunday', label: 'Sunday' },
];

const initials = (name) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('') || '?';

export function ProfilePanel({ values, errors, onChange, onBlur }) {
  return (
    <>
      <div className="profile-preview">
        <span className="avatar" aria-hidden="true">
          {initials(values.name)}
        </span>
        <div>
          <strong>{values.name || 'Your name'}</strong>
          <p className="field-hint">This is how other people see you.</p>
        </div>
      </div>
      <TextField
        label="Name"
        name="name"
        autoComplete="name"
        value={values.name}
        error={errors.name}
        onChange={onChange}
        onBlur={onBlur}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        value={values.email}
        error={errors.email}
        onChange={onChange}
        onBlur={onBlur}
      />
      <TextField
        as="textarea"
        rows={3}
        label="Bio"
        name="bio"
        value={values.bio}
        error={errors.bio}
        hint={`${values.bio.length} of ${BIO_LIMIT} characters`}
        onChange={onChange}
        onBlur={onBlur}
      />
    </>
  );
}

export function NotificationsPanel({ values, onChange }) {
  return (
    <>
      <Switch
        label="Mentions"
        hint="When someone mentions you in a todo."
        name="mentions"
        checked={values.mentions}
        onChange={onChange}
      />
      <Switch
        label="Product news"
        hint="New features, once a month at most."
        name="productNews"
        checked={values.productNews}
        onChange={onChange}
      />
      <Switch
        label="Weekly digest"
        hint="A summary of what you finished."
        name="weeklyDigest"
        checked={values.weeklyDigest}
        onChange={onChange}
      />
      {values.weeklyDigest && (
        <RadioGroup
          legend="Send the digest on"
          name="digestDay"
          options={DAYS}
          value={values.digestDay}
          onChange={onChange}
        />
      )}
    </>
  );
}

export function PreferencesPanel({ values, onChange }) {
  return (
    <>
      <div className="form-field">
        <label htmlFor="language">Language</label>
        <select id="language" name="language" value={values.language} onChange={onChange}>
          <option value="en">English</option>
          <option value="es">Español</option>
          <option value="fr">Français</option>
        </select>
      </div>
      <RadioGroup
        legend="First day of the week"
        name="weekStart"
        options={DAYS.filter(({ value }) => value !== 'friday')}
        value={values.weekStart}
        onChange={onChange}
      />
      <Switch
        label="Compact lists"
        hint="Show more todos on the screen."
        name="compactLists"
        checked={values.compactLists}
        onChange={onChange}
      />
    </>
  );
}
