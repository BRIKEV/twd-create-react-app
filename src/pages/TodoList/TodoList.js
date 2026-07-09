import { useState } from 'react';
import { useFetcher, useLoaderData } from 'react-router';
import TodoItem from './TodoItem';

function TodoList() {
  const { todos } = useLoaderData();
  const fetcher = useFetcher();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');

  const isSubmitting = fetcher.state !== 'idle';

  const handleSubmit = (event) => {
    event.preventDefault();
    fetcher.submit({ title, description, date }, { method: 'POST', action: '/todos' });
    setTitle('');
    setDescription('');
    setDate('');
  };

  return (
    <main className="page">
      <h1>Todo List</h1>

      <form className="todo-form" method="POST" action="/todos" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="description">Description</label>
          <input
            id="description"
            name="description"
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="date">Date</label>
          <input
            id="date"
            name="date"
            type="text"
            placeholder="YYYY-MM-DD"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <button type="submit" disabled={isSubmitting}>
          Create Todo
        </button>
      </form>

      {todos.length === 0 ? (
        <p className="empty-state">No todos yet. Create one above!</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </ul>
      )}
    </main>
  );
}

export default TodoList;
