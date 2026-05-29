import React from 'react';
import { Compass, LayoutDashboard, CheckSquare, Wallet, Settings, ChevronDown, Sparkles, Calendar } from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  currentView: string;
  switchView: (view: string) => void;
  profile: UserProfile;
  isGuest: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  currentView, 
  switchView, 
  profile,
  isGuest
}) => {
  const getInitials = (userName: string) => {
    return userName ? userName.substring(0, 2) : "訪客";
  };

  const navItems = [
    { id: 'dashboard', label: '儀表板', icon: LayoutDashboard },
    { id: 'schedule', label: '整合行程表', icon: Calendar },
    { id: 'tasks', label: '待辦清單', icon: CheckSquare },
    { id: 'ai', label: 'AI 智慧助理', icon: Sparkles },
    { id: 'money', label: '薪資與排班', icon: Wallet },
    { id: 'settings', label: '設定', icon: Settings }
  ];

  return (
    <aside className="hidden md:flex h-full w-64 flex-col border-r border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-6 shrink-0 justify-between">
      <div>
        {/* LOGO HEADER */}
        <div className="flex items-center space-x-3 px-2 mb-8 select-none">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-md shadow-primary/20">
            <Compass className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800 dark:text-slate-100 tracking-tight leading-none mb-1">UniFlow Pro</h1>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">大學生全方位效率工具</p>
          </div>
        </div>

        {/* NAVIGATION SYSTEM */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => switchView(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive 
                    ? 'bg-primary-light text-primary dark:bg-primary-light-dark/45 dark:text-primary shadow-xs' 
                    : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-800 dark:hover:text-white'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* USER PROFILE CARD */}
      <div 
        className="border-t border-slate-100 dark:border-slate-800 pt-4 px-1"
        onClick={() => switchView('settings')}
      >
        <div className="flex items-center justify-between p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-all cursor-pointer">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="h-10 w-10 rounded-full bg-primary-light dark:bg-primary-light-dark/45 border-2 border-white dark:border-slate-800 flex items-center justify-center text-primary font-bold text-sm shrink-0">
              {getInitials(profile.name)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate leading-none mb-1">{profile.name}</p>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-medium leading-none">
                {isGuest ? '儲存在此瀏覽器' : profile.role}
              </span>
            </div>
          </div>
          <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
        </div>
      </div>
    </aside>
  );
};
