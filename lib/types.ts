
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
  lastNotificationReadTimestamp?: Timestamp;
  tenantId?: string; // Multi-tenancy support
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
  tenantId?: string; // Multi-tenancy support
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
  tenantId?: string; // Multi-tenancy support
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
  tenantId?: string; // Multi-tenancy support
};

export type Winning = {
  id: string;
  uid: string;
  contestId: string;
  contestName?: string;
  amount: number;
  position: '1st' | '2nd' | '3rd' | string | number;
  declaredAt: Timestamp;
  tenantId?: string; // Multi-tenancy support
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
    tenantId?: string; // Multi-tenancy support
};

export type WalletTopupRequest = {
    id: string;
    uid: string;
    userName: string;
    userPhone?: string;
    amount: number;
    status: 'pending' | 'success' | 'failed';
    requestedAt: Timestamp;
    cf_order_id: string;
    tenantId?: string; // Multi-tenancy support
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
    tenantId?: string; // Multi-tenancy support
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
    tenantId?: string; // Multi-tenancy support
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
    tenantId?: string; // Multi-tenancy support
};

export type AdminRole = 'owner' | 'semi_admin';

export type Admin = {
  uid: string;
  email: string;
  role: AdminRole;
  tenantId?: string; // Multi-tenancy support
};

export type Banner = {
  id: string;
  mediaType: 'image' | 'video' | 'youtube';
  mediaUrl: string;
  linkUrl?: string;
  isActive: boolean;
  order: number;
  createdAt: Timestamp;
  tenantId?: string; // Multi-tenancy support
};

export type SiteAnnouncement = {
  id: string;
  message: string;
  isActive: boolean;
  priority: 'normal' | 'important';
  createdAt: Timestamp;
  tenantId?: string; // Multi-tenancy support
};

export type UserNotification = {
    id: string;
    title: string;
    message: string;
    createdAt: Timestamp;
    tenantId?: string; // Multi-tenancy support
}

export type FAQ = {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
  createdAt: Timestamp;
  tenantId?: string; // Multi-tenancy support
};

export type OverallLeaderboardEntry = {
  id: string;
  rank: number;
  playerName: string;
  kills: number;
  score: number;
  uid?: string;
  avatarUrl?: string;
  tenantId?: string; // Multi-tenancy support
};

export type StockAvatar = {
    id: string;
    mediaUrl: string;
    isActive: boolean;
    order: number;
    createdAt: Timestamp;
    tenantId?: string; // Multi-tenancy support
}

export type StockPoster = {
    id: string;
    name?: string;
    mediaUrl: string;
    isActive: boolean;
    order: number;
    createdAt: Timestamp;
    tenantId?: string; // Multi-tenancy support
}

export type StockRule = {
    id: string;
    text: string;
    isActive: boolean;
    category?: string;
    createdAt: Timestamp;
    tenantId?: string; // Multi-tenancy support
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
    tenantId?: string; // Multi-tenancy support
};

export type SplashSettings = {
    videoUrl?: string;
    isActive: boolean;
    tenantId?: string; // Multi-tenancy support
};

export type HUDSettings = {
    isBattleAlertEnabled: boolean;
    tenantId?: string; // Multi-tenancy support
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
    tenantId?: string; // Multi-tenancy support
};
