export type Language = 'en' | 'bn';

export type GiftType = 'tea' | 'coffee';

export type CouponStatus = 'active' | 'redeemed' | 'expired' | 'cancelled';

export type AdminRole = 'super_admin' | 'staff';

export interface PublicCoupon {
  id: number;
  code: string;
  customerName: string;
  customerPhoneMasked: string;
  friendName: string;
  friendPhoneMasked: string;
  giftType: GiftType;
  status: CouponStatus;
  createdAt: string;
  expiresAt: string;
  redeemedAt: string | null;
  cancelledAt: string | null;
  cancelledReason: string | null;
  qrDataUrl?: string;
}

export interface AdminCoupon {
  id: number;
  code: string;
  customerId: number;
  customerName: string;
  customerPhone: string;
  friendId: number;
  friendName: string;
  friendPhone: string;
  giftType: GiftType;
  status: CouponStatus;
  createdAt: string;
  expiresAt: string;
  redeemedAt: string | null;
  redeemedByAdminId: number | null;
  redeemedByUsername: string | null;
  cancelledAt: string | null;
  cancelledReason: string | null;
}

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: AdminRole;
  createdAt: string;
}

export interface HourlyRedemptionPoint {
  hour: number;
  label: string;
  tea: number;
  coffee: number;
  total: number;
}

export interface DailyGiftRedemptionPoint {
  date: string;
  label: string;
  tea: number;
  coffee: number;
  total: number;
}

export interface WeeklyRedemptionPoint {
  weekStart: string;
  label: string;
  tea: number;
  coffee: number;
  total: number;
}

export interface GiftTypeBreakdown {
  teaIssued: number;
  coffeeIssued: number;
  teaRedeemed: number;
  coffeeRedeemed: number;
}

export interface DashboardStats {
  totalCoupons: number;
  activeCoupons: number;
  redeemedCoupons: number;
  expiredCoupons: number;
  cancelledCoupons: number;
  totalCustomers: number;
  totalTeaGifts: number;
  totalCoffeeGifts: number;
  expiringSoonCoupons: number;
  dailyReport: Array<{ date: string; issued: number; redeemed: number }>;
  monthlyReport: Array<{ month: string; issued: number; redeemed: number }>;
  hourlyRedemptions: HourlyRedemptionPoint[];
  hourlyTodayRedemptions: HourlyRedemptionPoint[];
  last7DaysRedemptions: DailyGiftRedemptionPoint[];
  weeklyRedemptions: WeeklyRedemptionPoint[];
  giftBreakdown: GiftTypeBreakdown;
}

export interface RedemptionRecord {
  id: number;
  couponId: number;
  couponCode: string;
  adminId: number;
  adminUsername: string;
  giftType: GiftType;
  customerName: string;
  friendName: string;
  redeemedAt: string;
  notes: string | null;
}

export interface CustomerRecord {
  id: number;
  name: string;
  phone: string;
  totalPurchases: number;
  createdAt: string;
  lastCouponAt: string | null;
}

export interface Testimonial {
  id: number;
  customerName: string;
  favoriteDrink: GiftType;
  rating: number;
  message: string;
  createdAt: string;
}

export type AppView = 'home' | 'lookup' | 'admin';
