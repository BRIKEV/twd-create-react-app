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
        <button type="submit" disabled={isDeleting}>
          Delete
        </button>
      </deleteFetcher.Form>
    </li>
  );
}

export default TodoItem;
