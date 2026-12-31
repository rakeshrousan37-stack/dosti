import React, { useMemo, useState } from 'react';
import { Clock, Coffee, Leaf, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardStats, Language } from '../types';
import { getCopy } from '../i18n';

interface RedemptionAnalyticsProps {
  stats: DashboardStats | null;
  lang: Language;
  loading?: boolean;
}

type PrimaryMode = 'daily' | 'weekly';
type DailyScope = 'all' | 'today';
type WeeklyScope = '7days' | '8weeks';
type GiftScope = 'redeemed' | 'issued';

const TEA_COLOR = '#1B3B2B';
const COFFEE_COLOR = '#C9A24B';

interface TooltipPayloadItem {
  name?: string;
  value?: number;
  color?: string;
}

interface CustomBarTooltipProps {
  active?: boolean;
  label?: string;
  payload?: TooltipPayloadItem[];
  totalLabel: string;
}

const CustomBarTooltip: React.FC<CustomBarTooltipProps> = ({
  active,
  label,
  payload,
  totalLabel,
}) => {
  if (!active || !payload || payload.length === 0) return null;
  const total = payload.reduce((sum, entry) => sum + (Number(entry.value) || 0), 0);
  return (
    <div className="bg-[#FBF9F4] border border-[#1B3B2B]/18 rounded-xl px-3.5 py-2.5 shadow-[0_12px_28px_-14px_rgba(27,59,43,0.32)] text-xs space-y-1.5">
      <p className="font-semibold text-[#1B3B2B] border-b border-[#1B3B2B]/10 pb-1">{label}</p>
      {payload.map((entry, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-[#5A6058]">
            <span
              className="w-2.5 h-2.5 rounded-xs shrink-0"
              style={{ backgroundColor: entry.color || TEA_COLOR }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-[#1D241E] tabular-nums">{entry.value ?? 0}</span>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4 pt-1 border-t border-[#1B3B2B]/10 font-semibold text-[#1B3B2B]">
        <span>{totalLabel}</span>
        <span className="tabular-nums">{total}</span>
      </div>
    </div>
  );
};

interface CustomPieTooltipProps {
  active?: boolean;
  payload?: Array<{ name?: string; value?: number; payload?: { color?: string; pct?: number } }>;
}

const CustomPieTooltip: React.FC<CustomPieTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  return (
    <div className="bg-[#FBF9F4] border border-[#1B3B2B]/18 rounded-xl px-3.5 py-2 shadow-[0_12px_28px_-14px_rgba(27,59,43,0.32)] text-xs">
      <div className="flex items-center gap-2">
        <span
          className="w-2.5 h-2.5 rounded-xs shrink-0"
          style={{ backgroundColor: item.payload?.color || TEA_COLOR }}
        />
        <span className="font-semibold text-[#1D241E]">{item.name}</span>
      </div>
      <p className="text-[#5A6058] mt-1 tabular-nums">
        {item.value ?? 0} ({item.payload?.pct ?? 0}%)
      </p>
    </div>
  );
};

export const RedemptionAnalytics: React.FC<RedemptionAnalyticsProps> = ({
  stats,
  lang,
  loading = false,
}) => {
  const t = getCopy(lang);
  const r = t.admin.reports;

  const [mode, setMode] = useState<PrimaryMode>('daily');
  const [dailyScope, setDailyScope] = useState<DailyScope>('all');
  const [weeklyScope, setWeeklyScope] = useState<WeeklyScope>('7days');
  const [giftScope, setGiftScope] = useState<GiftScope>('redeemed');

  const chartSeries = useMemo<Array<{ label: string; tea: number; coffee: number; total: number }>>(
    () => {
      if (!stats) return [];
      const source =
        mode === 'daily'
          ? dailyScope === 'today'
            ? stats.hourlyTodayRedemptions ?? []
            : stats.hourlyRedemptions ?? []
          : weeklyScope === '7days'
            ? stats.last7DaysRedemptions ?? []
            : stats.weeklyRedemptions ?? [];
      return source.map(({ label, tea, coffee, total }) => ({ label, tea, coffee, total }));
    },
    [stats, mode, dailyScope, weeklyScope]
  );

  const summary = useMemo(() => {
    let totalTea = 0;
    let totalCoffee = 0;
    let peakLabel: string | null = null;
    let peakTotal = 0;

    for (const point of chartSeries) {
      totalTea += point.tea;
      totalCoffee += point.coffee;
      if (point.total > peakTotal) {
        peakTotal = point.total;
        peakLabel = point.label;
      }
    }

    const grandTotal = totalTea + totalCoffee;
    const topDrink =
      grandTotal === 0
        ? '—'
        : totalTea === totalCoffee
          ? r.tieLabel
          : totalTea > totalCoffee
            ? r.teaSeries
            : r.coffeeSeries;

    return { totalTea, totalCoffee, grandTotal, peakLabel, peakTotal, topDrink };
  }, [chartSeries, r.coffeeSeries, r.teaSeries, r.tieLabel]);

  const giftStats = useMemo(() => {
    const breakdown = stats?.giftBreakdown ?? {
      teaIssued: stats?.totalTeaGifts ?? 0,
      coffeeIssued: stats?.totalCoffeeGifts ?? 0,
      teaRedeemed: 0,
      coffeeRedeemed: 0,
    };
    const teaCount = giftScope === 'redeemed' ? breakdown.teaRedeemed : breakdown.teaIssued;
    const coffeeCount =
      giftScope === 'redeemed' ? breakdown.coffeeRedeemed : breakdown.coffeeIssued;
    const total = teaCount + coffeeCount;
    const teaPct = total > 0 ? Math.round((teaCount / total) * 100) : 0;
    const coffeePct = total > 0 ? 100 - teaPct : 0;

    return {
      total,
      teaCount,
      coffeeCount,
      teaPct,
      coffeePct,
      data: [
        { name: r.teaSeries, value: teaCount, pct: teaPct, color: TEA_COLOR },
        { name: r.coffeeSeries, value: coffeeCount, pct: coffeePct, color: COFFEE_COLOR },
      ].filter((d) => d.value > 0),
    };
  }, [stats, giftScope, r.teaSeries, r.coffeeSeries]);

  const peakMetricTitle =
    mode === 'daily'
      ? r.peakHourLabel
      : weeklyScope === '7days'
        ? r.busiestDayLabel
        : r.busiestWeekLabel;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Main Daily/Weekly Redemption BarChart */}
      <div className="lg:col-span-8 bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-5 sm:p-6 min-w-0 flex flex-col">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#1B3B2B]">
              {r.analyticsTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#5A6058] mt-0.5">
              {mode === 'daily' ? r.analyticsSubtitleDaily : r.analyticsSubtitleWeekly}
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 rounded-xl bg-[#EFE9DC] shrink-0"
            role="tablist"
            aria-label="Redemption chart timeframe"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'daily'}
              onClick={() => setMode('daily')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'daily'
                  ? 'bg-[#1B3B2B] text-[#FBF9F4]'
                  : 'text-[#5A6058] hover:text-[#1B3B2B]'
              }`}
            >
              {r.dailyToggle}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'weekly'}
              onClick={() => setMode('weekly')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                mode === 'weekly'
                  ? 'bg-[#1B3B2B] text-[#FBF9F4]'
                  : 'text-[#5A6058] hover:text-[#1B3B2B]'
              }`}
            >
              {r.weeklyToggle}
            </button>
          </div>
        </div>

        {/* Minimal underline sub-filter */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#1B3B2B]/10">
          {mode === 'daily' ? (
            <div className="inline-flex items-center gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setDailyScope('all')}
                className={`pb-1 transition-colors cursor-pointer border-b-2 ${
                  dailyScope === 'all'
                    ? 'border-[#C9A24B] text-[#1B3B2B]'
                    : 'border-transparent text-[#5A6058] hover:text-[#1B3B2B]'
                }`}
              >
                {r.scopeAllTime}
              </button>
              <button
                type="button"
                onClick={() => setDailyScope('today')}
                className={`pb-1 transition-colors cursor-pointer border-b-2 ${
                  dailyScope === 'today'
                    ? 'border-[#C9A24B] text-[#1B3B2B]'
                    : 'border-transparent text-[#5A6058] hover:text-[#1B3B2B]'
                }`}
              >
                {r.scopeToday}
              </button>
            </div>
          ) : (
            <div className="inline-flex items-center gap-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setWeeklyScope('7days')}
                className={`pb-1 transition-colors cursor-pointer border-b-2 ${
                  weeklyScope === '7days'
                    ? 'border-[#C9A24B] text-[#1B3B2B]'
                    : 'border-transparent text-[#5A6058] hover:text-[#1B3B2B]'
                }`}
              >
                {r.scope7Days}
              </button>
              <button
                type="button"
                onClick={() => setWeeklyScope('8weeks')}
                className={`pb-1 transition-colors cursor-pointer border-b-2 ${
                  weeklyScope === '8weeks'
                    ? 'border-[#C9A24B] text-[#1B3B2B]'
                    : 'border-transparent text-[#5A6058] hover:text-[#1B3B2B]'
                }`}
              >
                {r.scope8Weeks}
              </button>
            </div>
          )}

          {/* Compact highlight stats */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#5A6058]">
              <Clock className="w-3.5 h-3.5 text-[#6B4423] shrink-0" />
              <span>{peakMetricTitle}:</span>
              <strong className="text-[#1B3B2B] tabular-nums">
                {summary.peakLabel ? `${summary.peakLabel} (${summary.peakTotal})` : '—'}
              </strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#5A6058]">
              <TrendingUp className="w-3.5 h-3.5 text-[#1B3B2B] shrink-0" />
              <span>{r.windowTotalLabel}:</span>
              <strong className="text-[#1B3B2B] tabular-nums">{summary.grandTotal}</strong>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[#5A6058]">
              <span>{r.topDrinkLabel}:</span>
              <strong className="text-[#6B4423]">{summary.topDrink}</strong>
            </span>
          </div>
        </div>

        {/* Chart Area */}
        <div className="mt-4 h-72 w-full min-w-0 flex items-center justify-center">
          {loading && !stats ? (
            <p className="text-sm text-[#5A6058]">Loading...</p>
          ) : summary.grandTotal === 0 ? (
            <div className="text-center space-y-2 px-4">
              <Clock className="w-8 h-8 text-[#1B3B2B]/25 mx-auto" />
              <p className="text-sm font-medium text-[#5A6058]">{r.emptyRedemptions}</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={288} minWidth={220}>
              <BarChart data={chartSeries} margin={{ top: 8, right: 8, left: -12, bottom: 4 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(27,59,43,0.09)"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#5A6058' }}
                  interval={mode === 'daily' ? 2 : 0}
                  axisLine={{ stroke: 'rgba(27,59,43,0.14)' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#5A6058' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(201,162,75,0.10)' }}
                  content={<CustomBarTooltip totalLabel={r.windowTotalLabel} />}
                />
                <Legend
                  wrapperStyle={{ fontSize: 12, paddingTop: 6 }}
                  iconType="square"
                  iconSize={10}
                />
                <Bar
                  dataKey="tea"
                  name={r.teaSeries}
                  stackId="redemptions"
                  fill={TEA_COLOR}
                  radius={[0, 0, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="coffee"
                  name={r.coffeeSeries}
                  stackId="redemptions"
                  fill={COFFEE_COLOR}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Popular Gift Types Donut Card */}
      <div className="lg:col-span-4 bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-5 sm:p-6 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#1B3B2B]">
              {r.popularGiftsTitle}
            </h2>
          </div>

          <div className="mt-3 inline-flex items-center gap-4 text-xs font-semibold border-b border-[#1B3B2B]/10 w-full pb-2.5">
            <button
              type="button"
              onClick={() => setGiftScope('redeemed')}
              className={`pb-0.5 transition-colors cursor-pointer border-b-2 ${
                giftScope === 'redeemed'
                  ? 'border-[#C9A24B] text-[#1B3B2B]'
                  : 'border-transparent text-[#5A6058] hover:text-[#1B3B2B]'
              }`}
            >
              {r.popularGiftsRedeemed}
            </button>
            <button
              type="button"
              onClick={() => setGiftScope('issued')}
              className={`pb-0.5 transition-colors cursor-pointer border-b-2 ${
                giftScope === 'issued'
                  ? 'border-[#C9A24B] text-[#1B3B2B]'
                  : 'border-transparent text-[#5A6058] hover:text-[#1B3B2B]'
              }`}
            >
              {r.popularGiftsIssued}
            </button>
          </div>
        </div>

        <div className="relative my-3 h-52 w-full min-w-0 flex items-center justify-center">
          {giftStats.total === 0 ? (
            <div className="text-center space-y-2 px-4">
              <Coffee className="w-8 h-8 text-[#6B4423]/25 mx-auto" />
              <p className="text-xs font-medium text-[#5A6058]">{r.emptyGifts}</p>
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={208} minWidth={180}>
                <PieChart>
                  <Pie
                    data={giftStats.data}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={giftStats.data.length > 1 ? 3 : 0}
                    strokeWidth={0}
                  >
                    {giftStats.data.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-3xl font-semibold text-[#1B3B2B] tabular-nums leading-none">
                  {giftStats.total}
                </span>
                <span className="text-[11px] font-medium text-[#5A6058] mt-1">
                  {r.cupsSuffix}
                </span>
              </div>
            </>
          )}
        </div>

        {/* Breakdown rows */}
        <div className="space-y-2.5 pt-3 border-t border-[#1B3B2B]/10">
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 font-medium text-[#1D241E]">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#1B3B2B] shrink-0" />
              <Leaf className="w-3.5 h-3.5 text-[#1B3B2B] shrink-0" />
              <span>{r.teaSeries}</span>
            </span>
            <span className="font-semibold text-[#1B3B2B] tabular-nums">
              {giftStats.teaCount}
              <span className="text-xs font-normal text-[#5A6058] ml-1.5">
                ({giftStats.teaPct}%)
              </span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 font-medium text-[#1D241E]">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#C9A24B] shrink-0" />
              <Coffee className="w-3.5 h-3.5 text-[#6B4423] shrink-0" />
              <span>{r.coffeeSeries}</span>
            </span>
            <span className="font-semibold text-[#6B4423] tabular-nums">
              {giftStats.coffeeCount}
              <span className="text-xs font-normal text-[#5A6058] ml-1.5">
                ({giftStats.coffeePct}%)
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
