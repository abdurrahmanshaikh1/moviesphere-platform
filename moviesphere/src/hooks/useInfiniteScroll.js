import { useEffect, useRef, useCallback } from 'react';

/**
 * Triggers a callback when the sentinel element enters the viewport.
 * @param {Function} onIntersect - Called when bottom of list is reached
 * @param {boolean} hasMore - Whether more pages are available
 * @param {boolean} loading - Currently loading?
 */
export const useInfiniteScroll = (onIntersect, hasMore, loading) => {
  const sentinelRef = useRef(null);

  const handleIntersect = useCallback(
    (entries) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasMore && !loading) {
        onIntersect();
      }
    },
    [onIntersect, hasMore, loading]
  );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(handleIntersect, {
      root: null,
      rootMargin: '200px',
      threshold: 0,
    });

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [handleIntersect]);

  return sentinelRef;
};
