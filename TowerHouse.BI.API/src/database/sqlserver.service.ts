import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type * as SqlTypes from 'mssql';

type SqlModule = typeof import('mssql');

@Injectable()
export class SqlServerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SqlServerService.name);
  private sqlModule?: SqlModule;
  private pool?: SqlTypes.ConnectionPool;
  private connecting?: Promise<void>;

  constructor(private readonly configService: ConfigService) {}

  async onModuleInit(): Promise<void> {
    try {
      await this.ensureConnected();
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Initial SQL connection failed: ${message}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.pool) {
      await this.pool.close();
      this.logger.log('SQL Server connection pool closed');
    }
  }

  isConnected(): boolean {
    return Boolean(this.pool?.connected);
  }

  async ensureConnected(): Promise<void> {
    if (this.pool?.connected) {
      return;
    }

    if (this.connecting) {
      return this.connecting;
    }

    this.connecting = this.connectWithRetry();
    try {
      await this.connecting;
    } finally {
      this.connecting = undefined;
    }
  }

  private async getSqlModule(): Promise<SqlModule> {
    if (this.sqlModule) {
      return this.sqlModule;
    }

    const trusted = Boolean(
      this.configService.get<boolean>('sqlServer.trustedConnection'),
    );

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    this.sqlModule = trusted
      ? (require('mssql/msnodesqlv8') as SqlModule)
      : ((await import('mssql')) as SqlModule);

    return this.sqlModule;
  }

  private buildConfig(): SqlTypes.config {
    const sqlConfig = this.configService.get('sqlServer');
    const useTrusted = Boolean(sqlConfig?.trustedConnection);

    const pool = {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000,
    };

    if (useTrusted) {
      const server =
        sqlConfig.port && sqlConfig.port !== 1433
          ? `${sqlConfig.host},${sqlConfig.port}`
          : sqlConfig.host;
      const trustCert = sqlConfig.trustServerCertificate ? 'yes' : 'no';

      return {
        connectionString: `Driver={ODBC Driver 17 for SQL Server};Server=${server};Database=${sqlConfig.database};Trusted_Connection=yes;TrustServerCertificate=${trustCert}`,
        pool,
      } as unknown as SqlTypes.config;
    }

    if (!sqlConfig?.user || !sqlConfig?.password) {
      throw new Error(
        'SQLSERVER_USER and SQLSERVER_PASSWORD are required unless SQLSERVER_TRUSTED_CONNECTION=true.',
      );
    }

    return {
      server: sqlConfig.host,
      port: sqlConfig.port,
      database: sqlConfig.database,
      user: sqlConfig.user,
      password: sqlConfig.password,
      connectionTimeout: 15000,
      requestTimeout: 60000,
      options: {
        encrypt: sqlConfig.encrypt,
        trustServerCertificate: sqlConfig.trustServerCertificate,
        enableArithAbort: true,
      },
      pool,
    };
  }

  private async connectWithRetry(attempts = 5): Promise<void> {
    const sqlConfig = this.configService.get('sqlServer');
    const sql = await this.getSqlModule();
    const config = this.buildConfig();

    let lastError: unknown;

    for (let attempt = 1; attempt <= attempts; attempt++) {
      try {
        this.pool = await new sql.ConnectionPool(config).connect();
        const mode = sqlConfig?.trustedConnection ? 'Windows auth' : 'SQL auth';
        this.logger.log(
          `SQL Server connected (${sqlConfig.host}/${sqlConfig.database}, ${mode})`,
        );
        return;
      } catch (error) {
        lastError = error;
        const message = error instanceof Error ? error.message : String(error);

        if (message.includes('Login failed')) {
          this.logger.error(
            sqlConfig?.trustedConnection
              ? 'Windows authentication failed. Ensure your Windows account can access TowerHouseBI_DW.'
              : 'SQL login failed. Set SQLSERVER_TRUSTED_CONNECTION=true for local Windows auth, or enable Mixed Mode (Data/03_Enable_SQL_Mixed_Mode.ps1).',
          );
          throw error;
        }

        this.logger.warn(
          `SQL connect attempt ${attempt}/${attempts} failed: ${message}`,
        );
        await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
      }
    }

    this.logger.error('Failed to connect to SQL Server after retries', lastError);
    throw lastError;
  }

  async query<T>(
    queryText: string,
    params: Record<string, unknown> = {},
  ): Promise<T[]> {
    await this.ensureConnected();

    if (!this.pool) {
      throw new Error('SQL Server pool is not initialized');
    }

    const sql = await this.getSqlModule();
    const request = this.pool.request();
    for (const [key, value] of Object.entries(params)) {
      this.bindInput(sql, request, key, value);
    }

    try {
      const result = await request.query<T>(queryText);
      return result.recordset ?? [];
    } catch (error) {
      this.logger.error(`SQL query failed: ${queryText.slice(0, 120)}...`, error);
      throw error;
    }
  }

  async querySingle<T>(
    queryText: string,
    params: Record<string, unknown> = {},
  ): Promise<T | undefined> {
    const rows = await this.query<T>(queryText, params);
    return rows[0];
  }

  private bindInput(
    sql: SqlModule,
    request: SqlTypes.Request,
    key: string,
    value: unknown,
  ): void {
    if (value === null || value === undefined) {
      request.input(key, sql.NVarChar, null);
      return;
    }

    if (typeof value === 'number') {
      if (Number.isInteger(value)) {
        request.input(key, sql.Int, value);
      } else {
        request.input(key, sql.Float, value);
      }
      return;
    }

    if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      request.input(key, sql.Date, value);
      return;
    }

    request.input(key, value);
  }
}
