import { fetchSettings } from '../../api/settings';

export const loadSettings = async () => {
  const settings = await fetchSettings();
  return { settings };
};
