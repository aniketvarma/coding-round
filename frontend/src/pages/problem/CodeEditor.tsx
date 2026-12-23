import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { Prec } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { tags as t } from '@lezer/highlight';
import CodeMirror from '@uiw/react-codemirror';
import { useEffect, useMemo, useRef } from 'react';
import type { Language } from '../../api/types';
import { LANGUAGE_NAMES } from '../../lib/labels';

const languageSupport = {
  javascript: () => javascript(),
  python: () => python(),
} satisfies Record<Language, () => unknown>;

// The page's Night shift palette. The focus ring is drawn by the wrapper in styles.css, because CodeMirror's
// gutter would cover the left edge of an outline drawn here.
const editorTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      fontSize: '14px',
      color: 'var(--text)',
      backgroundColor: 'var(--editor-bg)',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-scroller': {
      fontFamily: 'var(--font-code)',
      lineHeight: '1.65',
    },
    '.cm-content': {
      padding: '12px 0',
      caretColor: 'var(--accent)',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: 'var(--accent)',
    },
    '.cm-gutters': {
      backgroundColor: 'var(--editor-bg)',
      color: 'var(--text-faint)',
      border: 'none',
    },
    '.cm-activeLine': {
      backgroundColor: 'var(--editor-line)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'transparent',
      color: 'var(--text-soft)',
    },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection':
      {
        backgroundColor: 'var(--editor-selection)',
      },
    '.cm-matchingBracket, &.cm-focused .cm-matchingBracket': {
      backgroundColor: 'var(--editor-bracket)',
      outline: 'none',
    },
    '.cm-tooltip': {
      backgroundColor: 'var(--panel)',
      border: '1px solid var(--border)',
      color: 'var(--text)',
    },
    '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
      backgroundColor: 'var(--border-strong)',
      color: 'var(--text)',
    },
  },
  { dark: true },
);

// Syntax colours chosen to read on the navy editor; the default style is made for white.
const highlightStyle = HighlightStyle.define([
  {
    tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword],
    color: '#c792ea',
  },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName)],
    color: '#82aaff',
  },
  { tag: [t.number, t.bool, t.null, t.atom], color: '#f78c6c' },
  { tag: [t.string, t.special(t.string), t.regexp], color: '#c3e88d' },
  {
    tag: [t.comment, t.lineComment, t.blockComment, t.docComment],
    color: '#7a8ca8',
    fontStyle: 'italic',
  },
  { tag: [t.typeName, t.className], color: '#ffcb6b' },
  { tag: [t.operator, t.operatorKeyword], color: '#89ddff' },
  { tag: t.self, color: '#ff9b8f' },
  { tag: t.invalid, color: '#ff7a6b' },
]);

const SUBMIT_EVENT = 'editor-submit';

// Highest precedence, because the default keymap uses Mod-Enter to insert a blank line. The editor only
// announces the shortcut with a DOM event; the component below passes it to whatever onSubmit is current,
// so the editor never has to be rebuilt when onSubmit changes.
const submitShortcut = Prec.highest(
  keymap.of([
    {
      key: 'Mod-Enter',
      run: (view) => {
        view.dom.dispatchEvent(new Event(SUBMIT_EVENT, { bubbles: true }));
        return true;
      },
    },
  ]),
);

type Props = {
  language: Language;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function CodeEditor({ language, value, onChange, onSubmit }: Props) {
  const wrapper = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = wrapper.current;
    if (node === null) {
      return;
    }
    node.addEventListener(SUBMIT_EVENT, onSubmit);
    return () => node.removeEventListener(SUBMIT_EVENT, onSubmit);
  }, [onSubmit]);

  const extensions = useMemo(
    () => [
      languageSupport[language](),
      syntaxHighlighting(highlightStyle),
      submitShortcut,
      EditorView.contentAttributes.of({
        'aria-label': `${LANGUAGE_NAMES[language]} code`,
      }),
    ],
    [language],
  );

  return (
    <div ref={wrapper} className="code-editor">
      <CodeMirror
        value={value}
        onChange={onChange}
        extensions={extensions}
        theme={editorTheme}
        height="100%"
        basicSetup={{ foldGutter: false }}
      />
    </div>
  );
}
