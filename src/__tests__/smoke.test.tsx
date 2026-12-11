import { render, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';

describe('Environment smoke test', () => {
  it('renders a React Native component', async () => {
    await render(
      <View>
        <Text>Alarm App Ready</Text>
      </View>
    );

    expect(screen.getByText('Alarm App Ready')).toBeTruthy();
  });
});
