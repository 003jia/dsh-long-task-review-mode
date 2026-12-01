import { type ComponentProps } from 'react';
import type { Key } from './locales.ts';
import type { SaveStatus } from './settings-editor.ts';
type Translate = (key: Key) => string;
interface FieldProps {
    name: Key;
    group: SaveStatus;
    t: Translate;
    disabled?: boolean;
}
export declare function Feedback({ group, name, t }: FieldProps): import("react").JSX.Element | null;
export declare function Toggle({ value, change, ...field }: FieldProps & {
    value: boolean;
    change(value: boolean): void;
}): import("react").JSX.Element;
export declare function Choice<T extends string>({ value, change, options, ...field }: FieldProps & {
    value: T;
    change(value: T): void;
    options: readonly (readonly [T, string])[];
}): import("react").JSX.Element;
type InputProps = Pick<ComponentProps<'input'>, 'type' | 'min' | 'max' | 'step' | 'placeholder' | 'autoComplete' | 'required'>;
interface EditProps extends FieldProps, InputProps {
    value: string | number;
    change(value: string): void;
}
export declare function Edit({ value, change, type, name, group, t, ...input }: EditProps): import("react").JSX.Element;
export {};
