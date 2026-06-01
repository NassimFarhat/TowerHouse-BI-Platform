export enum TrendMetric {
  Sent = 'sent',
  Delivered = 'delivered',
  Dispatched = 'dispatched',
  Views = 'views',
  Clicks = 'clicks',
  Unsubscribes = 'unsubscribes',
  DeliveryRate = 'deliveryRate',
  DispatchRate = 'dispatchRate',
  OpenRate = 'openRate',
  ClickRate = 'clickRate',
  ClickToOpenRate = 'clickToOpenRate',
  UnsubscribeRate = 'unsubscribeRate',
  EngagementScore = 'engagementScore',
}

export enum TrendGranularity {
  Day = 'day',
  Week = 'week',
  Month = 'month',
}

export enum ExportMode {
  Explorer = 'explorer',
  Campaigns = 'campaigns',
  Domains = 'domains',
  AgeBands = 'ageBands',
  Genders = 'genders',
  Segments = 'segments',
}
