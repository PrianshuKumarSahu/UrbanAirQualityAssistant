import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { HealthTips } from '@/components/dashboard/HealthTips';
import { AqiGauge } from '@/components/dashboard/AqiGauge';
import { AqiCard } from '@/components/dashboard/AqiCard';
import { PollutantBreakdown } from '@/components/dashboard/PollutantBreakdown';
import { ChatInput } from '@/components/chat/ChatInput';
import { ImpactCalculator } from '@/components/impact/ImpactCalculator';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { clearDemoSession, setDemoSession } from '@/lib/auth-session';

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}));

describe('BreatheSafe UI & Accessibility Components', () => {
  beforeEach(() => {
    clearDemoSession();
  });

  describe('Button component', () => {
    it('renders with children and primary variant', () => {
      render(<Button variant="primary">Generate Plan</Button>);
      const btn = screen.getByRole('button', { name: /generate plan/i });
      expect(btn).toBeInTheDocument();
    });

    it('displays loading spinner and sets aria-busy when loading', () => {
      render(<Button loading>Submit</Button>);
      const btn = screen.getByRole('button');
      expect(btn).toBeDisabled();
      expect(btn).toHaveAttribute('aria-busy', 'true');
    });
  });

  describe('Input component', () => {
    it('associates label and exposes error alerts accessibly', () => {
      render(<Input label="City Name" error="City is required" />);
      const input = screen.getByLabelText('City Name');
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByRole('alert')).toHaveTextContent('City is required');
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

  describe('Modal component', () => {
    it('renders accessible dialog when open and closes on Escape key', () => {
      const onClose = vi.fn();
      render(
        <Modal isOpen={true} onClose={onClose} title="Air Quality Alert">
          <p>Close windows during morning smog.</p>
        </Modal>
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-modal', 'true');
      expect(screen.getByText('Air Quality Alert')).toBeInTheDocument();

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('Layout Navigation & Footer', () => {
    it('displays authenticated demo user profile instead of Login/Sign Up links', () => {
      setDemoSession();
      render(<Navbar />);
      expect(screen.getByText('Alex & Jordan (Demo Family)')).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: /^Login$/i })).not.toBeInTheDocument();
    });

    it('renders Footer landmark with WHO and GitHub links', () => {
      render(<Footer />);
      expect(screen.getByRole('contentinfo')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /WHO Air Quality Guidelines/i })).toHaveAttribute(
        'rel',
        'noopener noreferrer'
      );
    });
  });

  describe('Dashboard Components', () => {
    it('renders appropriate health tips for hazardous conditions', () => {
      render(<HealthTips aqi={220} />);
      expect(screen.getByText(/Health Tips/i)).toBeInTheDocument();
      expect(screen.getByText(/Stay indoors/i)).toBeInTheDocument();
    });

    it('renders AqiGauge with accessible img role and clamped AQI bounds', () => {
      render(<AqiGauge aqi={620} />);
      expect(screen.getByRole('img', { name: /Air Quality Index: 500/i })).toBeInTheDocument();
      expect(screen.getByText('500')).toBeInTheDocument();
    });

    it('renders AqiCard station name, dominant pollutant, and WHO status', () => {
      render(
        <AqiCard
          aqi={157}
          station="Visakhapatnam Monitoring Center"
          dominantPollutant="pm25"
        />
      );
      expect(screen.getByText('Visakhapatnam Monitoring Center')).toBeInTheDocument();
      expect(screen.getByText(/Dominant: PM25/i)).toBeInTheDocument();
      expect(screen.getByText(/WHO Standard Exceeded/i)).toBeInTheDocument();
    });

    it('renders PollutantBreakdown meters and keyboard-accessible tooltips', () => {
      render(<PollutantBreakdown pollutants={{ pm25: { v: 95 }, pm10: { v: 140 } }} />);
      expect(screen.getByText('95')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /PM2\.5 health information/i })).toBeInTheDocument();
      expect(screen.getAllByRole('meter').length).toBe(6);
    });
  });

  describe('ChatInput component', () => {
    it('updates character count and submits message on Enter', () => {
      const onSend = vi.fn();
      render(<ChatInput onSend={onSend} />);

      const textarea = screen.getByRole('textbox', { name: /type a message/i });
      fireEvent.change(textarea, { target: { value: 'Check smog levels' } });
      expect(screen.getByText('17/1000')).toBeInTheDocument();

      fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });
      expect(onSend).toHaveBeenCalledWith('Check smog levels');
    });
  });

  describe('ImpactCalculator component', () => {
    it('updates live metrics when toggling clean-air actions via accessible checkboxes', () => {
      render(<ImpactCalculator />);
      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes.length).toBe(10);

      const cleanHeatingCheckbox = screen.getByRole('checkbox', {
        name: /Switch to heat pump/i,
      });
      expect(cleanHeatingCheckbox).toHaveAttribute('aria-checked', 'false');
      fireEvent.click(cleanHeatingCheckbox);
      expect(cleanHeatingCheckbox).toHaveAttribute('aria-checked', 'true');
      expect(screen.getByText('215')).toBeInTheDocument();
    });
  });
});
