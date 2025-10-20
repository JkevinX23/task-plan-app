import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import Button from '../Button';

describe('Button Component', () => {
  it('should render with title', () => {
    const { getByText } = render(
      <Button title="Test Button" onPress={() => {}} />
    );

    expect(getByText('Test Button')).toBeTruthy();
  });

  it('should call onPress when pressed', () => {
    const mockOnPress = jest.fn();
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} />
    );

    fireEvent.press(getByText('Test Button'));
    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });

  it('should be disabled when disabled prop is true', () => {
    const mockOnPress = jest.fn();
    const { getByText } = render(
      <Button title="Test Button" onPress={mockOnPress} disabled />
    );

    fireEvent.press(getByText('Test Button'));
    expect(mockOnPress).not.toHaveBeenCalled();
  });

  it('should show loading state', () => {
    const { getByTestId } = render(
      <Button title="Test Button" onPress={() => {}} loading />
    );

    expect(getByTestId('loading-indicator')).toBeTruthy();
  });

  it('should render with different variants', () => {
    const { getByText } = render(
      <Button title="Primary" onPress={() => {}} variant="primary" />
    );

    expect(getByText('Primary')).toBeTruthy();
  });

  it('should render with different sizes', () => {
    const { getByText } = render(
      <Button title="Small" onPress={() => {}} size="sm" />
    );

    expect(getByText('Small')).toBeTruthy();
  });
});
