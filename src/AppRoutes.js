import { createBrowserRouter, Link, NavLink, Outlet, useNavigation } from 'react-router';
import LoadError from './components/LoadError';
import HelloWorld from './pages/HelloWorld/HelloWorld';
import Settings from './pages/Settings/Settings';
import { settingsAction } from './pages/Settings/action';
import { loadSettings } from './pages/Settings/loader';
import TodoList from './pages/TodoList/TodoList';
import { loadTodos } from './pages/TodoList/loader';
import { todoActions } from './pages/TodoList/action';
import './App.css';

function Layout() {
  const navigation = useNavigation();

  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="brand" to="/">
            TWD <span>+ CRA</span>
          </Link>
          <nav className="site-nav" aria-label="Main">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/todos">Todos</NavLink>
            <NavLink to="/settings">Settings</NavLink>
          </nav>
        </div>
        {navigation.state === 'loading' && (
          <div className="progress" role="status" aria-label="Loading page" />
        )}
      </header>
      <main id="content" className="page">
        <Outlet />
      </main>
    </>
  );
}

const AppRoutes = createBrowserRouter([
  {
    Component: Layout,
    HydrateFallback: () => <p className="page">Loading…</p>,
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
        errorElement: <LoadError title="Todo List" message="The todos could not be loaded." />,
      },
      {
        path: '/settings',
        loader: loadSettings,
        action: settingsAction,
        Component: Settings,
        errorElement: <LoadError title="Settings" message="Your settings could not be loaded." />,
      },
      {
        path: '*',
        element: <h1>Page not found</h1>,
      },
    ],
  },
]);

export default AppRoutes;
