import { updateSettings } from '../../api/settings';

export const settingsAction = async ({ request }) => {
  try {
    await updateSettings(await request.json());
    return { ok: true };
  } catch {
    return { error: 'Your changes could not be saved. Nothing was lost: try again.' };
  }
};
