import '@fontsource-variable/familjen-grotesk/wght.css'
import '@fontsource-variable/wix-madefor-text/wght.css'
import '@opentrame/ui/style.css'
import { createRoot } from 'react-dom/client'
import { useApp, useRoute } from './app.ts'
import { Backup } from './backup.tsx'
import { ChapterPage } from './chapter.tsx'
import { Doing } from './doing.tsx'
import { Focus } from './focus.tsx'
import { Tour } from './onboarding.tsx'
import { Placement } from './placement.tsx'
import { RatingForm } from './rating.tsx'
import { LastResult } from './result.tsx'
import { Courses, Home, Path, StartPoint, Tabs } from './screens.tsx'
import { Settings } from './settings.tsx'
import './style.css'

function App() {
  const app = useApp()
  const route = useRoute()
  if ('loading' in app) return app.problem ? <p className="problem" role="alert">{app.problem}</p> : null
  const problem = app.problem && <p className="problem" role="alert">{app.problem}</p>
  if (route === 'do' && app.session) return <>{problem}<Doing key={app.session.id} session={app.session} app={app} /></>
  if (route.startsWith('start/')) return <>{problem}<StartPoint id={route.slice(6)} app={app} /></>
  if (route.startsWith('test/')) return <>{problem}<Placement key={route} route={route.slice(5)} app={app} /></>
  if (route.startsWith('result/')) return <>{problem}<LastResult key={route} id={route.slice(7)} app={app} /></>
  if (route.startsWith('chapter/')) return <>{problem}<ChapterPage key={route} route={route.slice(8)} app={app} /></>
  if (route.startsWith('focus/')) return <>{problem}<Focus key={route} id={route.slice(6)} app={app} /></>
  if (route.startsWith('rating/')) return <>{problem}<RatingForm key={route} id={route.slice(7)} app={app} /></>
  if (route === 'backup') return <>{problem}<Backup app={app} /></>
  if (route.startsWith('intro/')) return <>{problem}<Tour at={Number(route.slice(6))} app={app} /></>
  /* Nothing to remember: someone who never answered nor chose a course is new. */
  if (route === '' && !app.followed.length && !app.attempts.length) return <>{problem}<Tour at={1} app={app} /></>
  const tab = route === 'path' || route === 'courses' || route === 'settings' ? route : ''
  const Screen = { '': Home, path: Path, courses: Courses, settings: Settings }[tab]
  return (
    <div className="with-tabs">
      {problem}
      <Screen app={app} />
      {(app.followed.length > 0 || tab !== '') && <Tabs route={tab} />}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
