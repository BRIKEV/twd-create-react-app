import { useFetcher } from 'react-router';

function TodoItem({ todo }) {
  const deleteFetcher = useFetcher();
  const isDeleting = deleteFetcher.state !== 'idle';

  return (
    <li className="todo-item">
      <div className="todo-content">
        <h2>{todo.title}</h2>
        <p>{todo.description}</p>
        <p className="todo-date">{`Date: ${todo.date}`}</p>
      </div>
      <deleteFetcher.Form method="DELETE" action="/todos">
        <input type="hidden" name="id" value={todo.id} />
        <button
          type="submit"
          className="button button-secondary button-small"
          aria-label={`Delete ${todo.title}`}
          disabled={isDeleting}
        >
          Delete
        </button>
      </deleteFetcher.Form>
      {deleteFetcher.data?.error && (
        <p className="error-message" role="alert">
          {deleteFetcher.data.error}
        </p>
      )}
    </li>
  );
}

export default TodoItem;
