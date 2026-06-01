# Run this script in an elevated PowerShell session (Run as Administrator)
# Enables SQL Server Mixed Mode so the towerhouse_api login can authenticate

Write-Host "Enabling SQL Server Mixed Mode authentication..."

sqlcmd -S LAPTOP-DFPCB8G1 -E -Q "EXEC xp_instance_regwrite N'HKEY_LOCAL_MACHINE', N'Software\Microsoft\MSSQLServer\MSSQLServer', N'LoginMode', REG_DWORD, 2"

Write-Host "Restarting SQL Server (MSSQLSERVER)..."
Restart-Service MSSQLSERVER -Force

Start-Sleep -Seconds 8

Write-Host "Verifying mixed mode..."
sqlcmd -S LAPTOP-DFPCB8G1 -E -Q "SELECT SERVERPROPERTY('IsIntegratedSecurityOnly') AS WindowsAuthOnly"

Write-Host "Testing towerhouse_api login..."
sqlcmd -S LAPTOP-DFPCB8G1 -U towerhouse_api -P "YourStrongPassword123!" -d TowerHouseBI_DW -Q "SELECT DB_NAME() AS CurrentDatabase"

Write-Host "Done."
