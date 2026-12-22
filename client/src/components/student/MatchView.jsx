// One decision at a time: scene card, three choices, feedback, next.
import { useEffect, useRef, useState } from 'react';
import { emitAck, errorText } from '../../services/socket.js';
import { Art } from '../../services/assets.jsx';
import VocabText from './VocabText.jsx';
import Meters from './Meters.jsx';
import Visual from '../../game/Visual.jsx';
import { GAME } from '../../game/info.js';

export default function MatchView({ state, dispatch }) {
  const { match } = state;
  const { eventCard, turn, feedback } = match;
  const chapters = match.begin?.meta?.chapters || [];
  // While feedback is up, the server has already pushed the next chapter, so
  // read the chapter from the resolved step, not from the newest card.
  let chapter = eventCard?.chapter || turn?.chapter;
  if (feedback && chapters.length) {
    let start = 0;
    const i = chapters.findIndex((c) => (start += c.steps) > feedback.stepIndex);
    if (i >= 0) chapter = { index: i, count: chapters.length, ...chapters[i] };
  }

  return (
    <div className="match">
      <header className="match-header">
        {chapter && <div className="chapter-chip">{GAME.chapterWord} {chapter.index + 1} of {chapter.count} · {chapter.date}</div>}
      </header>
      <div className="match-topbar">
        <Visual meters={match.meters} stepIndex={feedback?.stepIndex ?? turn?.stepIndex ?? 0} />
        <Meters meters={match.meters} />
      </div>
      <div className="match-body single">
        <section className="action-panel" aria-live="polite">
          {feedback ? (
            <Feedback key={feedback.stepIndex} feedback={feedback} matchEnded={!!state.matchEnd} onContinue={() => dispatch({ type: 'dismiss-feedback' })} />
          ) : eventCard ? (
            <div className="event-card">
              <div className="event-kicker">{GAME.chapterWord} {eventCard.chapter.index + 1} of {eventCard.chapter.count} · {eventCard.chapter.date}</div>
              <h2>{eventCard.chapter.title}</h2>
              <Art name={eventCard.chapter.image} className="event-art" />
              <p className="event-text"><VocabText text={eventCard.text} /></p>
              <button className="btn big" onClick={() => dispatch({ type: 'dismiss-event' })}>Continue</button>
            </div>
          ) : turn?.yourTurn && turn.kind === 'decision' ? (
            <Decision turn={turn} />
          ) : (
            <div className="waiting-panel"><div className="pulse-dot" aria-hidden="true" /><p>One moment…</p></div>
          )}
        </section>
      </div>
    </div>
  );
}

function Decision({ turn }) {
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false); // stops a double tap
  const [err, setErr] = useState('');
  useEffect(() => { busyRef.current = false; setBusy(false); setErr(''); }, [turn.stepIndex]);

  async function choose(choiceIndex) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const res = await emitAck('student:submit_move', { move: { kind: 'decision', choiceIndex } });
    if (!res.ok) { setErr(errorText(res.error)); busyRef.current = false; setBusy(false); }
  }

  return (
    <div className="decision-panel">
      <p className="decision-prompt"><VocabText text={turn.prompt} /></p>
      <div className="choice-col" role="group" aria-label="Your call">
        {(turn.choices || []).map((label, i) => (
          <button key={i} type="button" className="choice-btn" disabled={busy} onClick={() => choose(i)}>{label}</button>
        ))}
      </div>
      <p className="err" role="alert">{err}</p>
    </div>
  );
}

const VERDICT = {
  right: { icon: '✅', key: 'right' },
  partial: { icon: '⚠️', key: 'partial' },
  wrong: { icon: '❌', key: 'wrong' },
};

function Feedback({ feedback, matchEnded, onContinue }) {
  const v = VERDICT[feedback.verdict] || VERDICT.partial;
  return (
    <div className="feedback-panel">
      <div className={`verdict-badge ${v.key}`}><span aria-hidden="true">{v.icon}</span> {GAME.verdicts[v.key]}</div>
      <p className="feedback-text"><VocabText text={feedback.feedback} /></p>
      <div className="effects-row">
        {Object.entries(feedback.effects || {}).map(([k, val]) => (
          <span key={k} className={`effect-chip ${val > 0 ? 'up' : val < 0 ? 'down' : 'flat'}`}>
            {GAME.meters.find((m) => m.key === k)?.label || k} {val > 0 ? `+${val}` : val}
          </span>
        ))}
      </div>
      <button className="btn big" onClick={onContinue}>{matchEnded ? 'See your report' : 'Next decision'}</button>
    </div>
  );
}
