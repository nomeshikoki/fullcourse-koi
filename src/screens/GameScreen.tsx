import { useMemo, useState } from 'react';
import type { AnswerRecord, CharacterData, ChoiceOption, FaceType, SaveData, ScenarioData, SceneData } from '../types';
import { PHASE_LABEL } from '../data';
import { failsCheckpoint, hearts, initialAffection, rawAffection, shuffle } from '../lib/engine';
import { sfx } from '../lib/sound';
import CharacterArt from '../components/CharacterArt';
import { useTapQuestion } from '../components/TapQuestion';
import { ConfirmDialog, Hearts, RichText, TimerBar } from '../components/ui';

interface Props {
  character: CharacterData;
  scenario: ScenarioData;
  save: SaveData;
  onUnlock: (encyclopediaId: string) => void;
  onFinish: (answers: AnswerRecord[], endedEarly: boolean) => void;
  onQuit: () => void;
}

export default function GameScreen({ character, scenario, save, onUnlock, onFinish, onQuit }: Props) {
  const scenes = scenario.scenes;
  const initial = useMemo(() => initialAffection(scenes), [scenes]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [feedback, setFeedback] = useState<AnswerRecord | null>(null);
  const [quitAsk, setQuitAsk] = useState(false);
  const scene: SceneData = scenes[idx];
  const choices = useMemo(() => shuffle(scene.choices), [scene]);
  const sameCourse = scenes.filter(s => s.index === scene.index);
  const stepNo = sameCourse.indexOf(scene) + 1;
  const courseCount = scenes[scenes.length - 1].index;
  const showInner = save.innerVoiceUnlocked.includes(scenario.id);
  const timerOn = scene.type === 'happening' && !!scene.timeLimitSec && save.settings.timerEnabled;

  const answer = (option: ChoiceOption, timedOut = false) => {
    if (feedback) return;
    const rec: AnswerRecord = { sceneId: scene.id, option, timedOut };
    setAnswers(a => [...a, rec]);
    setFeedback(rec);
    onUnlock(scene.encyclopediaId);
    if (save.settings.soundEnabled) (option.grade === 'best' ? sfx.good : option.grade === 'ok' ? sfx.ok : sfx.bad)();
  };

  const next = () => {
    if (failsCheckpoint(answers, initial, scene.index, scenes[idx + 1]?.index)) return onFinish(answers, true);
    if (idx === scenes.length - 1) return onFinish(answers, false);
    setFeedback(null);
    setIdx(i => i + 1);
  };

  const face: FaceType = feedback?.option.face ?? 'normal';
  const isTable = scene.type === 'table_tap' && !feedback;

  const tapQ = useTapQuestion(scene, o => answer(o), () => { if (save.settings.soundEnabled) sfx.tap(); });

  return (
    <div className="screen game">
      <header className="game-top">
        <button className="icon-btn" onClick={() => setQuitAsk(true)} aria-label="タイトルに戻る">✕</button>
        <div className="progress">
          <span className="progress-num">{scene.index}/{courseCount}{sameCourse.length > 1 && <small>　（{stepNo}/{sameCourse.length}問目）</small>}</span>
          <span className="progress-phase">{PHASE_LABEL[scene.phase]}・{scene.courseName}</span>
        </div>
        <Hearts value={hearts(rawAffection(answers, initial))} />
      </header>
      <div className="progress-bar"><div style={{ width: `${((idx + (feedback ? 1 : 0)) / scenes.length) * 100}%` }} /></div>

      <div className={`stage bg-${scene.backgroundId}`}>
        {isTable ? (
          <div className="stage-table">
            {tapQ.art}
          </div>
        ) : (
          <CharacterArt variant={character.art} face={face} dressColor={scenario.dressColor} className={`char face-${face}`} />
        )}
        {timerOn && !feedback && (
          <div className="stage-timer">
            <TimerBar key={scene.id} seconds={scene.timeLimitSec!} running={!feedback} onTimeout={() => scene.timeoutOption && answer(scene.timeoutOption, true)} />
          </div>
        )}
        {scene.type === 'happening' && !feedback && <div className="happening-badge">ハプニング！</div>}
      </div>

      <section className="dialog">
        {!feedback ? (
          <>
            <p className="narration"><RichText text={scene.promptText} /></p>
            {scene.type === 'table_tap' ? (
              tapQ.controls
            ) : (
              <div className="choices">
                {choices.map(c => (
                  <button key={c.id} className="choice" onClick={() => answer(c)}><RichText text={c.label} /></button>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <p className="your-choice">あなた：<RichText text={feedback.option.label} /></p>
            {feedback.option.reaction.startsWith('（') ? (
              <p className="narration reaction-narr">{feedback.option.reaction.replace(/^（|）$/g, '')}</p>
            ) : (
              <div className="speech">
                <span className="speech-name">{character.name}</span>
                <p>「{feedback.option.reaction}」</p>
              </div>
            )}
            {showInner && feedback.option.innerVoice && (
              <div className="inner-voice"><span>本音</span>{feedback.option.innerVoice}</div>
            )}
            <button className="btn btn-primary" onClick={next}>次へ</button>
          </>
        )}
      </section>
      {quitAsk && <ConfirmDialog message="タイトルに戻りますか？このプレイの記録は残りません。" okLabel="タイトルに戻る" onOk={onQuit} onCancel={() => setQuitAsk(false)} />}
    </div>
  );
}
