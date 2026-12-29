import { useRevalidator } from 'react-router';

// Route errorElement: shown when a loader fails, with a way to run it again.
function LoadError({ title, message }) {
  const revalidator = useRevalidator();

  return (
    <>
      <h1>{title}</h1>
      <div className="panel">
        <p className="error-message" role="alert">
          {message}
        </p>
        <button
          type="button"
          className="button"
          disabled={revalidator.state !== 'idle'}
          onClick={() => revalidator.revalidate()}
        >
          Try again
        </button>
      </div>
    </>
  );
}

export default LoadError;
