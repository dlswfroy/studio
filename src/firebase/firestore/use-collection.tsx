'use client';
import { useEffect, useState, useMemo } from 'react';
import type { Query, DocumentData, FirestoreError } from 'firebase/firestore';
import { onSnapshot } from 'firebase/firestore';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export function useCollection<T>(q: Query<DocumentData> | null | undefined) {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  const memoizedQuery = useMemo(() => q, [q?.toString()]);

  useEffect(() => {
    if (memoizedQuery === null || memoizedQuery === undefined) {
      setData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setData(null); // Clear previous data when a new query starts
    const unsubscribe = onSnapshot(
      memoizedQuery,
      (querySnapshot) => {
        const data: T[] = [];
        querySnapshot.forEach((doc) => {
          data.push({ id: doc.id, ...doc.data() } as unknown as T);
        });
        setData(data);
        setLoading(false);
        setError(null);
      },
      async (err) => {
        try {
            const path = (memoizedQuery as any)._query.path.segments.join('/');
            const permissionError = new FirestorePermissionError({
              path,
              operation: 'list',
            });
            errorEmitter.emit('permission-error', permissionError);
        } catch(e) {
            // This might fail if the query is complex, so we have a fallback.
            errorEmitter.emit('permission-error', new FirestorePermissionError({
              path: 'unknown',
              operation: 'list',
            }));
        }
        setError(err);
        setLoading(false);
        setData(null);
      }
    );
    return () => unsubscribe();
  }, [memoizedQuery]);

  return { data, loading, error };
}
