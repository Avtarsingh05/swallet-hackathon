
import type { User as FirebaseUser } from 'firebase/auth';
import type { Timestamp } from 'firebase/firestore';

export type AppUser = {
  uid: string;
  displayId?: string;
  name: string;
  email: string;
  phone?: string;
  college?: string;
  city?: string;
  photoURL?: string;
  upiId?: string;
  walletBalance?: number;
  withdrawnAmount?: number;
  swalletPin?: string;
  lastNotificationReadTimestamp?: Timestamp;
};

export interface AuthContextType {
  user: FirebaseUser | null;
  appUser: AppUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

export type LeaderboardEntry = {
  rank: number;
  playerName: string;
  score: number;
  prize?: number;
};

export type Contest = {
  id: string;
  displayId?: string;
  name: string;
  type: 'BGMI' | 'Free Fire' | 'COD' | 'COC' | 'Hackathon';
  matchType: 'normal' | 'premium';
  entryFee: number;
  prize: number;
  perKillPrize?: number;
  totalSlots: number;
  slotsFilled: number;
  startTime: Timestamp;
  status: 'ongoing' | 'upcoming' | 'completed' | 'cancelled' | 'live';
  description: string;
  image: string;
  roomId?: string;
  roomPassword?: string;
  leaderboard?: LeaderboardEntry[];
  youtubeUrl?: string;
  rules?: string[];
};

export type Member = {
  playerName: string;
  playerId: string;
  kills?: number;
};

export type Team = {
  id: string;
  name: string;
  contestId: string;
  leaderUid: string;
  members: Member[];
  paymentAmount: number;
  createdAt: Timestamp;
  status: 'Pending Payment' | 'Pending Approval' | 'Registered' | 'Cancelled' | 'Rejected';
  screenshotUrl?: string;
  paymentId?: string;
};

export type Registration = {
  id: string;
  uid: string;
  contestId: string;
  paymentId: string;
  timestamp: Timestamp;
  status: 'Pending Payment' | 'Pending Approval' | 'Registered' | 'Completed' | 'Cancelled' | 'Rejected';
  teamId?: string;
  paymentMethod?: 'wallet' | 'manual';
};

export type Winning = {
  id: string;
  uid: string;
  contestId: string;
  contestName?: string;
  amount: number;
  position: '1st' | '2nd' | '3rd' | string | number;
  declaredAt: Timestamp;
};

export type WithdrawalRequest = {
    id: string;
    uid: string;
    userName: string;
    userEmail: string;
    amount: number;
    upiId: string;
    status: 'pending' | 'completed';
    requestedAt: Timestamp;
    transactionId?: string;
};

export type GatewayType = 'cashfree' | 'razorpay';

export type PaymentGatewaySettings = {
    cashfree_enabled: boolean;
    razorpay_enabled: boolean;
    default_gateway: GatewayType;
    updatedAt?: Timestamp;
    updatedBy?: string;
};

export type GatewayAnalytics = {
    gateway: GatewayType;
    totalTransactions: number;
    successCount: number;
    failCount: number;
    totalRevenue: number;
    successRate: number;
};

// Future-ready provider interface — add PhonePe, Paytm, Stripe etc. here
export type SupportedGateway = GatewayType | 'phonepe' | 'paytm' | 'stripe' | 'payu';

export type WalletTopupRequest = {
    id: string;
    uid: string;
    userName: string;
    userPhone?: string;
    amount: number;
    totalPaid?: number;
    status: 'pending' | 'success' | 'failed';
    requestedAt: Timestamp;
    cf_order_id: string;
    gateway?: GatewayType;
    rzp_order_id?: string;
    rzp_payment_id?: string;
};

export type Payment = {
    id: string;
    txnid: string;
    uid: string;
    contestId: string;
    amount: number;
    status: 'success' | 'failure';
    createdAt: Timestamp;
    payload: any;
};

export type ShopItemDetailField = 'address' | 'playerId' | 'server' | 'notes';

export type ShopItem = {
    id: string;
    name: string;
    description: string;
    price: number;
    deliveryTime?: string;
    imageUrl: string;
    isActive: boolean;
    requiredDetails?: ShopItemDetailField[];
    createdAt: Timestamp;
};

export type ShopOrderDetails = {
    address?: string;
    playerId?: string;
    server?: string;
    notes?: string;
};

export type ShopOrder = {
    id: string;
    uid: string;
    userName: string;
    userPhone: string;
    itemId: string;
    itemName: string;
    itemPrice: number;
    status: 'pending' | 'completed' | 'cancelled';
    customerDetails?: ShopOrderDetails;
    createdAt: Timestamp;
};

export type AdminRole = 'owner' | 'semi_admin';

export type Admin = {
  uid: string;
  email: string;
  role: AdminRole;
  tenantId?: string;
};

export type Banner = {
  id: string;
  mediaType: 'image' | 'video' | 'youtube';
  mediaUrl: string;
  linkUrl?: string;
  isActive: boolean;
  order: number;
  createdAt: Timestamp;
};

export type SiteAnnouncement = {
  id: string;
  message: string;
  isActive: boolean;
  priority: 'normal' | 'important';
  createdAt: Timestamp;
};

export type UserNotification = {
    id: string;
    title: string;
    message: string;
    createdAt: Timestamp;
}

export type FAQ = {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
  createdAt: Timestamp;
};

export type OverallLeaderboardEntry = {
  id: string;
  rank: number;
  playerName: string;
  kills: number;
  score: number;
  uid?: string;
  avatarUrl?: string;
};

export type StockAvatar = {
    id: string;
    mediaUrl: string;
    isActive: boolean;
    order: number;
    createdAt: Timestamp;
}

export type StockPoster = {
    id: string;
    name?: string;
    mediaUrl: string;
    isActive: boolean;
    order: number;
    createdAt: Timestamp;
}

export type StockRule = {
    id: string;
    text: string;
    isActive: boolean;
    category?: string;
    createdAt: Timestamp;
}

export type DeletionRequest = {
    id: string;
    uid: string;
    userName: string;
    userEmail: string;
    updateEmail: string;
    status: 'pending' | 'processed';
    requestedAt: Timestamp;
}

export type BrandingSettings = {
    logoUrl?: string;
    apkUrl?: string;
};

export type SplashSettings = {
    videoUrl?: string;
    isActive: boolean;
};

export type HUDSettings = {
    isBattleAlertEnabled: boolean;
    isWithdrawalEnabled: boolean;
};

export type SupportMessage = {
    id: string;
    text: string;
    sender: 'user' | 'admin' | 'bot';
    createdAt: Timestamp;
};

export type SupportThread = {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    lastMessage: string;
    status: 'open' | 'closed';
    updatedAt: Timestamp;
};
