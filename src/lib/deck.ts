import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export function shuffleArray<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface DeckItem {
  id: string;
}

const sessionUsedByDeck = new Map<string, Set<string>>();

function getSessionUsedSet(deckKey: string | undefined, fallbackRef: Set<string>): Set<string> {
  if (!deckKey) return fallbackRef;
  let existing = sessionUsedByDeck.get(deckKey);
  if (!existing) {
    existing = new Set<string>();
    sessionUsedByDeck.set(deckKey, existing);
  }
  return existing;
}

export function useDeck<T extends DeckItem>(items: readonly T[], deckKey?: string) {
  const signature = useMemo(() => items.map((item) => item.id).join('|'), [items]);
  const localUsedRef = useRef<Set<string>>(new Set());

  const [queue, setQueue] = useState<T[]>(() => {
    const used = getSessionUsedSet(deckKey, localUsedRef.current);
    return shuffleArray(items.filter((item) => !used.has(item.id)));
  });
  const [cursor, setCursor] = useState(0);

  const prevSignatureRef = useRef(signature);
  const prevDeckKeyRef = useRef(deckKey);
  const queueRef = useRef(queue);
  const cursorRef = useRef(cursor);

  queueRef.current = queue;
  cursorRef.current = cursor;

  useEffect(() => {
    if (prevSignatureRef.current === signature && prevDeckKeyRef.current === deckKey) {
      return;
    }
    prevSignatureRef.current = signature;
    prevDeckKeyRef.current = deckKey;

    const used = getSessionUsedSet(deckKey, localUsedRef.current);
    const fresh = shuffleArray(items.filter((item) => !used.has(item.id)));
    queueRef.current = fresh;
    cursorRef.current = 0;
    setQueue(fresh);
    setCursor(0);
  }, [signature, deckKey, items]);

  const current = cursor < queue.length ? queue[cursor] : null;
  const remaining = Math.max(0, queue.length - cursor);
  const isExhausted = queue.length === 0 || cursor >= queue.length;

  const markCurrentUsedAndAdvance = useCallback(() => {
    const idx = cursorRef.current;
    const activeQueue = queueRef.current;
    if (idx < activeQueue.length) {
      const drawn = activeQueue[idx];
      getSessionUsedSet(deckKey, localUsedRef.current).add(drawn.id);
      const nextIdx = idx + 1;
      cursorRef.current = nextIdx;
      setCursor(nextIdx);
    }
  }, [deckKey]);

  const reshuffleAll = useCallback(() => {
    getSessionUsedSet(deckKey, localUsedRef.current).clear();
    const fresh = shuffleArray(items);
    queueRef.current = fresh;
    cursorRef.current = 0;
    setQueue(fresh);
    setCursor(0);
  }, [items, deckKey]);

  return {
    current,
    remaining,
    totalInPool: items.length,
    isExhausted,
    markCurrentUsedAndAdvance,
    reshuffleAll,
  };
}
