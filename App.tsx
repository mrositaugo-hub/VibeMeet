
import React, { useState, useEffect, useCallback } from 'react';
import { View, User, Post, RelationshipRequest, CrushRecord, Committee, ChatSession, AppNotification, Message, Story, Comment, PostCategory, WalletTransaction, MarketItem } from './types';
import Header from './components/Header';
import LeftSidebar from './components/LeftSidebar';
import RightSidebar from './components/RightSidebar';
import Feed from './components/Feed';
import CommitteeHub from './components/CommitteeHub';
import SociaCrush from './components/SociaCrush';
import UserProfile from './components/UserProfile';
import Messages from './components/Messages';
import BottomNav from './components/BottomNav';
import LiveExperience from './components/LiveExperience';
import AuthScreen from './components/AuthScreen';
import Settings from './components/Settings';
import Wallet from './components/Wallet';
import Marketplace from './components/Marketplace';
import ShortsFeed from './components/ShortsFeed';
import CreatorDashboard from './components/CreatorDashboard';
import GamingHub from './components/GamingHub';
import GlobalSearch from './components/GlobalSearch';
import DuetStudio from './components/DuetStudio';
import { supabase } from './lib/supabase';

const App: React.FC = () => {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  
  const [activeView, setActiveView] = useState<View>(View.FEED);
  const [lastView, setLastView] = useState<View>(View.FEED);
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [committees, setCommittees] = useState<Committee[]>([]); 
  
  const [friends, setFriends] = useState<string[]>([]); 
  const [crushes, setCrushes] = useState<CrushRecord[]>([]); 
  const [incomingRequests, setIncomingRequests] = useState<RelationshipRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<Record<string, 'friend' | 'crush'>>({});
  
  const [viewingProfile, setViewingProfile] = useState<User | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [activeDuetSource, setActiveDuetSource] = useState<Post | null>(null);

  const [showPremiumModal, setShowPremiumModal] = useState(false);

  // --- Dynamic Theme Logic ---
  useEffect(() => {
    if (!currentUser) {
      document.documentElement.style.setProperty('--accent', '#38bdf8');
      return;
    }

    let activeColor = currentUser.color || '#38bdf8';

    if (currentUser.themeMode === 'dynamic') {
      switch (activeView) {
        case View.CRUSH: activeColor = '#ec4899'; break; 
        case View.COMMITTEES: activeColor = '#8b5cf6'; break;
        case View.MARKET: activeColor = '#10b981'; break;
        case View.VIDEOS: 
        case View.SHORTS: activeColor = '#f43f5e'; break;
        case View.GAMING: activeColor = '#f59e0b'; break;
        case View.WALLET: activeColor = '#10b981'; break;
        case View.VIBES: activeColor = '#f97316'; break;
        case View.MESSAGES: activeColor = '#a78bfa'; break;
        case View.CREATOR_DASHBOARD: activeColor = '#fbbf24'; break;
        default: activeColor = currentUser.color || '#38bdf8';
      }
    }

    document.documentElement.style.setProperty('--accent', activeColor);
  }, [activeView, currentUser?.themeMode, currentUser?.color]);

  const mapDbUserToAppUser = useCallback((u: any): User => ({
    id: u.id,
    name: u.name || 'User',
    handle: u.handle || `@user_${u.id.substring(0, 5)}`,
    avatar: u.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.id}`,
    bio: u.bio,
    points: u.points || 0,
    walletBalance: u.wallet_balance || 0,
    themeMode: u.theme_mode || 'static',
    color: u.color || '#38bdf8',
    isActiveStatusEnabled: u.is_active_status_enabled !== false,
    vibes: u.vibes || [],
    maritalStatus: u.marital_status,
    nationality: u.nationality,
    dob: u.dob,
    occupation: u.occupation,
    academicLevel: u.academic_level,
    joinedAt: u.created_at ? new Date(u.created_at).toLocaleDateString() : undefined
  }), []);

  const fetchDeepData = useCallback(async () => {
    try {
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select('*');
      
      if (usersError) throw usersError;
      const validUsers = (usersData || []).map(mapDbUserToAppUser);
      setAllUsers(validUsers);

      const { data: postsData } = await supabase.from('posts').select('*').order('created_at', { ascending: false });
      if (postsData) {
          const mappedPosts: Post[] = postsData.map((p: any) => {
              const author = validUsers.find(u => u.id === p.user_id);
              return {
                  id: p.id,
                  userId: p.user_id,
                  userName: author?.name || 'Unknown',
                  userAvatar: author?.avatar || '',
                  content: p.content,
                  image: p.image_url,
                  video: p.video_url,
                  type: p.type as any,
                  likes: p.likes || 0,
                  comments: 0,
                  shares: 0,
                  timestamp: new Date(p.created_at).toLocaleDateString(),
                  createdAt: new Date(p.created_at).getTime(),
                  category: p.category
              };
          });
          setPosts(mappedPosts);
      }

      const { data: commData } = await supabase.from('committees').select('*');
      if (commData) {
          setCommittees(commData.map((c: any) => ({
              ...c,
              members: c.members || [],
              roles: c.roles || ["Chairman", "Secretary", "Treasurer", "Member"],
              rules: c.rules || '',
              inviteLink: c.invite_link || ''
          })));
      }
    } catch (e: any) { console.error("Data error:", e.message); }
  }, [mapDbUserToAppUser]);

  const fetchRelationships = useCallback(async () => {
    if (!currentUser) return;
    try {
      const { data: relData, error } = await supabase
          .from('relationships')
          .select('*')
          .or(`from_id.eq.${currentUser.id},to_id.eq.${currentUser.id}`);

      if (error) throw error;

      const myFriends: string[] = [];
      const myCrushes: CrushRecord[] = [];
      const incoming: RelationshipRequest[] = [];
      const sent: Record<string, 'friend' | 'crush'> = {};

      relData?.forEach((rel: any) => {
          const isSender = rel.from_id === currentUser.id;
          const partnerId = isSender ? rel.to_id : rel.from_id;
          const partner = allUsers.find(u => u.id === partnerId);
          const partnerName = partner?.name || 'Unknown';

          if (rel.type === 'friend' && rel.status === 'accepted') myFriends.push(partnerName);
          if (!isSender && rel.status === 'pending') {
              incoming.push({
                  id: rel.id, fromId: rel.from_id, toId: rel.to_id, 
                  fromName: partnerName, fromAvatar: partner?.avatar || '', 
                  type: rel.type, status: 'pending'
              });
          }
          if (isSender && rel.status === 'pending') {
              sent[partnerName] = rel.type;
              if (rel.type === 'crush') myCrushes.push({ id: rel.to_id, name: partnerName, avatar: partner?.avatar || '', type: 'crush' });
          }
          if (rel.type === 'crush' && rel.status === 'accepted') {
              myCrushes.push({ id: partnerId, name: partnerName, avatar: partner?.avatar || '', type: 'match' });
          }
      });

      setFriends(myFriends);
      setIncomingRequests(incoming);
      setSentRequests(sent);
      setCrushes(myCrushes);
    } catch (e) { console.warn("Sync error:", e); }
  }, [currentUser, allUsers]);

  useEffect(() => {
    const checkSession = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (session?.user) {
                const { data: userData } = await supabase.from('users').select('*').eq('id', session.user.id).maybeSingle();
                if (userData) {
                    setCurrentUser(mapDbUserToAppUser(userData));
                    fetchDeepData();
                }
            }
        } finally { setIsAuthChecking(false); }
    };
    checkSession();
  }, [fetchDeepData, mapDbUserToAppUser]);

  useEffect(() => {
    if (currentUser && allUsers.length > 0) {
      fetchRelationships();
      const relChannel = supabase.channel('realtime_relationships').on('postgres_changes', { event: '*', schema: 'public', table: 'relationships' }, () => fetchRelationships()).subscribe();
      return () => { supabase.removeChannel(relChannel); };
    }
  }, [currentUser, allUsers, fetchRelationships]);

  const handleNavigate = (view: View) => {
    if (view === View.LIVE) setLastView(activeView);
    if (view !== View.PROFILE) setViewingProfile(null);
    setActiveView(view);
    setShowMobileSidebar(false);
    const main = document.getElementById('main-content');
    if (main) main.scrollTop = 0;
  };

  const handleUserClick = (userId: string) => {
    const targetUser = allUsers.find(u => u.id === userId);
    if (targetUser) {
      setViewingProfile(targetUser);
      setActiveView(View.PROFILE);
      setShowMobileSidebar(false);
    }
  };

  const handleUserUpdate = async (updatedUser: User) => {
    setCurrentUser(updatedUser);
    setAllUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u));
    
    // Prepare for DB - mapping camelCase back to snake_case if necessary for specific fields
    const dbUpdate = {
      name: updatedUser.name,
      handle: updatedUser.handle,
      bio: updatedUser.bio,
      avatar: updatedUser.avatar,
      banner: updatedUser.banner,
      color: updatedUser.color,
      theme_mode: updatedUser.themeMode,
      marital_status: updatedUser.maritalStatus,
      nationality: updatedUser.nationality,
      dob: updatedUser.dob,
      occupation: updatedUser.occupation,
      academic_level: updatedUser.academicLevel,
      vibes: updatedUser.vibes,
      location: updatedUser.location
    };

    const { error } = await supabase.from('users').update(dbUpdate).eq('id', updatedUser.id);
    if (error) console.error("Error updating user:", error);
  };

  const sendRequest = async (id: string, name: string, type: 'friend' | 'crush') => {
      if (!currentUser) return;
      await supabase.from('relationships').insert([{ from_id: currentUser.id, to_id: id, type, status: 'pending' }]);
      fetchRelationships();
  };

  if (isAuthChecking) return <div className="h-screen w-full bg-[#020617] flex items-center justify-center"><i className="fa-solid fa-circle-notch animate-spin text-accent text-3xl"></i></div>;
  if (!currentUser) return <AuthScreen onLogin={user => { setCurrentUser(user); fetchDeepData(); }} />;

  const menuSections = [
    {
      title: "Main Apps",
      items: [
        { icon: 'fa-house', label: 'Home Feed', view: View.FEED, color: 'text-sky-400' },
        { icon: 'fa-user', label: 'My Profile', view: View.PROFILE, color: 'text-indigo-400' },
        { icon: 'fa-message', label: 'Messages', view: View.MESSAGES, color: 'text-purple-400' },
      ]
    },
    {
      title: "Social",
      items: [
        { icon: 'fa-heart-pulse', label: 'Crush Center', view: View.CRUSH, color: 'text-rose-500' },
        { icon: 'fa-users-viewfinder', label: 'Tribes', view: View.COMMITTEES, color: 'text-violet-400' },
        { icon: 'fa-clapperboard', label: 'Short Videos', view: View.SHORTS, color: 'text-rose-400' },
      ]
    },
    {
      title: "Money & Tools",
      items: [
        { icon: 'fa-wallet', label: 'Money Wallet', view: View.WALLET, color: 'text-emerald-500' },
        { icon: 'fa-bag-shopping', label: 'Market', view: View.MARKET, color: 'text-teal-400' },
        { icon: 'fa-gear', label: 'Settings', view: View.SETTINGS, color: 'text-gray-400' },
      ]
    }
  ];

  return (
    <div className="grid grid-rows-[auto_1fr_auto] h-screen w-full text-slate-100 overflow-hidden bg-[radial-gradient(circle_at_top_left,#0f172a_0%,#020617_100%)]">
      {activeView === View.LIVE && <LiveExperience currentUser={currentUser} onClose={() => setActiveView(lastView)} onSaveLive={() => {}} />}
      
      {/* Mobile Sidebar */}
      <div className={`fixed inset-0 z-[5000] lg:hidden transition-all duration-300 ${showMobileSidebar ? 'visible opacity-100' : 'invisible opacity-0 pointer-events-none'}`}>
         <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setShowMobileSidebar(false)}></div>
         <div className={`absolute left-0 top-0 bottom-0 w-[300px] bg-[#0f172a] border-r border-white/10 p-6 overflow-y-auto custom-scroll transition-transform duration-300 ${showMobileSidebar ? 'translate-x-0' : '-translate-x-full'}`}>
            <div className="flex justify-between items-center mb-8">
               <h3 className="font-black text-xl text-white uppercase italic">Menu</h3>
               <button onClick={() => setShowMobileSidebar(false)} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-gray-400"><i className="fa-solid fa-xmark"></i></button>
            </div>
            <LeftSidebar 
              friends={friends} crushes={crushes} activeView={activeView} 
              onViewChange={handleNavigate} onFriendClick={name => { const u = allUsers.find(x => x.name === name); if(u) handleUserClick(u.id); }}
              onCrushClick={handleUserClick} onUpgrade={() => setShowPremiumModal(true)} onLogout={async () => { await supabase.auth.signOut(); setCurrentUser(null); }}
            />
         </div>
      </div>

      <Header 
        user={currentUser} activeView={activeView} onNavigate={handleNavigate} 
        searchTerm={searchQuery} onSearch={setSearchQuery} notifications={notifications} 
        onNotificationClick={() => {}} onClearNotifications={() => setNotifications([])}
        onToggleSidebar={() => setShowMobileSidebar(true)}
      />

      <div className="flex w-full max-w-[1500px] mx-auto overflow-hidden px-4">
        <aside className="w-[280px] hidden lg:block overflow-y-auto custom-scroll no-scrollbar p-4">
          <LeftSidebar 
            friends={friends} crushes={crushes} activeView={activeView} 
            onViewChange={handleNavigate} onFriendClick={name => { const u = allUsers.find(x => x.name === name); if(u) handleUserClick(u.id); }}
            onCrushClick={handleUserClick} onUpgrade={() => setShowPremiumModal(true)} onLogout={async () => { await supabase.auth.signOut(); setCurrentUser(null); }}
          />
        </aside>

        <main id="main-content" className="flex-1 overflow-y-auto custom-scroll no-scrollbar p-0 sm:p-4 pb-32">
          <div className="max-w-2xl mx-auto w-full">
            {activeView === View.FEED && <Feed posts={posts} currentUser={currentUser} friends={friends} allUsers={allUsers} committees={committees} onUserClick={handleUserClick} onAddPost={() => fetchDeepData()} onSendCrush={(id, name) => sendRequest(id, name, 'crush')} />}
            {activeView === View.PROFILE && <UserProfile user={viewingProfile || currentUser} isOwnProfile={!viewingProfile || viewingProfile.id === currentUser.id} onUpdate={handleUserUpdate} friends={friends} crushes={crushes} onSendRequestToUser={sendRequest} />}
            {activeView === View.COMMITTEES && <CommitteeHub committees={committees} onAddCommittee={() => fetchDeepData()} onUpdateCommittee={() => fetchDeepData()} onSendNotification={() => {}} currentUserId={currentUser.id} allUsers={allUsers} />}
            {activeView === View.CRUSH && <SociaCrush currentUser={currentUser} crushes={crushes} onSendCrush={(id, name) => sendRequest(id, name, 'crush')} suggestions={allUsers.filter(u => u.id !== currentUser.id)} />}
            {activeView === View.MESSAGES && <Messages currentUser={currentUser} friends={friends} chats={chats} setChats={setChats} messages={messages} onUpdateMessages={setMessages} blockedUsers={[]} onBlockUser={() => {}} />}
            {activeView === View.WALLET && <Wallet user={currentUser} transactions={[]} onUpdateUser={handleUserUpdate} onAddTransaction={() => {}} onBack={() => setActiveView(View.MENU)} />}
            {activeView === View.MARKET && <Marketplace items={[]} currentUser={currentUser} onAddItem={() => {}} onUpdateItem={() => {}} onMessageSeller={() => {}} onUpdateUser={handleUserUpdate} onAddTransaction={() => {}} />}
            {activeView === View.SHORTS && <ShortsFeed shorts={posts} currentUser={currentUser} onLike={() => {}} onComment={() => {}} onShare={() => {}} onAddShort={() => {}} onDeleteShort={() => {}} onUserClick={handleUserClick} />}
            {activeView === View.GAMING && <GamingHub currentUser={currentUser} onUpdateUser={handleUserUpdate} onAddTransaction={() => {}} />}
            {activeView === View.SETTINGS && <Settings user={currentUser} allUsers={allUsers} blockedUsers={[]} onUpdateUser={handleUserUpdate} onUnblockUser={() => {}} onNavigate={handleNavigate} onBack={() => setActiveView(View.MENU)} />}
            
            {activeView === View.MENU && (
                <div className="animate-in fade-in slide-in-from-bottom-6 duration-500 py-6">
                   <div className="mb-10 px-4">
                       <h2 className="text-4xl font-black text-white tracking-tighter uppercase italic leading-none">Menu <span className="text-accent underline decoration-white/10 decoration-4 underline-offset-8">Portal</span></h2>
                       <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] mt-3">Access all features</p>
                   </div>
                   <div className="space-y-12">
                     {menuSections.map((section, idx) => (
                       <div key={idx} className="space-y-4">
                         <h3 className="px-6 text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] flex items-center gap-4">
                           {section.title} <span className="h-px bg-white/5 flex-1"></span>
                         </h3>
                         <div className="grid grid-cols-2 md:grid-cols-3 gap-4 px-2">
                           {section.items.map((item, i) => (
                             <div 
                               key={i} onClick={() => handleNavigate(item.view)} 
                               className="glass-panel p-6 rounded-[32px] flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-white/5 border border-white/5 shadow-xl transition-all hover:scale-[1.03] active:scale-95 group"
                             >
                                <div className={`w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-2xl ${item.color} group-hover:scale-110 transition-transform`}>
                                   <i className={`fa-solid ${item.icon}`}></i>
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-center">{item.label}</span>
                             </div>
                           ))}
                         </div>
                       </div>
                     ))}
                     <button onClick={async () => { await supabase.auth.signOut(); setCurrentUser(null); }} className="w-full mt-8 p-6 glass-panel rounded-3xl text-rose-500 font-black uppercase text-xs tracking-widest hover:bg-rose-500/10 transition-all border border-rose-500/10">Logout</button>
                   </div>
                </div>
            )}
          </div>
        </main>

        <aside className="w-[300px] hidden xl:block overflow-y-auto custom-scroll no-scrollbar p-4">
          <RightSidebar suggestions={allUsers.filter(u => u.id !== currentUser.id && !friends.includes(u.name))} friends={friends} sentRequests={sentRequests} incomingRequests={incomingRequests} onSendRequest={sendRequest} onCancelRequest={() => {}} onAcceptRequest={() => {}} onRejectRequest={() => {}} onUserClick={handleUserClick} />
        </aside>
      </div>

      <BottomNav onNavigate={handleNavigate} activeView={activeView} />
    </div>
  );
};

export default App;
