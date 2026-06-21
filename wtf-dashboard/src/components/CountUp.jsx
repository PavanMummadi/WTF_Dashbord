import { useEffect, useState } from "react";

function parseValue(raw) {
  const isPercent = raw.trim().endsWith("%");
  const isCurrency = raw.trim().startsWith("$");
  const num = parseFloat(raw.replace(/[^0-9.-]/g, ""));
  return { num, isPercent, isCurrency };
}

function format(num, isPercent, isCurrency) {
  if (isCurrency) {
    return `$${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  if (isPercent) {
    return `${num.toFixed(1)}%`;
  }
  return num.toLocaleString("en-US");
}

export default function CountUp({ value, duration = 1100, delay = 0 }) {
  const { num, isPercent, isCurrency } = parseValue(value);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let raf;
    let start;
    let cancelled = false;

    setDisplay(0);

    const timeoutId = setTimeout(() => {
      if (cancelled) return;
      const step = (ts) => {
        if (!start) start = ts;
        const progress = Math.min((ts - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(num * eased);
        if (progress < 1) {
          raf = requestAnimationFrame(step);
        } else {
          setDisplay(num);
        }
      };
      raf = requestAnimationFrame(step);
    }, delay);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [num, duration, delay]);

  return <>{format(display, isPercent, isCurrency)}</>;
}
