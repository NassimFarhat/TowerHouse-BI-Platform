import { computeKpis } from './kpi.util';

describe('computeKpis', () => {
  it('computes rates and engagement score from raw metrics', () => {
    const result = computeKpis({
      sent: 1000,
      delivered: 900,
      dispatched: 850,
      views: 450,
      clicks: 90,
      unsubscribes: 9,
    });

    expect(result.deliveryRate).toBe(0.9);
    expect(result.dispatchRate).toBe(0.85);
    expect(result.openRate).toBe(0.5);
    expect(result.clickRate).toBe(0.1);
    expect(result.clickToOpenRate).toBe(0.2);
    expect(result.unsubscribeRate).toBe(0.01);
    expect(result.engagementScore).toBeGreaterThan(0);
    expect(result.engagementScore).toBeLessThanOrEqual(100);
  });

  it('handles zero denominators safely', () => {
    const result = computeKpis({
      sent: 0,
      delivered: 0,
      dispatched: 0,
      views: 0,
      clicks: 0,
      unsubscribes: 0,
    });

    expect(result.deliveryRate).toBe(0);
    expect(result.openRate).toBe(0);
    expect(result.engagementScore).toBe(10);
  });
});
