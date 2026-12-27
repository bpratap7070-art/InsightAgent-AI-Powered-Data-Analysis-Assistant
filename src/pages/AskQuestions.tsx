import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Database,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAppContext } from '@/context/AppContext'
import { cn } from '@/lib/utils'
import { sendQuestion } from '@/services/chatService'
import type { ChatMessage } from '@/types'
import { generateSuggestedQuestions } from '@/utils/queryEngine'

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export function AskQuestions() {
  const {
    activeDataset,
    chatMessages,
    addChatMessage,
    clearChatMessages,
    incrementQuestionsCount,
    addTraceRun,
    settings,
  } = useAppContext()

  const [inputValue, setInputValue] = useState('')
  const [isThinking, setIsThinking] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement | null>(null)

  const suggestedQuestions = useMemo(
    () => generateSuggestedQuestions(activeDataset),
    [activeDataset],
  )

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages, isThinking])

  const submitQuestion = async (questionText: string) => {
    const trimmed = questionText.trim()
    if (!trimmed || isThinking) return

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: formatNowTime(),
      datasetName: activeDataset.name,
    }

    addChatMessage(userMsg)
    incrementQuestionsCount()
    setInputValue('')
    setIsThinking(true)

    try {
      const response = await sendQuestion(trimmed, activeDataset)
      if (response.traceRun) {
        addTraceRun(response.traceRun)
      }
      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        structured: response,
        timestamp: formatNowTime(),
        datasetName: activeDataset.name,
      }
      addChatMessage(assistantMsg)
    } finally {
      setIsThinking(false)
    }
  }

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    void submitQuestion(inputValue)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-foreground">
            Ask your data anything.
          </h2>
          <p className="text-sm text-muted-foreground">
            Explore your dataset using natural language.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="default" className="gap-1.5 py-1">
            <Database className="h-3.5 w-3.5" />
            Dataset: {activeDataset.name}
          </Badge>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={clearChatMessages}
            disabled={isThinking}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Chat
          </Button>
        </div>
      </div>

      <Card className="border-border/90 bg-gradient-to-r from-indigo-50/50 via-card to-teal-50/35 dark:from-indigo-950/25 dark:via-card dark:to-teal-950/15">
        <CardContent className="p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Suggested Prompts for {activeDataset.name}
            </p>
            <span className="text-[11px] text-muted-foreground">
              Click any prompt to analyze the active dataset
            </span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {suggestedQuestions.map((question) => (
              <button
                key={question}
                type="button"
                disabled={isThinking}
                onClick={() => void submitQuestion(question)}
                className="group flex items-center justify-between gap-2 rounded-xl border border-border/90 bg-card/90 px-3.5 py-2.5 text-left text-xs font-medium text-foreground shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40 dark:hover:text-indigo-300"
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <span className="truncate">{question}</span>
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-60 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-600 group-hover:opacity-100" />
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="flex flex-col overflow-hidden border-border/90 shadow-elevated">
        <div className="flex items-center justify-between border-b border-border/70 bg-muted/30 px-4 py-2.5 text-xs text-muted-foreground sm:px-6">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-teal-500" aria-hidden="true" />
            <span className="font-medium text-foreground">InsightAgent Analyst</span>
            <span className="hidden sm:inline">
              • Context: {activeDataset.name} ({activeDataset.rows} rows, {activeDataset.columns} cols)
            </span>
          </div>
          <span className="font-mono text-[11px]">{chatMessages.length} messages</span>
        </div>

        <div className="h-[460px] space-y-5 overflow-y-auto bg-gradient-to-b from-muted/20 to-background/60 p-4 sm:p-6">
          {chatMessages.map((msg) => {
            const isUser = msg.role === 'user'
            const isUnsupported = Boolean(msg.structured?.unsupported)
            return (
              <div
                key={msg.id}
                className={cn(
                  'flex gap-3',
                  isUser ? 'justify-end' : 'justify-start',
                )}
              >
                {!isUser && (
                  <div
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-white shadow-sm',
                      isUnsupported
                        ? 'bg-amber-500'
                        : 'bg-gradient-to-br from-indigo-600 to-teal-500',
                    )}
                  >
                    {isUnsupported ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>
                )}

                <div
                  className={cn(
                    'max-w-2xl rounded-2xl border px-4 py-3.5 text-sm shadow-sm',
                    isUser
                      ? 'rounded-tr-sm border-indigo-600 bg-gradient-to-br from-indigo-600 to-indigo-700 text-white'
                      : isUnsupported
                        ? 'rounded-tl-sm border-amber-300/80 bg-amber-50/40 text-foreground dark:border-amber-800/70 dark:bg-amber-950/20'
                        : 'rounded-tl-sm border-border/90 bg-card text-foreground',
                  )}
                >
                  {isUser ? (
                    <p className="leading-relaxed">{msg.content}</p>
                  ) : (
                    msg.structured && (
                      <div className="space-y-3.5">
                        <p className="font-medium leading-relaxed text-foreground">
                          {msg.structured.directAnswer}
                        </p>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {msg.structured.explanation}
                        </p>

                        {msg.structured.metrics.length > 0 && (
                          <div className="grid gap-2.5 pt-0.5 sm:grid-cols-3">
                            {msg.structured.metrics.map((metric) => (
                              <div
                                key={metric.label}
                                className="rounded-xl border border-border/80 bg-muted/40 px-3 py-2.5"
                              >
                                <p className="text-[11px] font-medium text-muted-foreground">
                                  {metric.label}
                                </p>
                                <p className="mt-0.5 font-display text-xs font-semibold tabular-nums text-foreground">
                                  {metric.value}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                        {settings.autoHighlightFollowUps &&
                          msg.structured.followUpQuestions.length > 0 && (
                            <div className="border-t border-border/70 pt-3">
                              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Follow-up questions
                              </p>
                              <div className="flex flex-wrap gap-1.5">
                                {msg.structured.followUpQuestions.map((followUp) => (
                                  <button
                                    key={followUp}
                                    type="button"
                                    disabled={isThinking}
                                    onClick={() => void submitQuestion(followUp)}
                                    className="rounded-full border border-indigo-200/80 bg-indigo-50/75 px-3 py-1 text-xs font-medium text-indigo-700 transition-colors hover:bg-indigo-100 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-indigo-800/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
                                  >
                                    {followUp}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                        <div className="flex items-center justify-between border-t border-border/50 pt-2 text-[11px] text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <span
                              className={cn(
                                'h-1.5 w-1.5 rounded-full',
                                isUnsupported ? 'bg-amber-500' : 'bg-teal-500',
                              )}
                              aria-hidden="true"
                            />
                            {msg.datasetName}
                          </span>
                          <span className="font-mono">{msg.timestamp}</span>
                        </div>
                      </div>
                    )
                  )}

                  {isUser && (
                    <div className="mt-1.5 text-right font-mono text-[10px] text-indigo-100/90">
                      {msg.timestamp}
                    </div>
                  )}
                </div>

                {isUser && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            )
          })}

          {isThinking && (
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-sm">
                <Bot className="h-4 w-4" />
              </div>
              <div className="w-full max-w-md space-y-2.5 rounded-2xl rounded-tl-sm border border-border bg-card px-4 py-3.5 shadow-sm">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600 dark:text-indigo-400" />
                  <span>Analyzing {activeDataset.name}...</span>
                </div>
                <div className="space-y-1.5">
                  <div className="h-2 w-4/5 animate-pulse rounded-full bg-muted" />
                  <div className="h-2 w-3/5 animate-pulse rounded-full bg-muted" />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form
          onSubmit={handleFormSubmit}
          className="flex items-center gap-2.5 border-t border-border bg-card p-3.5 sm:p-4"
        >
          <Input
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={`Ask a question about ${activeDataset.name}...`}
            disabled={isThinking}
            aria-label="Ask a question about your dataset"
            className="h-10 rounded-xl"
          />
          <Button
            type="submit"
            size="lg"
            disabled={!inputValue.trim() || isThinking}
            className="rounded-xl"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </Button>
        </form>
      </Card>
    </div>
  )
}
