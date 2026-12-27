import { useState } from 'react'
import { Bell, ChevronRight, Database, Menu } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Select } from '@/components/ui/select'
import { useAppContext } from '@/context/AppContext'

interface PageMeta {
  title: string
  breadcrumb: string
}

const ROUTE_META: Record<string, PageMeta> = {
  '/': { title: 'Dashboard', breadcrumb: 'Overview' },
  '/upload': { title: 'Upload Dataset', breadcrumb: 'Data Ingestion' },
  '/preview': { title: 'Dataset Preview', breadcrumb: 'Data Explorer' },
  '/ask': { title: 'Ask Questions', breadcrumb: 'Natural Language Chat' },
  '/insights': { title: 'Insights & Charts', breadcrumb: 'Visual Analytics' },
  '/trace': { title: 'Analysis Trace', breadcrumb: 'Workflow Transparency' },
  '/settings': { title: 'Settings', breadcrumb: 'Workspace Preferences' },
}

interface TopbarProps {
  onOpenMobileMenu: () => void
}

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const location = useLocation()
  const {
    datasets,
    activeDataset,
    activeDatasetId,
    setActiveDatasetId,
    notifications,
    markAllNotificationsRead,
    settings,
  } = useAppContext()
  const [notifOpen, setNotifOpen] = useState(false)

  const pageMeta = ROUTE_META[location.pathname] ?? ROUTE_META['/']
  const unreadCount = notifications.filter((n) => n.unread).length

  const initials = settings.userName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/80 bg-card/85 px-4 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <span className="text-indigo-600 dark:text-indigo-400">InsightAgent</span>
            <ChevronRight className="h-3 w-3 opacity-60" />
            <span>{pageMeta.breadcrumb}</span>
          </div>
          <h1 className="truncate font-display text-base sm:text-lg font-semibold tracking-tight text-foreground">
            {pageMeta.title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-border/90 bg-muted/40 px-2 py-1">
          <Database className="hidden md:block h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <Badge variant="outline" className="hidden xl:inline-flex px-1.5 py-0 text-[10px]">
            {activeDataset.fileType}
          </Badge>
          <Select
            aria-label="Active dataset selector"
            value={activeDatasetId}
            onChange={(e) => setActiveDatasetId(e.target.value)}
            className="h-7 w-36 border-0 bg-transparent px-1 py-0 text-xs shadow-none hover:border-0 focus-visible:ring-0 sm:w-44 sm:text-xs font-medium"
          >
            {datasets.map((dataset) => (
              <option key={dataset.id} value={dataset.id}>
                {dataset.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="Notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-indigo-300/70 hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-600" />
              </span>
            )}
          </button>

          {notifOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setNotifOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 z-20 mt-2 w-80 rounded-xl border border-border bg-card p-3.5 shadow-elevated">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Notifications ({unreadCount} unread)
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-xs font-medium text-indigo-600 transition-colors hover:text-indigo-700 hover:underline dark:text-indigo-400"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="space-y-2">
                  {notifications.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-border/80 bg-muted/40 p-2.5 transition-colors hover:bg-muted/70"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-foreground">
                          {item.title}
                        </p>
                        {item.unread && (
                          <span className="h-2 w-2 rounded-full bg-indigo-600" />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.description}
                      </p>
                      <p className="mt-1.5 text-[10px] font-medium text-muted-foreground/80">
                        {item.timeLabel}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        <Link
          to="/settings"
          title="Open Settings"
          className="flex items-center gap-2 rounded-lg border border-border bg-card px-2 py-1 transition-all duration-150 hover:border-indigo-300/70 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-teal-500 text-xs font-semibold text-white">
            {initials || 'WU'}
          </div>
          <span className="hidden md:inline text-xs font-medium text-foreground">
            {settings.userName}
          </span>
        </Link>
      </div>
    </header>
  )
}
