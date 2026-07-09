import { redirect } from 'react-router';
import { createTodo, deleteTodo } from '../../api/todos';

export const todoActions = async ({ request }) => {
  const formData = await request.formData();
  const method = request.method.toUpperCase();

  const handlers = {
    POST: async () => {
      await createTodo({
        title: formData.get('title'),
        description: formData.get('description'),
        date: formData.get('date'),
      });
      return redirect('/todos');
    },
    DELETE: async () => {
      await deleteTodo(formData.get('id'));
      return redirect('/todos');
    },
  };

  if (handlers[method]) {
    return handlers[method]();
  }

  return null;
};
