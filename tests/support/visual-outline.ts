import { isValidElement } from 'react';
import { StyleSheet, type StyleProp } from 'react-native';

export type RenderedNode = {
  type: string;
  props: Record<string, unknown>;
  children: (RenderedNode | string)[] | null;
};

type Rendered = RenderedNode | RenderedNode[] | string | null;

const MAX_DEPTH = 6;

const NATIVE_NOISE = ['children', 'collapsable', 'focusable'];

function hash(text: string) {
  let value = 0x811c9dc5;
  for (let index = 0; index < text.length; index++) {
    value = Math.imul(value ^ text.charCodeAt(index), 0x01000193) >>> 0;
  }
  return value.toString(16).padStart(8, '0');
}

function isPlainObject(value: object) {
  const prototype: unknown = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function isEmpty(value: unknown) {
  if (value === undefined || typeof value === 'function') return true;
  return typeof value === 'object' && value !== null && Object.keys(value).length === 0;
}

function simplifyEntries(source: object, depth: number) {
  const entries = Object.entries(source)
    .map(([key, value]) => [key, simplify(value, depth + 1)] as const)
    .filter(([, value]) => !isEmpty(value))
    .sort(([a], [b]) => a.localeCompare(b));
  return Object.fromEntries(entries);
}

function simplify(value: unknown, depth = 0): unknown {
  if (value === null || typeof value !== 'object') return value;
  if (value instanceof Date) return value.toISOString();
  if (isValidElement<object>(value)) return simplifyEntries(value.props, depth);
  if (depth > MAX_DEPTH) return '…';
  if (Array.isArray(value)) return value.map((item) => simplify(item, depth + 1));
  return isPlainObject(value) ? simplifyEntries(value, depth) : undefined;
}

function describeProps(props: Record<string, unknown>) {
  const visible: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (NATIVE_NOISE.includes(key)) continue;
    visible[key] = /style$/i.test(key) ? StyleSheet.flatten(value as StyleProp<object>) : value;
  }
  const text = JSON.stringify(simplifyEntries(visible, 0));
  return text === '{}' ? '' : ` ${text}`;
}

function mergeText(children: (RenderedNode | string)[]) {
  return children.reduce<(RenderedNode | string)[]>((merged, child) => {
    const previous = merged.at(-1);
    if (typeof child === 'string' && typeof previous === 'string') {
      merged[merged.length - 1] = previous + child;
    } else {
      merged.push(child);
    }
    return merged;
  }, []);
}

function outlineLines(node: RenderedNode | string, indent: string): string[] {
  if (typeof node === 'string') return [`${indent}${JSON.stringify(node)}`];
  const children = mergeText(node.children ?? []);
  const lines = children.flatMap((child) => outlineLines(child, `${indent}  `));
  const line = `${indent}${node.type}${describeProps(node.props)}`;
  if (node.type.startsWith('RNSVGSvgView')) {
    const name = String(node.props.className ?? 'svg').replace('lucide ', '');
    return [`${indent}Drawing ${name} ${hash([line, ...lines].join())}`];
  }
  return [line, ...lines];
}

function indentOf(line: string) {
  return line.length - line.trimStart().length;
}

function branchOf(lines: string[], label: string) {
  const start = lines.findIndex((line) => line.includes(`"accessibilityLabel":"${label}"`));
  if (start < 0) throw new Error(`Nothing on screen is labelled "${label}"`);
  const indent = indentOf(lines[start]);
  const length = lines.slice(start + 1).findIndex((line) => indentOf(line) <= indent);
  return lines
    .slice(start, length < 0 ? undefined : start + 1 + length)
    .map((line) => line.slice(indent));
}

export function visualOutline(rendered: Rendered, label?: string) {
  if (rendered === null) return '(nothing)';
  const nodes = Array.isArray(rendered) ? rendered : [rendered];
  const lines = nodes.flatMap((node) => outlineLines(node, ''));
  return `\n${(label ? branchOf(lines, label) : lines).join('\n')}\n`;
}
