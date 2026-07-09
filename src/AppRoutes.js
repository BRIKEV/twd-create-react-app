import { createBrowserRouter, Link, Outlet } from 'react-router';
import HelloWorld from './pages/HelloWorld/HelloWorld';
import TodoList from './pages/TodoList/TodoList';
import { loadTodos } from './pages/TodoList/loader';
import { todoActions } from './pages/TodoList/action';
import './App.css';

function Layout() {
  return (
    <div className="App">
      <nav className="App-nav">
        <Link to="/">Home</Link>
        <Link to="/todos">Todos</Link>
      </nav>
      <Outlet />
    </div>
  );
}

const AppRoutes = createBrowserRouter([
  {
    Component: Layout,
    children: [
      {
        path: '/',
        Component: HelloWorld,
      },
      {
        path: '/todos',
        loader: loadTodos,
        action: todoActions,
        Component: TodoList,
      },
      {
        path: '*',
        element: <div>Not Found</div>,
      },
    ],
  },
]);

export default AppRoutes;
