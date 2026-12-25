import { createElement, Fragment, useEffect, type PropsWithChildren, type ReactNode } from 'react';

import { getRouteParams } from '../support/route-params';

type ScreenOptions = {
  headerRight?: (props: object) => ReactNode;
  tabBarIcon?: (props: { color: string; size: number; focused: boolean }) => ReactNode;
} & Record<string, unknown>;

type ScreenProps = { name?: string; options?: ScreenOptions };

type LinkProps = PropsWithChildren<{ asChild?: boolean } & Record<string, unknown>>;

export const router = {
  back: jest.fn(),
  navigate: jest.fn(),
  push: jest.fn(),
  replace: jest.fn(),
};

export function useRouter() {
  return router;
}

export function useLocalSearchParams() {
  return getRouteParams();
}

export function useFocusEffect(effect: () => void) {
  useEffect(effect, [effect]);
}

export function Link({ asChild, children, ...props }: LinkProps) {
  return asChild ? <Fragment>{children}</Fragment> : createElement('RouterLink', props, children);
}

export function Redirect(props: { href: unknown }) {
  return createElement('RouterRedirect', props);
}

function Screen({ name, options: { headerRight, tabBarIcon, ...options } = {} }: ScreenProps) {
  return createElement(
    'RouterScreen',
    { name, options },
    headerRight?.({}),
    tabBarIcon?.({ color: '#000000', size: 24, focused: false }),
  );
}

function Protected({ guard, children }: PropsWithChildren<{ guard: boolean }>) {
  return guard ? <Fragment>{children}</Fragment> : null;
}

function createNavigator(type: string) {
  function Navigator({ children, ...props }: PropsWithChildren<Record<string, unknown>>) {
    return createElement(type, props, children);
  }
  return Object.assign(Navigator, { Screen, Protected });
}

export const Stack = createNavigator('RouterStack');
export const Tabs = createNavigator('RouterTabs');
