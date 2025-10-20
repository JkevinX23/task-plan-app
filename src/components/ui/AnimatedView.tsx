import React from 'react';
import { View, Platform } from 'react-native';
import { MotiView } from 'moti';

/**
 * AnimatedView wrapper that uses MotiView on native platforms
 * and falls back to plain View on web to avoid worklets issues
 */

export const AnimatedView: React.FC<any> = props => {
  if (Platform.OS === 'web') {
    // On web, use plain View and filter out Moti-specific props

    const {
      from: _from,
      animate: _animate,
      transition: _transition,
      exit: _exit,
      delay: _delay,
      exitTransition: _exitTransition,
      onDidAnimate: _onDidAnimate,
      animateInitialState: _animateInitialState,
      stylePriority: _stylePriority,
      ...viewProps
    } = props;

    return <View {...viewProps} />;
  }

  // On native platforms, use MotiView
  return <MotiView {...props} />;
};

export default AnimatedView;
