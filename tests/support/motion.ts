import { Animated } from 'react-native';

type Motion = Animated.CompositeAnimation;

type Step = { description: string; run: () => void };

type Target = {
  toValue: unknown;
  easing?: (progress: number) => number;
};

const EASING_SAMPLE = 0.25;
const NO_WAIT = 'wait 0';

function describeSettings({ toValue, easing, ...settings }: Target) {
  const curve = easing && { easing: easing(EASING_SAMPLE).toFixed(3) };
  return `to ${toValue} ${JSON.stringify({ ...settings, ...curve })}`;
}

export function recordMotion() {
  const started: string[] = [];
  const steps = new Map<Motion, Step>();
  const moved = new Set<unknown>();

  function create(description: string, run: () => void): Motion {
    const motion: Motion = {
      start: () => {
        started.push(description);
        run();
      },
      stop: () => undefined,
      reset: () => undefined,
    };
    steps.set(motion, { description, run });
    return motion;
  }

  function compose(name: string, parts: Motion[]) {
    const inner = parts.flatMap((part) => steps.get(part) ?? []);
    const visible = inner.map(({ description }) => description).filter((text) => text !== NO_WAIT);
    return create(`${name}(${visible.join(', ')})`, () => inner.forEach(({ run }) => run()));
  }

  function move(name: string, value: unknown, target: Target) {
    return create(`${name} ${describeSettings(target)}`, () => {
      if (moved.has(value)) return;
      moved.add(value);
      (value as Animated.Value).setValue(Number(target.toValue));
    });
  }

  const spies = [
    jest.spyOn(Animated, 'timing').mockImplementation((value, to) => move('timing', value, to)),
    jest.spyOn(Animated, 'spring').mockImplementation((value, to) => move('spring', value, to)),
    jest.spyOn(Animated, 'delay').mockImplementation((time) => create(`wait ${time}`, () => {})),
    jest.spyOn(Animated, 'sequence').mockImplementation((parts) => compose('sequence', parts)),
    jest.spyOn(Animated, 'parallel').mockImplementation((parts) => compose('parallel', parts)),
    jest.spyOn(Animated, 'loop').mockImplementation((part) => compose('loop', [part])),
  ];

  return {
    takeStarted: () => started.splice(0).sort(),
    stopRecording: () => spies.forEach((spy) => spy.mockRestore()),
  };
}
