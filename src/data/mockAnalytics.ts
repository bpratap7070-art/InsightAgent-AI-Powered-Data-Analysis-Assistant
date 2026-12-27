import type { GeneratedInsight, SalesAnalyticsRecord } from '@/types'

export const SALES_ANALYTICS_RECORDS: SalesAnalyticsRecord[] = [
  { orderId: 'ORD-1001', product: 'ProBook Laptop 15"', category: 'Electronics', quantity: 3, price: 1150, revenue: 3450, region: 'North', orderDate: '2026-01-08', monthLabel: 'Jan' },
  { orderId: 'ORD-1002', product: 'ErgoMesh Office Chair', category: 'Furniture', quantity: 4, price: 320, revenue: 1280, region: 'West', orderDate: '2026-01-14', monthLabel: 'Jan' },
  { orderId: 'ORD-1003', product: 'CloudSync Team License', category: 'Software', quantity: 8, price: 140, revenue: 1120, region: 'East', orderDate: '2026-01-22', monthLabel: 'Jan' },
  { orderId: 'ORD-1004', product: 'Laser Printer Pack', category: 'Office Supplies', quantity: 4, price: 260, revenue: 1040, region: 'South', orderDate: '2026-01-27', monthLabel: 'Jan' },

  { orderId: 'ORD-1005', product: 'UltraWide Monitor 34"', category: 'Electronics', quantity: 3, price: 680, revenue: 2040, region: 'South', orderDate: '2026-02-04', monthLabel: 'Feb' },
  { orderId: 'ORD-1006', product: 'Standing Desk Frame', category: 'Furniture', quantity: 3, price: 490, revenue: 1470, region: 'North', orderDate: '2026-02-11', monthLabel: 'Feb' },
  { orderId: 'ORD-1007', product: 'Noise-Canceling Headset', category: 'Electronics', quantity: 6, price: 210, revenue: 1260, region: 'East', orderDate: '2026-02-19', monthLabel: 'Feb' },
  { orderId: 'ORD-1008', product: 'Laser Printer Pack', category: 'Office Supplies', quantity: 5, price: 260, revenue: 1300, region: 'West', orderDate: '2026-02-26', monthLabel: 'Feb' },

  { orderId: 'ORD-1009', product: 'DataViz Pro Suite', category: 'Software', quantity: 10, price: 185, revenue: 1850, region: 'North', orderDate: '2026-03-03', monthLabel: 'Mar' },
  { orderId: 'ORD-1010', product: 'ProBook Laptop 15"', category: 'Electronics', quantity: 4, price: 1150, revenue: 4600, region: 'North', orderDate: '2026-03-12', monthLabel: 'Mar' },
  { orderId: 'ORD-1011', product: 'Executive Desk Lamp', category: 'Office Supplies', quantity: 9, price: 85, revenue: 765, region: 'South', orderDate: '2026-03-18', monthLabel: 'Mar' },
  { orderId: 'ORD-1012', product: 'Conference Table Oak', category: 'Furniture', quantity: 2, price: 980, revenue: 1960, region: 'East', orderDate: '2026-03-25', monthLabel: 'Mar' },

  { orderId: 'ORD-1013', product: 'UltraWide Monitor 34"', category: 'Electronics', quantity: 3, price: 680, revenue: 2040, region: 'West', orderDate: '2026-04-05', monthLabel: 'Apr' },
  { orderId: 'ORD-1014', product: 'CloudSync Team License', category: 'Software', quantity: 12, price: 140, revenue: 1680, region: 'North', orderDate: '2026-04-14', monthLabel: 'Apr' },
  { orderId: 'ORD-1015', product: 'Mechanical Keyboard', category: 'Office Supplies', quantity: 11, price: 120, revenue: 1320, region: 'East', orderDate: '2026-04-21', monthLabel: 'Apr' },
  { orderId: 'ORD-1016', product: 'ErgoMesh Office Chair', category: 'Furniture', quantity: 5, price: 320, revenue: 1600, region: 'West', orderDate: '2026-04-28', monthLabel: 'Apr' },

  { orderId: 'ORD-1017', product: 'ProBook Laptop 15"', category: 'Electronics', quantity: 5, price: 1150, revenue: 5750, region: 'West', orderDate: '2026-05-07', monthLabel: 'May' },
  { orderId: 'ORD-1018', product: 'ErgoMesh Office Chair', category: 'Furniture', quantity: 6, price: 320, revenue: 1920, region: 'South', orderDate: '2026-05-15', monthLabel: 'May' },
  { orderId: 'ORD-1019', product: 'DataViz Pro Suite', category: 'Software', quantity: 9, price: 185, revenue: 1665, region: 'East', orderDate: '2026-05-23', monthLabel: 'May' },
  { orderId: 'ORD-1020', product: 'Laser Printer Pack', category: 'Office Supplies', quantity: 6, price: 260, revenue: 1560, region: 'North', orderDate: '2026-05-29', monthLabel: 'May' },

  { orderId: 'ORD-1021', product: 'Noise-Canceling Headset', category: 'Electronics', quantity: 8, price: 210, revenue: 1680, region: 'North', orderDate: '2026-06-04', monthLabel: 'Jun' },
  { orderId: 'ORD-1022', product: 'Standing Desk Frame', category: 'Furniture', quantity: 4, price: 490, revenue: 1960, region: 'North', orderDate: '2026-06-12', monthLabel: 'Jun' },
  { orderId: 'ORD-1023', product: 'UltraWide Monitor 34"', category: 'Electronics', quantity: 4, price: 680, revenue: 2720, region: 'East', orderDate: '2026-06-19', monthLabel: 'Jun' },
  { orderId: 'ORD-1024', product: 'CloudSync Team License', category: 'Software', quantity: 14, price: 140, revenue: 1960, region: 'West', orderDate: '2026-06-25', monthLabel: 'Jun' },
]

export const BASE_SAMPLE_INSIGHTS: GeneratedInsight[] = [
  {
    id: 'ins-category',
    title: 'Electronics Leads All Categories',
    description: 'Hardware products (laptops, monitors, and headsets) account for more than half of sample revenue across Q1 and Q2.',
    metricLabel: 'Category Share',
    metricValue: '50.1% of Revenue',
    iconName: 'award',
  },
  {
    id: 'ins-region',
    title: 'North Region Outperforms Peers',
    description: 'Enterprise laptop and software renewals give the North region the highest cumulative sales volume.',
    metricLabel: 'Top Region',
    metricValue: 'North ($17,670)',
    iconName: 'map-pin',
  },
  {
    id: 'ins-trend',
    title: 'Steady Q2 Momentum Peak in May',
    description: 'Monthly sample revenue climbs from $6,890 in January to a May peak of $10,895 before stabilizing in June.',
    metricLabel: 'Jan → May Growth',
    metricValue: '+58.1%',
    iconName: 'trending-up',
  },
  {
    id: 'ins-products',
    title: 'Top 2 Products Drive 44% of Revenue',
    description: 'ProBook Laptop 15" and UltraWide Monitor 34" together contribute $20,600 of the $46,990 sample total.',
    metricLabel: 'Top Product',
    metricValue: 'ProBook Laptop 15"',
    iconName: 'package',
  },
]
