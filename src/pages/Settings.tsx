import { useState } from 'react'
import { CheckCircle2, Moon, Sparkles, Sun, User } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useAppContext } from '@/context/AppContext'
import { cn } from '@/lib/utils'

interface ToggleSwitchProps {
  checked: boolean
  onToggle: () => void
  label: string
}

function ToggleSwitch({ checked, onToggle, label }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
        checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700',
      )}
    >
      <span
        className={cn(
          'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200',
          checked ? 'translate-x-5' : 'translate-x-0',
        )}
      />
    </button>
  )
}

export function Settings() {
  const { settings, updateSettings } = useAppContext()
  const [nameInput, setNameInput] = useState(settings.userName)
  const [roleInput, setRoleInput] = useState(settings.userRole)
  const [emailInput, setEmailInput] = useState(settings.userEmail)
  const [savedNotice, setSavedNotice] = useState(false)

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings({
      userName: nameInput.trim() || 'Workspace User',
      userRole: roleInput.trim() || 'Data Analyst',
      userEmail: emailInput.trim() || 'user@insightagent.ai',
    })
    setSavedNotice(true)
    window.setTimeout(() => setSavedNotice(false), 2500)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Settings
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage your workspace profile, interface appearance, and application information.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle className="flex items-center gap-2">
            <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            User Profile Details
          </CardTitle>
          <CardDescription>
            Update your display name, role, and contact details for this workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-5">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="profile-name" className="text-xs font-medium text-muted-foreground">
                  Display Name
                </label>
                <Input
                  id="profile-name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="profile-role" className="text-xs font-medium text-muted-foreground">
                  Role / Label
                </label>
                <Input
                  id="profile-role"
                  value={roleInput}
                  onChange={(e) => setRoleInput(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="profile-email" className="text-xs font-medium text-muted-foreground">
                Email Address
              </label>
              <Input
                id="profile-email"
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Profile preferences updated for this session.
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Changes apply immediately to your workspace profile.
                </span>
              )}
              <Button type="submit" size="sm">
                Save Profile
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border/60 pb-4">
          <CardTitle>Appearance &amp; Workspace Preferences</CardTitle>
          <CardDescription>
            Customize theme polarity, table density, and chat helper options.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 pt-5">
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-foreground">Theme Preference</p>
              <p className="text-xs text-muted-foreground">
                Choose between warm light mode and deep slate dark mode.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                  settings.theme === 'light'
                    ? 'border-indigo-500 bg-indigo-50/60 ring-1 ring-indigo-500/30 dark:bg-indigo-950/30'
                    : 'border-border bg-card hover:bg-muted/50',
                )}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-[#FAF9F6] text-amber-500">
                  <Sun className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">Light Mode</p>
                  <p className="text-xs text-muted-foreground">Warm off-white analytical canvas</p>
                </div>
                {settings.theme === 'light' && (
                  <Badge variant="default">Active</Badge>
                )}
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40',
                  settings.theme === 'dark'
                    ? 'border-indigo-500 bg-indigo-50/60 ring-1 ring-indigo-500/30 dark:bg-indigo-950/40'
                    : 'border-border bg-card hover:bg-muted/50',
                )}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-indigo-400">
                  <Moon className="h-4 w-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">Dark Mode</p>
                  <p className="text-xs text-muted-foreground">Deep slate low-glare studio</p>
                </div>
                {settings.theme === 'dark' && (
                  <Badge variant="default">Active</Badge>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Default Preview Rows per Page</p>
              <p className="text-xs text-muted-foreground">
                Controls initial pagination size on the Dataset Preview screen.
              </p>
            </div>
            <Select
              aria-label="Default rows per page"
              value={settings.defaultRowsPerPage}
              onChange={(e) =>
                updateSettings({ defaultRowsPerPage: Number(e.target.value) })
              }
              className="w-32"
            >
              <option value={5}>5 rows</option>
              <option value={8}>8 rows</option>
              <option value={10}>10 rows</option>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-border/70 pt-5">
            <div>
              <p className="text-sm font-medium text-foreground">
                Show Suggested Follow-Up Questions
              </p>
              <p className="text-xs text-muted-foreground">
                Display clickable follow-up prompts inside assistant chat responses.
              </p>
            </div>
            <ToggleSwitch
              checked={settings.autoHighlightFollowUps}
              onToggle={() =>
                updateSettings({
                  autoHighlightFollowUps: !settings.autoHighlightFollowUps,
                })
              }
              label="Toggle suggested follow-up questions"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="border-b border-border/60 bg-gradient-to-r from-indigo-50/60 via-card to-teal-50/40 pb-4 dark:from-indigo-950/30 dark:via-card dark:to-teal-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              About InsightAgent
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="default">v0.4.0</Badge>
            </div>
          </div>
          <CardDescription>
            AI-powered data exploration, visualization, and analysis transparency workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 pt-5 text-sm">
          <p className="text-xs leading-relaxed text-muted-foreground">
            InsightAgent is an AI-powered data analysis assistant designed for non-technical users
            to upload CSV and Excel datasets, preview data quality, ask natural-language questions,
            and review step-by-step analysis execution traces.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-indigo-200/70 bg-indigo-50/35 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/20">
              <p className="font-display text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                Interface &amp; Visualization
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                React, Vite, TypeScript, Tailwind CSS, Recharts, and React Router.
              </p>
            </div>
            <div className="rounded-xl border border-teal-200/70 bg-teal-50/35 p-3.5 dark:border-teal-900/60 dark:bg-teal-950/20">
              <p className="font-display text-xs font-semibold text-teal-700 dark:text-teal-300">
                Data &amp; Analysis Engine
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Modular service architecture prepared for FastAPI, Pandas, NumPy, and LangGraph workflows.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
