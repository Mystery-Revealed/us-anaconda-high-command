// Student game. The server owns all truth; this renders what it is told.
import { useEffect, useReducer, useRef } from 'react';
import { getSocket, emitAck, errorText } from '../../services/socket.js';
import { Art } from '../../services/assets.jsx';
import VocabText from './VocabText.jsx';
import MatchView from './MatchView.jsx';
import ResultScreen from './ResultScreen.jsx';
import { GAME } from '../../game/info.js';

const initialState = {
  screen: 'title', // title | how | join | waiting_approval | starting | tone | briefing | match | result | ended
  joinCode: '',
  name: '',
  studentId: null,
  error: '',
  endedMessage: '',
  match: null,
  matchEnd: null,
};

function freshMatch(begin) {
  return {
    begin,
    meters: begin.meters,
    eventCard: null,
    turn: null,
    feedback: null,
  };
}

function mergeLive(match, payload) {
  const next = { ...match };
  if (payload.meters) next.meters = payload.meters;
  return next;
}

function reducer(state, action) {
  switch (action.type) {
    case 'ui':
      return { ...state, ...action.patch };
    case 'joined':
      return {
        ...state,
        studentId: action.studentId,
        error: '',
        screen: action.approved ? 'starting' : 'waiting_approval',
      };
    case 'approved':
      return { ...state, screen: state.screen === 'waiting_approval' ? 'starting' : state.screen };
    case 'match:begin':
      // The classroom tone card is shown ONCE here, before the briefing and
      // before the first memo — never re-shown on a reconnect (sync jumps
      // straight to 'match').
      return { ...state, screen: 'briefing', matchEnd: null, match: freshMatch(action.payload) };
    case 'begin-match':
      return { ...state, screen: 'match' };
    case 'chapter:event': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, eventCard: action.payload } };
    }
    case 'turn:begin': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, turn: action.payload } };
    }
    case 'turn:resolution': {
      if (!state.match) return state;
      const match = mergeLive(state.match, action.payload);
      return { ...state, match: { ...match, feedback: action.payload } };
    }
    case 'match:end': {
      const showNow = !state.match?.feedback;
      return { ...state, matchEnd: action.payload, screen: showNow ? 'result' : state.screen };
    }
    case 'dismiss-feedback': {
      if (!state.match) return state;
      if (state.matchEnd) return { ...state, screen: 'result', match: { ...state.match, feedback: null } };
      return { ...state, match: { ...state.match, feedback: null } };
    }
    case 'dismiss-event':
      return state.match ? { ...state, match: { ...state.match, eventCard: null } } : state;
    case 'sync': {
      const s = action.sync;
      if (s.screen === 'waiting_approval') return { ...state, screen: 'waiting_approval' };
      if (s.screen === 'lobby') return { ...state, screen: 'starting' };
      if (s.screen === 'result') return { ...state, screen: 'result', matchEnd: s.matchEnd };
      if (s.screen === 'match') {
        const match = freshMatch(s.matchBegin);
        return {
          ...state,
          screen: 'match', // already mid-journey — skip the tone card and briefing on a reconnect
          matchEnd: null,
          match: { ...match, eventCard: s.chapterEvent, turn: s.turn },
        };
      }
      return state;
    }
    case 'removed':
      return { ...initialState, screen: 'join', joinCode: state.joinCode, name: '', error: 'Your teacher removed you from the session. You can join again.' };
    case 'ended':
      return { ...initialState, screen: 'ended', endedMessage: 'Your teacher ended this session.' };
    case 'play-again':
      return { ...initialState, screen: 'join', joinCode: state.joinCode, name: state.name };
    default:
      return state;
  }
}

