import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  Zap, 
  LayoutDashboard, 
  Target, 
  GitPullRequest, 
  ShoppingCart, 
  Sliders, 
  BarChart2, 
  FileText, 
  PieChart, 
  Link2, 
  Settings, 
  ChevronDown, 
  ChevronRight,
  Menu,
  X
} from 'lucide-react';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const [reportsOpen, setReportsOpen] = useState(true);

  const isReportsActive = location.pathname.startsWith('/reports');

  const mainNav = [
    { name: 'Executive Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Marketing Vision', path: '/marketing-vision', icon: Target },
    { name: 'Lead Pipeline', path: '/leads', icon: GitPullRequest },
    { name: 'Order Pipeline', path: '/orders', icon: ShoppingCart },
    { name: 'Flow Config', path: '/flow-config', icon: Sliders },
  ];

  const reportNav = [
    { name: 'Order Reports', path: '/reports/orders', icon: FileText },
    { name: 'Lead Reports', path: '/reports/leads', icon: BarChart2 },
    { name: 'Marketing Vision Reports', path: '/reports/marketing-vision', icon: PieChart },
    { name: 'Linked Reports', path: '/reports/linked', icon: Link2 },
  ];

  return (
    <aside
      className={`bg-[#0f172a] text-slate-300 transition-all duration-300 flex flex-col z-30 h-screen sticky top-0 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="p-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center space-x-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shrink-0">
            <Zap className="w-6 h-6 fill-current" />
          </div>
          {!collapsed && (
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-white text-lg tracking-tight">OmniLead</span>
              </div>
              <div className="flex items-center space-x-1">
                <span className="text-[10px] uppercase tracking-wider font-semibold px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded">MOCK</span>
                <span className="text-[10px] text-slate-500 font-medium">CRM v2.0</span>
              </div>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 custom-scrollbar">
        {mainNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all group relative ${
                  isActive
                    ? 'bg-slate-800/90 text-white font-semibold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-purple-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  {!collapsed && <span className="truncate">{item.name}</span>}
                  {isActive && (
                    <span className="absolute right-2.5 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        {/* Reports Group Header */}
        <div className="pt-3 pb-1">
          {!collapsed ? (
            <button
              onClick={() => setReportsOpen(!reportsOpen)}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-400 tracking-wider uppercase px-3 py-1 hover:text-slate-200"
            >
              <span>Reports</span>
              {reportsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          ) : (
            <div className="w-full text-center text-[10px] text-slate-500 font-bold uppercase py-1">RPT</div>
          )}
        </div>

        {/* Reports Submenu */}
        {(reportsOpen || collapsed) &&
          reportNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium transition-all group relative ${
                    collapsed ? 'justify-center' : 'pl-6'
                  } ${
                    isActive
                      ? 'bg-slate-800/80 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-slate-300'}`} />
                    {!collapsed && <span className="truncate">{item.name}</span>}
                    {isActive && (
                      <span className="absolute right-2.5 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
      </div>

      {/* Settings at Bottom */}
      <div className="p-3 border-t border-slate-800">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              isActive
                ? 'bg-slate-800 text-white font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`
          }
        >
          <Settings className="w-5 h-5 shrink-0 text-slate-400" />
          {!collapsed && <span>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
