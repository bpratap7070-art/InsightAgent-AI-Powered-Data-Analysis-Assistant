import { Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useAppContext } from '@/context/AppContext'

interface DemoBadgeProps {
  label?: string
}

export function DemoBadge({ label = 'Demo / Sample Data' }: DemoBadgeProps) {
  const { settings } = useAppContext()
  if (!settings.showDemoBadges) return null

  return (
    <Badge
      variant="teal"
      className="gap-1.5 font-medium tracking-tight shadow-[0_1px_2px_rgb(13_148_136_/_0.08)]"
    >
      <Sparkles className="h-3 w-3 shrink-0" />
      {label}
    </Badge>
  )
}
