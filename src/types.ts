export type PortalRole = 'customer' | 'worker' | 'admin';

export type CustomerScreen = 'home' | 'craftsman' | 'tracking' | 'orders' | 'chat' | 'profile';
export type WorkerScreen = 'dashboard' | 'requests' | 'wallet' | 'onboarding';
export type AdminSection = 'overview' | 'workers' | 'orders' | 'cities' | 'commissions' | 'disputes';

export type WorkerApprovalStatus = 'approved' | 'pending' | 'suspended';

export type OrderStatus = 'pending_acceptance' | 'accepted' | 'on_the_way' | 'in_progress' | 'completed' | 'disputed' | 'cancelled';

export interface CraftsmanService {
  id: string;
  title: string;
  priceLabel: string;
  priceValue: number | null;
}

export interface PortfolioWork {
  id: string;
  title: string;
  district: string;
  imageUrl: string;
  photoCount: number;
}

export interface CraftsmanReview {
  id: string;
  customerName: string;
  cityDistrict: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Craftsman {
  id: string;
  initials: string;
  name: string;
  craftCategory: string;
  craftTitle: string;
  city: string;
  district: string;
  experienceYears: number;
  rating: number;
  reviewCount: number;
  completedCount: number;
  startingPrice: number;
  phone: string;
  avatarTone: 'primary' | 'secondary' | 'primary-container' | 'secondary-container';
  status: WorkerApprovalStatus;
  available: boolean;
  idVerified: boolean;
  portfolioCount: number;
  specialties: string[];
  featuredImageUrl: string;
  portfolioWorks: PortfolioWork[];
  services: CraftsmanService[];
  reviews: CraftsmanReview[];
}

export interface ChatMessage {
  id: string;
  sender: 'customer' | 'worker';
  text: string;
  time: string;
}

export interface ServiceOrder {
  id: string;
  customerName: string;
  city: string;
  district: string;
  craftsmanId: string;
  craftsmanName: string;
  craftTitle: string;
  serviceTitle: string;
  notes: string;
  timing: 'فوري' | 'موعد لاحق' | 'اليوم';
  distanceKm?: string;
  amount: number;
  commission: number;
  status: OrderStatus;
  createdAt: string;
  ratingGiven?: number;
  messages: ChatMessage[];
}

export interface DisputeItem {
  id: string;
  type: 'dispute' | 'receipt';
  title: string;
  description: string;
  orderId?: string;
  workerId?: string;
  amount?: number;
  status: 'open' | 'resolved';
  createdAt: string;
}

export interface CommissionReceipt {
  id: string;
  workerId: string;
  workerName: string;
  channel: string;
  reference: string;
  amount: number;
  status: 'pending' | 'verified';
  createdAt: string;
}

export interface AppNotification {
  id: string;
  target: 'all' | 'customer' | 'worker';
  title: string;
  body: string;
  time: string;
  read: boolean;
}
