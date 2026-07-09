import { render, screen } from '@testing-library/react';
import HelloWorld from './HelloWorld';

test('renders the welcome heading', () => {
  render(<HelloWorld />);
  const heading = screen.getByText(/welcome to twd/i);
  expect(heading).toBeInTheDocument();
});
