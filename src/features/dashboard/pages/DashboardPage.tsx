import { Link } from 'react-router-dom'
import { Flame, Beef, Wheat, Droplet, Wallet, UtensilsCrossed, Trophy, Plus } from 'lucide-react'
import { useDashboardData } from '../hooks/useDashboardData'
import { WeeklyCaloriesChart } from '../components/WeeklyCaloriesChart'
import { MealTimeline } from '../components/MealTimeline'
import { ImportMealsCard } from '@/features/settings/components/ImportMealsCard'
import { StatCard } from '@/components/ui/StatCard'
import { ProgressRing, ProgressBar } from '@/components/ui/ProgressBar'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { ChartCard } from '@/components/ui/ChartCard'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { round1, progressPct } from '../services/dashboardService'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function DashboardPage() {
  const { isLoading, goals, currency, todayTotals, weekPoints, monthTotals, timeline, mostEatenToday, activeDaysInWindow } =
    useDashboardData()

  const today = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  if (isLoading) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
        <Skeleton className="h-56 w-full" />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5 p-4 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text">{greeting()}</h1>
          <p className="mt-0.5 text-sm text-text-muted">{today}</p>
        </div>
        <Button asChild size="sm">
          <Link to="/meals/add">
            <Plus className="h-4 w-4" /> Log meal
          </Link>
        </Button>
      </div>

      <ImportMealsCard collapsible defaultOpen={false} />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatCard
          label="Calories"
          value={Math.round(todayTotals.calories)}
          unit="kcal"
          icon={Flame}
          accentVar="--color-warning"
          progressPct={progressPct(todayTotals.calories, goals.calories)}
        />
        <StatCard
          label="Protein"
          value={round1(todayTotals.protein)}
          unit="g"
          icon={Beef}
          accentVar="--color-protein"
          progressPct={progressPct(todayTotals.protein, goals.protein)}
        />
        <StatCard
          label="Carbs"
          value={round1(todayTotals.carbs)}
          unit="g"
          icon={Wheat}
          accentVar="--color-carbs"
          progressPct={progressPct(todayTotals.carbs, goals.carbs)}
        />
        <StatCard
          label="Fiber"
          value={round1(todayTotals.fiber)}
          unit="g"
          icon={Droplet}
          accentVar="--color-fiber"
          progressPct={progressPct(todayTotals.fiber, goals.fiber)}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Link to="/expenses">
          <StatCard label="Spent today" value={`${currency} ${round1(todayTotals.cost)}`} icon={Wallet} accentVar="--color-accent" />
        </Link>
        <StatCard label="Meals logged" value={todayTotals.mealCount} icon={UtensilsCrossed} accentVar="--color-info" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today's goals</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          <div className="flex flex-col items-center gap-2">
            <ProgressRing
              value={progressPct(todayTotals.calories, goals.calories)}
              colorVar="--color-warning"
              label={`${progressPct(todayTotals.calories, goals.calories)}%`}
              sublabel="calories"
            />
          </div>
          <div className="flex flex-col items-center gap-2">
            <ProgressRing
              value={progressPct(todayTotals.protein, goals.protein)}
              colorVar="--color-protein"
              label={`${progressPct(todayTotals.protein, goals.protein)}%`}
              sublabel="protein"
            />
          </div>
          <div className="flex flex-col items-center gap-2">
            <ProgressRing
              value={progressPct(monthTotals.cost, goals.budgetMonthly)}
              colorVar="--color-accent"
              label={`${progressPct(monthTotals.cost, goals.budgetMonthly)}%`}
              sublabel="budget (30d)"
            />
          </div>
        </CardContent>
      </Card>

      <ChartCard title="This week" description="Calories per day vs. your daily goal" empty={weekPoints.every((p) => p.totals.calories === 0)}>
        <WeeklyCaloriesChart points={weekPoints} goal={goals.calories} />
      </ChartCard>

      {mostEatenToday && (
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-warning/15 text-warning">
              <Trophy className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-text">Today's most eaten: {mostEatenToday.name}</p>
              <p className="text-xs text-text-muted">
                Logged {mostEatenToday.count}× · {Math.round(mostEatenToday.calories)} kcal total
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent meals</CardTitle>
        </CardHeader>
        <CardContent>
          <MealTimeline logs={timeline} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Last 30 days</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Active logging days</span>
            <span className="font-medium text-text">{activeDaysInWindow} / 30</span>
          </div>
          <ProgressBar value={progressPct(activeDaysInWindow, 30)} />
          <div className="flex items-center justify-between text-sm">
            <span className="text-text-muted">Total spent</span>
            <span className="font-medium text-text">
              {currency} {round1(monthTotals.cost)}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
