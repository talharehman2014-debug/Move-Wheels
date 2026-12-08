import { useState } from 'react';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  ShieldCheck,
  Store,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AppPage } from '../types/marketplace';
import { useMarketplace } from '../contexts/FirebaseContext';
import { formatPKR } from '../utils/formatters';

interface HeaderProps {
  currentPage: AppPage;
  onNavigate: (page: AppPage) => void;
  compareCount: number;
}

export function Header({ currentPage, onNavigate, compareCount }: HeaderProps) {
  const {
    user,
    userProfile,
    isAdmin,
    isDealer,
    setAuthModalOpen,
    setAuthModalMode,
    setLoginIntent,
    signOut,
    authLoading,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useMarketplace();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const sortedNotifications = [...notifications].sort((a, b) => {
    const aMs = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const bMs = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return bMs - aMs;
  });

  const navItems: { label: string; page: AppPage }[] = [
    { label: 'Buy Cars', page: 'buy' },
    { label: 'Sell Cars', page: 'sell' },
    { label: 'New Cars', page: 'new-cars' },
    { label: compareCount > 0 ? `Compare (${compareCount})` : 'Compare', page: 'compare' },
    { label: 'News & Reviews', page: 'news' },
    { label: 'Dealers', page: 'dealers' },
  ];

  const handleNav = (page: AppPage) => {
    setMobileOpen(false);
    setAccountMenuOpen(false);
    setNotificationsOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EA580C] rounded-lg"
          aria-label="Move Wheels Home"
        >
          <BrandLogo />
        </button>

        {/* Zone 2: Single-line Primary Navigation */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const active =
              currentPage === item.page ||
              (item.page === 'buy' && currentPage === 'details') ||
              (item.page === 'new-cars' && currentPage === 'new-car-details') ||
              (item.page === 'news' && currentPage === 'article-details');
            return (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0B192C] font-semibold'
                    : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-[#EA580C] rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Auth & Primary CTA */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          {!user ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setLoginIntent('dealer');
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
                disabled={authLoading}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-[#0B192C] hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Store className="w-3.5 h-3.5 text-[#EA580C]" />
                Dealer Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginIntent('user');
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
                disabled={authLoading}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-[#0B192C] hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <User className="w-4 h-4 text-slate-600" />
                {authLoading ? 'Signing in...' : 'Login / Register'}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setNotificationsOpen((o) => !o);
                  }}
                  aria-label="Notifications"
                  className="relative p-2 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-slate-700 cursor-pointer"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EA580C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notificationsOpen && (
                  <div
                    className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-lg py-2 z-50"
                    onMouseLeave={() => setNotificationsOpen(false)}
                  >
                    <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#0B192C]">
                        Notifications ({unreadCount} unread)
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => markAllNotificationsRead()}
                          className="text-[11px] font-medium text-[#EA580C] hover:text-[#C2410C] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {sortedNotifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-slate-500">
                          No notifications yet. Activity on your ads, inquiries, and support tickets appears here.
                        </div>
                      ) : (
                        sortedNotifications.slice(0, 12).map((notif) => (
                          <button
                            key={notif.id}
                            type="button"
                            onClick={async () => {
                              if (!notif.read) await markNotificationRead(notif.id);
                              if (notif.linkPage) {
                                handleNav(notif.linkPage as AppPage);
                              } else {
                                setNotificationsOpen(false);
                              }
                            }}
                            className={`w-full px-4 py-2.5 text-left hover:bg-slate-50 transition-colors cursor-pointer ${
                              notif.read ? 'bg-white' : 'bg-orange-50/40'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#0B192C] truncate">
                                {notif.title}
                              </span>
                              {!notif.read && (
                                <span className="w-2 h-2 rounded-full bg-[#EA580C] shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
                              {notif.message}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotificationsOpen(false);
                    setAccountMenuOpen((o) => !o);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-slate-300 bg-white text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={userProfile?.displayName || 'Account'}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-full bg-[#0B192C] text-white text-xs font-semibold flex items-center justify-center">
                    {(userProfile?.displayName || user.email || 'U')[0].toUpperCase()}
                  </span>
                )}
                <span className="max-w-[120px] truncate">
                  {userProfile?.displayName || user.displayName || 'Account'}
                </span>
                <ChevronDown className="w-4 h-4 text-slate-500" />
              </button>

              {accountMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50"
                  onMouseLeave={() => setAccountMenuOpen(false)}
                >
                  <div className="px-4 py-2.5 border-b border-slate-100 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {userProfile?.displayName || user.displayName}
                      </p>
                      <span className="text-[10px] font-bold uppercase text-[#EA580C] shrink-0">
                        {isAdmin ? 'Admin' : isDealer ? 'Dealer' : 'User'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {user.username ? `@${user.username}` : user.email}
                    </p>
                    <p className="text-[11px] font-mono text-slate-700 flex items-center gap-1 pt-0.5 tabular-nums">
                      <Wallet className="w-3 h-3 text-[#EA580C]" />
                      Balance: {formatPKR(userProfile?.walletBalancePkr || 0)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleNav('dashboard')}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LayoutDashboard className="w-4 h-4 text-slate-500" />
                    My Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNav('dealer-portal')}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                  >
                    <Store className="w-4 h-4 text-slate-500" />
                    {isDealer ? 'Dealer Portal' : 'Become a Dealer'}
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => handleNav('admin')}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#EA580C]" />
                      Admin Dashboard
                    </button>
                  )}
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        signOut();
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => handleNav('sell')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Post an Ad
          </button>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => handleNav('sell')}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#EA580C] text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Post Ad
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="p-2.5 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.page}
              type="button"
              onClick={() => handleNav(item.page)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium flex items-center justify-between cursor-pointer ${
                currentPage === item.page
                  ? 'bg-orange-50 text-[#EA580C] font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{item.label}</span>
            </button>
          ))}

          <div className="pt-3 mt-3 border-t border-slate-100 space-y-1">
            {!user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setLoginIntent('user');
                  setAuthModalMode('login');
                  setAuthModalOpen(true);
                }}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0B192C] text-white text-sm font-semibold text-center cursor-pointer"
              >
                Login / Register (User, Dealer, Admin)
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('dashboard')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  My Account Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => handleNav('dealer-portal')}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Dealer Portal
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => handleNav('admin')}
                    className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#EA580C] hover:bg-orange-50 cursor-pointer"
                  >
                    Admin Dashboard
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
