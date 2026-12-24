import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useKeys } from '../hooks/useKeys';
import { useSheet } from '../hooks/useSheet';

const add = <T extends keyof HTMLElementTagNameMap>(tag: T, parent: Element = document.body) => parent.appendChild(document.createElement(tag));

describe('keyboard shortcuts', () => {
  afterEach(() => document.body.replaceChildren());

  const listen = () => {
    const seen: string[] = [];
    renderHook(() => useKeys(key => !!seen.push(key)));
    return seen;
  };

  it('leave Enter and space to the button that has the focus', () => {
    const seen = listen();
    const label = add('span', add('button'));
    fireEvent.keyDown(label, { key: 'Enter' });
    fireEvent.keyDown(label, { key: ' ' });
    expect(seen).toEqual([]);
    fireEvent.keyDown(label, { key: '1' });
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(seen).toEqual(['1', 'Enter']);
  });

  it('stay out of a field, apart from Escape', () => {
    const seen = listen();
    const field = add('input');
    ['1', 'Enter', 'Escape'].forEach(key => fireEvent.keyDown(field, { key }));
    expect(seen).toEqual(['Escape']);
  });

  it('reach only the sheet while one is open', () => {
    const seen = listen();
    const root = add('div');
    root.className = 'faceless';
    const screen = add('main', root);
    const opener = add('button', screen);
    opener.focus();

    const close = vi.fn();
    const { unmount } = renderHook(() => useSheet(close));
    expect(screen.hasAttribute('inert')).toBe(true);
    fireEvent.keyDown(document.body, { key: '1' });
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(seen).toEqual([]);
    expect(close).toHaveBeenCalledTimes(1);

    opener.blur();
    unmount();
    expect(screen.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(opener);
    fireEvent.keyDown(document.body, { key: '1' });
    expect(seen).toEqual(['1']);
  });
});
