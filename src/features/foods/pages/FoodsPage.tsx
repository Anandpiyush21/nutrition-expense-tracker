import { useState } from 'react'
import { Apple, Plus, Sparkles } from 'lucide-react'
import { useFoods, useDeleteFood, useDuplicateFood, useToggleFavoriteFood, useArchiveFood, useSaveFood } from '../hooks/useFoods'
import { useFoodSearch } from '../hooks/useFoodSearch'
import { FoodCard } from '../components/FoodCard'
import { FoodFilters } from '../components/FoodFilters'
import { FoodFormSheet } from '../components/FoodFormSheet'
import { buildSampleFoods } from '../data/sampleFoods'
import { Skeleton } from '@/components/ui/Skeleton'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Button } from '@/components/ui/Button'
import { FAB } from '@/components/ui/FAB'
import { useToast } from '@/providers/ToastProvider'
import type { Food } from '@/types/domain'

export function FoodsPage() {
  const foodsQuery = useFoods()
  const deleteFood = useDeleteFood()
  const duplicateFood = useDuplicateFood()
  const toggleFavorite = useToggleFavoriteFood()
  const archiveFood = useArchiveFood()
  const saveFood = useSaveFood()
  const { toast } = useToast()

  const search = useFoodSearch(foodsQuery.data)

  const [formOpen, setFormOpen] = useState(false)
  const [editingFood, setEditingFood] = useState<Food | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Food | null>(null)

  const openCreate = () => {
    setEditingFood(null)
    setFormOpen(true)
  }

  const openEdit = (food: Food) => {
    setEditingFood(food)
    setFormOpen(true)
  }

  const loadSampleFoods = async () => {
    const sample = buildSampleFoods()
    await Promise.all(sample.map((food) => saveFood.mutateAsync(food)))
    toast({ title: 'Sample foods added', description: `${sample.length} foods added to your database.`, variant: 'success' })
  }

  const isEmpty = !foodsQuery.isLoading && (foodsQuery.data?.length ?? 0) === 0
  const hasNoResults = !foodsQuery.isLoading && !isEmpty && search.results.length === 0

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 p-4 pb-24">
      <div>
        <h1 className="text-xl font-semibold text-text">Food Database</h1>
        <p className="mt-1 text-sm text-text-muted">
          {foodsQuery.data ? `${foodsQuery.data.length} food${foodsQuery.data.length === 1 ? '' : 's'}` : 'Loading…'}
        </p>
      </div>

      {!isEmpty && (
        <FoodFilters
          query={search.query}
          onQueryChange={search.setQuery}
          categories={search.categories}
          category={search.category}
          onCategoryChange={search.setCategory}
          favoritesOnly={search.favoritesOnly}
          onFavoritesOnlyChange={search.setFavoritesOnly}
          sortKey={search.sortKey}
          onSortKeyChange={search.setSortKey}
        />
      )}

      {foodsQuery.isLoading && (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-[4.5rem] w-full" />
          ))}
        </div>
      )}

      {isEmpty && (
        <EmptyState
          icon={Apple}
          title="Your food database is empty"
          description="Add your first food, or start from a set of common foods with realistic nutrition facts."
          action={
            <div className="flex gap-2">
              <Button onClick={openCreate}>
                <Plus className="h-4 w-4" /> Add food
              </Button>
              <Button variant="outline" onClick={loadSampleFoods} loading={saveFood.isPending}>
                <Sparkles className="h-4 w-4" /> Load sample foods
              </Button>
            </div>
          }
        />
      )}

      {hasNoResults && (
        <EmptyState icon={Apple} title="No foods match your filters" description="Try a different search term or clear the filters." />
      )}

      <div className="flex flex-col gap-2">
        {search.results.map((food) => (
          <FoodCard
            key={food.id}
            food={food}
            onEdit={openEdit}
            onDuplicate={(f) => duplicateFood.mutate(f)}
            onArchive={(f) => {
              archiveFood.mutate(f)
              toast({ title: 'Food archived', description: f.name })
            }}
            onDelete={setPendingDelete}
            onToggleFavorite={(f) => toggleFavorite.mutate(f)}
          />
        ))}
      </div>

      {!isEmpty && <FAB onClick={openCreate} aria-label="Add food" />}

      <FoodFormSheet open={formOpen} onOpenChange={setFormOpen} food={editingFood} />

      <ConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title="Delete this food?"
        description={pendingDelete ? `"${pendingDelete.name}" will be permanently removed from your food database. Existing meal logs that reference it keep their frozen nutrition snapshot.` : undefined}
        confirmLabel="Delete"
        destructive
        loading={deleteFood.isPending}
        onConfirm={() => {
          if (!pendingDelete) return
          deleteFood.mutate(pendingDelete.id, {
            onSuccess: () => {
              toast({ title: 'Food deleted', description: pendingDelete.name })
              setPendingDelete(null)
            },
          })
        }}
      />
    </div>
  )
}
