import type { DatasetRow, DatasetSummary, NotificationItem } from '@/types'
import { profileDatasetRows } from '@/utils/datasetProfiler'

const SALES_ROWS: DatasetRow[] = [
  { Order_ID: 'ORD-1001', Product: 'ProBook Laptop 15"', Category: 'Electronics', Quantity: 3, Price: 1150, Revenue: 3450, Region: 'North', Order_Date: '2026-01-08' },
  { Order_ID: 'ORD-1002', Product: 'ErgoMesh Office Chair', Category: 'Furniture', Quantity: 4, Price: 320, Revenue: 1280, Region: 'West', Order_Date: '2026-01-14' },
  { Order_ID: 'ORD-1003', Product: 'CloudSync Team License', Category: 'Software', Quantity: 8, Price: 140, Revenue: 1120, Region: 'East', Order_Date: '2026-01-22' },
  { Order_ID: 'ORD-1004', Product: 'Laser Printer Pack', Category: 'Office Supplies', Quantity: 4, Price: 260, Revenue: 1040, Region: 'South', Order_Date: '2026-01-27' },
  { Order_ID: 'ORD-1005', Product: 'UltraWide Monitor 34"', Category: 'Electronics', Quantity: 3, Price: 680, Revenue: 2040, Region: 'South', Order_Date: '2026-02-04' },
  { Order_ID: 'ORD-1006', Product: 'Standing Desk Frame', Category: 'Furniture', Quantity: 3, Price: 490, Revenue: 1470, Region: 'North', Order_Date: '2026-02-11' },
  { Order_ID: 'ORD-1007', Product: 'Noise-Canceling Headset', Category: 'Electronics', Quantity: 6, Price: 210, Revenue: 1260, Region: 'East', Order_Date: '2026-02-19' },
  { Order_ID: 'ORD-1008', Product: 'Laser Printer Pack', Category: 'Office Supplies', Quantity: 5, Price: 260, Revenue: 1300, Region: 'West', Order_Date: '2026-02-26' },
  { Order_ID: 'ORD-1009', Product: 'DataViz Pro Suite', Category: 'Software', Quantity: 10, Price: 185, Revenue: 1850, Region: 'North', Order_Date: '2026-03-03' },
  { Order_ID: 'ORD-1010', Product: 'ProBook Laptop 15"', Category: 'Electronics', Quantity: 4, Price: 1150, Revenue: 4600, Region: 'North', Order_Date: '2026-03-12' },
  { Order_ID: 'ORD-1011', Product: 'Executive Desk Lamp', Category: 'Office Supplies', Quantity: 9, Price: 85, Revenue: 765, Region: 'South', Order_Date: '2026-03-18' },
  { Order_ID: 'ORD-1012', Product: 'Conference Table Oak', Category: 'Furniture', Quantity: 2, Price: 980, Revenue: 1960, Region: 'East', Order_Date: '2026-03-25' },
  { Order_ID: 'ORD-1013', Product: 'UltraWide Monitor 34"', Category: 'Electronics', Quantity: 3, Price: 680, Revenue: 2040, Region: 'West', Order_Date: '2026-04-05' },
  { Order_ID: 'ORD-1014', Product: 'CloudSync Team License', Category: 'Software', Quantity: 12, Price: 140, Revenue: 1680, Region: 'North', Order_Date: '2026-04-14' },
  { Order_ID: 'ORD-1015', Product: 'Mechanical Keyboard', Category: 'Office Supplies', Quantity: 11, Price: 120, Revenue: 1320, Region: 'East', Order_Date: '2026-04-21' },
  { Order_ID: 'ORD-1016', Product: 'ErgoMesh Office Chair', Category: 'Furniture', Quantity: 5, Price: 320, Revenue: 1600, Region: 'West', Order_Date: '2026-04-28' },
  { Order_ID: 'ORD-1017', Product: 'ProBook Laptop 15"', Category: 'Electronics', Quantity: 5, Price: 1150, Revenue: 5750, Region: 'West', Order_Date: '2026-05-07' },
  { Order_ID: 'ORD-1018', Product: 'ErgoMesh Office Chair', Category: 'Furniture', Quantity: 6, Price: 320, Revenue: 1920, Region: 'South', Order_Date: '2026-05-15' },
  { Order_ID: 'ORD-1019', Product: 'DataViz Pro Suite', Category: 'Software', Quantity: 9, Price: 185, Revenue: 1665, Region: 'East', Order_Date: '2026-05-23' },
  { Order_ID: 'ORD-1020', Product: 'Laser Printer Pack', Category: 'Office Supplies', Quantity: 6, Price: 260, Revenue: 1560, Region: 'North', Order_Date: '2026-05-29' },
  { Order_ID: 'ORD-1021', Product: 'Noise-Canceling Headset', Category: 'Electronics', Quantity: 8, Price: 210, Revenue: 1680, Region: 'North', Order_Date: '2026-06-04' },
  { Order_ID: 'ORD-1022', Product: 'Standing Desk Frame', Category: 'Furniture', Quantity: 4, Price: 490, Revenue: 1960, Region: 'North', Order_Date: '2026-06-12' },
  { Order_ID: 'ORD-1023', Product: 'UltraWide Monitor 34"', Category: 'Electronics', Quantity: 4, Price: 680, Revenue: 2720, Region: 'East', Order_Date: '2026-06-19' },
  { Order_ID: 'ORD-1024', Product: 'CloudSync Team License', Category: 'Software', Quantity: 14, Price: 140, Revenue: 1960, Region: 'West', Order_Date: '2026-06-25' },
]

