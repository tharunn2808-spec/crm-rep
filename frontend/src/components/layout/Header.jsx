import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Search, Bell, Zap, LogOut, User as UserIcon, Shield, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Header = ({ onOpenSimulator }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  // Generate breadcrumb chain based on current path
  const getBreadcrumbs = () => {
    const path = location.pathname;
    if (path === '/dashboard') return ['Executive Dashboard · 3 active', 'Marketing Vision', 'Lead Pipeline', 'Order Pipeline'];
    if (path === '/marketing-vision') return ['Executive Dashboard', 'Marketing Vision · Active', 'Lead Pipeline'];
    if (path === '/leads') return ['Executive Dashboard', 'Marketing Vision', 'Lead Pipeline · 52 Leads'];
    if (path === '/orders') return ['Lead Pipeline', 'Order Pipeline · 32 Orders'];
    if (path === '/flow-config') return ['Executive Dashboard', 'Flow Config'];
    if (path.startsWith('/reports')) {
      const sub = path.split('/')[2] || 'orders';
      const formatted = sub.charAt(0).toUpperCase() + sub.slice(1);
      return ['Executive Dashboard', 'Reports', `${formatted} Reports`];
    }
    if (path === '/settings') return ['Executive Dashboard', 'Settings'];
    return ['Executive Dashboard'];
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-20 px-6 py-3.5 flex items-center justify-between shadow-xs">
      {/* Breadcrumb Trail */}
      <div className="flex items-center space-x-2 overflow-x-auto text-xs font-medium custom-scrollbar">
        {breadcrumbs.map((crumb, idx) => {
          const isLast = idx === breadcrumbs.length - 1;
          const isFirst = idx === 0;
          return (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="text-slate-300">›</span>}
              <div
                className={`flex items-center space-x-1.5 px-3 py-1 rounded-full whitespace-nowrap transition-all ${
                  isLast
                    ? 'bg-slate-900 text-white font-semibold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer'
                }`}
              >
                {isFirst && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
                <span>{crumb}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Action Controls */}
      <div className="flex items-center space-x-4 shrink-0">
        {/* Lead Simulator Button */}
        <button
          onClick={onOpenSimulator}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-semibold rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all shadow-xs"
          title="Simulate incoming multi-channel webhooks"
        >
          <Zap className="w-3.5 h-3.5 fill-current text-yellow-300" />
          <span className="hidden sm:inline">Simulate Lead</span>
        </button>

        {/* Global Search Box */}
        <div className="relative hidden md:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search leads, orders, reps..."
            className="pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 w-52"
          />
        </div>

        {/* Notification Bell */}
        <button className="relative p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </button>

        {/* User Profile Avatar Menu */}
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center space-x-2 p-1 rounded-full hover:bg-slate-100 transition-colors focus:outline-none"
          >
            <img
              src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
              alt={user?.name || 'User Avatar'}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/30"
            />
            <span className="text-xs font-semibold text-slate-700 hidden lg:inline">{user?.name || 'Alex Rivers'}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {/* Profile Dropdown */}
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-800">{user?.name || 'Alex Rivers'}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email || 'admin@omnilead.com'}</p>
                <div className="mt-1 flex items-center space-x-1">
                  <Shield className="w-3 h-3 text-purple-600" />
                  <span className="text-[10px] uppercase font-bold text-purple-600">{user?.role || 'Admin'}</span>
                  <span className="text-[10px] text-slate-400">• {user?.orgName || 'Acme Enterprise'}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center space-x-2"
              >
                <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                <span>Account & Preferences</span>
              </button>
              <button
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="w-full px-4 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center space-x-2 border-t border-slate-100"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-500" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
