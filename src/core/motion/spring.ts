export interface Spring {
  duration: number;
  bounce: number;
}

export interface SpringState {
  position: number;
  velocity: number;
}

const angularFrequency = ({ duration }: Spring) => (2 * Math.PI) / duration;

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

export const toSpringPhysics = (spring: Spring) => {
  const omega = angularFrequency(spring) * 1000;

  return { mass: 1, stiffness: omega * omega, damping: 2 * (1 - spring.bounce) * omega };
};
