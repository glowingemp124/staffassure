import dayjs from 'dayjs';
import { useState, useEffect } from 'react';

const MINUTE = 60 * 1000;

export function useNow() {
  const [now, setNow] = useState(() => dayjs());

  useEffect(() => {
    const timer = setInterval(() => setNow(dayjs()), MINUTE);
    return () => clearInterval(timer);
  }, []);

  return now;
}
