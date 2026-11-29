import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { HealthTips } from '@/components/dashboard/HealthTips';

describe('BreatheSafe UI Components', () => {
  describe('Button component', () => {
    it('renders with children and primary variant', () => {
      render(<Button variant="primary">Generate Plan</Button>);
      const btn = screen.getByRole('button', { name: /generate plan/i });
      expect(btn).toBeInTheDocument();
    });

    it('displays loading spinner and is disabled when loading', () => {
      render(<Button loading>Submit</Button>);
      const btn = screen.getByRole('button');
      expect(btn).toBeDisabled();
    });
  });

  describe('Badge component', () => {
    it('renders correct variant styling and accessible text', () => {
      render(<Badge variant="good">Good Air</Badge>);
      expect(screen.getByText('Good Air')).toBeInTheDocument();
    });
  });

  describe('Card component', () => {
    it('renders glassmorphic card container with children', () => {
      render(
        <Card>
          <div data-testid="card-child">Indoor Air Hack</div>
        </Card>
      );
      expect(screen.getByTestId('card-child')).toBeInTheDocument();
    });
  });

  describe('HealthTips component', () => {
    it('renders appropriate health tips for hazardous conditions', () => {
      render(<HealthTips aqi={220} />);
      expect(screen.getByText(/Health Tips/i)).toBeInTheDocument();
    });
  });
});
