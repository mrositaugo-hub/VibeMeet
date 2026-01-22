
export enum View {
  FEED = 'home',
  VIBES = 'vibes',
  COMMITTEES = 'committees',
  VIDEOS = 'videos',
  MARKET = 'store',
  GAMING = 'gaming',
  CRUSH = 'crush',
  PROFILE = 'profile',
  MESSAGES = 'messages',
  SEARCH = 'search',
  LIVE = 'live',
  SHORTS = 'shorts',
  MENU = 'menu',
  PEOPLE = 'people',
  SETTINGS = 'settings',
  CREATOR_DASHBOARD = 'creator_dashboard',
  WALLET = 'wallet',
  // New Views
  SAVED = 'saved',
  EVENTS = 'events',
  MEMORIES = 'memories',
  FAVORITES = 'favorites',
  HELP = 'help'
}

export type PostCategory = 
  | 'Comedy' 
  | 'Spoken word' 
  | 'Short story' 
  | 'Education' 
  | 'Religion' 
  | 'Music' 
  | 'Relationship' 
  | 'Tech and Science' 
  | 'Business' 
  | 'Fitness and Health' 
  | 'Other';

export interface User {
  id: string;
  name: string;
  email?: string; // Added for recovery
  avatar: string;
  handle: string;
  bio?: string;
  color?: string;
  vibes?: string[];
  banner?: string;
  phone?: string;
  dob?: string;
  location?: string;
  previousLocation?: string;
  joinedAt?: string;
  nationality?: string;
  stateOfOrigin?: string;
  lga?: string;
  occupation?: string;
  academicLevel?: string;
  maritalStatus?: string;
  isActiveStatusEnabled?: boolean;
  themeMode?: 'static' | 'dynamic';
  isCreator?: boolean;
  
  // Wallet Fields
  points?: number;
  walletBalance?: number; // In USD
  walletPin?: string; // 4 Digit
  walletPassword?: string;
  referralCode?: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  timestamp: string;
  createdAt: number; 
  likes: number;
  comments: number;
  type: 'text' | 'image' | 'video' | 'short' | 'audio' | 'file';
  category?: PostCategory;
  image?: string;
  video?: string;
  fileUrl?: string;
  fileName?: string;
  fileSize?: string;
  mimeType?: string;
  location?: string;
  isLiked?: boolean;
  isSaved?: boolean; // Added for Saved feature
  shares?: number;
  isDuet?: boolean;
  duetSourceId?: string;
  duetSourceVideo?: string;
  commentsList?: Comment[];
}

export interface Comment {
    id: string;
    userId: string;
    userName: string;
    userAvatar: string;
    text: string;
    timestamp: string;
}

export interface WalletTransaction {
  id: string;
  type: 'earning' | 'withdrawal' | 'referral' | 'purchase' | 'game_win'; // Added purchase/game types
  amount: number; // in USD
  points: number;
  description: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'failed';
  currency?: string;
}

export interface MarketItem {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  sellerPhone: string;
  title: string;
  price: number;
  currency: string;
  description: string;
  location: string;
  images: string[];
  category: string;
  timestamp: string;
  verificationId?: string; 
  isSold?: boolean; // Added sold status
}

export interface CommitteeMember {
  userId: string;
  name: string;
  avatar: string;
  role: string;
  joinedAt: string;
  nationality?: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  id: string;
  creatorId: string;
  creatorName: string;
  creatorAvatar: string;
  question: string;
  options: PollOption[];
  timestamp: string;
  votedUserIds: string[];
  isActive: boolean;
}

export interface Message {
  id: string;
  senderId: string;
  content: string;
  timestamp: string;
  createdAt?: number;
  type: 'text' | 'voice_note' | 'video_note' | 'image' | 'file';
  replyToId?: string;
  isDeleted?: boolean;
  isEdited?: boolean;
  fileName?: string; // New
  fileSize?: string; // New
  senderName?: string; // Helpful for committee chat
  senderAvatar?: string; // Helpful for committee chat
  senderRole?: string; // For premium features
}

export interface Committee {
  id: string;
  name: string;
  description: string;
  image?: string;
  creatorId: string;
  members: CommitteeMember[];
  roles: string[];
  rules: string;
  inviteLink: string;
  posts?: Post[]; // Legacy posts if needed, or can be removed if replacing fully
  chatMessages?: Message[]; // New Chat Flow
  polls?: Poll[]; 
  activeMeeting?: boolean; // Live Zoom-like meeting status
}

export interface RelationshipRequest {
  id: string;
  fromId: string;
  toId: string;
  fromName: string;
  fromAvatar: string;
  type: 'friend' | 'crush';
  status: 'pending' | 'accepted' | 'rejected';
}

export interface CrushRecord {
  id: string;
  name: string;
  avatar: string;
  type: 'crush' | 'match';
}

export interface ChatSession {
  id: string;
  participantId: string;
  participantName: string;
  participantAvatar: string;
  lastMessage: string;
  lastTime: string;
  unread: number;
  isOnline?: boolean;
}

export interface AppNotification {
  id: string;
  type: 'message' | 'friend_req' | 'crush_req' | 'system' | 'ping' | 'unfriend' | 'duet' | 'wallet';
  content: string;
  avatar?: string;
  timestamp: string;
  relatedId?: string;
  isRead: boolean;
}

export interface Story {
    id: string;
    userId: string;
    userName: string;
    userAvatar: string;
    mediaUrl: string;
    type: 'image' | 'video';
    timestamp: string;
    viewed: boolean;
}

export interface LiveEvent {
    id: string;
    title: string;
    hostName: string;
    scheduledFor: string;
}
