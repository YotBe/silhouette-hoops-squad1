import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useBackButton } from '../hooks/useBackButton';

const back = () =>
  new Promise<void>(done => {
    window.addEventListener('popstate', () => setTimeout(done), { once: true });
    window.history.back();
  });

describe('the phone’s back button', () => {
  afterEach(() => vi.restoreAllMocks());

  it('closes what is open first, then goes home, then leaves', async () => {
    let open = true;
    const calls: string[] = [];
    const { rerender } = renderHook(
      ({ away }) =>
        useBackButton(away, () => {
          calls.push(open ? 'close' : 'home');
          const was = open;
          open = false;
          return was;
        }),
      { initialProps: { away: true } },
    );

    await back();
    expect(calls).toEqual(['close']);
    await back();
    expect(calls).toEqual(['close', 'home']);

    rerender({ away: false });
    window.history.pushState('elsewhere', '');
    await back();
    expect(calls).toEqual(['close', 'home']);
  });

  it('leaves no extra step behind when you go home by tapping', () => {
    const leave = vi.spyOn(window.history, 'back').mockImplementation(() => undefined);
    const { rerender } = renderHook(({ away }) => useBackButton(away, () => false), { initialProps: { away: false } });
    rerender({ away: true });
    expect(window.history.state).toBe('faceless');
    rerender({ away: false });
    expect(leave).toHaveBeenCalledTimes(1);
  });
});
