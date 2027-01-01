import dayjs from 'dayjs';
import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

const DATE_FORMAT = 'YYYY-MM-DD';

export function useOperationsDate() {
  const [searchParams, setSearchParams] = useSearchParams();

  const requested = dayjs(searchParams.get('date') ?? undefined);
  const date = (requested.isValid() ? requested : dayjs()).format(DATE_FORMAT);

  const setDate = useCallback(
    (value) => {
      if (!value?.isValid()) return;
      setSearchParams(
        (params) => {
          params.set('date', value.format(DATE_FORMAT));
          return params;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  return { date, setDate };
}
