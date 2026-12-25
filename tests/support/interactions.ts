import { fireEvent, screen } from '@testing-library/react-native';
import { Switch } from 'react-native';

import { settle } from './render-screen';

function findByName(name: string) {
  const [target] = [...screen.queryAllByLabelText(name), ...screen.queryAllByText(name)];
  if (!target) throw new Error(`Nothing on screen is called "${name}"`);
  return target;
}

export async function press(name: string) {
  fireEvent.press(findByName(name));
  await settle();
}

export async function pressTwice(name: string) {
  const target = findByName(name);
  fireEvent.press(target);
  fireEvent.press(target);
  await settle();
}

export async function longPress(name: string) {
  fireEvent(findByName(name), 'longPress');
  await settle();
}

export async function typeInto(placeholder: string, text: string) {
  fireEvent.changeText(screen.getByPlaceholderText(placeholder), text);
  await settle();
}

export async function replaceText(current: string, text: string) {
  fireEvent.changeText(screen.getByDisplayValue(current), text);
  await settle();
}

export async function toggleSwitch(position: number, value: boolean) {
  fireEvent(screen.UNSAFE_getAllByType(Switch)[position], 'valueChange', value);
  await settle();
}

export function openPicker() {
  const { mode, value, display, is24Hour, minimumDate, maximumDate, accentColor } =
    screen.getByTestId('date-time-picker').props;
  return { mode, value, display, is24Hour, minimumDate, maximumDate, accentColor };
}

export async function pickDate(date: Date) {
  fireEvent(screen.getByTestId('date-time-picker'), 'valueChange', {}, date);
  await settle();
}

export async function pullToRefresh() {
  const [list] = screen.UNSAFE_getAllByProps({ showsVerticalScrollIndicator: false });
  list.props.refreshControl.props.onRefresh();
  await settle();
}
