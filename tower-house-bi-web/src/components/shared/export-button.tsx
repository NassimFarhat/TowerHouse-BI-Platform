'use client';

import { Button } from '@/components/ui/button';
import type { AnalyticsFilters, ExportMode } from '@/types/api';
import { apiClient } from '@/lib/api/client';
import { Download } from 'lucide-react';
import { useState } from 'react';

export function ExportButton({
  filters,
  mode,
  label = 'Export CSV',
}: {
  filters: AnalyticsFilters;
  mode: ExportMode;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const url = apiClient.getExportCsvUrl({ ...filters, mode });
      const res = await fetch(url);
      if (!res.ok) throw new Error('Export failed');
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${mode}-export.csv`;
      a.click();
      URL.revokeObjectURL(href);
    } catch {
      window.open(apiClient.getExportCsvUrl({ ...filters, mode }), '_blank');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size="sm" variant="outline" onClick={handleExport} disabled={loading}>
      <Download className="mr-2 h-3.5 w-3.5" />
      {loading ? 'Exporting…' : label}
    </Button>
  );
}
