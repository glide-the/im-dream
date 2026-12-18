// [Input] User-triggered clipboard writer and success reset delay.
// [Output] Only the latest request may report success or a retryable failure.
// [Pos] Shared clipboard feedback for Web, native messages and embedded charts.
// [Sync] 2026-12-18: Handle missing APIs, rejection and out-of-order results without storing copied payloads in feedback.
import { useCallback, useEffect, useRef, useState } from 'react';

export function useCopyState(resetDelay: number, writeText: (text: string) => Promise<void>, revision?: string | number) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const latest = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setStatus('idle');
    return () => {
      latest.current++;
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, [revision]);

  const copy = useCallback(async (text: string) => {
    const request = ++latest.current;
    if (timer.current !== null) clearTimeout(timer.current);
    setStatus('idle');
    try {
      await writeText(text);
    } catch {
      if (request === latest.current) setStatus('failed');
      return;
    }
    if (request !== latest.current) return;
    setStatus('copied');
    timer.current = setTimeout(() => {
      if (request === latest.current) setStatus('idle');
    }, resetDelay);
  }, [resetDelay, writeText]);

  return { copied: status === 'copied', failed: status === 'failed', copy };
}
