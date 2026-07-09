import { useCallback, useEffect, useState } from 'react';
import { fetchTodos, createTodo, deleteTodo } from '../api/todos';

function TodoList() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');

  const loadTodos = useCallback(async () => {
    const data = await fetchTodos();
    setTodos(data);
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    await createTodo({ title, description, date });
    setTitle('');
    setDescription('');
    setDate('');
    await loadTodos();
  };

  const handleDelete = async (id) => {
    await deleteTodo(id);
    await loadTodos();
  };

  return (
    <main className="page">
      <h1>Todo List</h1>

      <form className="todo-form" onSubmit={handleSubmit}>
        <div className="form-field">
          <label htmlFor="todo-title">Title</label>
          <input
            id="todo-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="todo-description">Description</label>
          <input
            id="todo-description"
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <div className="form-field">
          <label htmlFor="todo-date">Date</label>
          <input
            id="todo-date"
            type="text"
            placeholder="YYYY-MM-DD"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <button type="submit">Create Todo</button>
      </form>

      {todos.length === 0 ? (
        <p className="empty-state">No todos yet. Create one above!</p>
      ) : (
        <ul className="todo-list">
          {todos.map((todo) => (
            <li key={todo.id} className="todo-item">
              <div className="todo-content">
                <h2>{todo.title}</h2>
                <p>{todo.description}</p>
                <p className="todo-date">{`Date: ${todo.date}`}</p>
              </div>
              <button type="button" onClick={() => handleDelete(todo.id)}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default TodoList;
