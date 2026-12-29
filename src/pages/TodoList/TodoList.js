import { useEffect, useRef } from 'react';
import { useFetcher, useLoaderData } from 'react-router';
import TodoItem from './TodoItem';

function TodoList() {
  const { todos } = useLoaderData();
  const fetcher = useFetcher();
  const formRef = useRef(null);

  // Clear the form only when the API accepted the todo, so a failed request
  // never throws away what was typed.
  useEffect(() => {
    if (fetcher.data?.ok) {
      formRef.current?.reset();
    }
  }, [fetcher.data]);

  return (
    <>
      <h1>Todo List</h1>
      <p className="page-intro">Loaded, created and deleted with React Router loaders and actions.</p>

      <fetcher.Form ref={formRef} className="panel" method="POST" action="/todos">
        <div className="form-field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" required />
        </div>
        <div className="form-field">
          <label htmlFor="description">Description</label>
          <input id="description" name="description" type="text" required />
        </div>
        <div className="form-field">
          <label htmlFor="date">Date</label>
          <input id="date" name="date" type="date" required />
        </div>
        {fetcher.data?.error && (
          <p className="error-message" role="alert">
            {fetcher.data.error}
          </p>
        )}
        <button type="submit" className="button" disabled={fetcher.state !== 'idle'}>
          Create Todo
        </button>
      </fetcher.Form>

      {todos.length === 0 ? (
        <p className="empty-state">No todos yet. Create one above!</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </ul>
      )}
    </>
  );
}

export default TodoList;
