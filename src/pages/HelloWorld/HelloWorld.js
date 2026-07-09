import { useState } from 'react';

function HelloWorld() {
  const [count, setCount] = useState(0);

  return (
    <main className="page">
      <h1>Welcome to TWD</h1>
      <p>Test While Developing — deterministic in-browser testing.</p>
      <button
        type="button"
        className="counter-button"
        onClick={() => setCount((current) => current + 1)}
      >
        {`Count is ${count}`}
      </button>
    </main>
  );
}

export default HelloWorld;
