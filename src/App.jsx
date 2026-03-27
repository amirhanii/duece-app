import React, { useState, useEffect, useCallback, useRef } from "react";

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg: "#080c14",
  card: "rgba(255,255,255,0.055)",
  cardBorder: "rgba(255,255,255,0.10)",
  cardHigh: "rgba(255,255,255,0.035)",
  blue: "#5eb4ff",
  amber: "#ffb347",
  green: "#4cd964",
  red: "#ff5b5b",
  purple: "#bf5fff",
  text: "rgba(255,255,255,0.95)",
  textSec: "rgba(255,255,255,0.45)",
  textDim: "rgba(255,255,255,0.22)",
  mono: "monospace",
  sans: "sans-serif",
};

// ─── Default game rules ───────────────────────────────────────────────────────
const DEFAULT_RULES = {
  setsToWin: 2,        // best of 3
  gamesPerSet: 6,
  scoringType: "normal", // "normal" | "golden" | "noad"
  tiebreakEnabled: true,
  finalSetTiebreak: true, // 10-pt match tiebreak instead of full set
};


// ─── Deuce Mark ──────────────────────────────────────────────────────────
function DeuceMark({ size = 32 }) {
  const s = size;
  const cx = s / 2, cy = s / 2;
  const R = s * 0.42;
  const innerR = s * 0.27;
  const dotR = s * 0.07;
  const strokeW = s * 0.055;
  const gapDeg = 9;
  const blue = "#5eb4ff", amber = "#ffb347";
  const dim = "rgba(255,255,255,0.15)";

  const arc = (cx, cy, r, startDeg, endDeg) => {
    const toRad = d => (d * Math.PI) / 180;
    const x1 = cx + r * Math.cos(toRad(startDeg)), y1 = cy + r * Math.sin(toRad(startDeg));
    const x2 = cx + r * Math.cos(toRad(endDeg)), y2 = cy + r * Math.sin(toRad(endDeg));
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };

  const uid = String(size);
  return (
    <svg width={s} height={s} viewBox={"0 0 " + s + " " + s} fill="none">
      <defs>
        <linearGradient id={"ab" + uid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={blue}/>
          <stop offset="100%" stopColor={blue} stopOpacity="0.6"/>
        </linearGradient>
        <linearGradient id={"aa" + uid} x1="100%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor={amber}/>
          <stop offset="100%" stopColor={amber} stopOpacity="0.6"/>
        </linearGradient>
        <filter id={"gf" + uid} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={s * 0.045} result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      {/* Outer arcs */}
      <path d={arc(cx, cy, R, 180 + gapDeg, 360 - gapDeg)} stroke={"url(#ab" + uid + ")"} strokeWidth={strokeW} strokeLinecap="round" filter={"url(#gf" + uid + ")"}/>
      <path d={arc(cx, cy, R, gapDeg, 180 - gapDeg)} stroke={"url(#aa" + uid + ")"} strokeWidth={strokeW} strokeLinecap="round" filter={"url(#gf" + uid + ")"}/>
      {/* Inner diamond */}
      <path d={"M " + cx + " " + (cy-innerR) + " L " + (cx+innerR) + " " + cy + " L " + cx + " " + (cy+innerR) + " L " + (cx-innerR) + " " + cy + " Z"} stroke={dim} strokeWidth={strokeW * 0.45} strokeLinejoin="round"/>
      {/* Diamond fills */}
      <path d={"M " + cx + " " + (cy-innerR) + " L " + (cx+innerR) + " " + cy + " L " + cx + " " + cy} fill={blue} opacity="0.16"/>
      <path d={"M " + cx + " " + (cy-innerR) + " L " + (cx-innerR) + " " + cy + " L " + cx + " " + cy} fill={blue} opacity="0.09"/>
      <path d={"M " + cx + " " + (cy+innerR) + " L " + (cx+innerR) + " " + cy + " L " + cx + " " + cy} fill={amber} opacity="0.16"/>
      <path d={"M " + cx + " " + (cy+innerR) + " L " + (cx-innerR) + " " + cy + " L " + cx + " " + cy} fill={amber} opacity="0.09"/>
      {/* Center dot split */}
      <path d={"M " + cx + " " + (cy-dotR) + " A " + dotR + " " + dotR + " 0 0 1 " + cx + " " + (cy+dotR) + " Z"} fill={blue} filter={"url(#gf" + uid + ")"}/>
      <path d={"M " + cx + " " + (cy+dotR) + " A " + dotR + " " + dotR + " 0 0 1 " + cx + " " + (cy-dotR) + " Z"} fill={amber} filter={"url(#gf" + uid + ")"}/>
    </svg>
  );
}

function AppWordmark({ small }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: small ? 6 : 10 }}>
      <DeuceMark size={small ? 24 : 36} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 0 }}>
        <span style={{ fontFamily: C.sans, fontWeight: "900", fontSize: small ? 15 : 22, letterSpacing: small ? -0.5 : -1, color: C.text, lineHeight: 1 }}>Deu</span>
        <span style={{ fontFamily: C.sans, fontWeight: "900", fontSize: small ? 15 : 22, letterSpacing: small ? -0.5 : -1, color: C.blue, lineHeight: 1 }}>ce</span>
        <span style={{ fontFamily: C.sans, fontWeight: "400", fontSize: small ? 9 : 11, letterSpacing: small ? 1 : 1.5, color: C.textDim, marginLeft: small ? 5 : 7, marginBottom: small ? 1 : 2 }}>PADEL</span>
      </div>
    </div>
  );
}

// ─── Scoring Logic ────────────────────────────────────────────────────────────
const POINTS = ["0", "15", "30", "40"];

function scorePoint(state, team, rules) {
  const opp = 1 - team;
  const { points, games, sets, setsWon, serving, isTiebreak } = state;
  const { gamesPerSet, setsToWin, scoringType, tiebreakEnabled, finalSetTiebreak } = rules;
  let newPoints = [...points], newGames = [...games], newSets = [...sets];
  let newSetsWon = [...setsWon], newServing = serving, newTiebreak = isTiebreak;
  let gameWon = false, setWon = false, matchWon = false;

  const isFinalSet = newSetsWon[0] === setsToWin - 1 && newSetsWon[1] === setsToWin - 1;
  const isFinalSetTiebreak = isFinalSet && finalSetTiebreak && isTiebreak;
  const tiebreakTarget = isFinalSetTiebreak ? 10 : 7;

  if (isTiebreak) {
    newPoints[team] = String(Number(newPoints[team]) + 1);
    const t = Number(newPoints[team]), o = Number(newPoints[opp]);
    if (t >= tiebreakTarget && t - o >= 2) {
      newGames[team]++;
      newSets = [...sets, [...newGames]];
      newSetsWon = [...setsWon]; newSetsWon[team]++;
      if (newSetsWon[team] >= setsToWin) matchWon = true;
      newGames = [0, 0]; newPoints = ["0", "0"]; newTiebreak = false;
      newServing = 1 - serving; gameWon = true; setWon = true;
    }
  } else {
    // Golden point: at deuce, next point wins
    if (scoringType === "golden") {
      if (points[team] === "40" && points[opp] === "40") { gameWon = true; }
      else if (points[team] === "40" && points[opp] === "AD") { gameWon = true; }
      else if (points[team] === "40") { gameWon = true; }
      else if (points[team] === "AD") { gameWon = true; }
      else { newPoints[team] = POINTS[POINTS.indexOf(points[team]) + 1]; }
    }
    // No-Ad: at deuce, next point wins (no AD state)
    else if (scoringType === "noad") {
      if (points[team] === "40" && points[opp] === "40") { gameWon = true; }
      else if (points[team] === "40") { gameWon = true; }
      else { newPoints[team] = POINTS[POINTS.indexOf(points[team]) + 1]; }
    }
    // Normal
    else {
      if (points[team] === "40" && points[opp] === "40") { newPoints[team] = "AD"; }
      else if (points[team] === "AD") { gameWon = true; }
      else if (points[team] === "40" && points[opp] === "AD") { newPoints[team] = "40"; newPoints[opp] = "40"; }
      else if (points[team] === "40") { gameWon = true; }
      else { newPoints[team] = POINTS[POINTS.indexOf(points[team]) + 1]; }
    }

    if (gameWon) {
      newGames[team]++; newPoints = ["0", "0"]; newServing = 1 - serving;
      const g = newGames[team], go = newGames[opp];
      const atTiebreak = g === gamesPerSet && go === gamesPerSet;
      const setWinCondition = g >= gamesPerSet && g - go >= 2;

      if (atTiebreak && tiebreakEnabled) {
        // Final set: use match tiebreak (10pts) if enabled
        if (isFinalSet && finalSetTiebreak) {
          newTiebreak = true;
        } else if (!isFinalSet || !finalSetTiebreak) {
          newTiebreak = true;
        } else {
          // Keep playing games in final set
        }
      } else if (setWinCondition) {
        setWon = true;
        newSets = [...sets, [...newGames]];
        newSetsWon = [...setsWon]; newSetsWon[team]++;
        if (newSetsWon[team] >= setsToWin) matchWon = true;
        newGames = [0, 0];
      }
    }
  }

  return {
    points: newPoints, games: newGames, sets: newSets, setsWon: newSetsWon,
    serving: newServing, isTiebreak: newTiebreak,
    winner: matchWon ? team : state.winner,
    _event: matchWon ? "match" : setWon ? "set" : gameWon ? "game" : "point",
  };
}

