import { useRef, useState } from 'react'
import { FileJson, Upload, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useFoods } from '@/features/foods/hooks/useFoods'
import { useSaveMealLog } from '@/features/meals/hooks/useMealLogs'
import { mealImportSchema, resolveMealImportEntries, type MealImportResult } from '../services/mealImportService'
import { readFileAsJson } from '../services/dataTransferService'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Textarea } from '@/components/ui/Input'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/Sheet'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/providers/ToastProvider'

const EXAMPLE = `[
  { "food": "Boiled Egg", "quantity": 2, "unit": "piece", "meal": "breakfast" },
  { "food": "Grilled Paneer Wrap", "quantity": 1, "unit": "serving",
    "meal": "lunch", "calories": 340, "protein": 22, "carbs": 30, "fat": 14 }
]`

export function ImportMealsCard() {
  const foodsQuery = useFoods()
  const saveMealLog = useSaveMealLog()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [text, setText] = useState('')
  const [result, setResult] = useState<MealImportResult | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [logging, setLogging] = useState(false)

  const runPreview = (raw: unknown) => {
    const parsed = mealImportSchema.safeParse(raw)
    if (!parsed.success) {
      toast({ title: 'Invalid JSON shape', description: parsed.error.issues[0]?.message, variant: 'danger' })
      return
    }
    const resolved = resolveMealImportEntries(parsed.data, foodsQuery.data ?? [])
    setResult(resolved)
    setPreviewOpen(true)
  }

  const handlePreviewFromText = () => {
    try {
      runPreview(JSON.parse(text))
    } catch {
      toast({ title: 'That is not valid JSON', variant: 'danger' })
    }
  }

  const handleFile = async (file: File) => {
    try {
      runPreview(await readFileAsJson(file))
    } catch (err) {
      toast({ title: 'Could not read file', description: err instanceof Error ? err.message : undefined, variant: 'danger' })
    }
  }

  const confirmLog = async () => {
    if (!result || result.resolved.length === 0) return
    setLogging(true)
    try {
      await Promise.all(result.resolved.map((r) => saveMealLog.mutateAsync(r.log)))
      toast({ title: `${result.resolved.length} meal${result.resolved.length === 1 ? '' : 's'} logged`, variant: 'success' })
      setPreviewOpen(false)
      setResult(null)
      setText('')
    } catch {
      toast({ title: 'Some entries failed to log', variant: 'danger' })
    } finally {
      setLogging(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Import meals from JSON</CardTitle>
        <CardDescription>
          Paste or upload structured JSON — e.g. from an AI description of a meal, or your own script — and log
          several meals at once. Matches food names against your database; entries with no match still log if you
          include their nutrition.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Textarea
          rows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={EXAMPLE}
          className="font-mono text-xs"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={handlePreviewFromText} disabled={!text.trim()}>
            <FileJson className="h-4 w-4" /> Preview
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
              e.target.value = ''
            }}
          />
          <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4" /> Upload .json file instead
          </Button>
        </div>
      </CardContent>

      <Sheet open={previewOpen} onOpenChange={setPreviewOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Import preview</SheetTitle>
            <SheetDescription>Review before logging — nothing is saved until you confirm.</SheetDescription>
          </SheetHeader>

          {result && (
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" /> {result.resolved.length} ready
                </Badge>
                {result.unresolved.length > 0 && (
                  <Badge variant="danger">
                    <AlertTriangle className="h-3 w-3" /> {result.unresolved.length} need attention
                  </Badge>
                )}
              </div>

              {result.resolved.length > 0 && (
                <div className="flex flex-col gap-2">
                  {result.resolved.map((r, i) => (
                    <div key={i} className="rounded-[var(--radius-control)] border border-border p-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-text">{r.log.foodNameSnapshot}</span>
                        <Badge variant="default">{r.log.meal}</Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-text-muted">
                        {r.log.quantity.amount}
                        {r.log.quantity.unit} · {Math.round(r.log.nutritionSnapshot.calories)} kcal
                        {!r.matchedFood && ' · new (not in your database)'}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {result.unresolved.length > 0 && (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-medium text-danger">Skipped</p>
                  {result.unresolved.map((u, i) => (
                    <div key={i} className="rounded-[var(--radius-control)] border border-danger/30 bg-danger/5 p-3 text-xs">
                      <p className="font-medium text-text">{u.entry.food}</p>
                      <p className="mt-0.5 text-text-muted">{u.reason}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-1">
                <Button variant="outline" onClick={() => setPreviewOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={confirmLog} loading={logging} disabled={result.resolved.length === 0}>
                  Log {result.resolved.length} meal{result.resolved.length === 1 ? '' : 's'}
                </Button>
              </div>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </Card>
  )
}
