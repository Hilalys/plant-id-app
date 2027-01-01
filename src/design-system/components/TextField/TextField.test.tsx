import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axeViolations } from '@/test/axe';
import { TextField } from './TextField';
import type { TextFieldProps } from './TextField';

function Controlled(props: Partial<TextFieldProps>) {
  const [value, setValue] = useState('');
  return <TextField label="Email" value={value} onValueChange={setValue} {...props} />;
}

describe('TextField', () => {
  it('is a text box named by its visible label', async () => {
    const user = userEvent.setup();
    render(<Controlled type="email" />);
    const field = screen.getByRole('textbox', { name: 'Email' });
    await user.type(field, 'ivy@example.com');
    expect(field).toHaveValue('ivy@example.com');
    expect(field).toHaveAttribute('type', 'email');
  });

  it('reads the hint and the error with the field, and marks it invalid', () => {
    render(<Controlled hint="We never send email in the demo." error="Enter an email address." />);
    const field = screen.getByRole('textbox', { name: 'Email' });
    expect(field).toBeInvalid();
    expect(field).toHaveAccessibleDescription(
      'Enter an email address. We never send email in the demo.',
    );
  });

  it('is not marked invalid without an error', () => {
    render(<Controlled />);
    expect(screen.getByRole('textbox', { name: 'Email' })).not.toHaveAttribute('aria-invalid');
  });

  it('hides a password until the eye button is pressed', async () => {
    const user = userEvent.setup();
    render(<Controlled label="Password" type="password" />);
    const field = screen.getByLabelText('Password');
    const reveal = screen.getByRole('button', { name: 'Show password' });
    expect(field).toHaveAttribute('type', 'password');
    expect(reveal).toHaveAttribute('aria-pressed', 'false');

    await user.click(reveal);
    expect(field).toHaveAttribute('type', 'text');
    expect(reveal).toHaveAttribute('aria-pressed', 'true');
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = render(
      <>
        <Controlled />
        <Controlled label="Password" type="password" error="Use at least 8 characters." />
      </>,
    );
    expect(await axeViolations(container)).toEqual([]);
  });
});
