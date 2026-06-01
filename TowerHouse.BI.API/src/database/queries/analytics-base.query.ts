export const ANALYTICS_BASE_FROM = `
FROM dbo.FactCommunicationPerformance f
INNER JOIN dbo.DimDate d ON f.DateKey = d.DateKey
INNER JOIN dbo.DimCampaign c ON f.CampaignKey = c.CampaignKey
LEFT JOIN dbo.DimAgeBand ab ON f.AgeBandKey = ab.AgeBandKey
LEFT JOIN dbo.DimGender g ON f.GenderKey = g.GenderKey
LEFT JOIN dbo.DimSegment s ON f.SegmentKey = s.SegmentKey
LEFT JOIN dbo.DimDomain dom ON f.DomainKey = dom.DomainKey
LEFT JOIN dbo.DimOpenWeekday ow ON f.OpenWeekdayKey = ow.OpenWeekdayKey
LEFT JOIN dbo.DimOpenTimeOfDay ot ON f.OpenTimeOfDayKey = ot.OpenTimeOfDayKey
`;

export const ANALYTICS_AGG_SELECT = `
  SUM(CAST(f.NbSent AS BIGINT)) AS sent,
  SUM(CAST(f.NbDeliv AS BIGINT)) AS delivered,
  SUM(CAST(f.NbDispatched AS BIGINT)) AS dispatched,
  SUM(CAST(f.UniqueViews AS BIGINT)) AS views,
  SUM(CAST(f.UniqueClicks AS BIGINT)) AS clicks,
  SUM(CAST(f.UnsubClick AS BIGINT)) AS unsubscribes
`;

export const EXPLORER_SELECT = `
  CONVERT(VARCHAR(10), d.FullDate, 23) AS fullDate,
  c.CampaignName AS campaignName,
  ab.AgeDesc AS ageDesc,
  g.GenderDesc AS genderDesc,
  s.SegmentName AS segmentName,
  dom.DomainName AS domainName,
  ow.WeekDayName AS weekDayName,
  ot.TimeDescription AS timeDescription,
  f.CtcID AS ctcId,
  CAST(f.NbSent AS BIGINT) AS sent,
  CAST(f.NbDeliv AS BIGINT) AS delivered,
  CAST(f.NbDispatched AS BIGINT) AS dispatched,
  CAST(f.UniqueViews AS BIGINT) AS views,
  CAST(f.UniqueClicks AS BIGINT) AS clicks,
  CAST(f.UnsubClick AS BIGINT) AS unsubscribes
`;

export function getTrendGroupBy(granularity: 'day' | 'week' | 'month'): {
  select: string;
  groupBy: string;
  orderBy: string;
} {
  switch (granularity) {
    case 'week':
      return {
        select: `CONCAT(d.Year_Name, '-W', d.Week_Value) AS period, MAX(d.Week_Name) AS label`,
        groupBy: `d.Year_Value, d.Week_Value, d.Year_Name`,
        orderBy: `MIN(d.FullDate)`,
      };
    case 'month':
      return {
        select: `CONCAT(d.Year_Value, '-', RIGHT(CONCAT('0', d.Month_Value), 2)) AS period, MAX(CONCAT(d.Month_Name, ' ', d.Year_Name)) AS label`,
        groupBy: `d.Year_Value, d.Month_Value, d.Month_Name, d.Year_Name`,
        orderBy: `MIN(d.FullDate)`,
      };
    default:
      return {
        select: `CONVERT(VARCHAR(10), d.FullDate, 23) AS period, CONVERT(VARCHAR(10), d.FullDate, 23) AS label`,
        groupBy: `d.FullDate`,
        orderBy: `d.FullDate`,
      };
  }
}

export const EXPLORER_SORT_COLUMNS: Record<string, string> = {
  fullDate: 'd.FullDate',
  campaignName: 'c.CampaignName',
  ageDesc: 'ab.AgeDesc',
  genderDesc: 'g.GenderDesc',
  segmentName: 's.SegmentName',
  domainName: 'dom.DomainName',
  weekDayName: 'ow.WeekDayName',
  timeDescription: 'ot.TimeDescription',
  ctcId: 'f.CtcID',
  sent: 'f.NbSent',
  delivered: 'f.NbDeliv',
  dispatched: 'f.NbDispatched',
  views: 'f.UniqueViews',
  clicks: 'f.UniqueClicks',
  unsubscribes: 'f.UnsubClick',
};
