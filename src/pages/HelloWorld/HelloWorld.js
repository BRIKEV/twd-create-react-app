import { useState } from 'react';

function HelloWorld() {
  const [count, setCount] = useState(0);

  return (
    <div className="hero">
      <h1>Welcome to TWD</h1>
      <p className="page-intro">
        Test While Developing: tests that run in the browser, next to your Create React App
        project.
      </p>
      <div className="hero-actions">
        <button
          type="button"
          className="button"
          onClick={() => setCount((current) => current + 1)}
        >
          {`Count is ${count}`}
        </button>
        <a className="button button-secondary" href="https://twd.dev/">
          Read the docs
        </a>
      </div>
    </div>
  );
}

export default HelloWorld;
