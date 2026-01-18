import { useMemo } from 'react';

// A helper function to only re-compute the query if the dependencies change.
// This is useful for preventing infinite loops in useEffect hooks.
export function useMemoFirebase<T>(
  factory: () => T,
  deps: React.DependencyList | undefined
) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(factory, deps);
}
