import { Flame, Beef, Wallet, Flame as StreakIcon, Target } from 'lucide-react'
import { useAnalyticsData } from '../hooks/useAnalyticsData'
import { RangeTabs } from '../components/RangeTabs'
import { NutrientTrendChart, ExpenseTrendChart } from '../components/NutrientTrendChart'
import { MealDistributionChart } from '../components/MealDistributionChart'
import { CategoryFrequencyChart } from '../components/CategoryFrequencyChart'
import { TopFoodsList } from '../components/TopFoodsList'
import { ActivityHeatmap } from '../components/ActivityHeatmap'
import { StatCard } from '@/components/ui/StatCard'
import { ChartCard } from '@/components/ui/ChartCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'

export function AnalyticsPage() {
  const {
    range,
    setRange,
    isLoading,
    trend,
    topFoods,
    mealDistribution,
    categoryFrequency,
    averages,
    streak,
    consistency,
  } = useAnalyticsData()

  const hasData = trend.some((t) => t.calories > 0)

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-text">Analytics</h1>
          <p className="mt-1 text-sm text-text-muted">Trends across nutrition, spending, and habits.</p>
        </div>
      </div>

      <RangeTabs value={range} onChange={setRange} />

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Avg. daily calories" value={averages.avgCalories} unit="kcal" icon={Flame} accentVar="--color-warning" />
            <StatCard label="Avg. daily protein" value={averages.avgProtein} unit="g" icon={Beef} accentVar="--color-protein" />
            <StatCard label="Avg. daily spend" value={averages.avgSpend} icon={Wallet} accentVar="--color-accent" />
            <StatCard label="Longest streak" value={streak} unit="days" icon={StreakIcon} accentVar="--color-success" />
          </div>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-success/15 text-success">
                <Target className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-text">Consistency score: {consistency}%</p>
                <p className="text-xs text-text-muted">Logged on {trend.filter((t) => t.calories > 0).length} of {trend.length} days</p>
              </div>
            </CardContent>
          </Card>

          <ChartCard title="Activity" description="Calories logged per day">
            <ActivityHeatmap data={trend} key={range} />
          </ChartCard>

          <ChartCard title="Nutrition trend" empty={!hasData} emptyMessage="Log meals to see trends here">
            <NutrientTrendChart data={trend} key={range} />
          </ChartCard>

          <ChartCard title="Spending trend" empty={!hasData} emptyMessage="No spending logged in this range">
            <ExpenseTrendChart data={trend} key={range} />
          </ChartCard>

          <ChartCard title="Calories by meal" empty={mealDistribution.length === 0}>
            <MealDistributionChart data={mealDistribution} key={range} />
          </ChartCard>

          <Card>
            <CardHeader>
              <CardTitle>Top foods</CardTitle>
            </CardHeader>
            <CardContent>
              {topFoods.length === 0 ? (
                <p className="text-sm text-text-muted">No foods logged in this range yet.</p>
              ) : (
                <TopFoodsList foods={topFoods} />
              )}
            </CardContent>
          </Card>

          <ChartCard title="Category frequency" empty={categoryFrequency.length === 0}>
            <CategoryFrequencyChart data={categoryFrequency} />
          </ChartCard>
        </>
      )}
    </div>
  )
}
