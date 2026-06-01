-- TowerHouse BI API SQL login configuration
-- Run in SSMS as a sysadmin on LAPTOP-DFPCB8G1
-- Requires SQL Server Mixed Mode authentication (see note at bottom)

USE master;
GO

IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = N'towerhouse_api')
BEGIN
    CREATE LOGIN towerhouse_api
    WITH PASSWORD = N'YourStrongPassword123!',
         CHECK_POLICY = OFF,
         CHECK_EXPIRATION = OFF;
END
ELSE
BEGIN
    ALTER LOGIN towerhouse_api
    WITH PASSWORD = N'YourStrongPassword123!',
         CHECK_POLICY = OFF,
         CHECK_EXPIRATION = OFF;
END
GO

ALTER LOGIN towerhouse_api ENABLE;
GO

USE TowerHouseBI_DW;
GO

IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = N'towerhouse_api')
BEGIN
    CREATE USER towerhouse_api FOR LOGIN towerhouse_api;
END
GO

ALTER ROLE db_datareader ADD MEMBER towerhouse_api;
GO

GRANT EXECUTE TO towerhouse_api;
GO

/*
If SQL authentication still fails, enable Mixed Mode:

1. SSMS -> Server Properties -> Security -> SQL Server and Windows Authentication mode
2. Restart the SQL Server service

Or run as admin in PowerShell:
  Set-ItemProperty -Path 'HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\MSSQL*.MSSQLSERVER\*\MSSQLServer\' -Name LoginMode -Value 2
  Restart-Service MSSQLSERVER

Verify:
  SELECT SERVERPROPERTY('IsIntegratedSecurityOnly') -- should return 0
*/
