import { useState, useEffect, useRef } from "react";

const MODES = {
  work: { label: "Focus", duration: 25 * 60, color: "#E84545", accent: "#FF6B6B", bg: "#1A0A0A" },
  short: { label: "Short Break", duration: 5 * 60, color: "#45E88A", accent: "#6BFFB0", bg: "#0A1A10" },
  long: { label: "Long Break", duration: 15 * 60, color: "#4585E8", accent: "#6BB0FF", bg: "#0A101A" },
};

export default function PomodoroTimer() {
  const [mode, setMode] = useState("work");
  const [timeLeft, setTimeLeft] = useState(MODES.work.duration);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const intervalRef = useRef(null);
  const audioCtx = useRef(null);

  const current = MODES[mode];
  const totalDuration = current.duration;
  const progress = 1 - timeLeft / totalDuration;
  const minutes = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const seconds = String(timeLeft % 60).padStart(2, "0");

  const playBeep = () => {
    try {
      if (!audioCtx.current) audioCtx.current = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = audioCtx.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.8);
    } catch (e) {}
  };

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      setIsRunning(false);
      playBeep();
      if (mode === "work") {
        const newSessions = sessions + 1;
        setSessions(newSessions);
        if (newSessions % 4 === 0) {
          switchMode("long");
        } else {
          switchMode("short");
        }
      } else {
        switchMode("work");
      }
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning, timeLeft]);

  const switchMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(MODES[newMode].duration);
  };

  const toggle = () => setIsRunning(!isRunning);

  const reset = () => {
    setIsRunning(false);
    setTimeLeft(current.duration);
  };

  // SVG circle
  const radius = 140;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: current.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "'JetBrains Mono', 'Fira Code', 'SF Mono', monospace",
        transition: "background 0.8s ease",
        position: "relative",
        overflow: "hidden",
        padding: "20px",
      }}
    >
      {/* Ambient glow */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "500px",
          height: "500px",
          borderRadius: "50%",
          background: `radial-gradient(circle, ${current.color}15 0%, transparent 70%)`,
          transition: "background 0.8s ease",
          pointerEvents: "none",
        }}
      />

      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 4 + i * 2 + "px",
            height: 4 + i * 2 + "px",
            borderRadius: "50%",
            background: current.color + "30",
            top: 15 + i * 15 + "%",
            left: 10 + i * 14 + "%",
            animation: `float${i % 3} ${4 + i}s ease-in-out infinite`,
            transition: "background 0.8s ease",
          }}
        />
      ))}

      {/* Mode Tabs */}
      <div
        style={{
          display: "flex",
          gap: "4px",
          marginBottom: "48px",
          background: "#ffffff08",
          borderRadius: "12px",
          padding: "4px",
          backdropFilter: "blur(10px)",
          position: "relative",
          zIndex: 1,
        }}
      >
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            onClick={() => switchMode(key)}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              border: "none",
              cursor: "pointer",
              fontSize: "13px",
              fontFamily: "inherit",
              fontWeight: mode === key ? 700 : 400,
              background: mode === key ? current.color + "25" : "transparent",
              color: mode === key ? current.accent : "#ffffff50",
              transition: "all 0.3s ease",
              letterSpacing: "0.5px",
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Timer Ring */}
      <div style={{ position: "relative", zIndex: 1, marginBottom: "40px" }}>
        <svg width="320" height="320" viewBox="0 0 320 320">
          {/* Track */}
          <circle
            cx="160"
            cy="160"
            r={radius}
            fill="none"
            stroke="#ffffff08"
            strokeWidth="6"
          />
          {/* Progress */}
          <circle
            cx="160"
            cy="160"
            r={radius}
            fill="none"
            stroke={current.color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            transform="rotate(-90 160 160)"
            style={{
              transition: "stroke-dashoffset 0.5s linear, stroke 0.8s ease",
              filter: `drop-shadow(0 0 12px ${current.color}60)`,
            }}
          />
          {/* Glow dot at progress tip */}
          {progress > 0 && (
            <circle
              cx={160 + radius * Math.cos(2 * Math.PI * progress - Math.PI / 2)}
              cy={160 + radius * Math.sin(2 * Math.PI * progress - Math.PI / 2)}
              r="4"
              fill={current.accent}
              style={{
                filter: `drop-shadow(0 0 8px ${current.accent})`,
                transition: "cx 0.5s linear, cy 0.5s linear, fill 0.8s ease",
              }}
            />
          )}
        </svg>

        {/* Time Display */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: "72px",
              fontWeight: 200,
              color: "#ffffffE6",
              letterSpacing: "4px",
              lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {minutes}
            <span style={{ color: current.accent, opacity: isRunning ? 1 : 0.4, transition: "opacity 0.5s ease" }}>:</span>
            {seconds}
          </div>
          <div
            style={{
              fontSize: "11px",
              color: current.accent,
              letterSpacing: "3px",
              textTransform: "uppercase",
              marginTop: "12px",
              opacity: 0.7,
              transition: "color 0.8s ease",
            }}
          >
            {current.label}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: "flex", gap: "16px", alignItems: "center", position: "relative", zIndex: 1 }}>
        <button
          onClick={reset}
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            border: `1px solid #ffffff15`,
            background: "#ffffff08",
            color: "#ffffff60",
            fontSize: "18px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => { e.target.style.background = "#ffffff15"; e.target.style.color = "#ffffffA0"; }}
          onMouseLeave={(e) => { e.target.style.background = "#ffffff08"; e.target.style.color = "#ffffff60"; }}
          title="Reset"
        >
          ↺
        </button>

        <button
          onClick={toggle}
          style={{
            width: "72px",
            height: "72px",
            borderRadius: "50%",
            border: "none",
            background: current.color,
            color: "#fff",
            fontSize: "24px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 4px 30px ${current.color}50`,
            transition: "all 0.3s ease",
            transform: "scale(1)",
          }}
          onMouseEnter={(e) => { e.target.style.transform = "scale(1.08)"; }}
          onMouseLeave={(e) => { e.target.style.transform = "scale(1)"; }}
        >
          {isRunning ? "❚❚" : "▶"}
        </button>

        <button
          onClick={() => {
            if (mode === "work") switchMode("short");
            else switchMode("work");
          }}
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            border: `1px solid #ffffff15`,
            background: "#ffffff08",
            color: "#ffffff60",
            fontSize: "18px",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => { e.target.style.background = "#ffffff15"; e.target.style.color = "#ffffffA0"; }}
          onMouseLeave={(e) => { e.target.style.background = "#ffffff08"; e.target.style.color = "#ffffff60"; }}
          title="Skip"
        >
          ⏭
        </button>
      </div>

      {/* Session Counter */}
      <div
        style={{
          marginTop: "40px",
          display: "flex",
          gap: "8px",
          alignItems: "center",
          position: "relative",
          zIndex: 1,
        }}
      >
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            style={{
              width: "10px",
              height: "10px",
              borderRadius: "50%",
              background: i < sessions % 4 ? current.color : "#ffffff15",
              transition: "background 0.3s ease",
              boxShadow: i < sessions % 4 ? `0 0 8px ${current.color}60` : "none",
            }}
          />
        ))}
        <span
          style={{
            fontSize: "12px",
            color: "#ffffff40",
            marginLeft: "8px",
            fontFamily: "inherit",
          }}
        >
          {sessions} sessions
        </span>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@200;400;700&display=swap');
        @keyframes float0 {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-20px) translateX(10px); }
        }
        @keyframes float1 {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(15px) translateX(-15px); }
        }
        @keyframes float2 {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-10px) translateX(-10px); }
        }
      `}</style>
    </div>
  );
}
