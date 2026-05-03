import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders dashboard header", () => {
  render(<App />);
  const titleElement = screen.getByText(/training analysis dashboard/i);
  expect(titleElement).toBeInTheDocument();
});
