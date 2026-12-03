import {
  Clock,
  HandHeart,
  Handshake,
  Laugh,
  MessageCircle,
  Sparkles,
  Tag,
  type LucideIcon,
} from 'lucide-react'
import type { CategoryId } from '@shared/karma'

export interface CategoryMeta {
  id: CategoryId
  label: string
  icon: LucideIcon
}

export const CATEGORIES: readonly CategoryMeta[] = [
  { id: 'atitude', label: 'Atitude', icon: Sparkles },
  { id: 'comunicacao', label: 'Comunicação', icon: MessageCircle },
  { id: 'pontualidade', label: 'Pontualidade', icon: Clock },
  { id: 'ajuda', label: 'Ajuda', icon: HandHeart },
  { id: 'humor', label: 'Humor', icon: Laugh },
  { id: 'compromisso', label: 'Compromisso', icon: Handshake },
  { id: 'outro', label: 'Outro', icon: Tag },
]

const byId = new Map(CATEGORIES.map((c) => [c.id, c]))

export function categoryMeta(id: CategoryId): CategoryMeta {
  return byId.get(id) ?? { id, label: id, icon: Tag }
}
