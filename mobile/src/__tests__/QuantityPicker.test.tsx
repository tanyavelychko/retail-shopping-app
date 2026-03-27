import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { QuantityPicker } from '../components/QuantityPicker';

describe('QuantityPicker', () => {
  it('renders the current value', () => {
    const { getByText } = render(
      <QuantityPicker value={3} max={10} onChange={jest.fn()} />,
    );
    expect(getByText('3')).toBeTruthy();
  });

  it('calls onChange with incremented value on + press', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <QuantityPicker value={3} max={10} onChange={onChange} />,
    );
    fireEvent.press(getByText('+'));
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it('calls onChange with decremented value on − press', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <QuantityPicker value={3} max={10} onChange={onChange} />,
    );
    fireEvent.press(getByText('−'));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('disables − button at min value', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <QuantityPicker value={1} max={10} onChange={onChange} />,
    );
    fireEvent.press(getByText('−'));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('disables + button at max value', () => {
    const onChange = jest.fn();
    const { getByText } = render(
      <QuantityPicker value={10} max={10} onChange={onChange} />,
    );
    fireEvent.press(getByText('+'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
