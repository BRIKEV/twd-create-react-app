import { createTodo, deleteTodo } from '../../api/todos';

const handlers = {
  POST: {
    run: (formData) =>
      createTodo({
        title: formData.get('title'),
        description: formData.get('description'),
        date: formData.get('date'),
      }),
    error: 'The todo could not be created. Try again.',
  },
  DELETE: {
    run: (formData) => deleteTodo(formData.get('id')),
    error: 'The todo could not be deleted. Try again.',
  },
};

// React Router runs the loader again after an action, so the list is always
// the one the API returns.
export const todoActions = async ({ request }) => {
  const handler = handlers[request.method.toUpperCase()];

  if (!handler) {
    return null;
  }

  try {
    await handler.run(await request.formData());
    return { ok: true };
  } catch {
    return { error: handler.error };
  }
};
