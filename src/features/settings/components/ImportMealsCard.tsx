import { useRef, useState } from 'react'
import { FileJson, Upload, AlertTriangle, CheckCircle2, Sparkles, Copy, Check, ChevronDown } from 'lucide-react'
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
- "price": cost in INR (number) — use 0 unless I mention a price, or it's obviously something I paid for (e.g. eating out, a packaged snack), in which case give your best estimate of a reasonable Indian market price for the quantity given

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

export function ImportMealsCard({ collapsible = false, defaultOpen = true }: { collapsible?: boolean; defaultOpen?: boolean } = {}) {
  const foodsQuery = useFoods()
  const saveMealLog = useSaveMealLog()
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [open, setOpen] = useState(defaultOpen)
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
      <CardHeader
        className={collapsible ? 'cursor-pointer select-none pb-5' : undefined}
        onClick={collapsible ? () => setOpen((v) => !v) : undefined}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
            <FileJson className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <CardTitle className="text-sm font-semibold text-text">Import meals from JSON</CardTitle>
            <CardDescription className="mt-0.5">
              Describe a meal to an AI, paste its JSON reply, and log several meals at once.
            </CardDescription>
          </div>
          {collapsible && (
            <ChevronDown className={`h-4 w-4 shrink-0 text-text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
          )}
        </div>
      </CardHeader>
      {(!collapsible || open) && (
      <CardContent className="flex flex-col gap-4 pt-1">
        <button
          type="button"
          onClick={() => setPromptOpen((v) => !v)}
          className="flex items-center gap-2 self-start rounded-full border border-accent/30 bg-accent-soft px-3 py-1.5 text-xs font-medium text-accent transition-colors hover:brightness-110"
        >
          <Sparkles className="h-3.5 w-3.5" />
          {promptOpen ? 'Hide AI prompt' : 'Need a prompt to give your AI?'}
        </button>

        {promptOpen && (
          <div className="overflow-hidden rounded-[var(--radius-control)] border border-border bg-bg-elevated">
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-surface-hover/60 px-3 py-2">
              <p className="text-xs font-medium text-text-muted">
                Copy, paste into your AI along with a photo or description of your meal, then bring its reply back here.
              </p>
              <Button size="sm" variant="outline" className="shrink-0" onClick={copyPrompt}>
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </Button>
            </div>
            <pre className="max-h-48 overflow-auto whitespace-pre-wrap p-3 font-mono text-[11px] leading-relaxed text-text-muted">
              {buildAiPrompt(new Date().toISOString().slice(0, 10))}
            </pre>
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-medium text-text-muted">Paste JSON</label>
          <Textarea
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={EXAMPLE}
            className="font-mono text-xs"
          />
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button onClick={handlePreviewFromText} disabled={!text.trim()} className="sm:min-w-36">
            <FileJson className="h-4 w-4" /> Preview import
          </Button>

          <div className="flex items-center gap-2 text-xs text-text-faint sm:hidden">
            <span className="h-px flex-1 bg-border-subtle" />
            or
            <span className="h-px flex-1 bg-border-subtle" />
          </div>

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
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4" /> Upload .json file
          </Button>
        </div>
      </CardContent>
      )}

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
