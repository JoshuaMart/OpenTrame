import '@fontsource-variable/figtree/wght.css'
import '@fontsource-variable/newsreader/opsz.css'
import '@opentrame/ui/style.css'
import { SoundContext } from '@opentrame/ui'
import { createRoot } from 'react-dom/client'
import { useApp, useRoute, type AppState } from './app.ts'
import { Assessment } from './assessment.tsx'
import { Backup } from './backup.tsx'
import { ChapterPage } from './chapter.tsx'
import { Conversation } from './conversation.tsx'
import { Doing } from './doing.tsx'
import { Focus } from './focus.tsx'
import { Tour } from './onboarding.tsx'
import { Placement } from './placement.tsx'
import { Problems } from './problems.tsx'
import { RatingForm } from './rating.tsx'
import { LastResult } from './result.tsx'
import { Progress } from './progress.tsx'
import { Pronunciation } from './pronunciation.tsx'
import { ScenePage, Scenes } from './scenes.tsx'
import { Courses, Home, StartPoint, Tabs, UpdateContext } from './screens.tsx'
import { Settings } from './settings.tsx'
import { playResult } from './sound.ts'
import { Theme, Training } from './training.tsx'
import './style.css'

function App() {
  const app = useApp()
  if ('loading' in app) return app.problem ? <p className="problem" role="alert">{app.problem}</p> : null
  return <SoundContext value={app.profile.sounds ? playResult : null}><UpdateContext value={app.profile.updates && Boolean(app.update?.release)}><Screens app={app} /></UpdateContext></SoundContext>
}

function Screens({ app }: { app: AppState }) {
  const route = useRoute()
  const problem = app.problem && <p className="problem" role="alert">{app.problem}</p>
  if (route === 'do' && app.session) return <>{problem}<Doing key={app.session.id} session={app.session} app={app} /></>
  if (route.startsWith('start/')) return <>{problem}<StartPoint id={route.slice(6)} app={app} /></>
  if (route.startsWith('test/')) return <>{problem}<Placement key={route} route={route.slice(5)} app={app} /></>
  if (route.startsWith('level/')) return <>{problem}<Assessment key={route} route={route.slice(6)} app={app} /></>
  if (route.startsWith('result/')) return <>{problem}<LastResult key={route} id={route.slice(7)} app={app} /></>
  if (route.startsWith('chapter/')) return <div className="with-tabs">{problem}<ChapterPage key={route} route={route.slice(8)} app={app} /><Tabs route="" /></div>
  if (route.startsWith('theme/')) return <div className="with-tabs">{problem}<Theme key={route} route={route.slice(6)} app={app} /><Tabs route="practice" /></div>
  if (route.startsWith('talk/')) return <>{problem}<Conversation key={route} route={route.slice(5)} app={app} /></>
  if (route.startsWith('scene/')) return <>{problem}<ScenePage key={route} route={route.slice(6)} app={app} /></>
  if (route.startsWith('scenes/')) return <div className="with-tabs">{problem}<Scenes key={route} route={route.slice(7)} app={app} /><Tabs route="practice" /></div>
  if (route === 'courses') return <div className="with-tabs">{problem}<Courses app={app} />{app.followed.length > 0 && <Tabs route="" />}</div>
  if (route.startsWith('focus/')) return <>{problem}<Focus key={route} route={route.slice(6)} app={app} /></>
  if (route.startsWith('rating/')) return <>{problem}<RatingForm key={route} id={route.slice(7)} app={app} /></>
  if (route.startsWith('problems/')) return <>{problem}<Problems key={route} id={route.slice(9)} app={app} /></>
  if (route === 'pronunciation') return <>{problem}<Pronunciation app={app} /></>
  if (route === 'backup') return <>{problem}<Backup app={app} /></>
  if (route.startsWith('intro/')) return <>{problem}<Tour at={Number(route.slice(6))} app={app} /></>
  /* Nothing to remember: someone who never answered nor chose a course is new. */
  if (route === '' && !app.followed.length && !app.attempts.length) return <>{problem}<Tour at={1} app={app} /></>
  const tab = route === 'practice' || route === 'progress' || route === 'settings' ? route : ''
  const Screen = { '': Home, practice: Training, progress: Progress, settings: Settings }[tab]
  return (
    <div className="with-tabs">
      {problem}
      <Screen app={app} />
      {(app.followed.length > 0 || tab !== '') && <Tabs route={tab} />}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
