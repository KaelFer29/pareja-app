import { StyleSheet } from 'react-native';

import { TextField, type TextFieldProps } from './text-field';

const DEFAULT_HEIGHT = 96;

type TextAreaProps = Omit<TextFieldProps, 'multiline' | 'style'> & {
  minHeight?: number;
};

export function TextArea({ minHeight = DEFAULT_HEIGHT, ...props }: TextAreaProps) {
  return <TextField multiline {...props} style={[styles.area, { minHeight }]} />;
}

const styles = StyleSheet.create({
  area: {
    textAlignVertical: 'top',
  },
});
