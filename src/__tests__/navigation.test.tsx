import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

describe('CellSense Integrated Navigation, Empty States & Footer', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '#dashboard');
  });

  it('renders the integrated Dashboard with no fabricated research results and required footer', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /CellSense Integrated Dashboard/i })).toBeInTheDocument();
 expect(screen.getAllByText(/No dataset uploaded/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/CellSense — Educational Battery Research and Backup Runtime Simulation Platform\./i)).toBeInTheDocument();
  });

  it('navigates across all nine sections without broken routes', async () => {
    const user = userEvent.setup();
    render(<App />);

    const routes: Array<[RegExp, RegExp]> = [
      [/Research Dataset Explorer/i, /1\. Upload Dataset/i],
      [/Statistical Analysis/i, /Upload a Battery Research CSV to View Statistics/i],
      [/Degradation Analysis/i, /Battery Health & Degradation Analysis/i],
      [/Prediction Lab/i, /Machine Learning Prediction Lab/i],
      [/Data Centre Simulator/i, /SIMULATION MODE — No live UPS or battery hardware is connected/i],
      [/Model Comparison/i, /Linear Regression/i],
      [/Research Reports/i, /A\. Project Information/i],
      [/About CellSense/i, /Project Introduction/i],
    ];

    for (const [navLabel, expectedContent] of routes) {
      const navButtons = screen.getAllByRole('button', { name: navLabel });
      await user.click(navButtons[0]);
      expect(screen.getAllByText(expectedContent).length).toBeGreaterThan(0);
    }
  });

  it('opens and closes the mobile navigation drawer', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    expect(screen.getByRole('dialog', { name: /Mobile navigation/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Close navigation menu/i }));
    expect(screen.queryByRole('dialog', { name: /Mobile navigation/i })).not.toBeInTheDocument();
  });
});
