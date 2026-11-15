import { EditorView } from '@codemirror/view';
import { Extension } from '@codemirror/state';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';

/**
 * Custom CodeMirror 6 Theme strictly adhering to the GDG 8-color palette:
 * - background: Light Blue at 10% (var(--color-light-blue-10))
 * - text: Dark Gray #202124 (var(--color-dark-gray))
 * - keywords: Primary Blue #1A73E8 (var(--color-primary-blue))
 * - strings: Green #34A853 (var(--color-green))
 * - numbers: Red #EA4335 (var(--color-red))
 * - comments: Dark Gray #202124 at 55% opacity (var(--color-dark-gray-55))
 * - function names: Dark Blue #113285 (var(--color-dark-blue))
 */

export const customEditorTheme = EditorView.theme({
  '&': {
    color: 'var(--color-dark-gray)',
    backgroundColor: 'var(--color-light-blue-10)',
    fontSize: '14px',
    borderRadius: '0.75rem',
    border: '1px solid var(--color-dark-gray-12)',
  },
  '.cm-content': {
    padding: '12px 14px',
    caretColor: 'var(--color-primary-blue)',
    fontFamily: "'Fira Code', 'Roboto Mono', ui-monospace, monospace",
    lineHeight: '1.6',
  },
  '&.cm-focused': {
    outline: '2px solid var(--color-primary-blue)',
    outlineOffset: '0px',
  },
  '.cm-cursor, .cm-dropCursor': {
    borderLeftColor: 'var(--color-primary-blue)',
    borderLeftWidth: '2px',
  },
  '&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
    backgroundColor: 'var(--color-light-blue-20) !important',
  },
  '.cm-activeLine': {
    backgroundColor: 'var(--color-light-blue-10)',
  },
  '.cm-gutters': {
    backgroundColor: 'var(--color-white)',
    color: 'var(--color-dark-gray-40)',
    borderRight: '1px solid var(--color-dark-gray-12)',
    borderTopLeftRadius: '0.75rem',
    borderBottomLeftRadius: '0.75rem',
    fontFamily: "'Fira Code', 'Roboto Mono', ui-monospace, monospace",
    fontSize: '12px',
    paddingRight: '6px',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'var(--color-light-blue-15)',
    color: 'var(--color-dark-blue)',
    fontWeight: 'bold',
  },
  '.cm-scroller': {
    overflow: 'auto',
    fontFamily: "'Fira Code', 'Roboto Mono', ui-monospace, monospace",
  },
});

export const customHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--color-primary-blue)', fontWeight: '600' },
  { tag: [tags.name, tags.deleted, tags.character, tags.macroName], color: 'var(--color-dark-gray)' },
  { tag: [tags.function(tags.variableName), tags.labelName], color: 'var(--color-dark-blue)', fontWeight: '600' },
  { tag: [tags.color, tags.constant(tags.name), tags.standard(tags.name)], color: 'var(--color-primary-blue)' },
  { tag: [tags.definition(tags.name), tags.separator], color: 'var(--color-dark-gray)' },
  { tag: [tags.typeName, tags.className, tags.changed, tags.annotation, tags.modifier, tags.self, tags.namespace], color: 'var(--color-dark-blue)' },
  { tag: [tags.number], color: 'var(--color-red)', fontWeight: '500' },
  { tag: [tags.operator, tags.operatorKeyword, tags.url, tags.escape, tags.regexp, tags.link, tags.special(tags.string)], color: 'var(--color-primary-blue)' },
  { tag: [tags.string, tags.special(tags.string)], color: 'var(--color-green)' },
  { tag: tags.comment, color: 'var(--color-dark-gray-55)', fontStyle: 'italic' },
  { tag: tags.strong, fontWeight: 'bold' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.strikethrough, textDecoration: 'line-through' },
  { tag: tags.heading, fontWeight: 'bold', color: 'var(--color-dark-blue)' },
  { tag: tags.atom, color: 'var(--color-red)' },
  { tag: tags.bool, color: 'var(--color-primary-blue)', fontWeight: '600' },
  { tag: tags.invalid, color: 'var(--color-red)' },
]);

export const pythonPaletteTheme: Extension = [
  customEditorTheme,
  syntaxHighlighting(customHighlightStyle),
];
