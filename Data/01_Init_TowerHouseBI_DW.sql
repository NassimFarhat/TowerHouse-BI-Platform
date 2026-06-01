USE master;
GO

IF DB_ID('TowerHouseBI_DW') IS NULL
BEGIN
    CREATE DATABASE TowerHouseBI_DW;
END
GO

USE TowerHouseBI_DW;
GO

/* =========================
   LOG TABLES
   ========================= */

IF OBJECT_ID('dbo.ETL_RunLog', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.ETL_RunLog (
        RunID BIGINT IDENTITY(1,1) PRIMARY KEY,
        PackageName VARCHAR(200) NOT NULL,
        StartTime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        EndTime DATETIME2 NULL,
        Status VARCHAR(30) NOT NULL DEFAULT 'STARTED',
        RowsInserted BIGINT NULL,
        RowsUpdated BIGINT NULL,
        RowsRejected BIGINT NULL,
        ErrorMessage VARCHAR(MAX) NULL
    );
END
GO

IF OBJECT_ID('dbo.ETL_ErrorLog', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.ETL_ErrorLog (
        ErrorID BIGINT IDENTITY(1,1) PRIMARY KEY,
        PackageName VARCHAR(200) NULL,
        TaskName VARCHAR(200) NULL,
        ErrorTime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        ErrorMessage VARCHAR(MAX) NULL
    );
END
GO

/* =========================
   DIMENSIONS
   ========================= */

IF OBJECT_ID('dbo.DimDate', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DimDate (
        DateKey INT IDENTITY(1,1) PRIMARY KEY,
        FullDate DATE NOT NULL UNIQUE,
        Date_Name VARCHAR(50) NULL,
        Year_Value VARCHAR(50) NULL,
        Year_Name VARCHAR(50) NULL,
        Quarter_Value VARCHAR(50) NULL,
        Quarter_Name VARCHAR(50) NULL,
        Month_Value VARCHAR(50) NULL,
        Month_Name VARCHAR(50) NULL,
        Week_Value VARCHAR(50) NULL,
        Week_Name VARCHAR(50) NULL,
        Day_Of_Year VARCHAR(50) NULL,
        Day_Of_Quarter VARCHAR(50) NULL,
        Day_Of_Month VARCHAR(50) NULL,
        Day_Of_Week VARCHAR(50) NULL,
        Week_Of_Year VARCHAR(50) NULL,
        Month_Of_Year VARCHAR(50) NULL,
        Month_Of_Quarter VARCHAR(50) NULL,
        Quarter_Of_Year VARCHAR(50) NULL,
        Financial_Year VARCHAR(50) NULL,
        Financial_Period VARCHAR(50) NULL,
        Financial_Week VARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt DATETIME2 NULL
    );
END
GO

IF OBJECT_ID('dbo.DimCampaign', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DimCampaign (
        CampaignKey INT IDENTITY(1,1) PRIMARY KEY,
        SourceOpCode NUMERIC(18,0) NOT NULL UNIQUE,
        CampaignName VARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt DATETIME2 NULL
    );
END
GO

IF OBJECT_ID('dbo.DimAgeBand', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DimAgeBand (
        AgeBandKey INT IDENTITY(1,1) PRIMARY KEY,
        SourceAgeID NUMERIC(18,0) NOT NULL UNIQUE,
        AgeDesc VARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt DATETIME2 NULL
    );
END
GO

IF OBJECT_ID('dbo.DimGender', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DimGender (
        GenderKey INT IDENTITY(1,1) PRIMARY KEY,
        SourceGenderID NUMERIC(18,0) NOT NULL UNIQUE,
        GenderDesc VARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt DATETIME2 NULL
    );
END
GO

IF OBJECT_ID('dbo.DimSegment', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DimSegment (
        SegmentKey INT IDENTITY(1,1) PRIMARY KEY,
        SourceSegID NUMERIC(18,0) NOT NULL UNIQUE,
        SegmentName VARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt DATETIME2 NULL
    );
END
GO

IF OBJECT_ID('dbo.DimDomain', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DimDomain (
        DomainKey INT IDENTITY(1,1) PRIMARY KEY,
        SourceDomainName VARCHAR(50) NOT NULL UNIQUE,
        DomainName VARCHAR(50) NOT NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt DATETIME2 NULL
    );
END
GO

IF OBJECT_ID('dbo.DimOpenWeekday', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DimOpenWeekday (
        OpenWeekdayKey INT IDENTITY(1,1) PRIMARY KEY,
        SourceWeekdayID NUMERIC(18,0) NOT NULL UNIQUE,
        WeekDayName VARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt DATETIME2 NULL
    );
END
GO

IF OBJECT_ID('dbo.DimOpenTimeOfDay', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.DimOpenTimeOfDay (
        OpenTimeOfDayKey INT IDENTITY(1,1) PRIMARY KEY,
        SourceTimeID NUMERIC(18,0) NOT NULL UNIQUE,
        TimeDescription VARCHAR(50) NULL,
        CreatedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME(),
        UpdatedAt DATETIME2 NULL
    );
END
GO

/* =========================
   FACTS
   ========================= */

IF OBJECT_ID('dbo.FactCommunicationPerformance', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.FactCommunicationPerformance (
        FactCommunicationKey BIGINT IDENTITY(1,1) PRIMARY KEY,
        DateKey INT NOT NULL,
        CampaignKey INT NOT NULL,
        AgeBandKey INT NULL,
        GenderKey INT NULL,
        SegmentKey INT NULL,
        DomainKey INT NULL,
        OpenWeekdayKey INT NULL,
        OpenTimeOfDayKey INT NULL,
        CtcID NUMERIC(18,0) NULL,
        NbSent NUMERIC(18,0) NOT NULL DEFAULT 0,
        NbDeliv NUMERIC(18,0) NOT NULL DEFAULT 0,
        NbDispatched NUMERIC(18,0) NOT NULL DEFAULT 0,
        UniqueViews NUMERIC(18,0) NOT NULL DEFAULT 0,
        UniqueClicks NUMERIC(18,0) NOT NULL DEFAULT 0,
        UnsubClick NUMERIC(18,0) NOT NULL DEFAULT 0,
        LoadDateTime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT FK_FactCommunicationPerformance_DimDate
            FOREIGN KEY (DateKey) REFERENCES dbo.DimDate(DateKey),
        CONSTRAINT FK_FactCommunicationPerformance_DimCampaign
            FOREIGN KEY (CampaignKey) REFERENCES dbo.DimCampaign(CampaignKey),
        CONSTRAINT FK_FactCommunicationPerformance_DimAgeBand
            FOREIGN KEY (AgeBandKey) REFERENCES dbo.DimAgeBand(AgeBandKey),
        CONSTRAINT FK_FactCommunicationPerformance_DimGender
            FOREIGN KEY (GenderKey) REFERENCES dbo.DimGender(GenderKey),
        CONSTRAINT FK_FactCommunicationPerformance_DimSegment
            FOREIGN KEY (SegmentKey) REFERENCES dbo.DimSegment(SegmentKey),
        CONSTRAINT FK_FactCommunicationPerformance_DimDomain
            FOREIGN KEY (DomainKey) REFERENCES dbo.DimDomain(DomainKey),
        CONSTRAINT FK_FactCommunicationPerformance_DimOpenWeekday
            FOREIGN KEY (OpenWeekdayKey) REFERENCES dbo.DimOpenWeekday(OpenWeekdayKey),
        CONSTRAINT FK_FactCommunicationPerformance_DimOpenTimeOfDay
            FOREIGN KEY (OpenTimeOfDayKey) REFERENCES dbo.DimOpenTimeOfDay(OpenTimeOfDayKey)
    );
END
GO

IF OBJECT_ID('dbo.FactCampaignDailyPerformance', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.FactCampaignDailyPerformance (
        FactCampaignDailyKey BIGINT IDENTITY(1,1) PRIMARY KEY,
        DateKey INT NOT NULL,
        CampaignKey INT NOT NULL,
        NbSent NUMERIC(18,0) NOT NULL DEFAULT 0,
        NbDeliv NUMERIC(18,0) NOT NULL DEFAULT 0,
        NbDispatched NUMERIC(18,0) NOT NULL DEFAULT 0,
        UniqueViews NUMERIC(18,0) NOT NULL DEFAULT 0,
        UniqueClicks NUMERIC(18,0) NOT NULL DEFAULT 0,
        UnsubClick NUMERIC(18,0) NOT NULL DEFAULT 0,
        LoadDateTime DATETIME2 NOT NULL DEFAULT SYSDATETIME(),

        CONSTRAINT FK_FactCampaignDailyPerformance_DimDate
            FOREIGN KEY (DateKey) REFERENCES dbo.DimDate(DateKey),
        CONSTRAINT FK_FactCampaignDailyPerformance_DimCampaign
            FOREIGN KEY (CampaignKey) REFERENCES dbo.DimCampaign(CampaignKey)
    );
END
GO

IF OBJECT_ID('dbo.FactCommunicationRejects', 'U') IS NULL
BEGIN
    CREATE TABLE dbo.FactCommunicationRejects (
        RejectID BIGINT IDENTITY(1,1) PRIMARY KEY,
        RejectReason VARCHAR(200) NULL,
        OpCode NUMERIC(18,0) NULL,
        SendDate DATE NULL,
        CtcID NUMERIC(18,0) NULL,
        NbSent NUMERIC(18,0) NULL,
        NbDeliv NUMERIC(18,0) NULL,
        NbDispatched NUMERIC(18,0) NULL,
        UniqueViews NUMERIC(18,0) NULL,
        UniqueClicks NUMERIC(18,0) NULL,
        UnsubClick NUMERIC(18,0) NULL,
        TimeOfDayEmailOpened NUMERIC(18,0) NULL,
        DayOfWeekEmailOpened NUMERIC(18,0) NULL,
        GenderID NUMERIC(18,0) NULL,
        AgeRangeID NUMERIC(18,0) NULL,
        SegID NUMERIC(18,0) NULL,
        DomainName VARCHAR(50) NULL,
        LoggedAt DATETIME2 NOT NULL DEFAULT SYSDATETIME()
    );
END
GO

/* =========================
   INDEXES
   ========================= */

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_FactCommunicationPerformance_DateKey' AND object_id = OBJECT_ID('dbo.FactCommunicationPerformance'))
    CREATE INDEX IX_FactCommunicationPerformance_DateKey ON dbo.FactCommunicationPerformance(DateKey);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_FactCommunicationPerformance_CampaignKey' AND object_id = OBJECT_ID('dbo.FactCommunicationPerformance'))
    CREATE INDEX IX_FactCommunicationPerformance_CampaignKey ON dbo.FactCommunicationPerformance(CampaignKey);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_FactCommunicationPerformance_SegmentKey' AND object_id = OBJECT_ID('dbo.FactCommunicationPerformance'))
    CREATE INDEX IX_FactCommunicationPerformance_SegmentKey ON dbo.FactCommunicationPerformance(SegmentKey);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_FactCampaignDailyPerformance_DateKey' AND object_id = OBJECT_ID('dbo.FactCampaignDailyPerformance'))
    CREATE INDEX IX_FactCampaignDailyPerformance_DateKey ON dbo.FactCampaignDailyPerformance(DateKey);
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_FactCampaignDailyPerformance_CampaignKey' AND object_id = OBJECT_ID('dbo.FactCampaignDailyPerformance'))
    CREATE INDEX IX_FactCampaignDailyPerformance_CampaignKey ON dbo.FactCampaignDailyPerformance(CampaignKey);
GO