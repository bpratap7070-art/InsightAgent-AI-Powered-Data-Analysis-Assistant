import {
  Activity,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  Sparkles,
  Table2,
  UploadCloud,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAppContext } from '@/context/AppContext'
import { cn } from '@/lib/utils'

interface NavItem {
  label: string
  to: string
  icon: React.ComponentType<{ className?: string }>
}

interface NavGroup {
  title: string
  items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/', icon: LayoutDashboard },
      { label: 'Upload Dataset', to: '/upload', icon: UploadCloud },
      { label: 'Dataset Preview', to: '/preview', icon: Table2 },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'Ask Questions', to: '/ask', icon: MessageSquareText },
      { label: 'Insights & Charts', to: '/insights', icon: BarChart3 },
      { label: 'Analysis Trace', to: '/trace', icon: Activity },
    ],
  },
  {
    title: 'System',
    items: [{ label: 'Settings', to: '/settings', icon: Settings }],
  },
]

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { settings } = useAppContext()

  const initials = settings.userName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const renderContent = (isMobile: boolean) => {
    const showLabels = !collapsed || isMobile

    return (
      <div className="flex h-full flex-col justify-between border-r border-slate-800/90 bg-[#0B1120] text-slate-300">
        <div>
          <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-4">
            <NavLink
              to="/"
              onClick={isMobile ? onCloseMobile : undefined}
              className="group flex items-center gap-2.5 overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-indigo-600 to-teal-500 text-white shadow-md shadow-indigo-950/50 transition-transform duration-200 group-hover:scale-105">
                <Sparkles className="h-4 w-4" />
              </div>
              {showLabels && (
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-semibold tracking-tight text-white">
                    InsightAgent
                  </p>
                  <p className="truncate text-[11px] font-medium text-teal-400/90">
                    Analytics Studio
                  </p>
                </div>
              )}
            </NavLink>

            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <X className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden lg:inline-flex rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                {collapsed ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          <nav className="space-y-5 p-3" aria-label="Main Navigation">
            {NAV_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                {showLabels ? (
                  <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                    {group.title}
                  </p>
                ) : (
                  <div className="mx-2 my-2 h-px bg-slate-800/80" aria-hidden="true" />
                )}

                {group.items.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={isMobile ? onCloseMobile : undefined}
                      title={!showLabels ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
                          isActive
                            ? 'bg-gradient-to-r from-indigo-500/20 via-indigo-500/10 to-transparent text-white shadow-[inset_0_0_0_1px_rgba(99,102,241,0.28)]'
                            : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-100',
                          !showLabels && 'justify-center px-2',
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && showLabels && (
                            <span
                              className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r-full bg-gradient-to-b from-indigo-400 to-teal-400"
                              aria-hidden="true"
                            />
                          )}
                          <Icon
                            className={cn(
                              'h-4 w-4 shrink-0 transition-transform duration-150',
                              isActive
                                ? 'text-indigo-300'
                                : 'text-slate-400 group-hover:text-slate-200 group-hover:translate-x-0.5',
                            )}
                          />
                          {showLabels && (
                            <span className="truncate">{item.label}</span>
                          )}
                        </>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            ))}
          </nav>
        </div>

        <div className="border-t border-slate-800/80 p-3">
          <NavLink
            to="/settings"
            onClick={isMobile ? onCloseMobile : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-900/70 p-2.5 transition-colors hover:border-slate-700 hover:bg-slate-800/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400',
              !showLabels && 'justify-center p-2',
            )}
          >
            <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-teal-500 text-xs font-semibold text-white shadow-sm">
              {initials || 'WU'}
              <span
                className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B1120] bg-emerald-400"
                aria-hidden="true"
              />
            </div>
            {showLabels && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">
                  {settings.userName}
                </p>
                <p className="truncate text-[11px] text-slate-400">
                  Analytics Workspace
                </p>
              </div>
            )}
          </NavLink>
        </div>
      </div>
    )
  }

  return (
    <>
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-200',
          collapsed ? 'w-[74px]' : 'w-64',
        )}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 shadow-2xl">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
