export const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'preferences', label: 'Preferences' },
];

export const BIO_LIMIT = 120;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const sectionChanged = (saved, draft) =>
  Object.keys(draft).some((field) => draft[field] !== saved[field]);

// Changes are never stored: they are the difference between what the API
// returned and what is on the screen. Undoing an edit by hand counts too.
export const getChangedSections = (saved, draft) =>
  SECTIONS.filter(({ id }) => sectionChanged(saved[id], draft[id]));

// All the fields that can fail are in the Profile section.
export const validateProfile = ({ name, email, bio }) => {
  const errors = {};
  if (!name.trim()) {
    errors.name = 'Enter your name.';
  }
  if (!EMAIL.test(email)) {
    errors.email = 'Enter an email like ada@example.com.';
  }
  if (bio.length > BIO_LIMIT) {
    errors.bio = `Use ${BIO_LIMIT} characters or fewer.`;
  }
  return errors;
};
