import { useRef, useState } from 'react'
import { Download, Upload, Trash2, ShieldAlert } from 'lucide-react'
import { useExportData, useImportData, useResetAllData } from '../hooks/useDataTransfer'
import { downloadExportPayload, readFileAsJson, validateExportPayload, type ImportValidationResult } from '../services/dataTransferService'
import { ImportMealsCard } from '../components/ImportMealsCard'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useToast } from '@/providers/ToastProvider'

export function DataPage() {
  const exportData = useExportData()
  const importData = useImportData()
  const resetAll = useResetAllData()
  const { toast } = useToast()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [pendingImport, setPendingImport] = useState<ImportValidationResult | null>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const handleExport = () => {
    exportData.mutate(undefined, {
      onSuccess: (payload) => {
        downloadExportPayload(payload)
        toast({ title: 'Backup downloaded', variant: 'success' })
      },
      onError: () => toast({ title: 'Export failed', variant: 'danger' }),
    })
  }

  const handleFileSelected = async (file: File) => {
    try {
      const json = await readFileAsJson(file)
      const result = validateExportPayload(json)
      if (!result.valid) {
        toast({ title: 'Invalid backup file', description: result.error, variant: 'danger' })
        return
      }
      setPendingImport(result)
    } catch (err) {
      toast({ title: 'Could not read file', description: err instanceof Error ? err.message : undefined, variant: 'danger' })
    }
  }

  const confirmImport = () => {
    if (!pendingImport?.payload) return
    importData.mutate(pendingImport.payload, {
      onSuccess: () => {
        toast({ title: 'Import complete', description: 'Your data has been restored.', variant: 'success' })
        setPendingImport(null)
      },
      onError: () => toast({ title: 'Import failed', variant: 'danger' }),
    })
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24">
      <div>
        <h1 className="text-xl font-semibold text-text">Backup &amp; Data</h1>
        <p className="mt-1 text-sm text-text-muted">Export a full backup, restore from one, or start fresh.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Export backup</CardTitle>
          <CardDescription>Downloads all foods, recipes, meal logs, goals, and your profile as a JSON file.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleExport} loading={exportData.isPending}>
            <Download className="h-4 w-4" /> Download backup
          </Button>
        </CardContent>
      </Card>

      <ImportMealsCard />

      <Card>
        <CardHeader>
          <CardTitle>Import / Restore full backup</CardTitle>
          <CardDescription>Restore from a previously exported backup file. Existing records with the same id are overwritten.</CardDescription>
        </CardHeader>
        <CardContent>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFileSelected(file)
              e.target.value = ''
            }}
          />
          <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4" /> Choose backup file
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-danger">Reset all data</CardTitle>
          <CardDescription>Permanently deletes everything in the active storage provider. Cannot be undone.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive" onClick={() => setResetOpen(true)}>
            <Trash2 className="h-4 w-4" /> Reset all data
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={!!pendingImport}
        onOpenChange={(open) => !open && setPendingImport(null)}
        title="Restore this backup?"
        description={
          pendingImport?.counts
            ? `This will import ${pendingImport.counts.foods} foods, ${pendingImport.counts.recipes} recipes, ${pendingImport.counts.mealLogs} meal logs, and ${pendingImport.counts.goals} goals. Records with matching ids will be overwritten.`
            : undefined
        }
        confirmLabel="Import"
        loading={importData.isPending}
        onConfirm={confirmImport}
      />

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset all data?"
        description="Every food, recipe, meal log, goal, and profile setting will be permanently deleted. This cannot be undone."
        confirmLabel="Delete everything"
        destructive
        loading={resetAll.isPending}
        onConfirm={() => {
          resetAll.mutate(undefined, {
            onSuccess: () => {
              toast({ title: 'All data reset' })
              setResetOpen(false)
            },
          })
        }}
      />

      <div className="flex items-start gap-2 rounded-[var(--radius-control)] border border-border-subtle p-3 text-xs text-text-faint">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <span>Backups are plain JSON files stored wherever you save them — treat them like any other personal data file.</span>
      </div>
    </div>
  )
}
