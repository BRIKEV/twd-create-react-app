const API_URL = '/api/settings';

export async function fetchSettings() {
  const response = await fetch(API_URL);
  if (!response.ok) {
    throw new Error('Failed to fetch settings');
  }
  return response.json();
}

// `changes` only holds the sections that were edited.
export async function updateSettings(changes) {
  const response = await fetch(API_URL, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });
  if (!response.ok) {
    throw new Error('Failed to update settings');
  }
  return response.json();
}
