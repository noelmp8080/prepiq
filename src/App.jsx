import { useState, useEffect } from 'react'
import { AppStoreProvider, useAppStore } from './store/useAppStore'
import { ThemeProvider } from './store/useTheme'
import { useSurface, isWide } from './store/useSurface'
import { railIsExpanded } from './store/storeLogic'
import BottomNav from './components/BottomNav'
import Rail      from './components/Rail'
import Shell     from './components/Shell'
import Today    from './components/Today'
import Plan     from './components/Plan'
import Recipes  from './components/Recipes'
import Grocery  from './components/Grocery'
import Track    from './components/Track'
import Settings from './components/Settings'
import ResetSheet from './components/ResetSheet'
import { WorkoutProvider, useWorkout } from './workout/store'
import { TopBar, SectionSwitch } from './workout/ui'
import { WToday, Complete } from './workout/Today'
import WExercises from './workout/Exercises'
import WLibrary from './workout/Library'
import WProgress from './workout/Progress'
import WSettings from './workout/WorkoutSettings'
import Session from './workout/Session'
import Follow from './workout/Follow'
import HomePlay from './workout/HomePlay'
import ExerciseSheet from './workout/ExerciseSheet'
import Auth     from './components/Auth'

function AppInner() {
  const {
    user, bootScope, cloudEnabled, groceryUnchecked, railStored, setRailExpanded,
  } = useAppStore()
  const surface = useSurface()
  const wide = isWide(surface)
  const [foodTab,  setFoodTab]  = useState('today')
  const [workTab,  setWorkTab]  = useState('wtoday')
  const [move,     setMove]     = useState(null)
  const { s: w, patch } = useWorkout()
  const work = w.section === 'workout'
  const tab = work ? workTab : foodTab, setTab = work ? setWorkTab : setFoodTab
  useEffect(() => { if (work) document.querySelector('[data-scroller]')?.scrollTo(0, 0) }, [work, workTab])
  const [skipAuth, setSkipAuth] = useState(() => !!sessionStorage.getItem('skipAuth'))
  const [phoneSettings, setPhoneSettings] = useState(false)
  const [resetOpen, setResetOpen] = useState(false)

  /* EVERY HOOK BEFORE EVERY EARLY RETURN.
   *
   * This effect sat below the spinner and Auth returns when block E added
   * it, which is a rules-of-hooks violation with a real symptom: a
   * first-time visitor renders the spinner (five hooks), auth resolves,
   * the next render reaches the effect (six hooks), and React throws
   * "Rendered more hooks than during the previous render" — a white
   * screen for exactly the people who have never used the app. It went
   * unnoticed because no test rendered <App/> across that transition
   * until the local-only work did.
   *
   * Narrowing off a destination the phone does not have: the pane
   * becomes the sheet in place rather than closing. */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to the window being narrowed
    if (!wide && foodTab === 'goals') { setFoodTab('today'); setPhoneSettings(true) }
  }, [wide, foodTab])

  /* THE GATE IS AUTH-ONLY NOW.
     Data is read off the device at construction, so nothing here is
     waiting for a fetch — the only open question is whether to show the
     app or the Auth screen. And when the device already knows whose
     scope it booted into, that answer is known too: render, and let auth
     confirm it. A returning user gets their list with the radio off. */
  /* Local only never reaches this: the store resolves `user` to null on
     the first render, so there is no pending question to spin on. */
  if (user === undefined && !bootScope) {
    return (
      <div style={{ minHeight:'100dvh', background:'var(--pq-page)', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <div style={{ width:'40px', height:'40px', borderRadius:'50%', border:'3px solid var(--pq-track-bg)', borderTopColor:'var(--pq-accent)', animation:'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin { to { transform:rotate(360deg) } }`}</style>
      </div>
    )
  }

  /* No cloud means no account to sign in to, so there is nothing for the
     Auth screen to do — showing it would be offering a control that
     cannot succeed. Settings says which mode this is. */
  if (!user && !skipAuth && cloudEnabled) {
    return (
      <Auth onSkip={() => {
        sessionStorage.setItem('skipAuth', '1')
        setSkipAuth(true)
      }} />
    )
  }

  const railExpanded = railIsExpanded(railStored, surface)

  /* GOALS IS A DESTINATION ON WIDE AND A SHEET ON PHONE, and it is the
     SAME MOUNTED COMPONENT either way. App owns whether it is open, so
     Settings never unmounts and a half-typed goal survives the window
     being narrowed from pane to sheet. Rendering it inside the wide
     branch would have thrown the draft away on a resize. */
  const settingsOpen = wide ? tab === 'goals' : phoneSettings

  return (
    <Shell
      wide={wide}
      top={wide ? null : <TopBar />}
      rail={wide ? (
        <Rail
          active={tab}
          section={w.section}
          switcher={<SectionSwitch stacked={!railExpanded} />}
          onChange={setTab}
          expanded={railExpanded}
          onToggle={setRailExpanded}
          badges={{ grocery: groceryUnchecked }}
        />
      ) : null}
      nav={wide ? null : (
        <BottomNav active={tab} section={w.section} onChange={setTab}
                   badges={{ grocery: groceryUnchecked > 0 }} />
      )}
    >
      {tab === 'wtoday'    && <WToday key="wt" surface={surface} onOpen={setMove} onTab={setTab} />}
      {tab === 'wmoves'    && <WExercises surface={surface} onOpen={setMove} />}
      {tab === 'wlibrary'  && <WLibrary surface={surface} onTab={setTab} onOpen={setMove} />}
      {tab === 'wprogress' && <WProgress surface={surface} onOpen={setMove} onFood={() => { patch({ section: 'food' }); setFoodTab('track') }} />}
      {tab === 'wsettings' && <WSettings surface={surface} />}
      {w.session && work && <Session onOpen={setMove} />}
      {w.house && work && <HomePlay onOpen={setMove} paused={!!move} />}
      {w.follow && work && <Follow onOpen={setMove} paused={!!move} />}
      {w.summary && work && <Complete onOpen={setMove} onFood={() => { patch({ section: 'food' }); setFoodTab('today') }} />}
      {move && <ExerciseSheet id={move} onClose={() => setMove(null)} />}
      {tab === 'today'   && <Today   onChange={setTab} surface={surface}
                                     onOpenSettings={() => setPhoneSettings(true)}
                                     onReset={() => setResetOpen(true)} />}
      {tab === 'plan'    && <Plan    onChange={setTab} surface={surface}
                                     onReset={() => setResetOpen(true)} />}
      {tab === 'recipes' && <Recipes surface={surface} />}
      {tab === 'grocery' && <Grocery onChange={setTab} surface={surface} />}
      {tab === 'track'   && <Track   onChange={setTab} surface={surface}
                                     onReset={() => setResetOpen(true)} />}
      <Settings
        open={settingsOpen}
        inline={wide}
        onClose={() => { setPhoneSettings(false); if (wide) setTab('today') }}
        /* On phone Settings is itself a sheet, so it steps aside first:
           two sheets stacked is two scrims and two close buttons. */
        onReset={() => { setPhoneSettings(false); setResetOpen(true) }}
      />
      {/* ONE RESET SHEET, opened from Plan, Track and Settings alike. */}
      <ResetSheet open={resetOpen} onClose={() => setResetOpen(false)} />
    </Shell>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppStoreProvider>
        {/* Inside the app store: the workout section saves to the same
            account and reports a failed save in the same banner. */}
        <WorkoutProvider><AppInner /></WorkoutProvider>
      </AppStoreProvider>
    </ThemeProvider>
  )
}