const initialState = () => ({
  points: ["0","0"], games: [0,0], sets: [],
  setsWon: [0,0], serving: 0, isTiebreak: false, winner: null,
});

// ─── Shared UI ────────────────────────────────────────────────────────────────
function Label({ children, color }) {
  return <div style={{ fontSize: "9px", fontWeight: "700", letterSpacing: "1px", color: color || C.textDim, fontFamily: C.sans, textTransform: "uppercase", marginBottom: "4px" }}>{children}</div>;
}
function StatusPill({ children, color }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "5px", padding: "4px 10px", borderRadius: "100px", background: `${color}20`, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)", border: `1px solid ${color}55`, boxShadow: `0 2px 12px ${color}22`, fontSize: "11px", fontWeight: "600", letterSpacing: "0.5px", color, fontFamily: C.sans }}>
      <div style={{ width: 5, height: 5, borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}` }} />
      {children}
    </div>
  );
}
function Card({ children, style, accent }) {
  return (
    <div style={{ background: C.card, backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", borderRadius: "22px", overflow: "hidden", border: `1px solid ${accent ? accent+"55" : C.cardBorder}`, boxShadow: accent ? `0 8px 32px ${accent}22, 0 1px 0 rgba(255,255,255,0.12) inset` : "0 8px 32px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.08) inset", ...style }}>
      {children}
    </div>
  );
}
function SectionHeader({ children }) {
  return <div style={{ fontSize: "10px", fontWeight: "700", letterSpacing: "1px", color: C.textDim, fontFamily: C.sans, textTransform: "uppercase", padding: "20px 0 8px" }}>{children}</div>;
}

// Option selector row — e.g. "6  |  [8]  |  10"
function OptionRow({ label, sublabel, options, value, onChange, accent }) {
  const col = accent || C.blue;
  return (
    <div style={{ padding: "14px 18px", borderBottom: `1px solid ${C.cardBorder}` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontSize: "14px", color: C.text, fontFamily: C.sans, fontWeight: "500" }}>{label}</div>
          {sublabel && <div style={{ fontSize: "11px", color: C.textDim, fontFamily: C.sans, marginTop: "2px" }}>{sublabel}</div>}
        </div>
        <div style={{ display: "flex", gap: "4px" }}>
          {options.map(opt => {
            const active = opt.value === value;
            return (
              <button key={opt.value} onClick={() => onChange(opt.value)} style={{ padding: "6px 12px", borderRadius: "8px", background: active ? `${col}22` : "rgba(255,255,255,0.04)", border: `1px solid ${active ? col+"66" : "rgba(255,255,255,0.08)"}`, color: active ? col : C.textDim, fontSize: "12px", fontWeight: active ? "700" : "500", fontFamily: C.sans, cursor: "pointer", transition: "all 0.15s", boxShadow: active ? `0 0 12px ${col}22` : "none" }}>
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ToggleRow({ label, sublabel, value, onChange, accent }) {
  const col = accent || C.blue;
  return (
    <div style={{ padding: "14px 18px", borderBottom: `1px solid ${C.cardBorder}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <div>
        <div style={{ fontSize: "14px", color: C.text, fontFamily: C.sans, fontWeight: "500" }}>{label}</div>
        {sublabel && <div style={{ fontSize: "11px", color: C.textDim, fontFamily: C.sans, marginTop: "2px" }}>{sublabel}</div>}
      </div>
      <div onClick={() => onChange(!value)} style={{ width: 44, height: 26, borderRadius: "100px", background: value ? `${col}44` : "rgba(255,255,255,0.08)", border: `1px solid ${value ? col+"66" : "rgba(255,255,255,0.12)"}`, position: "relative", cursor: "pointer", transition: "all 0.2s", boxShadow: value ? `0 0 12px ${col}33` : "none" }}>
        <div style={{ position: "absolute", top: 3, left: value ? 21 : 3, width: 18, height: 18, borderRadius: "50%", background: value ? col : "rgba(255,255,255,0.3)", transition: "all 0.2s", boxShadow: value ? `0 0 8px ${col}` : "none" }} />
      </div>
    </div>
  );
}

function SettingRow({ label, sub, right }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: `1px solid ${C.cardBorder}` }}>
      <div>
        <div style={{ fontSize: "14px", color: C.text, fontFamily: C.sans, fontWeight: "500" }}>{label}</div>
        {sub && <div style={{ fontSize: "11px", color: C.textDim, fontFamily: C.sans, marginTop: "2px" }}>{sub}</div>}
      </div>
      {right && <div style={{ fontSize: "13px", color: C.textSec, fontFamily: C.sans }}>{right}</div>}
    </div>
  );
}

// ─── Flash ────────────────────────────────────────────────────────────────────
function Flash({ show, text, sub }) {
  return (
    <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", opacity: show ? 1 : 0, transition: "opacity 0.2s" }}>
      <div style={{ background: "rgba(12,18,32,0.7)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.18)", borderTop: "1px solid rgba(255,255,255,0.3)", borderRadius: "24px", padding: "22px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", boxShadow: "0 24px 64px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.15) inset", transform: show ? "scale(1) translateY(0)" : "scale(0.92) translateY(8px)", transition: "transform 0.25s cubic-bezier(0.34,1.56,0.64,1)" }}>
        <div style={{ fontSize: "10px", letterSpacing: "4px", color: C.textDim, fontFamily: C.sans }}>{sub}</div>
        <div style={{ fontSize: "32px", fontWeight: "800", color: C.text, fontFamily: C.sans, letterSpacing: "-1px" }}>{text}</div>
      </div>
    </div>
  );
}

