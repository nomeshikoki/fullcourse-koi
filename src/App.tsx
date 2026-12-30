import { useEffect, useState } from 'react';
import type { AnswerRecord, SaveData, ScenarioData } from './types';
import { CHARACTERS, findScenario } from './data';
import { clamp, dominantParam, finalRank, initialAffection, paramRatios, rawAffection } from './lib/engine';
import { clearSave, initialSave, loadSave, writeSave } from './lib/save';
import { GlossaryProvider } from './components/ui';
import { IntroScreen, TitleScreen, type MenuTarget } from './screens/TitleIntro';
import GameScreen from './screens/GameScreen';
import { EndingScreen, ReviewScreen, type PlayResult } from './screens/EndingReview';
import PracticeScreen from './screens/PracticeScreen';
import { EncyclopediaScreen, GalleryScreen, SettingsScreen, SourcesScreen, WeakScreen } from './screens/LibraryScreens';

type Screen =
  | { name: 'title' } | { name: 'intro' }
  | { name: 'game'; scenario: ScenarioData; run: number }
  | { name: 'ending'; result: PlayResult } | { name: 'review'; result: PlayResult }
  | { name: 'practice'; range?: 'weak' }
  | { name: 'encyclopedia' } | { name: 'gallery' } | { name: 'weak' } | { name: 'sources' } | { name: 'settings' };

const uniq = <T,>(a: T[]) => Array.from(new Set(a));

export default function App() {
  const [save, setSave] = useState<SaveData>(loadSave);
  const [screen, setScreen] = useState<Screen>({ name: 'title' });

  useEffect(() => { writeSave(save); }, [save]);
  useEffect(() => { document.documentElement.dataset.font = save.settings.fontScale; }, [save.settings.fontScale]);
  useEffect(() => { window.scrollTo(0, 0); }, [screen.name]);

  const update = (f: (s: SaveData) => SaveData) => setSave(s => f(s));
  const unlock = (encId: string) => update(s => ({ ...s, encyclopediaUnlocked: uniq([...s.encyclopediaUnlocked, encId]) }));
  const title = () => setScreen({ name: 'title' });

  const finish = (scenario: ScenarioData, answers: AnswerRecord[], endedEarly: boolean) => {
    const { characterId, id: scenarioId } = scenario;
    const ratios = paramRatios(answers, scenario.scenes);
    const initial = initialAffection(scenario.scenes);
    const rank = endedEarly ? 'C' : finalRank(answers, initial);
    const result: PlayResult = { scenarioId, characterId, answers, rank, dominant: dominantParam(ratios), ratios, finalAffection: clamp(rawAffection(answers, initial)), endedEarly };
    update(s => ({
      ...s,
      clearedEndings: [...s.clearedEndings, { scenarioId, characterId, rank, clearedAt: new Date().toISOString() }],
      unlockedStills: rank === 'S' ? uniq([...s.unlockedStills, scenarioId]) : s.unlockedStills,
      innerVoiceUnlocked: uniq([...s.innerVoiceUnlocked, scenarioId]),
      weakSceneIds: uniq([...s.weakSceneIds, ...answers.filter(a => a.option.grade !== 'best').map(a => a.sceneId)]),
    }));
    setScreen({ name: 'ending', result });
  };

  const go = (t: MenuTarget) => setScreen({ name: t } as Screen);

  let body;
  switch (screen.name) {
    case 'title': body = <TitleScreen save={save} onGo={go} />; break;
    case 'intro': body = <IntroScreen save={save} onBack={title} onStart={sc => setScreen({ name: 'game', scenario: sc, run: Date.now() })} />; break;
    case 'game': body = (
      <GameScreen key={screen.run} character={CHARACTERS.find(c => c.id === screen.scenario.characterId)!} scenario={screen.scenario}
        save={save} onUnlock={unlock} onQuit={title} onFinish={(a, early) => finish(screen.scenario, a, early)} />
    ); break;
    case 'ending': body = <EndingScreen result={screen.result} onNext={() => setScreen({ name: 'review', result: screen.result })} />; break;
    case 'review': body = (
      <ReviewScreen result={screen.result} save={save}
        onToggleWeak={id => update(s => ({ ...s, weakSceneIds: s.weakSceneIds.includes(id) ? s.weakSceneIds.filter(x => x !== id) : [...s.weakSceneIds, id] }))}
        onRetry={() => setScreen({ name: 'game', scenario: findScenario(screen.result.scenarioId), run: Date.now() })}
        onTitle={title} />
    ); break;
    case 'practice': body = (
      <PracticeScreen save={save} onBack={title} initialRange={screen.range}
        onResult={(id, enc, ok) => update(s => ({
          ...s,
          encyclopediaUnlocked: uniq([...s.encyclopediaUnlocked, enc]),
          weakSceneIds: ok ? s.weakSceneIds.filter(x => x !== id) : uniq([...s.weakSceneIds, id]),
        }))} />
    ); break;
    case 'encyclopedia': body = <EncyclopediaScreen save={save} onBack={title} />; break;
    case 'gallery': body = <GalleryScreen save={save} onBack={title} />; break;
    case 'weak': body = (
      <WeakScreen save={save} onBack={title} onPractice={() => setScreen({ name: 'practice', range: 'weak' })}
        onRemove={id => update(s => ({ ...s, weakSceneIds: s.weakSceneIds.filter(x => x !== id) }))} />
    ); break;
    case 'sources': body = <SourcesScreen onBack={title} />; break;
    case 'settings': body = (
      <SettingsScreen save={save} onBack={title} onChange={st => update(s => ({ ...s, settings: st }))}
        onReset={() => { clearSave(); setSave(initialSave()); }} />
    ); break;
  }

  return <GlossaryProvider><div className="app">{body}</div></GlossaryProvider>;
}
