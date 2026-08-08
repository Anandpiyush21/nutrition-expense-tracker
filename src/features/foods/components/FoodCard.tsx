import { Star, MoreVertical, Pencil, Copy, Archive, Trash2 } from 'lucide-react'
import type { Food } from '@/types/domain'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/DropdownMenu'
import { cn } from '@/lib/utils'

export interface FoodCardProps {
  food: Food
  onEdit: (food: Food) => void
  onDuplicate: (food: Food) => void
  onArchive: (food: Food) => void
  onDelete: (food: Food) => void
  onToggleFavorite: (food: Food) => void
  onClick?: (food: Food) => void
}

export function FoodCard({ food, onEdit, onDuplicate, onArchive, onDelete, onToggleFavorite, onClick }: FoodCardProps) {
  return (
    <Card
      className={cn(
        'flex items-center gap-3 p-3.5 transition-colors',
        onClick && 'cursor-pointer hover:bg-surface-hover',
      )}
      onClick={() => onClick?.(food)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          onToggleFavorite(food)
        }}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-surface-hover hover:text-warning"
        aria-label={food.favorite ? 'Remove from favorites' : 'Add to favorites'}
        aria-pressed={food.favorite}
      >
        <Star className={cn('h-4.5 w-4.5', food.favorite && 'fill-warning text-warning')} />
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-text">{food.name}</p>
          {food.brand && <span className="shrink-0 text-xs text-text-faint">{food.brand}</span>}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-muted">
          <span>
            {food.nutrition.calories} kcal / {food.servingSize.amount}
            {food.servingSize.unit}
          </span>
          <span>P {food.nutrition.protein}g</span>
          <span>C {food.nutrition.carbs}g</span>
          <span>F {food.nutrition.fat}g</span>
          {food.price && (
            <span>
              {food.price.currency} {food.price.amount.toFixed(2)}
            </span>
          )}
        </div>
        {food.tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            <Badge variant="default">{food.category}</Badge>
            {food.tags.slice(0, 3).map((tag) => (
              <Badge key={tag} variant="accent">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            onClick={(e) => e.stopPropagation()}
            aria-label={`More actions for ${food.name}`}
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
          <DropdownMenuItem onSelect={() => onEdit(food)}>
            <Pencil className="h-4 w-4" /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onDuplicate(food)}>
            <Copy className="h-4 w-4" /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => onArchive(food)}>
            <Archive className="h-4 w-4" /> Archive
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => onDelete(food)} className="text-danger focus:bg-danger/10">
            <Trash2 className="h-4 w-4" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </Card>
  )
}
