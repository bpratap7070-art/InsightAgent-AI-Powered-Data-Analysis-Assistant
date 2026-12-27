import type { ChatMessage, ChatResponsePayload } from '@/types'

export const SUGGESTED_QUESTIONS: string[] = [
  'What is the total revenue?',
  'Which product generated the highest sales?',
  'Compare sales across different regions.',
  'What are the monthly sales trends?',
  'Are there any unusual patterns in this dataset?',
]

const CANNED_RESPONSES: { keywords: string[]; payload: ChatResponsePayload }[] = [
  {
    keywords: ['total revenue', 'overall revenue', 'sum of revenue', 'how much revenue'],
    payload: {
      directAnswer: 'The total revenue across the 24-order sample ledger in Sales_Data.csv is $46,990 across 155 total units sold.',
      explanation:
        'Electronics accounts for the largest share ($23,540), followed by Furniture ($10,190), Software ($8,275), and Office Supplies ($4,985). Average order value across these sample orders is $1,957.92.',
      metrics: [
        { label: 'Total Sample Revenue', value: '$46,990' },
        { label: 'Sample Orders', value: '24' },
        { label: 'Average Order Value', value: '$1,957.92' },
      ],
      followUpQuestions: [
        'Which product generated the highest sales?',
        'Compare sales across different regions.',
      ],
    },
  },
  {
    keywords: ['highest sales', 'top product', 'best product', 'which product', 'most revenue'],
    payload: {
      directAnswer: 'ProBook Laptop 15" generated the highest revenue at $13,800 (29.4% of total sample sales).',
      explanation:
        'Across 3 multi-unit orders (12 total units at $1,150 each), ProBook Laptop 15" led all 10 products. UltraWide Monitor 34" ranked second at $6,800, followed by CloudSync Team License at $4,760.',
      metrics: [
        { label: '#1 Product', value: 'ProBook Laptop 15"' },
        { label: 'Product Revenue', value: '$13,800' },
        { label: 'Units Sold', value: '12 units' },
      ],
      followUpQuestions: [
        'What are the monthly sales trends?',
        'Compare sales across different regions.',
      ],
    },
  },
  {
    keywords: ['region', 'regions', 'compare sales', 'geography'],
    payload: {
      directAnswer: 'North is the top-performing region with $17,670 in sample revenue, ahead of West ($12,970), East ($9,345), and South ($7,005).',
      explanation:
        'The North region benefited from high-ticket ProBook Laptop and DataViz Pro Suite orders, while the South region had fewer high-unit electronics orders during the Jan–Jun window.',
      metrics: [
        { label: 'North', value: '$17,670 (37.6%)' },
        { label: 'West', value: '$12,970 (27.6%)' },
        { label: 'East / South', value: '$9,345 / $7,005' },
      ],
      followUpQuestions: [
        'Are there any unusual patterns in this dataset?',
        'What are the monthly sales trends?',
      ],
    },
  },
  {
    keywords: ['monthly', 'trend', 'trends', 'over time', 'month'],
    payload: {
      directAnswer: 'Sample monthly revenue grows steadily from January ($6,890) to a peak in May ($10,895), representing a +58.1% increase.',
      explanation:
        'February dipped slightly to $6,070 before strong Q1-end closes in March ($9,175). April moderated to $6,640, May surged to $10,895 on bulk laptop orders, and June remained healthy at $8,320.',
      metrics: [
        { label: 'Peak Month', value: 'May ($10,895)' },
        { label: 'Lowest Month', value: 'February ($6,070)' },
        { label: 'June Close', value: '$8,320' },
      ],
      followUpQuestions: [
        'Which product generated the highest sales?',
        'What is the total revenue?',
      ],
    },
  },
  {
    keywords: ['unusual', 'pattern', 'anomaly', 'outliers', 'missing'],
    payload: {
      directAnswer: 'Two notable patterns appear in the sample check: a sharp May revenue spike (+64% MoM) and 6 missing values in the full 1,240-row profile.',
      explanation:
        'First, May order ORD-1017 (5 units of ProBook Laptop 15" = $5,750) is 2.9x the average order value. Second, column profiling flags 3 missing Region entries, 2 missing Revenue cells, and 2 duplicate Order_IDs in the full mock summary that Pandas cleaning will handle in Phase 2.',
      metrics: [
        { label: 'Largest Single Order', value: '$5,750 (ORD-1017)' },
        { label: 'Missing Cells (Profile)', value: '6 cells' },
        { label: 'Duplicate Rows', value: '2 rows' },
      ],
      followUpQuestions: [
        'What is the total revenue?',
        'Compare sales across different regions.',
      ],
    },
  },
]

/** Build a contextual simulated assistant reply for a user question. */
export function buildMockChatResponse(question: string, datasetName: string): ChatResponsePayload {
  const normalized = question.toLowerCase()
  const matched = CANNED_RESPONSES.find((entry) =>
    entry.keywords.some((kw) => normalized.includes(kw)),
  )

  if (matched) {
    return matched.payload
  }

  return {
    directAnswer: `Analysis summary for "${question}" on ${datasetName}: key metrics remain consistent across the active dataset.`,
    explanation: `This summary reflects the current metadata and records loaded for ${datasetName}. Try one of the suggested queries below for detailed metric breakdowns.`,
    metrics: [
      { label: 'Active Dataset', value: datasetName },
      { label: 'Status', value: 'Ready' },
    ],
    followUpQuestions: [
      'What is the total revenue?',
      'Which product generated the highest sales?',
      'Compare sales across different regions.',
    ],
  }
}

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome-1',
    role: 'assistant',
    datasetName: 'Sales_Data.csv',
    timestamp: '10:00 AM',
    isDemo: true,
    structured: {
      directAnswer: 'Hello! I am InsightAgent. Select a suggested question below or ask a question about your active dataset.',
      explanation:
        'Explore Sales_Data.csv using natural language to inspect revenue totals, top products, and regional performance.',
      metrics: [
        { label: 'Active Dataset', value: 'Sales_Data.csv' },
        { label: 'Records', value: '1,240 rows' },
      ],
      followUpQuestions: [
        'What is the total revenue?',
        'Which product generated the highest sales?',
      ],
    },
  },
]
