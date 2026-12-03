import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  Activity,
  ArrowRight,
  Search,
  LoaderCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, Badge } from '../components/ui';
import { useScanStore } from '../stores/scanStore';
import { formatRelativeTime } from '../lib/utils';

const COLORS = {
  safe: '#10b981',
  suspicious: '#f59e0b',
  high_risk: '#ef4444',
};

const CARD_COLORS = [
  { icon: Activity, label: 'Total analyses', color: 'text-accent-blue', bg: 'bg-accent-blue/10' },
  { icon: CheckCircle, label: 'Safe', color: 'text-success-emerald', bg: 'bg-success-emerald/10' },
  { icon: AlertTriangle, label: 'Suspicious', color: 'text-warning-amber', bg: 'bg-warning-amber/10' },
  { icon: Shield, label: 'High risk', color: 'text-danger-red', bg: 'bg-danger-red/10' },
] as const;

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="glass-sm rounded-lg p-3 text-xs shadow-lg">
      <p className="mb-1 text-text-muted">{label}</p>
      {payload.map((entry: any, index: number) => (
        <p key={`${entry.dataKey}-${index}`} className="font-medium" style={{ color: entry.color }}>
          {entry.name ?? entry.dataKey}: {entry.value}
        </p>
      ))}
    </div>
  );
};

