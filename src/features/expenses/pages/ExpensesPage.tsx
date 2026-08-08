import { CalendarClock, CalendarRange, CalendarDays, Wallet, Receipt, Utensils } from 'lucide-react'
import { useExpensesData } from '../hooks/useExpensesData'
import { BudgetForecastCard } from '../components/BudgetForecastCard'
import { CategorySpendingChart } from '../components/CategorySpendingChart'
import { RankedMoneyList } from '../components/RankedMoneyList'
import { StatCard } from '@/components/ui/StatCard'
import { ChartCard } from '@/components/ui/ChartCard'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'

export function ExpensesPage() {
  const { isLoading, currency, budgetMonthly, period, categoryBreakdown, topExpensive, cheapestProtein, avgMealCost, avgDailyCost, forecast } =
    useExpensesData()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24">
      <div>
        <h1 className="text-xl font-semibold text-text">Expenses</h1>
        <p className="mt-1 text-sm text-text-muted">What you're spending on food, broken down.</p>
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatCard label="Today" value={`${currency} ${period.today}`} icon={CalendarClock} accentVar="--color-accent" />
            <StatCard label="This week" value={`${currency} ${period.week}`} icon={CalendarDays} accentVar="--color-accent" />
            <StatCard label="This month" value={`${currency} ${period.month}`} icon={CalendarRange} accentVar="--color-accent" />
            <StatCard label="This year" value={`${currency} ${period.year}`} icon={Wallet} accentVar="--color-accent" />
          </div>

          <BudgetForecastCard forecast={forecast} budgetMonthly={budgetMonthly} currency={currency} />

          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Avg. meal cost" value={`${currency} ${avgMealCost}`} icon={Receipt} accentVar="--color-info" />
            <StatCard label="Avg. daily cost" value={`${currency} ${avgDailyCost}`} icon={Utensils} accentVar="--color-info" />
          </div>

          <ChartCard title="Spending by category" description="This month" empty={categoryBreakdown.length === 0}>
            <CategorySpendingChart data={categoryBreakdown} currency={currency} />
          </ChartCard>

          <Card>
            <CardHeader>
              <CardTitle>Most expensive foods</CardTitle>
            </CardHeader>
            <CardContent>
              {topExpensive.length === 0 ? (
                <p className="text-sm text-text-muted">No spending logged this month yet.</p>
              ) : (
                <RankedMoneyList
                  items={topExpensive}
                  getKey={(f) => f.name}
                  getLabel={(f) => f.name}
                  getValue={(f) => f.amount}
                  getSublabel={(f) => `${f.count}× logged`}
                  formatValue={(v) => `${currency} ${v}`}
                />
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cheapest protein sources</CardTitle>
            </CardHeader>
            <CardContent>
              {cheapestProtein.length === 0 ? (
                <p className="text-sm text-text-muted">Add prices to your protein foods to see this ranking.</p>
              ) : (
                <RankedMoneyList
                  items={cheapestProtein}
                  getKey={(f) => f.name}
                  getLabel={(f) => f.name}
                  getValue={(f) => f.costPerGramProtein}
                  getSublabel={(f) => `${f.proteinPerServing}g protein · ${currency} ${f.pricePerServing}/serving`}
                  formatValue={(v) => `${currency} ${v}/g`}
                />
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
