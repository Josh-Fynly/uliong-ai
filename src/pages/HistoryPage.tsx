
import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../components/ui';
import { useScanStore } from '../stores/scanStore';

export function HistoryPage() {
  const scans = useScanStore(state => state.scans);
  const isLoading = useScanStore(state => state.isLoading);
  const loadError = useScanStore(state => state.loadError);
  const loadScans = useScanStore(state => state.loadScans);

  useEffect(() => {
    void loadScans();
  }, [loadScans]);

  const retryLoading = () => {
    void loadScans();
  };

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-text-primary">
          Analysis History
        </h1>

        <p className="mt-1 text-sm text-text-secondary">
          Review your previously completed analyses.
        </p>
      </header>

      {isLoading && (
        <div
          role="status"
          className="rounded-xl border border-border-subtle p-6 text-center text-sm text-text-secondary"
        >
          Loading your analyses...
        </div>
      )}

      {!isLoading && loadError && (
        <div
          role="alert"
          className="space-y-3 rounded-xl border border-danger-red/30 bg-danger-red/10 p-4"
        >
          <p className="text-sm text-danger-red">
            {loadError}
          </p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={retryLoading}
          >
            <RefreshCw size={15} />
            Try again
          </Button>
        </div>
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

      {!loadError && scans.length > 0 && (
        <div className="space-y-4">
          {scans.map(scan => {
            const preview = scan.inputContent.trim();
            const shortenedPreview =
              preview.length > 240
                ? `${preview.slice(0, 240)}…`
                : preview;

            return (
              <article
                key={scan.id}
                className="rounded-xl border border-border-subtle bg-white/[0.02] p-4 sm:p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold capitalize text-text-primary">
                      {scan.scanType} analysis
                    </p>

                    <p className="mt-1 text-xs text-text-muted">
                      {new Date(scan.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                      scan.riskLevel === 'high_risk'
                        ? 'bg-danger-red/10 text-danger-red'
                        : scan.riskLevel === 'suspicious'
                          ? 'bg-warning-amber/10 text-warning-amber'
                          : 'bg-success-emerald/10 text-success-emerald'
                    }`}
                  >
                    {scan.riskLevel.replace('_', ' ')}
                  </span>
                </div>

                {shortenedPreview && (
                  <div className="mt-4">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-text-muted">
                      Analysed content
                    </p>

                    <p className="whitespace-pre-wrap break-words text-sm text-text-secondary">
                      {shortenedPreview}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-3">
                  <span className="text-sm text-text-secondary">
                    Risk score
                  </span>

                  <span className="font-semibold tabular-nums text-text-primary">
                    {scan.riskScore}/100
                  </span>
                </div>

                <div className="mt-4">
                  <p className="mb-1 text-xs font-medium uppercase tracking-wide text-text-muted">
                    Analysis explanation
                  </p>

                  <p className="text-sm leading-relaxed text-text-secondary">
                    {scan.aiExplanation}
                  </p>
                </div>

                {scan.recommendedAction && (
                  <div className="mt-4 rounded-lg border border-border-subtle bg-white/[0.02] p-3">
                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-text-muted">
                      Recommended action
                    </p>

                    <p className="text-sm leading-relaxed text-text-primary">
                      {scan.recommendedAction}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
      }
