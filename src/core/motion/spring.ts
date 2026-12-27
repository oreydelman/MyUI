/** A spring as designers set it: how long it feels, and how far it overshoots (0 to 1). */
export interface Spring {
  /** In ms. */
  duration: number;
  bounce: number;
}

export interface SpringState {
  position: number;
  /** Per ms. */
  velocity: number;
}

const angularFrequency = ({ duration }: Spring) => (2 * Math.PI) / duration;

/**
 * Where a spring is `elapsed` ms after leaving `start`. It leaves at the start's own velocity, so a
 * motion taken over from a finger has no jump.
 */
export const getSpringState = (
  spring: Spring,
  start: SpringState,
  target: number,
  elapsed: number
): SpringState => {
  const omega = angularFrequency(spring);
  const damping = 1 - spring.bounce;
  const distance = start.position - target;
  const decay = Math.exp(-damping * omega * elapsed);

  if (damping >= 1) {
    const slope = start.velocity + omega * distance;

    return {
      position: target + (distance + slope * elapsed) * decay,
      velocity: (slope - omega * (distance + slope * elapsed)) * decay,
    };
  }

  const wave = omega * Math.sqrt(1 - damping * damping);
  const sine = (start.velocity + damping * omega * distance) / wave;
  const cos = Math.cos(wave * elapsed);
  const sin = Math.sin(wave * elapsed);
  const offset = distance * cos + sine * sin;

  return {
    position: target + offset * decay,
    velocity: (wave * (sine * cos - distance * sin) - damping * omega * offset) * decay,
  };
};

/** The same spring as the physical values React Native's `Animated.spring` takes. */
export const toSpringPhysics = (spring: Spring) => {
  // React Native counts in seconds.
  const omega = angularFrequency(spring) * 1000;

  return { mass: 1, stiffness: omega * omega, damping: 2 * (1 - spring.bounce) * omega };
};