const STUDENT_ROWS: DatasetRow[] = [
  { Student_ID: 'STU-201', Department: 'Computer Eng.', Attendance_Pct: 94, Study_Hours_Wk: 18, Mid_Sem_Score: 84, Final_Score: 89, Grade: 'A', Passed: 'Yes' },
  { Student_ID: 'STU-202', Department: 'Computer Eng.', Attendance_Pct: 88, Study_Hours_Wk: 14, Mid_Sem_Score: 76, Final_Score: 81, Grade: 'B+', Passed: 'Yes' },
  { Student_ID: 'STU-203', Department: 'IT', Attendance_Pct: 72, Study_Hours_Wk: 9, Mid_Sem_Score: 61, Final_Score: 65, Grade: 'C+', Passed: 'Yes' },
  { Student_ID: 'STU-204', Department: 'Electronics', Attendance_Pct: 96, Study_Hours_Wk: 21, Mid_Sem_Score: 91, Final_Score: 94, Grade: 'A+', Passed: 'Yes' },
  { Student_ID: 'STU-205', Department: 'Computer Eng.', Attendance_Pct: 64, Study_Hours_Wk: 6, Mid_Sem_Score: 48, Final_Score: 52, Grade: 'D', Passed: 'Yes' },
  { Student_ID: 'STU-206', Department: 'IT', Attendance_Pct: 91, Study_Hours_Wk: 16, Mid_Sem_Score: 82, Final_Score: 86, Grade: 'A', Passed: 'Yes' },
  { Student_ID: 'STU-207', Department: 'Mechanical', Attendance_Pct: 58, Study_Hours_Wk: 5, Mid_Sem_Score: 37, Final_Score: 39, Grade: 'F', Passed: 'No' },
  { Student_ID: 'STU-208', Department: 'Electronics', Attendance_Pct: 85, Study_Hours_Wk: 13, Mid_Sem_Score: 74, Final_Score: 78, Grade: 'B', Passed: 'Yes' },
  { Student_ID: 'STU-209', Department: 'Computer Eng.', Attendance_Pct: 92, Study_Hours_Wk: 19, Mid_Sem_Score: 87, Final_Score: 90, Grade: 'A', Passed: 'Yes' },
  { Student_ID: 'STU-210', Department: 'IT', Attendance_Pct: 79, Study_Hours_Wk: 11, Mid_Sem_Score: 69, Final_Score: 73, Grade: 'B', Passed: 'Yes' },
]

