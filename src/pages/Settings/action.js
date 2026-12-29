import { data } from 'react-router';
import { updateSettings } from '../../api/settings';

export const settingsAction = async ({ request }) => {
  try {
    await updateSettings(await request.json());
    return { ok: true };
  } catch {
    // With an error status, React Router does not run the loader again.
    return data(
      { error: 'Your changes could not be saved. Nothing was lost: try again.' },
      { status: 500 },
    );
  }
};
