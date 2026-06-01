# TowerHouse BI Web

Premium analyst-grade dashboard for communication campaign performance analytics.

## Prerequisites

- Node.js 20+
- TowerHouse BI API running on port **3001** with SQL access to **TowerHouseBI_DW** on **LAPTOP-DFPCB8G1**

## Setup

```bash
npm install
cp .env.example .env.local
```

`.env.local`:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api/v1
```

## Run

```bash
npm run dev
```

Open http://localhost:3000

## Stack

- Next.js App Router + TypeScript
- TanStack Query for server state
- **Apache ECharts** for BI-grade charts (replaced Recharts)
- Radix UI popovers/checkboxes for premium multi-select filters
- URL-synced global filter provider across all pages
- Dark/light mode via next-themes

## Pages

| Route | Purpose |
|---|---|
| `/dashboard` | Executive KPIs, trends, funnel, rankings, insight callouts |
| `/campaigns` | Comparison chart, ranking table, detail analysis panel |
| `/audience` | Age / gender / segment charts + tables + top/worst insights |
| `/domains` | Sortable domain ranking with best/worst callouts |
| `/timing` | Weekday/time charts + heatmap matrix |
| `/explorer` | Paginated drill-down + CSV export |

## Architecture

```
src/
  components/
    charts/          ECharts wrappers (trend, bar, funnel, heatmap)
    filters/         FilterProvider + GlobalFiltersBar + MultiSelectFilter
    layout/          Premium sidebar, header with API status
  lib/api/           Typed client, ApiError, query hooks
  types/api.ts       Backend-aligned DTOs
```

All API calls go through `src/lib/api/client.ts` using `NEXT_PUBLIC_API_BASE_URL`.
