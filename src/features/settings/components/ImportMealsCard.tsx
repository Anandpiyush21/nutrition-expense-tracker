import { useRef, useState } from 'react'
import { FileJson, Upload, AlertTriangle, CheckCircle2, Sparkles, Copy, Check } from 'lucide-react'
import { useFoods } from '@/features/foods/hooks/useFoods'
import { useSaveMealLog } from '@/features/meals/hooks/useMealLogs'
import { parseMealImportJson, resolveMealImportEntries, type MealImportResult } from '../services/mealImportService'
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

function buildAiPrompt(todayDate: string) {
  return `I'm going to describe (or show you a photo of) what I ate. Return ONLY a raw JSON array — no markdown, no code fences, no explanation — where each item I ate is one object with these fields:

- "food": name of the food (string, required)
- "quantity": how much, as a number (e.g. 2, 150)
- "unit": one of "g", "ml", "piece", "serving"
- "meal": one of "breakfast", "lunch", "snack", "dinner", "lateNight"
- "date": in YYYY-MM-DD format — use ${todayDate} unless I say otherwise
- "time": in 24-hour HH:mm format — use my best-guess time for that meal unless I say otherwise
- "calories", "protein", "carbs", "fat", "fiber", "sugar", "sodium": your best nutrition estimate for the quantity given (numbers; grams except calories)
- "price": your best estimate of what this would cost in INR (number) — reasonable Indian market price for the quantity given

Example of the exact shape I want back:
[
  { "food": "Paneer Butter Masala", "quantity": 200, "unit": "g", "meal": "dinner", "date": "${todayDate}", "time": "20:30", "calories": 380, "protein": 14, "carbs": 12, "fat": 30, "fiber": 2, "sugar": 6, "sodium": 450, "price": 180 }
]

Here is what I ate:
`
}

function labelForRaw(raw: unknown): string {
  if (typeof raw === 'object' && raw !== null) {
    const r = raw as Record<string, unknown>
    const name = r.food ?? r.name ?? r.item ?? r.foodName
    if (typeof name === 'string' && name.trim()) return name
  }
  const json = JSON.stringify(raw)
  return json.length > 60 ? json.slice(0, 57) + '...' : json
}

export function ImportMealsCard() {
  const foodsQuery = useFoods()
  const saveMealLog = useSaveMealLog()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [text, setText] = useState('')
  const [result, setResult] = useState<MealImportResult | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [logging, setLogging] = useState(false)
  const [promptOpen, setPromptOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  const runPreview = (raw: unknown) => {
    const outcome = parseMealImportJson(raw)
    if (!outcome.ok) {
      toast({ title: 'Could not read this as a meal list', description: outcome.error, variant: 'danger' })
      return
    }
    const resolved = resolveMealImportEntries(outcome.entries, foodsQuery.data ?? [])
    setResult(resolved)
    setPreviewOpen(true)
  }

  const handlePreviewFromText = () => {
    try {
      runPreview(JSON.parse(text))
    } catch {
      toast({
        title: 'That is not valid JSON',
        description: 'If you pasted this from an AI chat, make sure you copied only the JSON — remove any ```json code fence markers or extra text around it.',
        variant: 'danger',
      })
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

  const copyPrompt = async () => {
    const today = new Date().toISOString().slice(0, 10)
    await navigator.clipboard.writeText(buildAiPrompt(today))
    setCopied(true)
    toast({ title: 'Prompt copied', description: 'Paste it into ChatGPT, Claude, or any AI chat.', variant: 'success' })
    setTimeout(() => setCopied(false), 2000)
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
        <button
          type="button"
          onClick={() => setPromptOpen((v) => !v)}
          className="flex items-center gap-2 self-start rounded-full bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:brightness-110"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {promptOpen ? 'Hide AI prompt' : 'Need a prompt to give your AI?'}
        </button>

        {promptOpen && (
          <div className="rounded-[var(--radius-control)] border border-border bg-bg-elevated p-3">
            <p className="mb-2 text-xs text-text-muted">
              Copy this, paste it into ChatGPT/Claude/Gemini along with a description or photo of your meal, then
              paste its JSON reply below.
            </p>
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-[calc(var(--radius-control)-4px)] bg-surface p-2 font-mono text-[11px] leading-relaxed text-text-muted">
              {buildAiPrompt(new Date().toISOString().slice(0, 10))}
            </pre>
            <Button size="sm" variant="outline" className="mt-2" onClick={copyPrompt}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy prompt'}
            </Button>
          </div>
        )}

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
                        {r.log.costSnapshot && ` · ${r.log.costSnapshot.currency} ${r.log.costSnapshot.amount}`}
                        {' · '}
                        {r.log.date} {r.log.time}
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
                      <p className="font-medium text-text">{labelForRaw(u.raw)}</p>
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
