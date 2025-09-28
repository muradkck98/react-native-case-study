import { render, fireEvent } from '@testing-library/react-native';
import React from 'react';

import { Button } from '../../components/Button';

describe('Button Component', () => {
  test('renders button with title', () => {
    const { getByText } = render(<Button title="Test Button" />);

    expect(getByText('Test Button')).toBeTruthy();
  });

  test('calls onPress when pressed', () => {
    const mockOnPress = jest.fn();
    const { getByText } = render(<Button title="Test Button" onPress={mockOnPress} />);

    fireEvent.press(getByText('Test Button'));
    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });

  test('shows loading state', () => {
    const { getByTestId } = render(<Button title="Test Button" loading />);

    // ActivityIndicator should be rendered when loading is true
    expect(getByTestId('activity-indicator')).toBeTruthy();
  });

  test('disables button when disabled prop is true', () => {
    const mockOnPress = jest.fn();
    const { getByRole } = render(<Button title="Test Button" onPress={mockOnPress} disabled />);

    const button = getByRole('button');
    fireEvent.press(button);

    // onPress should not be called when button is disabled
    expect(mockOnPress).not.toHaveBeenCalled();
  });

  test('disables button when loading is true', () => {
    const mockOnPress = jest.fn();
    const { getByRole } = render(<Button title="Test Button" onPress={mockOnPress} loading />);

    const button = getByRole('button');
    fireEvent.press(button);

    // onPress should not be called when button is loading
    expect(mockOnPress).not.toHaveBeenCalled();
  });

  test('renders with different variants', () => {
    const { rerender, getByRole } = render(<Button title="Primary Button" variant="primary" />);

    let button = getByRole('button');
    expect(button).toBeTruthy();

    rerender(<Button title="Secondary Button" variant="secondary" />);
    button = getByRole('button');
    expect(button).toBeTruthy();

    rerender(<Button title="Outline Button" variant="outline" />);
    button = getByRole('button');
    expect(button).toBeTruthy();

    rerender(<Button title="Ghost Button" variant="ghost" />);
    button = getByRole('button');
    expect(button).toBeTruthy();

    rerender(<Button title="Danger Button" variant="danger" />);
    button = getByRole('button');
    expect(button).toBeTruthy();
  });

  test('renders with different sizes', () => {
    const { rerender, getByRole } = render(<Button title="Small Button" size="sm" />);

    let button = getByRole('button');
    expect(button).toBeTruthy();

    rerender(<Button title="Medium Button" size="md" />);
    button = getByRole('button');
    expect(button).toBeTruthy();

    rerender(<Button title="Large Button" size="lg" />);
    button = getByRole('button');
    expect(button).toBeTruthy();
  });

  test('renders with icons', () => {
    const { getByRole } = render(
      <Button title="Button with Icons" leftIcon="add" rightIcon="arrow-forward" />
    );

    const button = getByRole('button');
    expect(button).toBeTruthy();
  });

  test('renders with full width', () => {
    const { getByRole } = render(<Button title="Full Width Button" fullWidth />);

    const button = getByRole('button');
    expect(button).toBeTruthy();
  });
});