const CUSTOMER_ORDERS_ROWS: DatasetRow[] = [
  { Customer_ID: 'CUS-401', Segment: 'SMB', Orders_Count: 12, Avg_Basket: 340, Lifetime_Spend: 4080, City: 'Austin', Churn_Risk: 'Low' },
  { Customer_ID: 'CUS-402', Segment: 'Enterprise', Orders_Count: 28, Avg_Basket: 890, Lifetime_Spend: 24920, City: 'Seattle', Churn_Risk: 'Low' },
  { Customer_ID: 'CUS-403', Segment: 'Startup', Orders_Count: 4, Avg_Basket: 215, Lifetime_Spend: 860, City: 'Denver', Churn_Risk: 'Medium' },
  { Customer_ID: 'CUS-404', Segment: 'SMB', Orders_Count: 9, Avg_Basket: 295, Lifetime_Spend: 2655, City: 'Chicago', Churn_Risk: 'Low' },
  { Customer_ID: 'CUS-405', Segment: 'Startup', Orders_Count: 2, Avg_Basket: 160, Lifetime_Spend: 320, City: 'Boston', Churn_Risk: 'High' },
  { Customer_ID: 'CUS-406', Segment: 'Enterprise', Orders_Count: 34, Avg_Basket: 1050, Lifetime_Spend: 35700, City: 'New York', Churn_Risk: 'Low' },
  { Customer_ID: 'CUS-407', Segment: 'SMB', Orders_Count: 7, Avg_Basket: 270, Lifetime_Spend: 1890, City: 'Atlanta', Churn_Risk: 'Medium' },
  { Customer_ID: 'CUS-408', Segment: 'Enterprise', Orders_Count: 19, Avg_Basket: 760, Lifetime_Spend: 14440, City: 'San Jose', Churn_Risk: 'Low' },
]

function buildInitialDataset(
  id: string,
  name: string,
  fileType: 'CSV' | 'XLSX' | 'XLS',
  lastModified: string,
  description: string,
  fileSizeLabel: string,
  rows: DatasetRow[],
): DatasetSummary {
  const headers = Object.keys(rows[0] ?? {})
  const profile = profileDatasetRows(rows, headers)
  return {
    id,
    name,
    fileType,
    rows: rows.length,
    columns: headers.length,
    lastModified,
    status: 'Ready',
    description,
    fileSizeLabel,
    missingValuesTotal: profile.missingValuesTotal,
    duplicateRows: profile.duplicateRows,
    isSample: false,
    columnMeta: profile.columnMeta,
    previewRows: rows,
    data: rows,
  }
}

export const INITIAL_DATASETS: DatasetSummary[] = [
  buildInitialDataset(
    'sales-data-csv',
    'Sales_Data.csv',
    'CSV',
    '2026-06-20',
    'B2B retail & software sales ledger across four regions (Jan–Jun 2026).',
    '148 KB',
    SALES_ROWS,
  ),
  buildInitialDataset(
    'student-performance-xlsx',
    'Student_Performance.xlsx',
    'XLSX',
    '2026-06-15',
    'Academic attendance, weekly study hours, and exam performance records.',
    '92 KB',
    STUDENT_ROWS,
  ),
  buildInitialDataset(
    'customer-orders-csv',
    'Customer_Orders.csv',
    'CSV',
    '2026-06-11',
    'Customer segment spending, average basket value, and churn risk indicators.',
    '114 KB',
    CUSTOMER_ORDERS_ROWS,
  ),
]

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Dataset ready',
    description: 'Sales_Data.csv (24 rows) is loaded in your workspace.',
    timeLabel: 'Active',
    unread: true,
  },
  {
    id: 'notif-2',
    title: 'Browser analytics active',
    description: 'Upload any CSV, XLS, or XLSX file to inspect schemas, charts, and answers.',
    timeLabel: 'System',
    unread: false,
  },
]
