import type { PropsRuntime, PropsLocale, InjectFace } from '@deepseek-ai/dsh-client-ui-slots';
import { SettingsEditor } from './settings-editor.ts';
type Props = PropsRuntime<'settings.section'> & PropsLocale<'longTask'> & InjectFace<{
    editor: SettingsEditor;
}>;
export declare function Settings({ editor, t }: Props): import("react").JSX.Element;
export {};