// ─── Share Card ───────────────────────────────────────────────────────────────
function ShareCard({ state, names, onClose }) {
  const canvasRef = useRef();
  const [copied, setCopied] = useState(false);
  const { sets, winner, games, points } = state;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = 600, H = 800;
    canvas.width = W; canvas.height = H;
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, "#080c14"); bgGrad.addColorStop(0.5, "#0d1628"); bgGrad.addColorStop(1, "#080c14");
    ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, W, H);
    const g1 = ctx.createRadialGradient(120, 120, 0, 120, 120, 280);
    g1.addColorStop(0, "rgba(94,180,255,0.18)"); g1.addColorStop(1, "transparent");
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(480, 600, 0, 480, 600, 250);
    g2.addColorStop(0, "rgba(255,179,71,0.14)"); g2.addColorStop(1, "transparent");
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,0.03)"; ctx.lineWidth = 1.5;
    [[60,60,540,60],[60,740,540,740],[60,60,60,740],[540,60,540,740],[60,400,540,400],[300,60,300,400],[300,400,300,740],[60,200,540,200],[60,600,540,600]].forEach(([x1,y1,x2,y2]) => {
      ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
    });
    ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.font = "500 13px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("DEUCE", W/2, 80);
    ctx.fillStyle = "rgba(255,255,255,0.2)"; ctx.font = "400 11px sans-serif";
    ctx.fillText(new Date().toLocaleDateString("en-GB", { day:"numeric", month:"long", year:"numeric" }), W/2, 105);
    ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(60, 125); ctx.lineTo(540, 125); ctx.stroke();
    [0,1].forEach(t => {
      const y = t === 0 ? 200 : 460;
      const accent = t === 0 ? "#5eb4ff" : "#ffb347";
      const isW = winner === t;
      if (isW) {
        const barGrad = ctx.createLinearGradient(60, y-60, 540, y-60);
        barGrad.addColorStop(0, accent+"00"); barGrad.addColorStop(0.3, accent+"22"); barGrad.addColorStop(1, accent+"00");
        ctx.fillStyle = barGrad; ctx.fillRect(60, y-70, 480, 120);
      }
      ctx.fillStyle = isW ? accent : "rgba(255,255,255,0.55)";
      ctx.font = `700 ${isW?"28px":"24px"} sans-serif`; ctx.textAlign = "left";
      ctx.fillText(names[t].toUpperCase(), 80, y - 20);
      ctx.fillStyle = isW ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.3)";
      ctx.font = "600 15px monospace"; ctx.textAlign = "left";
      ctx.fillText(sets.map(s => `${s[t]}-${s[1-t]}`).join("   "), 80, y + 18);
      ctx.fillStyle = isW ? accent : "rgba(255,255,255,0.2)";
      ctx.font = "800 80px monospace"; ctx.textAlign = "right";
      ctx.fillText(String(games[t]), 520, y + 20);
      if (t === 0) {
        ctx.strokeStyle = "rgba(255,255,255,0.06)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(60, 340); ctx.lineTo(540, 340); ctx.stroke();
      }
    });
    ctx.fillStyle = "rgba(255,255,255,0.12)"; ctx.font = "500 11px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("tracked with Deuce", W/2, 760);
  }, [state, names]);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.download = "deuce-result.png";
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };
  const handleCopy = async () => {
    try {
      canvasRef.current.toBlob(async blob => {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        setCopied(true); setTimeout(() => setCopied(false), 2000);
      });
    } catch { handleDownload(); }
  };

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(20px)", zIndex: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: "340px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ fontSize: "13px", letterSpacing: "0px", color: C.textDim, textAlign: "center", fontFamily: C.sans, fontWeight: "600" }}>Share Result</div>
        <canvas ref={canvasRef} style={{ width: "100%", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.1)" }} />
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={handleCopy} style={{ flex: 1, padding: "13px", background: `${C.blue}15`, backdropFilter: "blur(12px)", border: `1px solid ${C.blue}40`, borderRadius: "14px", color: C.blue, fontSize: "13px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: "pointer" }}>{copied ? "COPIED!" : "COPY IMAGE"}</button>
          <button onClick={handleDownload} style={{ flex: 1, padding: "13px", background: "rgba(255,255,255,0.05)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "14px", color: C.textSec, fontSize: "13px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: "pointer" }}>SAVE</button>
        </div>
        <button onClick={onClose} style={{ padding: "11px", background: "transparent", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "14px", color: C.textDim, fontSize: "13px", letterSpacing: "0px", fontFamily: C.sans, cursor: "pointer" }}>CLOSE</button>
      </div>
    </div>
  );
}

// ─── Live Score Modal ─────────────────────────────────────────────────────────
function LiveScoreModal({ liveId, state, names, onClose }) {
  const [copied, setCopied] = useState(false);
  const fakeUrl = `deuce.app/live/${liveId}`;
  const { points, games, sets, serving, isTiebreak, winner } = state;
  const statusColor = winner !== null ? C.green : isTiebreak ? C.amber : C.blue;
  const statusText = winner !== null ? "MATCH OVER" : isTiebreak ? "TIEBREAK" : "LIVE";

  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(20px)", zIndex: 400, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: "480px", background: "rgba(8,12,20,0.92)", backdropFilter: "blur(40px)", border: "1px solid rgba(255,255,255,0.12)", borderTop: "1px solid rgba(255,255,255,0.22)", borderRadius: "24px 24px 0 0", padding: "24px 20px 40px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <div style={{ fontSize: "14px", fontWeight: "700", letterSpacing: "0px", color: C.text, fontFamily: C.sans }}>Live Score Link</div>
          <button onClick={onClose} style={{ background: "transparent", border: "none", color: C.textDim, fontSize: "18px", cursor: "pointer" }}>x</button>
        </div>
        <Card style={{ marginBottom: "16px", padding: "16px 18px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <div style={{ fontSize: "10px", letterSpacing: "3px", color: C.textDim, fontFamily: C.sans }}>LIVE PREVIEW</div>
            <StatusPill color={statusColor}>{statusText}</StatusPill>
          </div>
          {[0,1].map(t => {
            const accent = t === 0 ? C.blue : C.amber;
            return (
              <div key={t} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: t === 0 ? `1px solid ${C.cardBorder}` : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: 7, height: 7, borderRadius: "50%", background: serving === t ? accent : "transparent", border: `1.5px solid ${serving === t ? accent : C.textDim}`, boxShadow: serving === t ? `0 0 6px ${accent}` : "none" }} />
                  <div style={{ fontSize: "13px", fontWeight: "700", color: winner === t ? accent : C.text, fontFamily: C.sans }}>{names[t]}</div>
                  <div style={{ display: "flex", gap: "3px" }}>
                    {sets.map((s,i) => <div key={i} style={{ fontSize: "10px", color: s[t] > s[1-t] ? accent : C.textDim, fontFamily: C.mono }}>{s[t]}</div>)}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
                  <div style={{ fontSize: "13px", color: C.textSec, fontFamily: C.mono }}>{games[t]}</div>
                  <div style={{ fontSize: "22px", fontWeight: "800", color: points[t] === "AD" ? C.green : C.text, fontFamily: C.mono, minWidth: "36px", textAlign: "right" }}>{points[t]}</div>
                </div>
              </div>
            );
          })}
        </Card>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", marginBottom: "12px" }}>
          <div style={{ flex: 1, fontSize: "12px", color: C.textSec, fontFamily: C.mono, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{fakeUrl}</div>
          <button onClick={() => { navigator.clipboard.writeText(fakeUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }} style={{ flexShrink: 0, padding: "6px 12px", background: `${C.blue}20`, border: `1px solid ${C.blue}44`, borderRadius: "8px", color: C.blue, fontSize: "12px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: "pointer" }}>{copied ? "COPIED" : "COPY"}</button>
        </div>
        <div style={{ display: "flex", gap: "6px", alignItems: "flex-start" }}>
          <div style={{ width: 5, height: 5, borderRadius: "50%", background: C.green, flexShrink: 0, marginTop: "3px", animation: "blink 2s ease-in-out infinite" }} />
          <div style={{ fontSize: "11px", color: C.textDim, fontFamily: C.sans, lineHeight: "1.6" }}>Anyone with this link can watch the score update live. Share it in your WhatsApp group before the match starts.</div>
        </div>
      </div>
    </div>
  );
}

// ─── SCOREBOARD PAGE ─────────────────────────────────────────────────────────
function PlayerCard({ side, name, onNameChange, points, games, sets, serving, isWinner, onScore, disabled, isTiebreak, rules }) {
  const [editing, setEditing] = useState(false);
  const accent = side === 0 ? C.blue : C.amber;
  const isFinalSet = sets.length === rules.setsToWin * 2 - 2;
  const isFinalSetTb = isFinalSet && rules.finalSetTiebreak && isTiebreak;
  const tbLabel = isFinalSetTb ? "MATCH TIEBREAK" : "TIEBREAK";
  return (
    <Card accent={isWinner ? accent : null}>
      <div style={{ padding: "13px 18px", background: "rgba(255,255,255,0.04)", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: serving ? accent : "transparent", border: `1.5px solid ${serving ? accent : C.textDim}`, boxShadow: serving ? `0 0 8px ${accent}` : "none", transition: "all 0.3s", flexShrink: 0 }} />
          {editing ? (
            <input value={name} onChange={e => onNameChange(e.target.value.toUpperCase())} onBlur={() => setEditing(false)} onKeyDown={e => e.key === "Enter" && setEditing(false)} autoFocus style={{ background: "transparent", border: "none", borderBottom: `1px solid ${accent}`, outline: "none", color: C.text, fontSize: "12px", fontWeight: "700", letterSpacing: "2px", fontFamily: C.sans, width: "130px" }} />
          ) : (
            <div onClick={() => setEditing(true)} style={{ fontSize: "12px", fontWeight: "700", letterSpacing: "2px", color: isWinner ? accent : C.text, fontFamily: C.sans, cursor: "pointer" }}>{name}</div>
          )}
        </div>
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          {sets.map((s, i) => (
            <div key={i} style={{ width: 22, height: 22, borderRadius: "6px", background: s[side] > s[1-side] ? `${accent}22` : "transparent", border: `1px solid ${s[side] > s[1-side] ? accent+"66" : C.cardBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", fontWeight: "700", color: s[side] > s[1-side] ? accent : C.textDim, fontFamily: C.mono }}>{s[side]}</div>
          ))}
          {isWinner && <StatusPill color={accent}>WON</StatusPill>}
        </div>
      </div>
      <div style={{ padding: "18px 18px 14px", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "12px" }}>
        <div>
          <Label>{isTiebreak ? tbLabel : "POINTS"}</Label>
          <div style={{ fontFamily: C.mono, fontSize: "clamp(52px,16vw,72px)", fontWeight: "700", color: points === "AD" ? C.green : points === "40" ? accent : C.text, letterSpacing: "-3px", lineHeight: 1 }}>{points}</div>
        </div>
        <div style={{ width: "1px", alignSelf: "stretch", background: C.cardBorder, flexShrink: 0 }} />
        <div style={{ flex: 1, textAlign: "center" }}>
          <Label>GAMES</Label>
          <div style={{ fontFamily: C.mono, fontSize: "clamp(36px,11vw,52px)", fontWeight: "700", color: C.textSec, letterSpacing: "-2px", lineHeight: 1 }}>{games}</div>
        </div>
      </div>
      <div style={{ padding: "0 14px 14px" }}>
        <button onClick={onScore} disabled={disabled}
          style={{ width: "100%", padding: "14px", background: disabled ? "rgba(255,255,255,0.03)" : `${accent}18`, backdropFilter: "blur(8px)", border: `1px solid ${disabled ? "rgba(255,255,255,0.07)" : accent+"55"}`, borderTop: `1px solid ${disabled ? "rgba(255,255,255,0.07)" : accent+"88"}`, borderRadius: "14px", color: disabled ? C.textDim : accent, fontSize: "14px", fontWeight: "700", letterSpacing: "0px", fontFamily: C.sans, cursor: disabled ? "not-allowed" : "pointer", transition: "all 0.15s", boxShadow: disabled ? "none" : `0 4px 16px ${accent}18` }}
          onMouseEnter={e => { if (!disabled) { e.currentTarget.style.background = `${accent}28`; }}}
          onMouseLeave={e => { if (!disabled) { e.currentTarget.style.background = `${accent}18`; }}}
          onMouseDown={e => { if (!disabled) e.currentTarget.style.transform = "scale(0.98)"; }}
          onMouseUp={e => { e.currentTarget.style.transform = "scale(1)"; }}>
          + POINT
        </button>
      </div>
    </Card>
  );
}

function ScoreboardPage({ state, names, setNames, onScore, onUndo, onReset, undoStack, onShare, onLive, rules, onLandscape }) {
  const { points, games, sets, serving, isTiebreak, winner } = state;
  const setsTotal = rules.setsToWin * 2 - 1;
  const matchStatus = winner !== null ? "MATCH OVER" : isTiebreak ? (sets.length === setsTotal - 1 && rules.finalSetTiebreak ? "MATCH TB" : "TIEBREAK") : sets.length > 0 ? `SET ${sets.length + 1}` : "LIVE";
  const statusColor = winner !== null ? C.green : isTiebreak ? C.amber : C.blue;

  // Rules summary tag
  const rulesTag = `BO${rules.setsToWin*2-1} · ${rules.gamesPerSet} games · ${rules.scoringType === "golden" ? "Golden Pt" : rules.scoringType === "noad" ? "No-Ad" : "Normal"}`;

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "12px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <AppWordmark />
          <div style={{ fontSize: "9px", color: C.textDim, letterSpacing: "1.5px", fontFamily: C.mono }}>{rulesTag}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px" }}>
          <StatusPill color={statusColor}>{matchStatus}</StatusPill>
          {winner === null && <div style={{ fontSize: "10px", color: C.textDim }}>{names[serving]} serving</div>}
          {winner !== null && <div style={{ fontSize: "10px", color: C.textSec }}>{names[winner]} wins</div>}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {[0,1].map(t => (
          <PlayerCard key={t} side={t} name={names[t]} onNameChange={v => setNames(n => { const nn=[...n]; nn[t]=v; return nn; })}
            points={points[t]} games={games[t]} sets={sets} serving={serving===t}
            isWinner={winner===t} onScore={() => onScore(t)} disabled={winner!==null}
            isTiebreak={isTiebreak} rules={rules} />
        ))}
      </div>

      <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
        <button onClick={onUndo} disabled={!undoStack.length} style={{ flex: 1, padding: "13px", background: "rgba(255,255,255,0.05)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.10)", borderTop: "1px solid rgba(255,255,255,0.18)", borderRadius: "14px", color: undoStack.length ? C.textSec : C.textDim, fontSize: "13px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: undoStack.length ? "pointer" : "not-allowed", transition: "all 0.15s" }}
          onMouseEnter={e => { if (undoStack.length) e.currentTarget.style.borderColor = C.blue+"55"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)"; }}>
          undo
        </button>
        <button onClick={onReset} style={{ flex: 1, padding: "13px", background: "rgba(255,255,255,0.05)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.10)", borderTop: "1px solid rgba(255,255,255,0.18)", borderRadius: "14px", color: C.textSec, fontSize: "13px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: "pointer", transition: "all 0.15s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = C.red+"55"; e.currentTarget.style.color = C.red; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.10)"; e.currentTarget.style.color = C.textSec; }}>
          new match
        </button>
      </div>

      <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
        <button onClick={onLive} style={{ flex: 1, padding: "13px", background: `${C.blue}12`, backdropFilter: "blur(16px)", border: `1px solid ${C.blue}33`, borderTop: `1px solid ${C.blue}55`, borderRadius: "14px", color: C.blue, fontSize: "13px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: "pointer", transition: "all 0.15s", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
          onMouseEnter={e => { e.currentTarget.style.background = `${C.blue}22`; }}
          onMouseLeave={e => { e.currentTarget.style.background = `${C.blue}12`; }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.blue, boxShadow: `0 0 6px ${C.blue}`, animation: "blink 1.5s ease-in-out infinite" }} />
          live link
        </button>
        <button onClick={onShare} style={{ flex: 1, padding: "13px", background: `${C.green}12`, backdropFilter: "blur(16px)", border: `1px solid ${C.green}33`, borderTop: `1px solid ${C.green}55`, borderRadius: "14px", color: C.green, fontSize: "13px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: "pointer", transition: "all 0.15s" }}
          onMouseEnter={e => { e.currentTarget.style.background = `${C.green}22`; }}
          onMouseLeave={e => { e.currentTarget.style.background = `${C.green}12`; }}>
          share result
        </button>
      </div>

      <button onClick={onLandscape} style={{ width: "100%", marginTop: "8px", padding: "14px", background: "rgba(255,255,255,0.04)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.09)", borderTop: "1px solid rgba(255,255,255,0.16)", borderRadius: "14px", color: C.textSec, fontSize: "13px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", transition: "all 0.15s" }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.2)"; e.currentTarget.style.color = C.text; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.09)"; e.currentTarget.style.color = C.textSec; }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"><rect x="2" y="6" width="20" height="12" rx="3" stroke="currentColor" strokeWidth="2"/><line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
        COURT DISPLAY MODE
      </button>

      <div style={{ marginTop: "8px", padding: "10px 16px", background: "rgba(255,255,255,0.04)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.09)", borderTop: "1px solid rgba(255,255,255,0.16)", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: C.blue, boxShadow: `0 0 6px ${C.blue}`, animation: "blink 2s ease-in-out infinite" }} />
          <span style={{ fontSize: "11px", letterSpacing: "0px", color: C.textDim, fontWeight: "500" }}>Bluetooth Ready</span>
        </div>
        <span style={{ fontSize: "11px", letterSpacing: "0px", color: C.textDim }}>
          <span style={{ color: C.blue }}>LEFT</span> {"->"} P1 {"  "}
          <span style={{ color: C.amber }}>RIGHT</span> {"->"} P2
        </span>
      </div>
    </div>
  );
}

// ─── HISTORY PAGE ─────────────────────────────────────────────────────────────
function HistoryPage({ history }) {
  const finished = history.filter(m => m.winner !== null);
  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <AppWordmark small />
        <div style={{ fontSize: "20px", fontWeight: "800", color: C.text, letterSpacing: "-0.5px", marginTop: "10px" }}>Match History</div>
      </div>
      {finished.length === 0 ? (
        <Card><div style={{ padding: "48px 24px", textAlign: "center" }}>
          <div style={{ fontSize: "32px", marginBottom: "12px" }}>🎾</div>
          <div style={{ fontSize: "14px", color: C.textSec }}>No completed matches yet</div>
        </div></Card>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {[...finished].reverse().map((m, i) => (
            <Card key={i}><div style={{ padding: "16px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {[0,1].map(t => (
                    <div key={t} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: m.winner===t?(t===0?C.blue:C.amber):"transparent", border: `1.5px solid ${m.winner===t?(t===0?C.blue:C.amber):C.textDim}`, flexShrink: 0 }} />
                      <div style={{ fontSize: "14px", fontWeight: m.winner===t?"700":"400", color: m.winner===t?C.text:C.textDim }}>{m.names[t]}</div>
                      {m.winner===t && <StatusPill color={t===0?C.blue:C.amber}>WON</StatusPill>}
                    </div>
                  ))}
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: "13px", color: C.textSec, fontFamily: C.mono, marginBottom: "6px" }}>{m.sets.map(s=>`${s[0]}-${s[1]}`).join("  ")}</div>
                  <div style={{ fontSize: "10px", color: C.textDim }}>{m.date}</div>
                  {m.rules && <div style={{ fontSize: "9px", color: C.textDim, marginTop: "3px", fontFamily: C.mono }}>{m.rules}</div>}
                </div>
              </div>
            </div></Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── SETTINGS PAGE ────────────────────────────────────────────────────────────
function SettingsPage({ names, setNames, keyMap, setKeyMap, rules, setRules, onApplyRules }) {
  const [editingName, setEditingName] = useState(null);
  const [tempName, setTempName] = useState("");
  const [localRules, setLocalRules] = useState({ ...rules });
  const [saved, setSaved] = useState(false);
  const keyOptions = ["ArrowLeft / ArrowRight", "A / D", "1 / 2", "Volume Up / Down"];

  const rulesChanged = JSON.stringify(localRules) !== JSON.stringify(rules);

  const handleSaveRules = () => {
    onApplyRules(localRules);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <div style={{ fontSize: "11px", letterSpacing: "3px", color: C.textDim, marginBottom: "4px" }}>DEUCE</div>
        <div style={{ fontSize: "26px", fontWeight: "800", color: C.text, letterSpacing: "-1px" }}>Settings</div>
      </div>

      {/* Game Setup */}
      <SectionHeader>Game Setup</SectionHeader>
      <Card>
        <OptionRow label="Sets to win" sublabel="Best of 1, 3 or 5"
          options={[{value:1,label:"1"},{value:2,label:"3"},{value:3,label:"5"}]}
          value={localRules.setsToWin} onChange={v => setLocalRules(r => ({...r, setsToWin: v}))} />
        <OptionRow label="Games per set"
          options={[{value:4,label:"4"},{value:6,label:"6"},{value:8,label:"8"}]}
          value={localRules.gamesPerSet} onChange={v => setLocalRules(r => ({...r, gamesPerSet: v}))} accent={C.amber} />
        <OptionRow label="Scoring type" sublabel={localRules.scoringType === "golden" ? "Next point wins at deuce" : localRules.scoringType === "noad" ? "No advantage state" : "Standard tennis scoring"}
          options={[{value:"normal",label:"Normal"},{value:"noad",label:"No-Ad"},{value:"golden",label:"Golden"}]}
          value={localRules.scoringType} onChange={v => setLocalRules(r => ({...r, scoringType: v}))} accent={C.purple} />
        <ToggleRow label="Tiebreak enabled" sublabel={`At ${localRules.gamesPerSet}-${localRules.gamesPerSet}`}
          value={localRules.tiebreakEnabled} onChange={v => setLocalRules(r => ({...r, tiebreakEnabled: v}))} />
        <ToggleRow label="Final set match tiebreak" sublabel="10-point tiebreak instead of full final set"
          value={localRules.finalSetTiebreak} onChange={v => setLocalRules(r => ({...r, finalSetTiebreak: v}))}
          accent={C.amber} />
        <div style={{ padding: "14px 18px", borderBottom: "none" }}>
          <button onClick={handleSaveRules} style={{ width: "100%", padding: "13px", background: rulesChanged ? `${C.blue}20` : "rgba(255,255,255,0.04)", border: `1px solid ${rulesChanged ? C.blue+"55" : "rgba(255,255,255,0.08)"}`, borderRadius: "12px", color: saved ? C.green : rulesChanged ? C.blue : C.textDim, fontSize: "13px", fontWeight: "600", letterSpacing: "0px", fontFamily: C.sans, cursor: rulesChanged ? "pointer" : "default", transition: "all 0.2s" }}>
            {saved ? "APPLIED!" : rulesChanged ? "APPLY TO NEXT MATCH" : "NO CHANGES"}
          </button>
        </div>
      </Card>

      {/* Player Names */}
      <SectionHeader>Player Names</SectionHeader>
      <Card>
        {[0,1].map(t => (
          <div key={t} style={{ padding: "14px 18px", borderBottom: t===0?`1px solid ${C.cardBorder}`:"none", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: t===0?C.blue:C.amber }} />
              <div style={{ fontSize: "12px", color: C.textDim, letterSpacing: "1px" }}>PLAYER {t+1}</div>
            </div>
            {editingName === t ? (
              <input value={tempName} onChange={e => setTempName(e.target.value.toUpperCase())}
                onBlur={() => { setNames(n => { const nn=[...n]; nn[t]=tempName||nn[t]; return nn; }); setEditingName(null); }}
                onKeyDown={e => { if (e.key==="Enter") { setNames(n => { const nn=[...n]; nn[t]=tempName||nn[t]; return nn; }); setEditingName(null); }}}
                autoFocus style={{ background: "transparent", border: "none", borderBottom: `1px solid ${t===0?C.blue:C.amber}`, outline: "none", color: C.text, fontSize: "14px", fontWeight: "600", fontFamily: C.sans, textAlign: "right", width: "130px" }} />
            ) : (
              <div onClick={() => { setTempName(names[t]); setEditingName(t); }} style={{ fontSize: "14px", fontWeight: "600", color: C.text, cursor: "pointer" }}>{names[t]}</div>
            )}
          </div>
        ))}
      </Card>

      {/* Button Mapping */}
      <SectionHeader>Button Mapping</SectionHeader>
      <Card>
        <div style={{ padding: "14px 18px" }}>
          <Label>KEYBOARD / BLUETOOTH KEY PAIR</Label>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" }}>
            {keyOptions.map(opt => (
              <div key={opt} onClick={() => setKeyMap(opt)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "11px 14px", borderRadius: "10px", background: keyMap===opt?`${C.blue}18`:"rgba(255,255,255,0.03)", border: `1px solid ${keyMap===opt?C.blue+"55":C.cardBorder}`, cursor: "pointer", transition: "all 0.15s" }}>
                <div style={{ fontSize: "13px", color: keyMap===opt?C.blue:C.textSec, fontFamily: C.mono }}>{opt}</div>
                {keyMap===opt && <div style={{ width: 7, height: 7, borderRadius: "50%", background: C.blue, boxShadow: `0 0 8px ${C.blue}` }} />}
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── CONNECT PAGE ─────────────────────────────────────────────────────────────
function ConnectPage() {
  const steps = [
    { n: "01", title: "Power on your buttons", body: "Press and hold for 3 seconds until the LED flashes.", icon: "🔋" },
    { n: "02", title: "Open Bluetooth settings", body: "On your phone, go to Settings then Bluetooth and turn it on.", icon: "📱" },
    { n: "03", title: "Pair each button", body: "Each button shows as AB Shutter3 or iTag. Tap to pair. Repeat for the second button.", icon: "🔗" },
    { n: "04", title: "Test in the app", body: "Go to Settings and select the key mapping that matches your buttons.", icon: "✅" },
    { n: "05", title: "Pin to shirt", body: "Left side for Player 1, right side for Player 2. Ready to play!", icon: "👕" },
  ];
  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <AppWordmark small />
        <div style={{ fontSize: "20px", fontWeight: "800", color: C.text, letterSpacing: "-0.5px", marginTop: "10px" }}>Connect Buttons</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {steps.map((s, i) => (
          <Card key={i}>
            <div style={{ padding: "16px 18px", display: "flex", gap: "14px", alignItems: "flex-start" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", flexShrink: 0 }}>
                <div style={{ width: 32, height: 32, borderRadius: "10px", background: `${C.blue}18`, border: `1px solid ${C.blue}33`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>{s.icon}</div>
                <div style={{ fontSize: "9px", fontFamily: C.mono, color: C.textDim }}>{s.n}</div>
              </div>
              <div>
                <div style={{ fontSize: "14px", fontWeight: "600", color: C.text, marginBottom: "5px" }}>{s.title}</div>
                <div style={{ fontSize: "12px", color: C.textSec, lineHeight: "1.6" }}>{s.body}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ─── ABOUT PAGE ───────────────────────────────────────────────────────────────
function AboutPage() {
  return (
    <div>
      <div style={{ marginBottom: "20px" }}>
        <AppWordmark small />
        <div style={{ fontSize: "20px", fontWeight: "800", color: C.text, letterSpacing: "-0.5px", marginTop: "10px" }}>About</div>
      </div>
      <Card style={{ marginBottom: "14px" }}>
        <div style={{ padding: "28px 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: "10px", textAlign: "center" }}>
          <div style={{ width: 64, height: 64, borderRadius: "18px", background: `linear-gradient(135deg, ${C.blue}33, ${C.amber}22)`, border: `1px solid ${C.blue}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "30px" }}>🎾</div>
          <div style={{ fontSize: "20px", fontWeight: "800", color: C.text, letterSpacing: "-0.5px" }}>Deuce</div>
          <StatusPill color={C.blue}>VERSION 1.0</StatusPill>
          <div style={{ fontSize: "12px", color: C.textSec, lineHeight: "1.7", maxWidth: "280px" }}>The companion app for the Deuce wearable padel scorekeeping system. Press the buttons on your shirt. Watch the score.</div>
        </div>
      </Card>
      <SectionHeader>Credits</SectionHeader>
      <Card>
        <SettingRow label="Designed for padel" right="🎾" />
        <SettingRow label="Bluetooth protocol" right="BLE 4.0+" />
        <SettingRow label="Inspired by" right="Flighty app" />
      </Card>
    </div>
  );
}


// ─── LANDSCAPE COURT DISPLAY ─────────────────────────────────────────────────
function LandscapeDisplay({ state, names, rules, onExit }) {
  const { points, games, sets, serving, isTiebreak, winner } = state;
  const isFinalSet = sets.length === rules.setsToWin * 2 - 2;
  const isFinalSetTb = isFinalSet && rules.finalSetTiebreak && isTiebreak;
  const statusText = winner !== null ? "MATCH OVER"
    : isTiebreak ? (isFinalSetTb ? "MATCH TIEBREAK" : "TIEBREAK")
    : sets.length > 0 ? "SET " + (sets.length + 1) : "LIVE";
  const statusColor = winner !== null ? C.green : isTiebreak ? C.amber : C.blue;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 500,
      background: C.bg,
      backgroundImage: "radial-gradient(ellipse at 15% 50%, rgba(94,180,255,0.12) 0%, transparent 45%), radial-gradient(ellipse at 85% 50%, rgba(255,179,71,0.10) 0%, transparent 45%)",
      display: "flex", flexDirection: "column",
      fontFamily: C.sans,
      overflow: "hidden",
    }}>
      {/* Faint court lines */}
      <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.03, pointerEvents: "none" }} viewBox="0 0 900 400" preserveAspectRatio="xMidYMid slice">
        <rect x="40" y="30" width="820" height="340" fill="none" stroke="white" strokeWidth="2"/>
        <line x1="450" y1="30" x2="450" y2="370" stroke="white" strokeWidth="1.5"/>
        <line x1="40" y1="200" x2="860" y2="200" stroke="white" strokeWidth="1.5"/>
        <line x1="170" y1="30" x2="170" y2="370" stroke="white" strokeWidth="1"/>
        <line x1="730" y1="30" x2="730" y2="370" stroke="white" strokeWidth="1"/>
        <line x1="40" y1="100" x2="860" y2="100" stroke="white" strokeWidth="1"/>
        <line x1="40" y1="300" x2="860" y2="300" stroke="white" strokeWidth="1"/>
        <circle cx="450" cy="200" r="8" fill="white"/>
      </svg>

      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 28px 0", flexShrink: 0 }}>
        <AppWordmark small />
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 12px", borderRadius: "100px", background: statusColor + "18", border: "1px solid " + statusColor + "44" }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: statusColor, boxShadow: "0 0 6px " + statusColor, animation: winner === null ? "blink 1.5s ease-in-out infinite" : "none" }} />
            <span style={{ fontSize: "11px", fontWeight: "700", letterSpacing: "0.5px", color: statusColor }}>{statusText}</span>
          </div>
          <button onClick={onExit} style={{ padding: "6px 14px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.10)", borderRadius: "8px", color: C.textDim, fontSize: "11px", letterSpacing: "0px", cursor: "pointer", fontFamily: C.sans }}>EXIT</button>
        </div>
      </div>

      {/* Main score area - two columns */}
      <div style={{ flex: 1, display: "flex", alignItems: "stretch", padding: "8px 20px 16px", gap: "16px", minHeight: 0 }}>

        {/* Player 1 */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderRadius: "20px", border: winner === 0 ? "1px solid " + C.blue + "66" : "1px solid rgba(255,255,255,0.07)", boxShadow: winner === 0 ? "0 0 60px " + C.blue + "18, 0 1px 0 rgba(255,255,255,0.08) inset" : "0 1px 0 rgba(255,255,255,0.05) inset", padding: "12px 16px", position: "relative", overflow: "hidden" }}>
          {winner === 0 && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, " + C.blue + "18 0%, transparent 70%)", pointerEvents: "none" }} />}

          {/* Serving dot */}
          <div style={{ position: "absolute", top: 14, left: 18, width: 10, height: 10, borderRadius: "50%", background: serving === 0 ? C.blue : "transparent", border: "1.5px solid " + (serving === 0 ? C.blue : "rgba(255,255,255,0.15)"), boxShadow: serving === 0 ? "0 0 10px " + C.blue : "none", transition: "all 0.3s" }} />

          {/* Set badges */}
          <div style={{ position: "absolute", top: 12, right: 16, display: "flex", gap: "4px" }}>
            {sets.map((s, i) => (
              <div key={i} style={{ width: 24, height: 24, borderRadius: "6px", background: s[0] > s[1] ? C.blue + "25" : "rgba(255,255,255,0.04)", border: "1px solid " + (s[0] > s[1] ? C.blue + "55" : "rgba(255,255,255,0.08)"), display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700", color: s[0] > s[1] ? C.blue : C.textDim, fontFamily: C.mono }}>{s[0]}</div>
            ))}
          </div>

          {/* Name */}
          <div style={{ fontSize: "clamp(13px,2.2vw,20px)", fontWeight: "700", letterSpacing: "3px", color: winner === 0 ? C.blue : "rgba(255,255,255,0.6)", marginBottom: "6px", textAlign: "center", zIndex: 1 }}>{names[0]}</div>

          {/* Points */}
          <div style={{ fontSize: "clamp(56px,13vw,120px)", fontWeight: "900", lineHeight: 0.9, letterSpacing: "-4px", color: winner === 0 ? C.blue : points[0] === "0" ? "rgba(255,255,255,0.15)" : "white", fontFamily: C.mono, zIndex: 1, textShadow: winner === 0 ? "0 0 60px " + C.blue + "66" : "none", transition: "color 0.15s" }}>{points[0]}</div>

          {/* Games */}
          <div style={{ marginTop: "10px", display: "flex", alignItems: "baseline", gap: "6px", zIndex: 1 }}>
            <div style={{ fontSize: "clamp(28px,6vw,52px)", fontWeight: "800", color: "rgba(255,255,255,0.3)", fontFamily: C.mono, letterSpacing: "-2px" }}>{games[0]}</div>
            <div style={{ fontSize: "10px", letterSpacing: "2px", color: C.textDim }}>GM</div>
          </div>

          {winner === 0 && <div style={{ marginTop: "10px", padding: "4px 14px", background: C.blue + "22", border: "1px solid " + C.blue + "44", borderRadius: "100px", fontSize: "10px", fontWeight: "700", letterSpacing: "3px", color: C.blue, zIndex: 1 }}>WINNER</div>}
        </div>

        {/* Center divider */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "10px", width: "48px", flexShrink: 0 }}>
          <div style={{ width: 1, flex: 1, background: "rgba(255,255,255,0.06)" }} />
          <div style={{ fontSize: "clamp(16px,2.5vw,22px)", fontWeight: "900", color: "rgba(255,255,255,0.08)", letterSpacing: "-1px", fontFamily: C.mono }}>VS</div>
          <div style={{ width: 1, flex: 1, background: "rgba(255,255,255,0.06)" }} />
        </div>

        {/* Player 2 */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderRadius: "20px", border: winner === 1 ? "1px solid " + C.amber + "66" : "1px solid rgba(255,255,255,0.07)", boxShadow: winner === 1 ? "0 0 60px " + C.amber + "18, 0 1px 0 rgba(255,255,255,0.08) inset" : "0 1px 0 rgba(255,255,255,0.05) inset", padding: "12px 16px", position: "relative", overflow: "hidden" }}>
          {winner === 1 && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%, " + C.amber + "18 0%, transparent 70%)", pointerEvents: "none" }} />}

          <div style={{ position: "absolute", top: 14, right: 18, width: 10, height: 10, borderRadius: "50%", background: serving === 1 ? C.amber : "transparent", border: "1.5px solid " + (serving === 1 ? C.amber : "rgba(255,255,255,0.15)"), boxShadow: serving === 1 ? "0 0 10px " + C.amber : "none", transition: "all 0.3s" }} />

          <div style={{ position: "absolute", top: 12, left: 16, display: "flex", gap: "4px" }}>
            {sets.map((s, i) => (
              <div key={i} style={{ width: 24, height: 24, borderRadius: "6px", background: s[1] > s[0] ? C.amber + "25" : "rgba(255,255,255,0.04)", border: "1px solid " + (s[1] > s[0] ? C.amber + "55" : "rgba(255,255,255,0.08)"), display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700", color: s[1] > s[0] ? C.amber : C.textDim, fontFamily: C.mono }}>{s[1]}</div>
            ))}
          </div>

          <div style={{ fontSize: "clamp(13px,2.2vw,20px)", fontWeight: "700", letterSpacing: "3px", color: winner === 1 ? C.amber : "rgba(255,255,255,0.6)", marginBottom: "6px", textAlign: "center", zIndex: 1 }}>{names[1]}</div>

          <div style={{ fontSize: "clamp(56px,13vw,120px)", fontWeight: "900", lineHeight: 0.9, letterSpacing: "-4px", color: winner === 1 ? C.amber : points[1] === "0" ? "rgba(255,255,255,0.15)" : "white", fontFamily: C.mono, zIndex: 1, textShadow: winner === 1 ? "0 0 60px " + C.amber + "66" : "none", transition: "color 0.15s" }}>{points[1]}</div>

          <div style={{ marginTop: "10px", display: "flex", alignItems: "baseline", gap: "6px", zIndex: 1 }}>
            <div style={{ fontSize: "clamp(28px,6vw,52px)", fontWeight: "800", color: "rgba(255,255,255,0.3)", fontFamily: C.mono, letterSpacing: "-2px" }}>{games[1]}</div>
            <div style={{ fontSize: "10px", letterSpacing: "2px", color: C.textDim }}>GM</div>
          </div>

          {winner === 1 && <div style={{ marginTop: "10px", padding: "4px 14px", background: C.amber + "22", border: "1px solid " + C.amber + "44", borderRadius: "100px", fontSize: "10px", fontWeight: "700", letterSpacing: "3px", color: C.amber, zIndex: 1 }}>WINNER</div>}
        </div>
      </div>

      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
    </div>
  );
}

// ─── TAB BAR ──────────────────────────────────────────────────────────────────
const TABS = [
  { id: "score", label: "Score", icon: (a) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="8" height="8" rx="2" fill={a?C.blue:"none"} stroke={a?C.blue:C.textDim} strokeWidth="1.8"/><rect x="13" y="3" width="8" height="8" rx="2" fill={a?C.blue:"none"} stroke={a?C.blue:C.textDim} strokeWidth="1.8" opacity={a?"0.5":"1"}/><rect x="3" y="13" width="8" height="8" rx="2" fill="none" stroke={a?C.blue:C.textDim} strokeWidth="1.8" opacity={a?"0.5":"1"}/><rect x="13" y="13" width="8" height="8" rx="2" fill="none" stroke={a?C.blue:C.textDim} strokeWidth="1.8" opacity={a?"0.3":"1"}/></svg> },
  { id: "history", label: "History", icon: (a) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={a?C.blue:C.textDim} strokeWidth="1.8"/><path d="M12 7v5l3 3" stroke={a?C.blue:C.textDim} strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { id: "settings", label: "Settings", icon: (a) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" stroke={a?C.blue:C.textDim} strokeWidth="1.8"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke={a?C.blue:C.textDim} strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { id: "connect", label: "Connect", icon: (a) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M8.5 12a3.5 3.5 0 0 1 7 0" stroke={a?C.blue:C.textDim} strokeWidth="1.8" strokeLinecap="round"/><path d="M5 9a7 7 0 0 1 14 0" stroke={a?C.blue:C.textDim} strokeWidth="1.8" strokeLinecap="round"/><path d="M2 6a10.5 10.5 0 0 1 20 0" stroke={a?C.blue:C.textDim} strokeWidth="1.8" strokeLinecap="round" opacity="0.5"/><circle cx="12" cy="15" r="1.5" fill={a?C.blue:C.textDim}/><line x1="12" y1="16.5" x2="12" y2="19" stroke={a?C.blue:C.textDim} strokeWidth="1.8" strokeLinecap="round"/></svg> },
  { id: "about", label: "About", icon: (a) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke={a?C.blue:C.textDim} strokeWidth="1.8"/><path d="M12 11v6" stroke={a?C.blue:C.textDim} strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="8" r="1" fill={a?C.blue:C.textDim}/></svg> },
];

// ─── ROOT APP ─────────────────────────────────────────────────────────────────
export default function Deuce() {
  const [tab, setTab] = useState("score");
  const [names, setNames] = useState(["PLAYER 1", "PLAYER 2"]);
  const [rules, setRules] = useState({ ...DEFAULT_RULES });
  const [state, setState] = useState(initialState());
  const [undoStack, setUndoStack] = useState([]);
  const [flash, setFlash] = useState({ show: false, text: "", sub: "" });
  const [matchHistory, setMatchHistory] = useState([]);
  const [keyMap, setKeyMap] = useState("ArrowLeft / ArrowRight");
  const [showShare, setShowShare] = useState(false);
  const [showLive, setShowLive] = useState(false);
  const [landscapeMode, setLandscapeMode] = useState(false);
  const [liveId] = useState(() => Math.random().toString(36).slice(2,8).toUpperCase());

  const triggerFlash = useCallback((text, sub) => {
    setFlash({ show: true, text, sub });
    setTimeout(() => setFlash(f => ({ ...f, show: false })), 900);
  }, []);

  const handleScore = useCallback((team) => {
    if (state.winner !== null) return;
    setUndoStack(s => [...s, state]);
    const next = scorePoint(state, team, rules);
    setState(next);
    if (next._event === "match") triggerFlash("MATCH WON", "🏆");
    else if (next._event === "set") triggerFlash("SET", "COMPLETE");
    else if (next._event === "game") triggerFlash("GAME", "POINT");
  }, [state, rules, triggerFlash]);

  const handleUndo = useCallback(() => {
    if (!undoStack.length) return;
    setState(undoStack[undoStack.length - 1]);
    setUndoStack(s => s.slice(0,-1));
  }, [undoStack]);

  const handleReset = () => {
    if (state.winner !== null || state.sets.length > 0) {
      const rulesTag = `BO${rules.setsToWin*2-1} · ${rules.gamesPerSet}g · ${rules.scoringType}`;
      setMatchHistory(h => [...h, { names:[...names], sets:state.sets, winner:state.winner, date:new Date().toLocaleDateString(), rules: rulesTag }]);
    }
    setState(initialState());
    setUndoStack([]);
  };

  const handleApplyRules = (newRules) => {
    setRules(newRules);
    // Reset match when rules change
    setState(initialState());
    setUndoStack([]);
  };

  useEffect(() => {
    const p1keys = keyMap==="ArrowLeft / ArrowRight"?["ArrowLeft"]:keyMap==="A / D"?["a","A"]:keyMap==="1 / 2"?["1"]:["AudioVolumeDown","VolumeDown"];
    const p2keys = keyMap==="ArrowLeft / ArrowRight"?["ArrowRight"]:keyMap==="A / D"?["d","D"]:keyMap==="1 / 2"?["2"]:["AudioVolumeUp","VolumeUp"];
    const handler = (e) => {
      if (p1keys.includes(e.key)) handleScore(0);
      if (p2keys.includes(e.key)) handleScore(1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleScore, keyMap]);

  return (
    <div style={{ minHeight: "100vh", background: C.bg, display: "flex", flexDirection: "column", fontFamily: C.sans, backgroundImage: "radial-gradient(ellipse at 20% 10%, rgba(94,180,255,0.14) 0%, transparent 50%), radial-gradient(ellipse at 80% 60%, rgba(255,179,71,0.10) 0%, transparent 50%), radial-gradient(ellipse at 50% 100%, rgba(94,180,255,0.07) 0%, transparent 50%)" }}>
      <Flash show={flash.show} text={flash.text} sub={flash.sub} />
      {landscapeMode && <LandscapeDisplay state={state} names={names} rules={rules} onExit={() => setLandscapeMode(false)} />}
      {showShare && <ShareCard state={state} names={names} onClose={() => setShowShare(false)} />}
      {showLive && <LiveScoreModal liveId={liveId} state={state} names={names} onClose={() => setShowLive(false)} />}

      <div style={{ flex: 1, overflowY: "auto", padding: "0 16px", paddingBottom: "90px" }}>
        <div style={{ maxWidth: "440px", margin: "0 auto", paddingTop: "52px" }}>
          {tab==="score" && <ScoreboardPage state={state} names={names} setNames={setNames} onScore={handleScore} onUndo={handleUndo} onReset={handleReset} undoStack={undoStack} onShare={() => setShowShare(true)} onLive={() => setShowLive(true)} rules={rules} onLandscape={() => setLandscapeMode(true)} />}
          {tab==="history" && <HistoryPage history={matchHistory} />}
          {tab==="settings" && <SettingsPage names={names} setNames={setNames} keyMap={keyMap} setKeyMap={setKeyMap} rules={rules} setRules={setRules} onApplyRules={handleApplyRules} />}
          {tab==="connect" && <ConnectPage />}
          {tab==="about" && <AboutPage />}
        </div>
      </div>

      <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 200 }}>
        <div style={{ maxWidth: "440px", margin: "0 auto", background: "rgba(8,12,20,0.75)", backdropFilter: "blur(40px)", WebkitBackdropFilter: "blur(40px)", borderTop: "1px solid rgba(255,255,255,0.12)", display: "flex", padding: "8px 0 20px" }}>
          {TABS.map(t => {
            const active = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", background: "transparent", border: "none", cursor: "pointer", padding: "6px 0" }}>
                {t.icon(active)}
                <div style={{ fontSize: "10px", fontWeight: "600", letterSpacing: "0px", color: active ? C.blue : C.textDim, transition: "color 0.15s" }}>{t.label}</div>
              </button>
            );
          })}
        </div>
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0.3}}*{-webkit-tap-highlight-color:transparent;}`}</style>
    </div>
  );
}
