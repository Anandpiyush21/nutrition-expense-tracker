import { Link } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { Apple, ChevronRight, Database, Wallet, Target, HardDriveDownload } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useStorageBackend } from '@/storage/StorageContext'
import { Badge } from '@/components/ui/Badge'

function SettingsLinkCard({ to, icon: Icon, title, description }: { to: string; icon: LucideIcon; title: string; description: string }) {
  return (
    <Card>
      <Link to={to} className="flex items-center gap-3 p-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
          <Icon className="h-4 w-4" />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-medium text-text">{title}</span>
          <span className="block text-xs text-text-muted">{description}</span>
        </span>
        <ChevronRight className="h-4 w-4 text-text-faint" />
      </Link>
    </Card>
  )
}

export function SettingsPage() {
  const { backend } = useStorageBackend()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24">
      <div>
        <h1 className="text-xl font-semibold text-text">Settings</h1>
        <p className="mt-1 text-sm text-text-muted">Manage your data, goals, and preferences.</p>
      </div>

      <SettingsLinkCard to="/foods" icon={Apple} title="Food Database" description="Create, edit, and organize your foods" />
      <SettingsLinkCard to="/expenses" icon={Wallet} title="Expenses" description="Spending breakdown, budget, and forecasts" />
      <SettingsLinkCard to="/goals" icon={Target} title="Goals" description="Daily targets and custom goals" />
      <SettingsLinkCard to="/data" icon={HardDriveDownload} title="Backup & Data" description="Export, import, or reset your data" />

      <Card>
        <div className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-hover text-text-muted">
            <Database className="h-4 w-4" />
          </span>
          <span className="flex-1">
            <span className="block text-sm font-medium text-text">Storage provider</span>
            <span className="block text-xs text-text-muted">Where your data is currently stored</span>
          </span>
          <Badge variant="accent">{backend}</Badge>
        </div>
      </Card>
    </div>
  )
}