export function DashboardPage() {
  const scans = useScanStore((state) => state.scans);
  const isLoading = useScanStore((state) => state.isLoading);
  const loadError = useScanStore((state) => state.loadError);
  const hasLoadedForCurrentUser = useScanStore((state) => state.hasLoadedForCurrentUser);
  const loadScans = useScanStore((state) => state.loadScans);

  useEffect(() => {
    void loadScans();
  }, [loadScans]);

  const summaryStats = useMemo(() => {
    const safe = scans.filter((scan) => scan.riskLevel === 'safe').length;
    const suspicious = scans.filter((scan) => scan.riskLevel === 'suspicious').length;
    const highRisk = scans.filter((scan) => scan.riskLevel === 'high_risk').length;

    const avgScore = scans.length
      ? Math.round(scans.reduce((total, scan) => total + scan.riskScore, 0) / scans.length)
      : 0;

    const avgConfidence = scans.length
      ? (
          scans.reduce((total, scan) => total + scan.confidenceLevel, 0) /
          scans.length *
          100
        ).toFixed(1)
      : '0.0';

    return { safe, suspicious, highRisk, avgScore, avgConfidence };
  }, [scans]);

  const timelineData = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));

      const dayScans = scans.filter(
        (scan) => new Date(scan.createdAt).toDateString() === date.toDateString(),
      );

      return {
        date: date.toLocaleDateString(undefined, { weekday: 'short' }),
        safe: dayScans.filter((scan) => scan.riskLevel === 'safe').length,
        suspicious: dayScans.filter((scan) => scan.riskLevel === 'suspicious').length,
        highRisk: dayScans.filter((scan) => scan.riskLevel === 'high_risk').length,
      };
    });
  }, [scans]);

  const detectionStats = useMemo(
    () => [
      { name: 'Safe', value: summaryStats.safe, color: COLORS.safe },
      { name: 'Suspicious', value: summaryStats.suspicious, color: COLORS.suspicious },
      { name: 'High risk', value: summaryStats.highRisk, color: COLORS.high_risk },
    ],
    [summaryStats],
  );

  const summaryCards = [
    { ...CARD_COLORS[0], value: scans.length },
    { ...CARD_COLORS[1], value: summaryStats.safe },
    { ...CARD_COLORS[2], value: summaryStats.suspicious },
    { ...CARD_COLORS[3], value: summaryStats.highRisk },
  ];

  const recentAnalyses = scans.slice(0, 5);
  const latestAnalysis = scans[0] ?? null;

  return (
    <div className="mx-auto w-full max-w-7xl p-4 pb-8 sm:p-6 lg:p-8">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 sm:mb-8"
      >
        <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-text-secondary">
          An overview of your saved content-risk analyses.
        </p>
      </motion.header>

      {isLoading && scans.length === 0 && (
        <div className="mb-6 flex items-center gap-3 rounded-xl border border-border-subtle bg-bg-secondary/60 p-4 text-sm text-text-secondary">
          <LoaderCircle className="h-5 w-5 animate-spin text-accent-blue" />
          Loading your analyses…
        </div>
      )}

      {loadError && (
        <div role="alert" className="mb-6 rounded-xl border border-danger-red/30 bg-danger-red/10 p-4">
          <p className="text-sm font-medium text-danger-red">We couldn't load your analysis data.</p>
          <p className="mt-1 text-sm text-text-secondary">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadScans()}
            className="mt-3 text-sm font-semibold text-accent-blue hover:underline"
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !loadError && hasLoadedForCurrentUser && scans.length === 0 && (
        <Card>
          <CardContent className="flex min-h-72 flex-col items-center justify-center px-5 py-10 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-blue/10">
              <Search className="h-7 w-7 text-accent-blue" />
            </div>
            <h2 className="text-lg font-semibold text-text-primary">Your dashboard is ready</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-text-secondary">
              Completed analyses will appear here. Start by submitting a message, email, or URL for review.
            </p>
            <Link
              to="/scan"
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent-blue px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-blue/90"
            >
              Start an analysis <ArrowRight className="h-4 w-4" />
            </Link>
          </CardContent>
        </Card>
      )}

      {scans.length > 0 && (
        <>
          <section aria-label="Analysis summary" className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:gap-4 lg:grid-cols-4">
            {summaryCards.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                className="glass min-w-0 rounded-xl p-3 sm:p-4"
              >
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xl font-bold tabular-nums text-text-primary sm:text-2xl">{stat.value}</p>
                    <p className="text-xs leading-4 text-text-muted">{stat.label}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </section>

          <section className="mb-6 grid grid-cols-1 gap-4 lg:mb-8 lg:grid-cols-2 lg:gap-6">
            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-text-primary">Analysis activity</h2>
                <p className="mt-1 text-xs text-text-muted">Saved analyses over the last seven days</p>
              </CardHeader>
              <CardContent>
                <div className="h-56 min-w-0 sm:h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={timelineData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                      <defs>
                        <linearGradient id="safeGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.safe} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={COLORS.safe} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="suspGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.suspicious} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={COLORS.suspicious} stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={COLORS.high_risk} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={COLORS.high_risk} stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="safe" name="Safe" stroke={COLORS.safe} fill="url(#safeGrad)" strokeWidth={2} />
                      <Area type="monotone" dataKey="suspicious" name="Suspicious" stroke={COLORS.suspicious} fill="url(#suspGrad)" strokeWidth={2} />
                      <Area type="monotone" dataKey="highRisk" name="High risk" stroke={COLORS.high_risk} fill="url(#riskGrad)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-text-primary">Risk distribution</h2>
                <p className="mt-1 text-xs text-text-muted">Classification of your saved analyses</p>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
                  <div className="h-44 w-44 shrink-0 sm:h-48 sm:w-48">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={detectionStats}
                          cx="50%"
                          cy="50%"
                          innerRadius={48}
                          outerRadius={76}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {detectionStats.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="w-full space-y-3">
                    {detectionStats.map((stat) => (
                      <div key={stat.name} className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: stat.color }} />
                        <span className="text-sm text-text-secondary">{stat.name}</span>
                        <span className="ml-auto text-sm font-semibold tabular-nums text-text-primary">{stat.value}</span>
                      </div>
                    ))}
                    <div className="border-t border-border-subtle pt-3">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="text-text-muted">Average risk score</span>
                        <span className="font-semibold tabular-nums text-text-primary">{summaryStats.avgScore}/100</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-3 text-sm">
                        <span className="text-text-muted">Average confidence</span>
                        <span className="font-semibold tabular-nums text-text-primary">{summaryStats.avgConfidence}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-text-primary">Recent analyses</h2>
                  <p className="mt-1 text-xs text-text-muted">Your latest saved results</p>
                </div>
                <Link to="/history" className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-accent-blue hover:underline">
                  View history <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-border-subtle">
                  {recentAnalyses.map((scan) => (
                    <div key={scan.id} className="flex min-w-0 items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                          scan.riskLevel === 'safe'
                            ? 'bg-success-emerald/10'
                            : scan.riskLevel === 'suspicious'
                              ? 'bg-warning-amber/10'
                              : 'bg-danger-red/10'
                        }`}>
                          {scan.riskLevel === 'safe'
                            ? <CheckCircle className="h-4 w-4 text-success-emerald" />
                            : scan.riskLevel === 'suspicious'
                              ? <AlertTriangle className="h-4 w-4 text-warning-amber" />
                              : <Shield className="h-4 w-4 text-danger-red" />}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-text-primary">
                            {scan.inputContent || `${scan.scanType} analysis`}
                          </p>
                          <p className="mt-1 text-xs text-text-muted">{formatRelativeTime(scan.createdAt)}</p>
                        </div>
                      </div>
                      <Badge riskLevel={scan.riskLevel} size="sm">{scan.riskScore}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-text-primary">Latest AI assessment</h2>
                <p className="mt-1 text-xs text-text-muted">Based on your most recently saved analysis</p>
              </CardHeader>
              <CardContent>
                {latestAnalysis && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-blue/10">
                        <Shield className="h-5 w-5 text-accent-blue" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-text-primary">{latestAnalysis.scanType.toUpperCase()} analysis</p>
                        <p className="mt-1 text-xs text-text-muted">
                          Risk score {latestAnalysis.riskScore}/100 · {(latestAnalysis.confidenceLevel * 100).toFixed(0)}% confidence
                        </p>
                      </div>
                    </div>
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-text-secondary">
                      {latestAnalysis.aiExplanation}
                    </p>
                    <div className="border-t border-border-subtle pt-3">
                      <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">Recommended action</p>
                      <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-text-primary">
                        {latestAnalysis.recommendedAction}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  );
          }
        
