import { useEffect, useState } from 'react';
import HelloWorld from './pages/HelloWorld';
import TodoList from './pages/TodoList';
import './App.css';

function App() {
  const [path, setPath] = useState(window.location.pathname);

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (event, to) => {
    event.preventDefault();
    window.history.pushState({}, '', to);
    setPath(to);
  };

  return (
    <div className="App">
      <nav className="App-nav">
        <a href="/" onClick={(event) => navigate(event, '/')}>
          Home
        </a>
        <a href="/todos" onClick={(event) => navigate(event, '/todos')}>
          Todos
        </a>
      </nav>
      {path === '/todos' ? <TodoList /> : <HelloWorld />}
    </div>
  );
}

export default App;
