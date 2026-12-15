import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';

import { useAutosave } from '../useAutosave';

describe('useAutosave', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('saves the latest value once after the delay', () => {
    const save = vi.fn();
    const { rerender } = renderHook(({ value }) => useAutosave(value, save, 500), {
      initialProps: { value: 'a' },
    });
    rerender({ value: 'ab' });
    vi.advanceTimersByTime(300);
    rerender({ value: 'abc' });
    vi.advanceTimersByTime(499);
    expect(save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith('abc');
  });

  it('flushes a pending save on unmount', () => {
    const save = vi.fn();
    const { rerender, unmount } = renderHook(({ value }) => useAutosave(value, save, 500), {
      initialProps: { value: 'a' },
    });
    rerender({ value: 'ab' });
    unmount();
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith('ab');
  });

  it('drops the pending save after cancel', () => {
    const save = vi.fn();
    const { result, rerender, unmount } = renderHook(({ value }) => useAutosave(value, save, 500), {
      initialProps: { value: 'a' },
    });
    rerender({ value: 'ab' });
    result.current.cancel();
    vi.advanceTimersByTime(500);
    unmount();
    expect(save).not.toHaveBeenCalled();
  });
});
