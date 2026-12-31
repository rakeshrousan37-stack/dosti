import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Download,
  History,
  LayoutDashboard,
  Leaf,
  Loader2,
  LogOut,
  QrCode,
  Search,
  Ticket,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  AdminCoupon,
  AdminUser,
  CouponStatus,
  CustomerRecord,
  DashboardStats,
  Language,
  RedemptionRecord,
} from '../types';
import { getCopy } from '../i18n';
import { daysUntilExpiry, formatDateTime, formatShortDate, statusColorClasses } from '../utils/format';
import { QrScannerBox } from './QrScannerBox';
import { RedemptionAnalytics } from './RedemptionAnalytics';

type AdminTab = 'overview' | 'verify' | 'coupons' | 'customers' | 'history' | 'reports';

interface AdminDashboardProps {
  lang: Language;
  onLangChange: (lang: Language) => void;
  token: string | null;
  admin: AdminUser | null;
  onAuthChange: (token: string | null, admin: AdminUser | null) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  lang,
  onLangChange,
  token,
  admin,
  onAuthChange,
}) => {
  const t = getCopy(lang);

  // Auth / First-run setup state
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [setupFullName, setSetupFullName] = useState('');
  const [setupUsername, setSetupUsername] = useState('');
  const [setupEmail, setSetupEmail] = useState('');
  const [setupPassword, setSetupPassword] = useState('');

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [redemptions, setRedemptions] = useState<RedemptionRecord[]>([]);
  const [staffList, setStaffList] = useState<AdminUser[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | CouponStatus>('all');
  const [giftFilter, setGiftFilter] = useState<'all' | 'tea' | 'coffee'>('all');

  // Verify & redeem state
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [verifiedCoupon, setVerifiedCoupon] = useState<AdminCoupon | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifySuccess, setVerifySuccess] = useState<string | null>(null);
  const [redeemNotes, setRedeemNotes] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  // Coupon detail modal
  const [selectedCoupon, setSelectedCoupon] = useState<AdminCoupon | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  // Staff creation state
  const [staffName, setStaffName] = useState('');
  const [staffUsername, setStaffUsername] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPassword, setStaffPassword] = useState('');
  const [staffRole, setStaffRole] = useState<'staff' | 'super_admin'>('staff');
  const [staffFeedback, setStaffFeedback] = useState<{ type: 'ok' | 'err'; msg: string } | null>(
    null
  );

  const authHeaders = useCallback(
    (extra?: Record<string, string>) => ({
      Authorization: `Bearer ${token ?? ''}`,
      ...(extra ?? {}),
    }),
    [token]
  );

  // Check if first-time admin setup is needed
  useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const res = await fetch('/api/admin/status');
        const data = await res.json();
        if (active) setNeedsSetup(Boolean(data.needsSetup));
      } catch {
        if (active) setNeedsSetup(false);
      } finally {
        if (active) setCheckingStatus(false);
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, [token]);

  const loadCoupons = useCallback(async () => {
    if (!token) return;
    try {
      const qs = new URLSearchParams();
      if (searchQuery.trim()) qs.set('search', searchQuery.trim());
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      if (giftFilter !== 'all') qs.set('gift', giftFilter);
      const couponsRes = await fetch(`/api/admin/coupons?${qs.toString()}`, {
        headers: authHeaders(),
      });
      if (couponsRes.status === 401) {
        onAuthChange(null, null);
        return;
      }
      if (!couponsRes.ok) {
        setDataError('Could not load coupons. Please refresh.');
        return;
      }
      const couponsData = await couponsRes.json();
      setCoupons(couponsData.coupons || []);
    } catch {
      setDataError('Network error while filtering coupons.');
    }
  }, [token, authHeaders, giftFilter, onAuthChange, searchQuery, statusFilter]);

  const loadDashboardData = useCallback(async () => {
    if (!token) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const qs = new URLSearchParams();
      if (searchQuery.trim()) qs.set('search', searchQuery.trim());
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      if (giftFilter !== 'all') qs.set('gift', giftFilter);

      const tzOffset = new Date().getTimezoneOffset();
      const [statsRes, couponsRes, customersRes, redemptionsRes] = await Promise.all([
        fetch(`/api/admin/stats?tzOffset=${encodeURIComponent(String(tzOffset))}`, {
          headers: authHeaders(),
        }),
        fetch(`/api/admin/coupons?${qs.toString()}`, { headers: authHeaders() }),
        fetch('/api/admin/customers', { headers: authHeaders() }),
        fetch('/api/admin/redemptions', { headers: authHeaders() }),
      ]);

      if (statsRes.status === 401 || couponsRes.status === 401) {
        onAuthChange(null, null);
        return;
      }

      if (!statsRes.ok || !couponsRes.ok || !customersRes.ok || !redemptionsRes.ok) {
        setDataError('Could not load dashboard data. Please refresh.');
        return;
      }

      const [statsData, couponsData, customersData, redemptionsData] = await Promise.all([
        statsRes.json(),
        couponsRes.json(),
        customersRes.json(),
        redemptionsRes.json(),
      ]);

      setStats(statsData);
      setCoupons(couponsData.coupons || []);
      setCustomers(customersData.customers || []);
      setRedemptions(redemptionsData.redemptions || []);

      if (admin?.role === 'super_admin') {
        const staffRes = await fetch('/api/admin/staff', { headers: authHeaders() });
        if (staffRes.ok) {
          const staffData = await staffRes.json();
          setStaffList(staffData.staff || []);
        }
      }
    } catch {
      setDataError('Network error while refreshing dashboard.');
    } finally {
      setDataLoading(false);
    }
  }, [token, admin?.role, authHeaders, giftFilter, onAuthChange, searchQuery, statusFilter]);

  useEffect(() => {
    if (token && admin) {
      void loadDashboardData();
    }
    // Load full dashboard snapshot on auth changes; filters debounce separately below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, admin?.id]);

  useEffect(() => {
    if (!token || !admin) return;
    const timer = setTimeout(() => {
      void loadCoupons();
    }, 200);
    return () => clearTimeout(timer);
  }, [token, admin, searchQuery, statusFilter, giftFilter, loadCoupons]);

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: setupFullName.trim(),
          username: setupUsername.trim(),
          email: setupEmail.trim(),
          password: setupPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Setup failed.');
        return;
      }
      setNeedsSetup(false);
      onAuthChange(data.token, data.admin);
      setSetupPassword('');
    } catch {
      setAuthError('Network error during setup.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Sign in failed.');
        return;
      }
      onAuthChange(data.token, data.admin);
      setPassword('');
    } catch {
      setAuthError('Network error during sign in.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/admin/logout', { method: 'POST', headers: authHeaders() });
      } catch {
        // Ignore network failure on logout
      }
    }
    onAuthChange(null, null);
    setStats(null);
    setCoupons([]);
    setVerifiedCoupon(null);
  };

  const handleVerify = async (codeOverride?: string) => {
    const target = (codeOverride ?? verifyCode).trim().toUpperCase();
    if (!target) return;
    setVerifyCode(target);
    setVerifyLoading(true);
    setVerifyError(null);
    setVerifySuccess(null);
    setVerifiedCoupon(null);
    try {
      const res = await fetch(`/api/admin/coupons/verify/${encodeURIComponent(target)}`, {
        headers: authHeaders(),
      });
      if (res.status === 401) {
        onAuthChange(null, null);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setVerifyError(data.error || 'Coupon not found.');
        return;
      }
      setVerifiedCoupon(data.coupon);
    } catch {
      setVerifyError('Network error while verifying coupon.');
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleRedeem = async (code: string) => {
    setRedeeming(true);
    setVerifyError(null);
    setVerifySuccess(null);
    try {
      const res = await fetch(`/api/admin/coupons/${encodeURIComponent(code)}/redeem`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ notes: redeemNotes.trim() }),
      });
      if (res.status === 401) {
        onAuthChange(null, null);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setVerifyError(data.error || 'Unable to redeem coupon.');
        return;
      }
      setVerifiedCoupon(data.coupon);
      setRedeemNotes('');
      setVerifySuccess(t.admin.verify.redeemSuccess);
      void loadDashboardData();
    } catch {
      setVerifyError('Network error while redeeming coupon.');
    } finally {
      setRedeeming(false);
    }
  };

  const handleCancelCoupon = async (code: string) => {
    setCancelling(true);
    setModalError(null);
    try {
      const res = await fetch(`/api/admin/coupons/${encodeURIComponent(code)}/cancel`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ reason: cancelReason.trim() || 'Cancelled by administrator' }),
      });
      if (res.status === 401) {
        onAuthChange(null, null);
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setModalError(data.error || 'Could not cancel coupon.');
        return;
      }
      setSelectedCoupon(data.coupon);
      if (verifiedCoupon?.code === code) setVerifiedCoupon(data.coupon);
      setCancelReason('');
      void loadDashboardData();
    } catch {
      setModalError('Network error while cancelling coupon.');
    } finally {
      setCancelling(false);
    }
  };

  const handleExportCsv = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/coupons/export.csv', { headers: authHeaders() });
      if (!res.ok) {
        setDataError('Could not export CSV report.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dosti-coupons-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setDataError('Export failed due to network error.');
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffFeedback(null);
    try {
      const res = await fetch('/api/admin/staff', {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          fullName: staffName.trim(),
          username: staffUsername.trim(),
          email: staffEmail.trim(),
          password: staffPassword,
          role: staffRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStaffFeedback({ type: 'err', msg: data.error || 'Could not add staff account.' });
        return;
      }
      setStaffFeedback({
        type: 'ok',
        msg: `${data.staffMember.username} added successfully.`,
      });
      setStaffName('');
      setStaffUsername('');
      setStaffEmail('');
      setStaffPassword('');
      void loadDashboardData();
    } catch {
      setStaffFeedback({ type: 'err', msg: 'Network error while creating account.' });
    }
  };

  // Unauthenticated view: Setup or Login
  if (!token || !admin) {
    return (
      <section className="max-w-lg mx-auto px-5 sm:px-8 py-16 lg:py-24">
        <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/15 p-7 sm:p-9 shadow-[0_18px_45px_-28px_rgba(27,59,43,0.28)]">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-12-31_at_10.43.08_PM_572bc748.jpeg"
                alt="DOSTI"
                className="h-14 w-auto object-contain mix-blend-multiply mb-2"
              />
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B3B2B]">
                {needsSetup ? t.admin.setupTitle : t.admin.title}
              </h1>
            </div>
            <div className="inline-flex items-center p-1 rounded-lg bg-[#EFE9DC]">
              <button
                type="button"
                onClick={() => onLangChange('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  lang === 'en' ? 'bg-[#1B3B2B] text-[#FBF9F4]' : 'text-[#5A6058]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLangChange('bn')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                  lang === 'bn' ? 'bg-[#1B3B2B] text-[#FBF9F4]' : 'text-[#5A6058]'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>

          <p className="text-sm text-[#5A6058] mb-6 leading-relaxed">
            {needsSetup ? t.admin.setupSubtitle : t.admin.loginSubtitle}
          </p>

          {checkingStatus ? (
            <div className="flex items-center justify-center py-8 text-sm text-[#5A6058] gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading...</span>
            </div>
          ) : needsSetup ? (
            <form onSubmit={handleSetup} className="space-y-4">
              {authError && (
                <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-xs text-[#7A1E1E]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-[#1D241E] mb-1">
                  {t.admin.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={setupFullName}
                  onChange={(e) => setSetupFullName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1D241E] mb-1">
                  {t.admin.username}
                </label>
                <input
                  type="text"
                  required
                  value={setupUsername}
                  onChange={(e) => setSetupUsername(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1D241E] mb-1">
                  {t.admin.email}
                </label>
                <input
                  type="email"
                  required
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1D241E] mb-1">
                  {t.admin.password} (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{t.admin.createAdmin}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {authError && (
                <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-xs text-[#7A1E1E]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-[#1D241E] mb-1">
                  {t.admin.identifier}
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#1D241E] mb-1">
                  {t.admin.password}
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full h-11 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                {authLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{t.admin.signIn}</span>
              </button>
            </form>
          )}
        </div>
      </section>
    );
  }

  const expiringSoonList = coupons.filter((c) => {
    const d = daysUntilExpiry(c.expiresAt);
    return c.status === 'active' && d > 0 && d <= 3;
  });

  const tabs: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: t.admin.tabs.overview, icon: LayoutDashboard },
    { id: 'verify', label: t.admin.tabs.verify, icon: QrCode },
    { id: 'coupons', label: t.admin.tabs.coupons, icon: Ticket },
    { id: 'customers', label: t.admin.tabs.customers, icon: Users },
    { id: 'history', label: t.admin.tabs.history, icon: History },
    { id: 'reports', label: t.admin.tabs.reports, icon: BarChart3 },
  ];

  const renderStatusText = (status: CouponStatus) => {
    const Icon =
      status === 'active'
        ? CheckCircle2
        : status === 'redeemed'
          ? Check
          : status === 'expired'
            ? Clock
            : XCircle;
    return (
      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusColorClasses(status)}`}>
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{t.coupon.statuses[status]}</span>
      </span>
    );
  };

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-8 lg:py-10 space-y-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#1B3B2B]/12">
        <div>
          <p className="text-xs text-[#6B4423] font-medium">
            {admin.fullName} · {admin.role === 'super_admin' ? 'Super Admin' : 'Staff'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B3B2B]">
            {t.admin.title}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EFE9DC]">
            <button
              type="button"
              onClick={() => onLangChange('en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                lang === 'en' ? 'bg-[#1B3B2B] text-[#FBF9F4]' : 'text-[#5A6058]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLangChange('bn')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                lang === 'bn' ? 'bg-[#1B3B2B] text-[#FBF9F4]' : 'text-[#5A6058]'
              }`}
            >
              বাংলা
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FBF9F4] border border-[#1B3B2B]/20 text-xs sm:text-sm font-medium text-[#1B3B2B] hover:bg-[#EFE9DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.admin.table.exportCsv}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-xs sm:text-sm font-medium hover:bg-[#26503B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.admin.logout}</span>
          </button>
        </div>
      </div>

      {/* Segmented tab bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1B3B2B] text-[#FBF9F4]'
                  : 'bg-[#EFE9DC]/65 text-[#5A6058] hover:text-[#1B3B2B] hover:bg-[#EFE9DC]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {dataError && (
        <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-sm text-[#7A1E1E]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{dataError}</span>
        </div>
      )}

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6 animate-settle">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: t.admin.stats.totalCoupons, value: stats?.totalCoupons ?? 0 },
              { label: t.admin.stats.activeCoupons, value: stats?.activeCoupons ?? 0 },
              { label: t.admin.stats.redeemedCoupons, value: stats?.redeemedCoupons ?? 0 },
              { label: t.admin.stats.expiredCoupons, value: stats?.expiredCoupons ?? 0 },
              { label: t.admin.stats.totalCustomers, value: stats?.totalCustomers ?? 0 },
              { label: t.admin.stats.teaGifts, value: stats?.totalTeaGifts ?? 0 },
              { label: t.admin.stats.coffeeGifts, value: stats?.totalCoffeeGifts ?? 0 },
              { label: t.admin.stats.expiringSoon, value: stats?.expiringSoonCoupons ?? 0 },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-5"
              >
                <p className="text-xs font-medium text-[#5A6058]">{item.label}</p>
                <p className="mt-2 font-display text-3xl font-semibold text-[#1B3B2B] tabular-nums">
                  {dataLoading && !stats ? '—' : item.value}
                </p>
              </div>
            ))}
          </div>

          <RedemptionAnalytics stats={stats} lang={lang} loading={dataLoading} />

          {expiringSoonList.length > 0 && (
            <div className="bg-[#C9A24B]/12 border border-[#C9A24B]/35 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#6B4423]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  {lang === 'bn'
                    ? `${expiringSoonList.length}টি কুপনের মেয়াদ আগামী ৩ দিনে শেষ হবে`
                    : `${expiringSoonList.length} active coupon(s) expiring within 3 days`}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {expiringSoonList.slice(0, 6).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setActiveTab('verify');
                      void handleVerify(c.code);
                    }}
                    className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FBF9F4] border border-[#1B3B2B]/10 text-left hover:border-[#6B4423]/40 transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#1B3B2B] tabular-nums">
                        {c.code}
                      </p>
                      <p className="text-xs text-[#5A6058]">
                        {c.friendName} · {formatShortDate(c.expiresAt, lang)}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#6B4423] whitespace-nowrap">
                      {daysUntilExpiry(c.expiresAt)}d
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quick recent coupons */}
          <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 overflow-hidden">
            <div className="px-6 py-4 border-b border-[#1B3B2B]/10 flex items-center justify-between gap-4">
              <h2 className="text-base font-semibold text-[#1D241E]">
                {lang === 'bn' ? 'সাম্প্রতিক কুপনসমূহ' : 'Latest Coupons'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('coupons')}
                className="text-xs font-semibold text-[#1B3B2B] hover:underline cursor-pointer"
              >
                {lang === 'bn' ? 'সব দেখুন' : 'View All'}
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-medium text-[#5A6058] border-b border-[#1B3B2B]/10">
                    <th className="py-3 px-5">{t.admin.table.code}</th>
                    <th className="py-3 px-4">{t.admin.table.customer}</th>
                    <th className="py-3 px-4">{t.admin.table.friend}</th>
                    <th className="py-3 px-4">{t.admin.table.gift}</th>
                    <th className="py-3 px-4">{t.admin.table.status}</th>
                    <th className="py-3 px-5 text-right">{t.admin.table.expires}</th>
                  </tr>
                </thead>
                <tbody>
                  {coupons.slice(0, 6).map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedCoupon(c)}
                      className="border-b border-[#1B3B2B]/6 hover:bg-[#EFE9DC]/45 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-5 font-mono text-xs font-semibold text-[#1B3B2B] tabular-nums whitespace-nowrap">
                        {c.code}
                      </td>
                      <td className="py-3 px-4 text-[#1D241E]">{c.customerName}</td>
                      <td className="py-3 px-4 text-[#1D241E]">{c.friendName}</td>
                      <td className="py-3 px-4 text-[#5A6058] whitespace-nowrap">
                        {c.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">{renderStatusText(c.status)}</td>
                      <td className="py-3 px-5 text-right text-xs text-[#5A6058] tabular-nums whitespace-nowrap">
                        {formatShortDate(c.expiresAt, lang)}
                      </td>
                    </tr>
                  ))}
                  {coupons.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-sm text-[#5A6058]">
                        {t.admin.table.empty}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: VERIFY & REDEEM */}
      {activeTab === 'verify' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-settle">
          <div className="lg:col-span-5 bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#1B3B2B]">
                {t.admin.verify.title}
              </h2>
              <p className="mt-1 text-sm text-[#5A6058]">{t.admin.verify.subtitle}</p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleVerify();
              }}
              className="flex gap-2.5"
            >
              <input
                type="text"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value.toUpperCase())}
                placeholder={t.admin.verify.manualPlaceholder}
                className="flex-1 h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/20 text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
              />
              <button
                type="submit"
                disabled={verifyLoading}
                className="h-11 px-5 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {verifyLoading ? '...' : t.admin.verify.checkBtn}
              </button>
            </form>

            <div className="pt-4 border-t border-[#1B3B2B]/10">
              <QrScannerBox lang={lang} onDetected={(code) => void handleVerify(code)} />
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-6 space-y-5">
            {verifySuccess && (
              <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#1B3B2B]/10 border border-[#1B3B2B]/25 text-sm font-medium text-[#1B3B2B]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{verifySuccess}</span>
              </div>
            )}

            {verifyError && (
              <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-sm font-medium text-[#7A1E1E]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{verifyError}</span>
              </div>
            )}

            {!verifiedCoupon && !verifyError && (
              <div className="h-64 flex flex-col items-center justify-center text-center text-[#5A6058] gap-3">
                <QrCode className="w-10 h-10 text-[#1B3B2B]/35" />
                <p className="text-sm max-w-sm">
                  {lang === 'bn'
                    ? 'যাচাই করতে বাম পাশে কুপন কোড লিখুন অথবা QR কোড স্ক্যান করুন।'
                    : 'Enter a coupon code or scan a QR pass to inspect validity and redeem at the counter.'}
                </p>
              </div>
            )}

            {verifiedCoupon && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#1B3B2B]/10">
                  <div>
                    <p className="text-xs text-[#5A6058]">{t.coupon.codeLabel}</p>
                    <h3 className="font-mono text-2xl font-semibold text-[#1B3B2B] tabular-nums">
                      {verifiedCoupon.code}
                    </h3>
                  </div>
                  <div className="pt-1">{renderStatusText(verifiedCoupon.status)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-[#5A6058]">{t.coupon.fromLabel}</p>
                    <p className="font-semibold text-[#1D241E] mt-0.5">
                      {verifiedCoupon.customerName}
                    </p>
                    <p className="font-mono text-xs text-[#5A6058] tabular-nums">
                      {verifiedCoupon.customerPhone}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5A6058]">{t.coupon.toLabel}</p>
                    <p className="font-semibold text-[#1D241E] mt-0.5">
                      {verifiedCoupon.friendName}
                    </p>
                    <p className="font-mono text-xs text-[#5A6058] tabular-nums">
                      {verifiedCoupon.friendPhone}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5A6058]">{t.coupon.giftLabel}</p>
                    <p className="mt-0.5 inline-flex items-center gap-2 font-semibold text-[#1D241E]">
                      {verifiedCoupon.giftType === 'tea' ? (
                        <Leaf className="w-4 h-4 text-[#1B3B2B]" />
                      ) : (
                        <Coffee className="w-4 h-4 text-[#6B4423]" />
                      )}
                      <span>
                        {verifiedCoupon.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee}
                      </span>
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5A6058]">
                      {t.coupon.issuedLabel} · {t.coupon.expiresLabel}
                    </p>
                    <p className="mt-0.5 text-[#1D241E] tabular-nums">
                      {formatShortDate(verifiedCoupon.createdAt, lang)} —{' '}
                      {formatShortDate(verifiedCoupon.expiresAt, lang)}
                    </p>
                  </div>
                </div>

                {verifiedCoupon.status === 'active' ? (
                  <div className="pt-3 border-t border-[#1B3B2B]/10 space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-[#5A6058] mb-1.5">
                        {t.admin.verify.notesLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={200}
                        value={redeemNotes}
                        onChange={(e) => setRedeemNotes(e.target.value)}
                        placeholder={t.admin.verify.notesPh}
                        className="w-full h-11 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        disabled={redeeming}
                        onClick={() => void handleRedeem(verifiedCoupon.code)}
                        className="h-12 px-6 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                      >
                        {redeeming && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>{redeeming ? t.admin.verify.redeeming : t.admin.verify.redeemBtn}</span>
                      </button>

                      {admin.role === 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => setSelectedCoupon(verifiedCoupon)}
                          className="h-12 px-5 rounded-xl border border-[#9B2C2C]/35 text-[#9B2C2C] text-sm font-semibold hover:bg-[#9B2C2C]/8 transition-colors cursor-pointer"
                        >
                          {t.admin.verify.cancelBtn}
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="px-4 py-3 rounded-xl bg-[#EFE9DC] text-sm text-[#5A6058]">
                    {verifiedCoupon.status === 'redeemed' && (
                      <>
                        {t.admin.verify.alreadyRedeemed}{' '}
                        {verifiedCoupon.redeemedAt &&
                          `(${formatDateTime(verifiedCoupon.redeemedAt, lang)})`}
                      </>
                    )}
                    {verifiedCoupon.status === 'expired' && t.admin.verify.expiredMsg}
                    {verifiedCoupon.status === 'cancelled' && (
                      <>
                        {t.admin.verify.cancelledMsg}{' '}
                        {verifiedCoupon.cancelledReason && `(${verifiedCoupon.cancelledReason})`}
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: COUPONS MANAGEMENT */}
      {activeTab === 'coupons' && (
        <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 overflow-hidden animate-settle">
          <div className="p-5 border-b border-[#1B3B2B]/10 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#5A6058] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.admin.table.searchPh}
                className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm focus:outline-none focus:ring-2 focus:ring-[#1B3B2B]/35"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | CouponStatus)}
              className="h-10 px-3 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm text-[#1D241E] focus:outline-none"
            >
              <option value="all">{t.admin.table.allStatuses}</option>
              <option value="active">{t.coupon.statuses.active}</option>
              <option value="redeemed">{t.coupon.statuses.redeemed}</option>
              <option value="expired">{t.coupon.statuses.expired}</option>
              <option value="cancelled">{t.coupon.statuses.cancelled}</option>
            </select>

            <select
              value={giftFilter}
              onChange={(e) => setGiftFilter(e.target.value as 'all' | 'tea' | 'coffee')}
              className="h-10 px-3 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm text-[#1D241E] focus:outline-none"
            >
              <option value="all">{t.admin.table.allGifts}</option>
              <option value="tea">{t.coupon.freeTea}</option>
              <option value="coffee">{t.coupon.freeCoffee}</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-medium text-[#5A6058] border-b border-[#1B3B2B]/10">
                  <th className="py-3 px-5">{t.admin.table.code}</th>
                  <th className="py-3 px-4">{t.admin.table.customer}</th>
                  <th className="py-3 px-4">{t.admin.table.friend}</th>
                  <th className="py-3 px-4">{t.admin.table.gift}</th>
                  <th className="py-3 px-4">{t.admin.table.status}</th>
                  <th className="py-3 px-4">{t.admin.table.issued}</th>
                  <th className="py-3 px-4">{t.admin.table.expires}</th>
                  <th className="py-3 px-5 text-right">{t.admin.table.actions}</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((c) => (
                  <tr
                    key={c.id}
                    className="border-b border-[#1B3B2B]/6 hover:bg-[#EFE9DC]/40 transition-colors"
                  >
                    <td className="py-3 px-5 font-mono text-xs font-semibold text-[#1B3B2B] tabular-nums whitespace-nowrap">
                      {c.code}
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-[#1D241E] font-medium">{c.customerName}</p>
                      <p className="text-xs font-mono text-[#5A6058] tabular-nums">
                        {c.customerPhone}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-[#1D241E] font-medium">{c.friendName}</p>
                      <p className="text-xs font-mono text-[#5A6058] tabular-nums">
                        {c.friendPhone}
                      </p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-[#5A6058]">
                      {c.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">{renderStatusText(c.status)}</td>
                    <td className="py-3 px-4 text-xs text-[#5A6058] tabular-nums whitespace-nowrap">
                      {formatShortDate(c.createdAt, lang)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5A6058] tabular-nums whitespace-nowrap">
                      {formatShortDate(c.expiresAt, lang)}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedCoupon(c)}
                        className="text-xs font-semibold text-[#1B3B2B] hover:underline cursor-pointer"
                      >
                        {t.admin.table.view}
                      </button>
                    </td>
                  </tr>
                ))}
                {coupons.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-12 text-center text-sm text-[#5A6058]">
                      {t.admin.table.empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CUSTOMERS */}
      {activeTab === 'customers' && (
        <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 overflow-hidden animate-settle">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-medium text-[#5A6058] border-b border-[#1B3B2B]/10">
                  <th className="py-3.5 px-5">{t.admin.table.customer}</th>
                  <th className="py-3.5 px-4">{t.register.customerPhone}</th>
                  <th className="py-3.5 px-4 text-right">
                    {lang === 'bn' ? 'মোট ক্রয়' : 'Purchases'}
                  </th>
                  <th className="py-3.5 px-4">{lang === 'bn' ? 'প্রথম ভিজিট' : 'First Visit'}</th>
                  <th className="py-3.5 px-5 text-right">
                    {lang === 'bn' ? 'শেষ কুপন' : 'Last Coupon'}
                  </th>
                </tr>
              </thead>
              <tbody>
                {customers.map((cu) => (
                  <tr
                    key={cu.id}
                    className="border-b border-[#1B3B2B]/6 hover:bg-[#EFE9DC]/40 transition-colors"
                  >
                    <td className="py-3 px-5 font-medium text-[#1D241E]">{cu.name}</td>
                    <td className="py-3 px-4 font-mono text-xs text-[#5A6058] tabular-nums">
                      {cu.phone}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-[#1B3B2B] tabular-nums">
                      {cu.totalPurchases}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5A6058] tabular-nums">
                      {formatShortDate(cu.createdAt, lang)}
                    </td>
                    <td className="py-3 px-5 text-right text-xs text-[#5A6058] tabular-nums">
                      {cu.lastCouponAt ? formatShortDate(cu.lastCouponAt, lang) : '—'}
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-sm text-[#5A6058]">
                      {lang === 'bn' ? 'এখনো কোনো কাস্টমার নিবন্ধন হয়নি।' : 'No customer registrations yet.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: REDEMPTION HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 overflow-hidden animate-settle">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-medium text-[#5A6058] border-b border-[#1B3B2B]/10">
                  <th className="py-3.5 px-5">{t.admin.table.code}</th>
                  <th className="py-3.5 px-4">{t.admin.table.friend}</th>
                  <th className="py-3.5 px-4">{t.admin.table.customer}</th>
                  <th className="py-3.5 px-4">{t.admin.table.gift}</th>
                  <th className="py-3.5 px-4">{lang === 'bn' ? 'স্টাফ' : 'Verified By'}</th>
                  <th className="py-3.5 px-5 text-right">{lang === 'bn' ? 'সময়' : 'Redeemed At'}</th>
                </tr>
              </thead>
              <tbody>
                {redemptions.map((rec) => (
                  <tr
                    key={rec.id}
                    className="border-b border-[#1B3B2B]/6 hover:bg-[#EFE9DC]/40 transition-colors"
                  >
                    <td className="py-3 px-5 font-mono text-xs font-semibold text-[#1B3B2B] tabular-nums whitespace-nowrap">
                      {rec.couponCode}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#1D241E]">{rec.friendName}</td>
                    <td className="py-3 px-4 text-[#5A6058]">{rec.customerName}</td>
                    <td className="py-3 px-4 text-[#5A6058] whitespace-nowrap">
                      {rec.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-[#5A6058]">
                      {rec.adminUsername}
                      {rec.notes ? ` · ${rec.notes}` : ''}
                    </td>
                    <td className="py-3 px-5 text-right text-xs text-[#5A6058] tabular-nums whitespace-nowrap">
                      {formatDateTime(rec.redeemedAt, lang)}
                    </td>
                  </tr>
                ))}
                {redemptions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-sm text-[#5A6058]">
                      {lang === 'bn' ? 'এখনো কোনো কুপন রিডিম হয়নি।' : 'No redemption history yet.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: REPORTS & TEAM */}
      {activeTab === 'reports' && (
        <div className="space-y-6 animate-settle">
          <RedemptionAnalytics stats={stats} lang={lang} loading={dataLoading} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-6">
              <h2 className="text-base font-semibold text-[#1B3B2B] mb-4">
                {t.admin.reports.dailyTitle}
              </h2>
              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height={288} minWidth={240}>
                  <BarChart data={stats?.dailyReport ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,59,43,0.08)" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(val: string) => val.slice(5)}
                      tick={{ fontSize: 11, fill: '#5A6058' }}
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5A6058' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="issued"
                      name={t.admin.reports.issued}
                      fill="#C9A24B"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="redeemed"
                      name={t.admin.reports.redeemed}
                      fill="#1B3B2B"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-6 min-w-0">
              <h2 className="text-base font-semibold text-[#1B3B2B] mb-4">
                {t.admin.reports.monthlyTitle}
              </h2>
              <div className="h-72 w-full min-w-0">
                <ResponsiveContainer width="100%" height={288} minWidth={240}>
                  <BarChart data={stats?.monthlyReport ?? []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(27,59,43,0.08)" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5A6058' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5A6058' }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="issued"
                      name={t.admin.reports.issued}
                      fill="#C9A24B"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="redeemed"
                      name={t.admin.reports.redeemed}
                      fill="#6B4423"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {admin.role === 'super_admin' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleAddStaff}
                className="lg:col-span-5 bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 p-6 space-y-4"
              >
                <div className="flex items-center gap-2 text-base font-semibold text-[#1B3B2B]">
                  <UserPlus className="w-4 h-4" />
                  <span>{t.admin.addStaff}</span>
                </div>

                {staffFeedback && (
                  <div
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-medium ${
                      staffFeedback.type === 'ok'
                        ? 'bg-[#1B3B2B]/10 text-[#1B3B2B]'
                        : 'bg-[#9B2C2C]/10 text-[#7A1E1E]'
                    }`}
                  >
                    {staffFeedback.msg}
                  </div>
                )}

                <input
                  type="text"
                  required
                  placeholder={t.admin.fullName}
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder={t.admin.username}
                  value={staffUsername}
                  onChange={(e) => setStaffUsername(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder={t.admin.email}
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder={`${t.admin.password} (min 8)`}
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm"
                />
                <select
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value as 'staff' | 'super_admin')}
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-sm"
                >
                  <option value="staff">Staff (Verify & Redeem)</option>
                  <option value="super_admin">Super Admin (Full Access)</option>
                </select>
                <button
                  type="submit"
                  className="w-full h-10 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] transition-colors cursor-pointer"
                >
                  {t.admin.addStaff}
                </button>
              </form>

              <div className="lg:col-span-7 bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/12 overflow-hidden">
                <div className="px-6 py-4 border-b border-[#1B3B2B]/10">
                  <h3 className="text-base font-semibold text-[#1D241E]">
                    {lang === 'bn' ? 'অ্যাডমিন ও স্টাফ তালিকা' : 'Authorized Team Accounts'}
                  </h3>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs font-medium text-[#5A6058] border-b border-[#1B3B2B]/10">
                      <th className="py-3 px-5">{t.admin.fullName}</th>
                      <th className="py-3 px-4">{t.admin.username}</th>
                      <th className="py-3 px-4">{t.admin.roleLabel}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffList.map((member) => (
                      <tr key={member.id} className="border-b border-[#1B3B2B]/6">
                        <td className="py-3 px-5">
                          <p className="font-medium text-[#1D241E]">{member.fullName}</p>
                          <p className="text-xs text-[#5A6058]">{member.email}</p>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-[#5A6058]">
                          {member.username}
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-[#1B3B2B]">
                          {member.role === 'super_admin' ? 'Super Admin' : 'Staff'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Coupon Detail & Cancel Modal */}
      {selectedCoupon && (
        <div
          className="fixed inset-0 z-50 bg-[#12291E]/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FBF9F4] rounded-2xl border border-[#1B3B2B]/15 w-full max-w-lg p-6 space-y-5 shadow-2xl animate-settle">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#5A6058]">{t.coupon.codeLabel}</p>
                <h3 className="font-mono text-2xl font-semibold text-[#1B3B2B] tabular-nums">
                  {selectedCoupon.code}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCoupon(null);
                  setModalError(null);
                }}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#5A6058] hover:bg-[#EFE9DC] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#9B2C2C]/10 border border-[#9B2C2C]/25 text-xs text-[#7A1E1E]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 text-sm border-y border-[#1B3B2B]/10 py-4">
              <div>
                <p className="text-xs text-[#5A6058]">{t.coupon.fromLabel}</p>
                <p className="font-semibold text-[#1D241E]">{selectedCoupon.customerName}</p>
                <p className="text-xs font-mono text-[#5A6058] tabular-nums">
                  {selectedCoupon.customerPhone}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6058]">{t.coupon.toLabel}</p>
                <p className="font-semibold text-[#1D241E]">{selectedCoupon.friendName}</p>
                <p className="text-xs font-mono text-[#5A6058] tabular-nums">
                  {selectedCoupon.friendPhone}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6058]">{t.coupon.giftLabel}</p>
                <p className="font-medium text-[#1D241E]">
                  {selectedCoupon.giftType === 'tea' ? t.coupon.freeTea : t.coupon.freeCoffee}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6058]">{t.coupon.statusLabel}</p>
                <div className="mt-0.5">{renderStatusText(selectedCoupon.status)}</div>
              </div>
              <div>
                <p className="text-xs text-[#5A6058]">{t.coupon.issuedLabel}</p>
                <p className="text-[#1D241E] tabular-nums">
                  {formatDateTime(selectedCoupon.createdAt, lang)}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#5A6058]">{t.coupon.expiresLabel}</p>
                <p className="text-[#1D241E] tabular-nums">
                  {formatDateTime(selectedCoupon.expiresAt, lang)}
                </p>
              </div>
            </div>

            {selectedCoupon.redeemedAt && (
              <p className="text-xs text-[#6B4423]">
                Redeemed {formatDateTime(selectedCoupon.redeemedAt, lang)}
                {selectedCoupon.redeemedByUsername ? ` by ${selectedCoupon.redeemedByUsername}` : ''}
              </p>
            )}

            {selectedCoupon.cancelledReason && (
              <p className="text-xs text-[#9B2C2C]">
                Cancel reason: {selectedCoupon.cancelledReason}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {selectedCoupon.status === 'active' && (
                <button
                  type="button"
                  onClick={() => {
                    const code = selectedCoupon.code;
                    setSelectedCoupon(null);
                    setActiveTab('verify');
                    void handleVerify(code);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#1B3B2B] text-[#FBF9F4] text-sm font-semibold hover:bg-[#26503B] cursor-pointer"
                >
                  {t.admin.verify.redeemBtn}
                </button>
              )}

              {admin.role === 'super_admin' &&
                (selectedCoupon.status === 'active' || selectedCoupon.status === 'expired') && (
                  <div className="flex-1 flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Reason for cancelling..."
                      className="flex-1 min-w-[160px] h-10 px-3 rounded-xl bg-[#F7F3EA] border border-[#1B3B2B]/18 text-xs"
                    />
                    <button
                      type="button"
                      disabled={cancelling}
                      onClick={() => void handleCancelCoupon(selectedCoupon.code)}
                      className="h-10 px-4 rounded-xl bg-[#9B2C2C] text-[#FBF9F4] text-xs font-semibold hover:bg-[#7A1E1E] cursor-pointer disabled:opacity-60"
                    >
                      {cancelling ? '...' : t.admin.table.cancel}
                    </button>
                  </div>
                )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
