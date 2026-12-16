import { createContext, useContext, useEffect, useId, useState, type ReactNode } from 'react';
import { GLOSSARY, PARAM_LABEL } from '../data';
import type { GlossaryEntry, ParamKey } from '../types';

/* ---------- ハートのメーター ---------- */
export function Hearts({ value }: { value: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <div className="hearts" aria-label={`好感度 ハート${value}個`}>
      {[0, 1, 2, 3, 4].map(i => {
        const fill = value >= i + 1 ? 1 : value >= i + 0.5 ? 0.5 : 0;
        return (
          <svg key={i} viewBox="0 0 24 22" width="20" height="18" aria-hidden>
            <defs>
              <clipPath id={`${uid}h${i}`}><rect x="0" y="0" width={24 * fill} height="22" /></clipPath>
            </defs>
            <path d="M12 21 C5 15 1 11 1 6.5 C1 3.4 3.4 1 6.5 1 C8.6 1 10.8 2.2 12 4 C13.2 2.2 15.4 1 17.5 1 C20.6 1 23 3.4 23 6.5 C23 11 19 15 12 21 Z" fill="rgba(255,255,255,0.18)" stroke="#e8b4b8" strokeWidth="1.2" />
            <path clipPath={`url(#${uid}h${i})`} d="M12 21 C5 15 1 11 1 6.5 C1 3.4 3.4 1 6.5 1 C8.6 1 10.8 2.2 12 4 C13.2 2.2 15.4 1 17.5 1 C20.6 1 23 3.4 23 6.5 C23 11 19 15 12 21 Z" fill="#e0566a" />
          </svg>
        );
      })}
    </div>
  );
}

/* ---------- 用語のタップ解説 ---------- */
const GlossaryCtx = createContext<(e: GlossaryEntry) => void>(() => {});

export function GlossaryProvider({ children }: { children: ReactNode }) {
  const [entry, setEntry] = useState<GlossaryEntry | null>(null);
  return (
    <GlossaryCtx.Provider value={setEntry}>
      {children}
      {entry && (
        <div className="sheet-backdrop" onClick={() => setEntry(null)}>
          <div className="sheet" role="dialog" aria-label={entry.term} onClick={e => e.stopPropagation()}>
            <div className="sheet-term">{entry.term}<span className="sheet-reading">{entry.reading}</span></div>
            <p>{entry.description}</p>
            <button className="btn btn-ghost" onClick={() => setEntry(null)}>閉じる</button>
          </div>
        </div>
      )}
    </GlossaryCtx.Provider>
  );
}

/** [[用語]] を、タップで解説が出るボタンに変える */
export function RichText({ text }: { text: string }) {
  const open = useContext(GlossaryCtx);
  const parts = text.split(/(\[\[.+?\]\])/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\[\[(.+?)\]\]$/);
        if (!m) return <span key={i}>{p}</span>;
        const entry = GLOSSARY.find(g => g.term === m[1]);
        if (!entry) return <span key={i}>{m[1]}</span>;
        return (
          <button key={i} className="term" onClick={e => { e.stopPropagation(); open(entry); }}>{m[1]}</button>
        );
      })}
    </>
  );
}
export const plain = (text: string) => text.replace(/\[\[(.+?)\]\]/g, '$1');

/* ---------- レーダーチャート ---------- */
export function Radar({ ratios, size = 220 }: { ratios: Record<ParamKey, number>; size?: number }) {
  const keys: ParamKey[] = ['elegance', 'consideration', 'composure'];
  const cx = 110, cy = 118, R = 78;
  const pt = (i: number, r: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const poly = (r: (i: number) => number) => keys.map((_, i) => pt(i, r(i)).join(',')).join(' ');
  return (
    <svg viewBox="-34 0 288 224" width={size * 1.3} height={size} role="img"
      aria-label={keys.map(k => `${PARAM_LABEL[k]}${Math.round(ratios[k] * 100)}%`).join('、')}>
      {[0.25, 0.5, 0.75, 1].map(f => <polygon key={f} points={poly(() => R * f)} fill="none" stroke="#d9cbb3" strokeWidth="1" />)}
      {keys.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#d9cbb3" />; })}
      <polygon points={poly(i => Math.max(0.04, ratios[keys[i]]) * R)} fill="rgba(140,47,57,0.35)" stroke="#8c2f39" strokeWidth="2" />
      {keys.map((k, i) => {
        const [x, y] = pt(i, R + 20);
        return (
          <text key={k} x={x} y={y + 4} textAnchor="middle" fontSize="13" fill="#3a2a2e" fontWeight="700">
            {PARAM_LABEL[k]} {Math.round(ratios[k] * 100)}%
          </text>
        );
      })}
    </svg>
  );
}

/* ---------- 制限時間 ---------- */
export function TimerBar({ seconds, running, onTimeout }: { seconds: number; running: boolean; onTimeout: () => void }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    let raf = 0, done = false;
    const tick = () => {
      const l = Math.max(0, seconds - (performance.now() - start) / 1000);
      setLeft(l);
      if (l <= 0 && !done) { done = true; onTimeout(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // onTimeout はシーンごとに固定
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, seconds]);
  return (
    <div className="timer" aria-label={`残り${Math.ceil(left)}秒`}>
      <div className="timer-fill" style={{ width: `${(left / seconds) * 100}%` }} />
      <span>{Math.ceil(left)}</span>
    </div>
  );
}

/* ---------- 確認ダイアログ ---------- */
export function ConfirmDialog({ message, okLabel, danger, onOk, onCancel }: {
  message: string; okLabel: string; danger?: boolean; onOk: () => void; onCancel: () => void;
}) {
  return (
    <div className="sheet-backdrop center-modal" onClick={onCancel}>
      <div className="dialog-box" role="alertdialog" aria-label={message} onClick={e => e.stopPropagation()}>
        <p>{message}</p>
        <div className="dialog-actions">
          <button className="btn btn-ghost" onClick={onCancel}>キャンセル</button>
          <button className={`btn ${danger ? 'btn-danger-fill' : 'btn-primary'}`} onClick={onOk}>{okLabel}</button>
        </div>
      </div>
    </div>
  );
}
