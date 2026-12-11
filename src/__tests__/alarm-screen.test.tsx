import { fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';

import AlarmsScreen from '@/app/index';
import { RingingOverlay } from '@/components/ringing-overlay';
import { AlarmProvider } from '@/context/alarm-context';

function TestApp() {
  return (
    <AlarmProvider>
      <AlarmsScreen />
      <RingingOverlay />
    </AlarmProvider>
  );
}

describe('Demo Alarm App UI', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders starter alarms and allows adding a new alarm', async () => {
    await render(<TestApp />);

    expect(screen.getByText('Morning Run')).toBeTruthy();
    expect(screen.getByText('Daily Standup')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('add-alarm-button'));
    await fireEvent.changeText(
      screen.getByPlaceholderText('Morning Workout, Standup...'),
      'Evening Stretch'
    );
    await fireEvent.press(screen.getByTestId('save-alarm-button'));

    expect(screen.getByText('Evening Stretch')).toBeTruthy();
  });

  it('triggers the ringing overlay on Test Ring and dismisses cleanly', async () => {
    await render(<TestApp />);

    await fireEvent.press(screen.getByLabelText('Test ring Morning Run'));
    expect(screen.getByTestId('ringing-overlay')).toBeTruthy();
    expect(screen.getByTestId('dismiss-button')).toBeTruthy();

    await fireEvent.press(screen.getByTestId('dismiss-button'));
    expect(screen.queryByTestId('ringing-overlay')).toBeNull();
  });

  it('deletes an alarm when Delete is pressed', async () => {
    await render(<TestApp />);

    expect(screen.getByText('Wind Down')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('Delete Wind Down'));
    expect(screen.queryByText('Wind Down')).toBeNull();
  });
});
