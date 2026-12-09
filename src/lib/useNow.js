import { useEffect, useState } from 'react';

// Re-renders every `ms` while `active`. Timers are computed from timestamps,
// so they stay correct even if the phone throttles the page.
export default function useNow(active = true, ms = 250) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return undefined;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), ms);
    const onVis = () => setNow(Date.now());
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
  }, [active, ms]);
  return now;
}
