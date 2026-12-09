import { useEffect, useMemo, useState } from 'react';
import { store } from './lib/store';
import { dateKey, isSameWeek } from './lib/dates';
import { setFeedbackPrefs, cue } from './lib/feedback';
import { COOLDOWNS } from './data/routines';
import AuthScreen from './components/AuthScreen';
import Home from './components/Home';
import CalendarView from './components/CalendarView';
import ProgressView from './components/ProgressView';
import SettingsView from './components/SettingsView';
import TabBar from './components/TabBar';
import ScheduleSheet from './components/ScheduleSheet';
import WorkoutSetup from './workout/WorkoutSetup';
import WorkoutRunner, { loadActiveWorkout, clearActiveWorkout } from './workout/WorkoutRunner';
import GuidedRoutine from './workout/GuidedRoutine';
import GreatJob from './workout/GreatJob';

export default function App() {
  const [user, setUser] = useState(undefined);

  useEffect(() => store.onAuth((u) => setUser(u || null)), []);

  if (user === undefined) return <div className="splash"><img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" /></div>;
  if (!user) return <AuthScreen />;
  return <Main user={user} />;
}

function Main({ user }) {
  const [data, setData] = useState({ sessions: [], scheduled: [], weights: {}, customWorkouts: [], settings: {}, ready: false });
  const [tab, setTab] = useState('home');
  const [setup, setSetup] = useState(null);       // { scheduled? } when choosing a workout
  const [active, setActive] = useState(null);     // running workout config
  const [celebrate, setCelebrate] = useState(null);
  const [cooldown, setCooldown] = useState(null);
  const [schedule, setSchedule] = useState(null); // { date } when the schedule sheet is open
  const [resume, setResume] = useState(() => loadActiveWorkout());

  useEffect(() => store.subscribe(user.uid, setData), [user.uid]);
  useEffect(() => { setFeedbackPrefs({ sound: data.settings.sound !== false, vibrate: data.settings.vibrate !== false }); }, [data.settings]);

  const weekCount = useMemo(
    () => data.sessions.filter((s) => isSameWeek(s.date)).length,
    [data.sessions],
  );

  async function finishWorkout(result) {
    clearActiveWorkout();
    const thisWeek = data.sessions.filter((s) => isSameWeek(s.date)).length + 1;
    setActive(null);
    setCelebrate({ count: thisWeek, result });
    cue.cheer();

    const weightUpdates = {};
    result.exercises.forEach((ex) => {
      const used = ex.weights.filter((w) => w !== null && w !== '' && !Number.isNaN(Number(w)));
      if (used.length) weightUpdates[ex.id] = Number(used[used.length - 1]);
    });
    try {
      const id = await store.addSession(user.uid, result);
      if (Object.keys(weightUpdates).length) {
        await store.saveWeights(user.uid, weightUpdates, result.date, data.weights);
      }
      if (result.scheduledId) await store.updateScheduled(user.uid, result.scheduledId, { doneSessionId: id });
    } catch (e) {
      console.error(e);
      alert('Your workout could not be saved. Check your connection and try again from the same device.');
    }
  }

  function startFromSchedule(item) {
    setSetup({ scheduled: item });
  }

  if (cooldown) {
    return (
      <GuidedRoutine
        title="Cool-down"
        steps={COOLDOWNS[cooldown] || COOLDOWNS.full}
        doneLabel="Finish cool-down"
        onDone={() => setCooldown(null)}
        onExit={() => setCooldown(null)}
      />
    );
  }

  if (active) {
    return (
      <WorkoutRunner
        config={active}
        weights={data.weights}
        settings={data.settings}
        onFinish={finishWorkout}
        onQuit={() => { clearActiveWorkout(); setActive(null); }}
      />
    );
  }

  if (setup) {
    return (
      <WorkoutSetup
        initial={setup.scheduled}
        settings={data.settings}
        customWorkouts={data.customWorkouts}
        onSaveCustom={(w, existingId) => (existingId
          ? store.updateCustomWorkout(user.uid, existingId, w)
          : store.addCustomWorkout(user.uid, w))}
        onDeleteCustom={(id) => store.deleteCustomWorkout(user.uid, id)}
        onCancel={() => setSetup(null)}
        onStart={(cfg) => { setSetup(null); setActive({ ...cfg, scheduledId: setup.scheduled?.id || null }); }}
      />
    );
  }

  return (
    <div className="app">
      {store.mode === 'preview' && (
        <div className="preview-banner">Preview mode: data is saved in this browser only until Firebase is connected.</div>
      )}

      <main className="screen">
        {tab === 'home' && (
          <Home
            user={user}
            data={data}
            weekCount={weekCount}
            onStart={() => setSetup({})}
            onStartScheduled={startFromSchedule}
            onSchedule={() => setSchedule({ date: dateKey() })}
            onStartPlan={() => store.saveSettings(user.uid, { planStart: dateKey() })}
            onOpenCalendar={() => setTab('calendar')}
          />
        )}
        {tab === 'calendar' && (
          <CalendarView
            data={data}
            customWorkouts={data.customWorkouts}
            onSchedule={(date) => setSchedule({ date })}
            onStartScheduled={startFromSchedule}
            onDeleteScheduled={(id) => store.deleteScheduled(user.uid, id)}
            onDeleteSession={(id) => store.deleteSession(user.uid, id)}
          />
        )}
        {tab === 'progress' && (
          <ProgressView
            data={data}
            onSaveWeight={(ex, w) => store.saveWeights(user.uid, { [ex]: w }, dateKey(), data.weights)}
            onRemoveWeight={(ex) => store.removeWeight(user.uid, ex)}
          />
        )}
        {tab === 'settings' && (
          <SettingsView
            user={user}
            settings={data.settings}
            onSave={(patch) => store.saveSettings(user.uid, patch)}
            onSignOut={() => store.signOut()}
          />
        )}
      </main>

      <TabBar tab={tab} onTab={setTab} onStart={() => setSetup({})} />

      {schedule && (
        <ScheduleSheet
          date={schedule.date}
          settings={data.settings}
          customWorkouts={data.customWorkouts}
          onClose={() => setSchedule(null)}
          onSave={async (items) => {
            await Promise.all(items.map((it) => store.addScheduled(user.uid, it)));
            setSchedule(null);
          }}
        />
      )}

      {resume && (
        <div className="sheet-backdrop">
          <div className="sheet sheet--center" role="dialog" aria-labelledby="resume-title">
            <h2 id="resume-title" className="sheet-title">Pick up where you left off?</h2>
            <p className="muted">
              You have an unfinished workout: {resume.config.workoutName}.
            </p>
            <div className="stack">
              <button className="btn btn--primary" onClick={() => { setActive({ ...resume.config, resumeState: resume.state }); setResume(null); }}>
                Resume workout
              </button>
              <button className="btn btn--ghost" onClick={() => { clearActiveWorkout(); setResume(null); }}>
                Discard it
              </button>
            </div>
          </div>
        </div>
      )}

      {celebrate && (
        <GreatJob
          count={celebrate.count}
          result={celebrate.result}
          onCooldown={() => { setCooldown(celebrate.result.group); setCelebrate(null); }}
          onClose={() => setCelebrate(null)}
        />
      )}
    </div>
  );
}

