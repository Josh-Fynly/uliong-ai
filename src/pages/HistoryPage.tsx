
import { useEffect } from 'react';
import { useScanStore } from '../stores/scanStore';

export function HistoryPage() {
  const scans = useScanStore((state) => state.scans);
  const isLoading = useScanStore((state) => state.isLoading);
  const loadError = useScanStore((state) => state.loadError);
  const loadScans = useScanStore((state) => state.loadScans);

  useEffect(() => {
    void loadScans();
  }, [loadScans]);

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary">
          Analysis History
        </h1>
        <p className="mt-1 text-text-secondary">
          Review your previously completed analyses.
        </p>
      </header>

      {isLoading && (
        <p className="text-text-secondary">Loading your analyses...</p>
      )}

      {loadError && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300">
          {loadError}
        </p>
      )}

      {!isLoading && !loadError && scans.length === 0 && (
        <div className="rounded-xl border border-border-subtle p-8 text-center">
          <h2 className="font-semibold text-text-primary">
            No analyses yet
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            Your completed analyses will appear here.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {scans.map((scan) => (
          <article
            key={scan.id}
            className="rounded-xl border border-border-subtle bg-white/[0.02] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium capitalize text-text-primary">
                  {scan.scanType} analysis
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  {new Date(scan.createdAt).toLocaleString()}
                </p>
              </div>

              <span className="rounded-full bg-white/5 px-3 py-1 text-sm capitalize text-text-secondary">
                {scan.riskLevel.replace('_', ' ')}
              </span>
            </div>

            <p className="mt-3 text-sm text-text-secondary">
              Risk score: {scan.riskScore}/100
            </p>

            <p className="mt-2 text-sm text-text-secondary">
              {scan.aiExplanation}
            </p>
          </article>
        ))}
      </div>
    </main>
  );
}
