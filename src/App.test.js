import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the welcome heading', () => {
  render(<App />);
  const heading = screen.getByText(/welcome to twd/i);
  expect(heading).toBeInTheDocument();
});
