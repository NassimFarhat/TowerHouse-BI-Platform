# TowerHouse BI Platform

Graduation project Business Intelligence platform for communication campaign performance analytics.

## Solution structure

| Folder | Description |
|---|---|
| `TowerHouse.BI.ETL` | SSIS ETL into the warehouse |
| `TowerHouse.BI.Cube` | SSAS multidimensional cube (OLAP only, not used by the web app) |
| `Data` | SQL Server DW initialization script |
| `TowerHouse.BI.API` | NestJS analytics REST API (reads SQL Server directly) |
| `tower-house-bi-web` | Next.js executive dashboard |

## SQL Server dependency

- **Server:** `LAPTOP-DFPCB8G1`
- **Database:** `TowerHouseBI_DW`
- **API login:** `towerhouse_api` / `YourStrongPassword123!`

Initialize and load the warehouse using `Data/01_Init_TowerHouseBI_DW.sql` and the ETL project before starting the app.

### One-time SQL Server setup (required for API login)

SQL Server must allow **Mixed Mode** authentication for `towerhouse_api`. If the API fails with `Login failed for user 'towerhouse_api'`:

1. Open **PowerShell as Administrator**
2. Run:

```powershell
cd D:\BIProjects\Data
.\03_Enable_SQL_Mixed_Mode.ps1
```

3. Then apply login permissions (can run without admin):

```bash
sqlcmd -S LAPTOP-DFPCB8G1 -E -i 02_Configure_API_SQL_Login.sql
```

Alternatively in SSMS: Server Properties → Security → **SQL Server and Windows Authentication mode** → restart SQL Server.

## Quick start

### 1. Backend (port 3001)

```bash
cd TowerHouse.BI.API
npm install
cp .env.example .env
npm run start:dev
```

Verify:
- Swagger: http://localhost:3001/api/docs
- Health: http://localhost:3001/api/v1/health

### 2. Frontend (port 3000)

```bash
cd tower-house-bi-web
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000

## Architecture summary

```mermaid
flowchart LR
  DW[(TowerHouseBI_DW on LAPTOP-DFPCB8G1)] --> API[NestJS API]
  API --> WEB[Next.js Dashboard]
  ETL[SSIS ETL] --> DW
  CUBE[SSAS Cube] -. OLAP only .- DW
```

- The **web app** reads from SQL Server via the NestJS API only.
- **SSAS** is part of the BI/OLAP graduation stack but is not used for app runtime integration.

## Environment variables

| App | File | Key setting |
|---|---|---|
| Backend | `TowerHouse.BI.API/.env` | SQL auth to `LAPTOP-DFPCB8G1` |
| Frontend | `tower-house-bi-web/.env.local` | `NEXT_PUBLIC_API_BASE_URL=http://localhost:3001/api/v1` |

## Documentation

- [Backend README](./TowerHouse.BI.API/README.md)
- [Frontend README](./tower-house-bi-web/README.md)
- Swagger: http://localhost:3001/api/docs