export default function Student() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    const socket = getSocket();
    const on = (event, type) => {
      const fn = (payload) => dispatch({ type, payload });
      socket.on(event, fn);
      return [event, fn];
    };
    const subs = [
      on('match:begin', 'match:begin'),
      on('chapter:event', 'chapter:event'),
      on('turn:begin', 'turn:begin'),
      on('turn:resolution', 'turn:resolution'),
      on('match:end', 'match:end'),
    ];
    const approved = () => dispatch({ type: 'approved' });
    const removed = () => dispatch({ type: 'removed' });
    const ended = () => dispatch({ type: 'ended' });
    socket.on('join:approved', approved);
    socket.on('student:removed', removed);
    socket.on('session:ended', ended);

    const onReconnect = async () => {
      const s = stateRef.current;
      if (!s.studentId || !s.joinCode) return;
      const res = await emitAck('student:rejoin', { joinCode: s.joinCode, studentId: s.studentId });
      if (res.ok) dispatch({ type: 'sync', sync: res.sync });
    };
    socket.io.on('reconnect', onReconnect);

    return () => {
      for (const [event, fn] of subs) socket.off(event, fn);
      socket.off('join:approved', approved);
      socket.off('student:removed', removed);
      socket.off('session:ended', ended);
      socket.io.off('reconnect', onReconnect);
    };
  }, []);

  const { screen } = state;
  const go = (screen) => () => dispatch({ type: 'ui', patch: { screen, error: '' } });
  const briefing = state.match?.begin?.meta?.briefing;
  return (
    <div className="app student-app">
      {screen === 'title' && (
        <div className="card title-screen">
          <Art name="title.webp" className="hero-art" />
          <h1 className="game-title">{GAME.title}</h1>
          <p className="tagline">{GAME.tagline}</p>
          <p className="title-blurb">{GAME.blurb}</p>
          <div className="btn-col">
            <button className="btn big" onClick={go('join')}>Join your class</button>
            <button className="btn secondary" onClick={go('how')}>How to play</button>
          </div>
        </div>
      )}
      {screen === 'how' && (
        <div className="card how-screen">
          <h2>How to play</h2>
          <ol className="how-list">{GAME.how.map((h) => <li key={h}>{h}</li>)}</ol>
          <h3>Words to know</h3>
          <ul className="how-list vocab-list">{GAME.vocab.map((v) => <li key={v.term}><b>{v.term}</b>: {v.def}</li>)}</ul>
          <button className="btn" onClick={go('title')}>Back</button>
        </div>
      )}
      {screen === 'join' && <JoinForm state={state} dispatch={dispatch} />}
      {screen === 'waiting_approval' && <WaitCard title="Hold tight!" text="Your teacher is checking names." />}
      {screen === 'starting' && <WaitCard title="Almost there…" text="Your game is loading." />}
      {screen === 'briefing' && briefing && (
        <div className="card wait-card briefing-screen">
          <h2>{briefing.title}</h2>
          <p><VocabText text={briefing.text} /></p>
          <button className="btn big" onClick={() => dispatch({ type: 'begin-match' })}>Begin</button>
        </div>
      )}
      {screen === 'match' && state.match && <MatchView state={state} dispatch={dispatch} />}
      {screen === 'result' && state.matchEnd && <ResultScreen state={state} dispatch={dispatch} />}
      {screen === 'ended' && (
        <WaitCard title="Session ended" text={state.endedMessage}>
          <button className="btn" onClick={() => dispatch({ type: 'ui', patch: { ...initialState } })}>Back to the title screen</button>
        </WaitCard>
      )}
      <footer className="app-footer">Made for 8th Grade U.S. History · TEKS {GAME.teks}</footer>
    </div>
  );
}

function JoinForm({ state, dispatch }) {
  const set = (patch) => dispatch({ type: 'ui', patch });
  const ready = state.joinCode.length === 6 && state.name.trim().length >= 2;
  const busyRef = useRef(false);
  async function join() {
    if (busyRef.current) return;
    busyRef.current = true;
    set({ error: '' });
    const res = await emitAck('student:join', { joinCode: state.joinCode, nickname: state.name.trim(), mode: 'solo' });
    busyRef.current = false;
    if (!res.ok) return set({ error: errorText(res.error) });
    dispatch({ type: 'joined', studentId: res.studentId, approved: res.approved });
  }
  return (
    <div className="card join-screen">
      <h2>Join your class</h2>
      <label htmlFor="join-code">Class code</label>
      <input id="join-code" inputMode="numeric" autoComplete="off" maxLength={6} placeholder="6-digit code" value={state.joinCode} onChange={(e) => set({ joinCode: e.target.value.replace(/\D/g, '') })} />
      <label htmlFor="join-name">Your first name</label>
      <input id="join-name" maxLength={20} value={state.name} onChange={(e) => set({ name: e.target.value })} />
      <p className="err" role="alert">{state.error}</p>
      <div className="btn-col">
        <button className="btn big" disabled={!ready} onClick={join}>Start</button>
        <button className="btn ghost" onClick={() => set({ screen: 'title', error: '' })}>Back</button>
      </div>
    </div>
  );
}

function WaitCard({ title, text, children }) {
  return (
    <div className="card wait-card">
      <div className="pulse-dot" aria-hidden="true" />
      <h2>{title}</h2>
      <p>{text}</p>
      {children}
    </div>
  );
}
