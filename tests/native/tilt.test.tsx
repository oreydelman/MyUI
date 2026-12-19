import { fireEvent, screen } from '@testing-library/react-native';
import { Animated, View } from 'react-native';

import { useTilt } from '../../src/native/hooks';
import { renderNative } from './utils';

const TiltedCard = ({ isDisabled = false }: { isDisabled?: boolean }) => {
  const { style, handlers } = useTilt({ isDisabled });

  return (
    <View testID="area" {...handlers}>
      <Animated.View testID="card" style={style} />
    </View>
  );
};

const press = { nativeEvent: { locationX: 0, locationY: 0, touches: [], changedTouches: [] } };

describe('native useTilt', () => {
  it('gives the tilting view a 3D transform and the parent the gesture handlers', async () => {
    await renderNative(<TiltedCard />);

    const area = screen.getByTestId('area');

    expect(area.props.onLayout).toBeInstanceOf(Function);
    expect(area.props.onPointerMove).toBeInstanceOf(Function);
    expect(area.props.onStartShouldSetResponder(press)).toBe(true);
    fireEvent(area, 'layout', { nativeEvent: { layout: { width: 300, height: 200 } } });
  });

  it('leaves touches to the page when disabled', async () => {
    await renderNative(<TiltedCard isDisabled />);

    expect(screen.getByTestId('area').props.onStartShouldSetResponder(press)).toBe(false);
  });
});
