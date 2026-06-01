export interface RawMetrics {
  sent: number;
  delivered: number;
  dispatched: number;
  views: number;
  clicks: number;
  unsubscribes: number;
}

export interface ComputedKpis extends RawMetrics {
  deliveryRate: number;
  dispatchRate: number;
  openRate: number;
  clickRate: number;
  clickToOpenRate: number;
  unsubscribeRate: number;
  engagementScore: number;
}

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function computeKpis(metrics: RawMetrics): ComputedKpis {
  const sent = Number(metrics.sent) || 0;
  const delivered = Number(metrics.delivered) || 0;
  const dispatched = Number(metrics.dispatched) || 0;
  const views = Number(metrics.views) || 0;
  const clicks = Number(metrics.clicks) || 0;
  const unsubscribes = Number(metrics.unsubscribes) || 0;

  const deliveryRate = sent ? delivered / sent : 0;
  const dispatchRate = sent ? dispatched / sent : 0;
  const openRate = delivered ? views / delivered : 0;
  const clickRate = delivered ? clicks / delivered : 0;
  const clickToOpenRate = views ? clicks / views : 0;
  const unsubscribeRate = delivered ? unsubscribes / delivered : 0;

  const deliveryRatePct = deliveryRate * 100;
  const openRatePct = openRate * 100;
  const clickToOpenRatePct = clickToOpenRate * 100;
  const unsubscribeRatePct = unsubscribeRate * 100;

  const engagementScore = clamp(
    0.4 * deliveryRatePct +
      0.25 * openRatePct +
      0.25 * clickToOpenRatePct +
      0.1 * (100 - unsubscribeRatePct),
    0,
    100,
  );

  return {
    sent,
    delivered,
    dispatched,
    views,
    clicks,
    unsubscribes,
    deliveryRate: roundTo(deliveryRate, 4),
    dispatchRate: roundTo(dispatchRate, 4),
    openRate: roundTo(openRate, 4),
    clickRate: roundTo(clickRate, 4),
    clickToOpenRate: roundTo(clickToOpenRate, 4),
    unsubscribeRate: roundTo(unsubscribeRate, 4),
    engagementScore: roundTo(engagementScore, 2),
  };
}

export function mapRowToRawMetrics(row: Record<string, unknown>): RawMetrics {
  return {
    sent: Number(row.sent ?? row.Sent ?? 0),
    delivered: Number(row.delivered ?? row.Delivered ?? 0),
    dispatched: Number(row.dispatched ?? row.Dispatched ?? 0),
    views: Number(row.views ?? row.Views ?? 0),
    clicks: Number(row.clicks ?? row.Clicks ?? 0),
    unsubscribes: Number(row.unsubscribes ?? row.Unsubscribes ?? 0),
  };
}
