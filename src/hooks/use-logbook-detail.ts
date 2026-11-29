import { useEffect, useState } from 'react';

import { Logbook } from '@/types/teacher';
import { parseLogbookRoute } from '@/utils/logbook-route';

type RouteParam = string | string[] | undefined;

export function useLogbookDetail(
  logbookParam: RouteParam,
  logbookId: RouteParam,
  fetchLogbook: (id: number) => Promise<Logbook>,
) {
  const fromRoute = parseLogbookRoute(logbookParam);
  const hasRouteData = fromRoute !== null;
  const rawId = Array.isArray(logbookId) ? logbookId[0] : logbookId;
  const id = Number(rawId);
  const validId = Number.isInteger(id) && id > 0;

  const [fetched, setFetched] = useState<Logbook | null>(null);
  const [loading, setLoading] = useState(!hasRouteData && validId);

  useEffect(() => {
    if (hasRouteData || !validId) {
      return;
    }

    let cancelled = false;
    setLoading(true);

    fetchLogbook(id)
      .then((result) => {
        if (!cancelled) {
          setFetched(result);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFetched(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hasRouteData, validId, id, fetchLogbook]);

  return { logbook: fromRoute ?? fetched, loading };
}