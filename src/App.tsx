import { useState } from 'react';
import type { AdminUser, AppView, Language, PublicCoupon } from './types';
import { getCopy } from './i18n';
import { Navbar } from './components/Navbar';
import { CustomerHome } from './components/CustomerHome';
import { CouponLookup } from './components/CouponLookup';
import { AdminDashboard } from './components/AdminDashboard';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [view, setView] = useState<AppView>('home');
  const [recentCoupons, setRecentCoupons] = useState<PublicCoupon[]>([]);

  // Admin auth token held strictly in memory (never in localStorage or sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);

  const t = getCopy(lang);

  const handleNavigate = (targetView: AppView, sectionId?: string) => {
    setView(targetView);
    if (targetView === 'home' && sectionId) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          if (sectionId === 'top') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          } else {
            document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
          }
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCouponCreated = (coupon: PublicCoupon) => {
    setRecentCoupons((prev) => [coupon, ...prev.filter((c) => c.code !== coupon.code)].slice(0, 6));
  };

  const handleAuthChange = (token: string | null, admin: AdminUser | null) => {
    setAdminToken(token);
    setAdminUser(admin);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F3EA] text-[#1D241E]">
      <Navbar lang={lang} view={view} onNavigate={handleNavigate} />

      <main className="flex-1">
        {view === 'home' && (
          <CustomerHome
            lang={lang}
            onLangChange={setLang}
            onNavigate={handleNavigate}
            recentCoupons={recentCoupons}
            onCouponCreated={handleCouponCreated}
          />
        )}

        {view === 'lookup' && (
          <CouponLookup lang={lang} recentCoupons={recentCoupons} />
        )}

        {view === 'admin' && (
          <AdminDashboard
            lang={lang}
            onLangChange={setLang}
            token={adminToken}
            admin={adminUser}
            onAuthChange={handleAuthChange}
          />
        )}
      </main>

      <footer className="border-t border-[#1B3B2B]/12 bg-[#EFE9DC]/55">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-12-31_at_10.43.08_PM_572bc748.jpeg"
              alt="DOSTI"
              className="h-14 w-auto object-contain mix-blend-multiply"
            />
            <p className="text-xs text-[#5A6058] mt-2">{t.footer.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#5A6058]">
            <button
              type="button"
              onClick={() => handleNavigate('home', 'register')}
              className="hover:text-[#1B3B2B] transition-colors cursor-pointer"
            >
              {t.nav.giftCup}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('lookup')}
              className="hover:text-[#1B3B2B] transition-colors cursor-pointer"
            >
              {t.nav.myCoupon}
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('admin')}
              className="hover:text-[#1B3B2B] transition-colors cursor-pointer"
            >
              {t.nav.admin}
            </button>
            <span aria-hidden="true">·</span>
            <span>© {new Date().getFullYear()} {t.footer.rights}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
