import { useEffect, useState } from 'react';

/**
 * §16 — Animated counter. Counts up from 0 to `target` with an easeOutQuart
 * curve (fast start, smooth deceleration). Returns an integer at every frame.
 */
export function useAnimatedCounter(target: number, duration: number = 1000) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (target === 0) {
      setCount(0);
      return;
    }

    const startTime = Date.now();
    const startValue = 0;
    let frame = 0;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing: easeOutQuart — fast start, smooth deceleration
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const current = Math.round(startValue + (target - startValue) * easeOutQuart);

      setCount(current);

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      }
    };

    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return count;
}

export default useAnimatedCounter;
