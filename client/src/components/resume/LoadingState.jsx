import { useState, useEffect } from "react";

const STEPS = [
  "Reading PDF text…",
  "Checking standard sections…",
  "Comparing keywords…",
  "Preparing recommendations…"
];

const LoadingState = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % STEPS.length);
    }, 1200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="py-24 flex flex-col items-center justify-center text-center">
      <div
        className="w-7 h-7 rounded-full border-2 animate-spin mb-4"
        style={{
          borderColor: "var(--border)",
          borderTopColor: "var(--accent)"
        }}
      />
      <p className="text-[14px] font-medium" style={{ color: "var(--text-primary)" }}>
        {STEPS[index]}
      </p>
      <p className="mt-1 text-[12px]" style={{ color: "var(--text-muted)" }}>
        This usually takes a couple of seconds.
      </p>
    </div>
  );
};

export default LoadingState;
