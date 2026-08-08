import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, LazyMotion, m } from 'framer-motion'
import { BottomNav } from '@/components/layout/BottomNav'

// Loaded as a separate chunk on first mount instead of bundled eagerly —
// LazyMotion's `m` core is ~6kb; the animation feature set (~15kb) only
// needs to arrive before the first transition actually plays.
const loadFeatures = () => import('@/lib/motionFeatures').then((mod) => mod.default)

export function AppShell() {
  const location = useLocation()

  return (
    <div className="min-h-dvh bg-bg text-text">
      <LazyMotion features={loadFeatures} strict>
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
          >
            <Outlet />
          </m.div>
        </AnimatePresence>
      </LazyMotion>
      <BottomNav />
    </div>
  )
}
