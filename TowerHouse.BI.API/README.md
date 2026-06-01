# TowerHouse BI API

NestJS REST API for communication campaign performance analytics against the `TowerHouseBI_DW` SQL Server data warehouse.

## Prerequisites

- Node.js 20+
- SQL Server Database Engine on **LAPTOP-DFPCB8G1**
- Database **TowerHouseBI_DW** loaded (see `../Data/01_Init_TowerHouseBI_DW.sql` and ETL packages)
- SQL login **towerhouse_api** with access to `TowerHouseBI_DW`

## Setup

```bash
npm install
cp .env.example .env
```

The `.env.example` is preconfigured for local development:

| Variable | Value |
|---|---|
| `SQLSERVER_HOST` | `LAPTOP-DFPCB8G1` |
| `SQLSERVER_PORT` | `1433` |
| `SQLSERVER_DATABASE` | `TowerHouseBI_DW` |
| `SQLSERVER_USER` | `towerhouse_api` |
| `SQLSERVER_PASSWORD` | `YourStrongPassword123!` |
| `SQLSERVER_ENCRYPT` | `false` |
| `SQLSERVER_TRUST_SERVER_CERTIFICATE` | `true` |
| `CORS_ORIGIN` | `http://localhost:3000` |

The API uses **SQL authentication only** (no Windows Integrated Auth).

### One-time SQL Server prerequisite

If startup fails with `Login failed for user 'towerhouse_api'`, SQL Server is likely in Windows-only auth mode. Run as **Administrator**:

```powershell
cd ..\Data
.\03_Enable_SQL_Mixed_Mode.ps1
```

Then configure the login:

```bash
sqlcmd -S LAPTOP-DFPCB8G1 -E -i 02_Configure_API_SQL_Login.sql
```

## Run

```bash
npm run start:dev
```

- API base: `http://localhost:3001/api/v1`
- Swagger: `http://localhost:3001/api/docs`
- Health: `http://localhost:3001/api/v1/health`

## Build & test

```bash
npm run build
npm test
```

## Architecture

```
src/
  analytics/     Controllers, service, repository, SQL provider abstraction
  filters/       Filter metadata endpoint
  export/        CSV export
  campaigns/     Campaign domain service (delegates to analytics)
  database/      SQL Server connection pool + shared join query
  common/        DTOs, KPI helpers, filter builder, exception handling
  health/        Health check
```

Analytics reads go through `IAnalyticsProvider` with a `SqlAnalyticsProvider` implementation against SQL Server directly. SSAS/MDX is not used at runtime.

## API endpoints

| Method | Path |
|---|---|
| GET | `/api/v1/health` |
| GET | `/api/v1/filters/meta` |
| GET | `/api/v1/analytics/overview` |
| GET | `/api/v1/analytics/trends` |
| GET | `/api/v1/analytics/campaigns` |
| GET | `/api/v1/analytics/campaigns/:campaignKey` |
| GET | `/api/v1/analytics/audience/age-bands` |
| GET | `/api/v1/analytics/audience/genders` |
| GET | `/api/v1/analytics/audience/segments` |
| GET | `/api/v1/analytics/domains` |
| GET | `/api/v1/analytics/timing/weekday` |
| GET | `/api/v1/analytics/timing/time-of-day` |
| GET | `/api/v1/analytics/explorer` |
| GET | `/api/v1/analytics/export/csv` |

Shared query filters: `fromDate`, `toDate`, `campaignKeys`, `ageBandKeys`, `genderKeys`, `segmentKeys`, `domainKeys`, `openWeekdayKeys`, `openTimeOfDayKeys`.

Explorer/export also support: `page`, `pageSize`, `sortBy`, `sortOrder`, `mode`.
