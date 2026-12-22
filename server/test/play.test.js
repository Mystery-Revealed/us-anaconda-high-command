// Plays the whole game through GameManager, as the sockets do.
import test from 'node:test';
import assert from 'node:assert/strict';
import { GameManager } from '../src/GameManager.js';
import { getGame, DEFAULT_GAME_ID } from '../src/games/index.js';

const game = getGame(DEFAULT_GAME_ID);

function play(want) {
  const state = game.initMatch({ mode: 'solo' });
  const side = game.sides[0];
  const seen = [];
  while (!game.isComplete(state)) {
    game.chapterEvent(state, side);
    const prompt = game.currentPrompt(state, side);
    assert.ok(!/verdict|feedback|effects/.test(JSON.stringify(prompt)), 'prompt leaks the key');
    let res;
    for (let i = 0; i < prompt.choices.length; i++) {
      const copy = structuredClone(state);
      if (game.resolve(copy, side, { kind: 'decision', choiceIndex: i }).verdict === want) {
        res = game.resolve(state, side, { kind: 'decision', choiceIndex: i });
        break;
      }
    }
    res ||= game.resolve(state, side, { kind: 'decision', choiceIndex: 0 });
    seen.push(res.verdict);
  }
  return { report: game.report(state).perSide[side], seen };
}

test('12 graded actions; all right = 100%, all wrong = 0%', () => {
  assert.equal(game.totalActions, 12);
  const best = play('right');
  assert.equal(best.report.accuracy, 100);
  assert.equal(best.report.ending.key, 'held');
  const worst = play('wrong');
  assert.equal(worst.report.accuracy, 0);
  assert.equal(worst.report.ending.key, 'loose');
});

test('class flow: create, join, approve, play, report, end', () => {
  const m = new GameManager();
  const { joinCode } = m.createSession({ pin: '1234' });
  const { studentId } = m.joinStudent({ joinCode, nickname: 'Test' });
  m.approveStudent({ joinCode, pin: '1234', studentId });
  for (let i = 0; i < 12; i++) assert.ok(!m.submitMove({ joinCode, studentId, move: { kind: 'decision', choiceIndex: 0 } }).error);
  const { report } = m.sessionReport({ joinCode, pin: '1234' });
  assert.equal(report.students[0].status, 'completed');
  assert.equal(report.chapterAccuracy.length, 4);
  assert.ok(!m.endSession({ joinCode, pin: '1234' }).error);
});
