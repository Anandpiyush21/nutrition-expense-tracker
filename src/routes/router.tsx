import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from '@/layouts/AppShell'
import { Skeleton } from '@/components/ui/Skeleton'

const FoodsPage = lazy(() => import('@/features/foods/pages/FoodsPage').then((m) => ({ default: m.FoodsPage })))
const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage').then((m) => ({ default: m.SettingsPage })))
const QuickAddPage = lazy(() => import('@/features/meals/pages/QuickAddPage').then((m) => ({ default: m.QuickAddPage })))
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage').then((m) => ({ default: m.DashboardPage })))
const AnalyticsPage = lazy(() => import('@/features/analytics/pages/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })))
const ExpensesPage = lazy(() => import('@/features/expenses/pages/ExpensesPage').then((m) => ({ default: m.ExpensesPage })))
const GoalsPage = lazy(() => import('@/features/goals/pages/GoalsPage').then((m) => ({ default: m.GoalsPage })))
const CalendarPage = lazy(() => import('@/features/calendar/pages/CalendarPage').then((m) => ({ default: m.CalendarPage })))
const DataPage = lazy(() => import('@/features/settings/pages/DataPage').then((m) => ({ default: m.DataPage })))

function PageFallback() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-2 p-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  )
}

function withSuspense(node: React.ReactNode) {
  return <Suspense fallback={<PageFallback />}>{node}</Suspense>
}

export const router = createBrowserRouter(
  [
    {
      element: <AppShell />,
      children: [
        { path: '/', element: withSuspense(<DashboardPage />) },
        { path: '/meals/add', element: withSuspense(<QuickAddPage />) },
        { path: '/analytics', element: withSuspense(<AnalyticsPage />) },
        { path: '/calendar', element: withSuspense(<CalendarPage />) },
        { path: '/settings', element: withSuspense(<SettingsPage />) },
        { path: '/foods', element: withSuspense(<FoodsPage />) },
        { path: '/expenses', element: withSuspense(<ExpensesPage />) },
        { path: '/goals', element: withSuspense(<GoalsPage />) },
        { path: '/data', element: withSuspense(<DataPage />) },
      ],
    },
  ],
  // import.meta.env.BASE_URL mirrors vite.config.ts's `base` ('/' in dev,
  // '/nutrition-expense-tracker/' in a GitHub Pages build) — keeps the
  // client router's paths aligned with the deployed subpath automatically.
  { basename: import.meta.env.BASE_URL },
)
