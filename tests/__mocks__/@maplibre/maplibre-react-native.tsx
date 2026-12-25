import {
  createElement,
  useImperativeHandle,
  type PropsWithChildren,
  type Ref,
  type RefObject,
} from 'react';

type NativeProps = PropsWithChildren<Record<string, unknown>>;

type CameraMethods = { flyTo: (target: unknown) => void };

export const flyTo = jest.fn();

export function Camera({ ref, ...props }: NativeProps & { ref?: Ref<CameraMethods> }) {
  useImperativeHandle(ref as RefObject<CameraMethods>, () => ({ flyTo }));
  return createElement('MapCamera', props);
}

export function Map(props: NativeProps) {
  return createElement('MapView', { testID: 'map', ...props });
}

export function Marker(props: NativeProps) {
  return createElement('MapMarker', { testID: `marker:${props.id}`, ...props });
}
