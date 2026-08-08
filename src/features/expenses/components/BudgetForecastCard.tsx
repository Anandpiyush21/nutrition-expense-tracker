import { TrendingUp, TrendingDown } from 'lucide-react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { ProgressRing } from '@/components/ui/ProgressBar'
import { Badge } from '@/components/ui/Badge'
import type { BudgetForecast } from '../services/expenseService'

export function BudgetForecastCard({ forecast, budgetMonthly, currency }: { forecast: BudgetForecast; budgetMonthly: number; currency: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly budget</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center gap-5">
        <ProgressRing
          value={forecast.pctUsed}
          colorVar={forecast.onTrack ? '--color-success' : '--color-danger'}
          label={`${forecast.pctUsed}%`}
          sublabel="used"
          size={104}
        />
        <div className="flex-1 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-text-muted">Spent so far</span>
            <span className="font-medium text-text">
              {currency} {forecast.spentSoFar}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-text-muted">Budget</span>
            <span className="font-medium text-text">
              {currency} {budgetMonthly}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-text-muted">Remaining</span>
            <span className={`font-medium ${forecast.remaining < 0 ? 'text-danger' : 'text-text'}`}>
              {currency} {forecast.remaining}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-border-subtle pt-2">
            <span className="text-text-muted">Forecast (month end)</span>
            <Badge variant={forecast.onTrack ? 'success' : 'danger'}>
              {forecast.onTrack ? <TrendingDown className="h-3 w-3" /> : <TrendingUp className="h-3 w-3" />}
              {currency} {forecast.projectedTotal}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
