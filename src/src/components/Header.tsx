import React, { useState, useRef, useEffect } from 'react';
import { Bell, BellRing, Sun, Moon, LogOut, Book, DollarSign, Clock, AlertCircle } from 'lucide-react';
import { UserProfile, Course, Shift, Task } from '../types';

interface HeaderProps {
  profile: UserProfile;
  courses: Course[];
  shifts: Shift[];
  tasks: Task[];
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: (ids: string[]) => Promise<void>;
  onLogout: () => void;
  isGuest: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  courses,
  shifts,
  tasks,
  markNotificationRead,
  markAllNotificationsRead,
  onLogout,
  isGuest,
  darkMode,
  toggleDarkMode
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Dynamic local date calculation
  const getLocalDateText = () => {
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const date = today.getDate();
    const day = weekdays[today.getDay()];
    return `今天是 ${year} 年 ${month} 月 ${date} 日 (${day})`;
  };
  const dateStr = getLocalDateText();

  // Generate dynamic notification alerts matching backend preferences
  const generatedNotifications = [] as Array<{
    id: string;
    text: string;
    type: string;
    icon: any;
    iconColor: string;
    bgColor: string;
    isRead: boolean;
  }>;

  const getLocalDateString = (d: Date = new Date()) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const anchorTodayStr = getLocalDateString();
  const anchorDateObj = new Date();
  const anchorDayOfWeekNum = anchorDateObj.getDay() === 0 ? 7 : anchorDateObj.getDay();

  const prefs = profile.notificationPreferences || { notifyCourses: true, notifyShifts: true, notifyTasks: true };

  // 1. Course Warnings
  if (prefs.notifyCourses) {
    courses.forEach(c => {
      if (c.day === anchorDayOfWeekNum) {
        generatedNotifications.push({
          id: `notify-course-${c.id}`,
          text: `今日課表提醒：您有「${c.title}」位於 ${c.location}。`,
          type: '課程',
          icon: Book,
          iconColor: 'text-primary',
          bgColor: 'bg-primary-light dark:bg-primary-light-dark/40',
          isRead: profile.readNotificationIds.includes(`notify-course-${c.id}`)
        });
      }
    });
  }

  // 2. Shift Warnings
  if (prefs.notifyShifts) {
    shifts.forEach(s => {
      let isMatch = false;
      let label = '';
      if (s.type === 'single' && s.date === anchorTodayStr) { 
        isMatch = true; 
        label = '單次排班'; 
      } else if (s.type === 'weekly' && s.day === anchorDayOfWeekNum) { 
        isMatch = true; 
        label = '每週排班'; 
      } else if (s.type === 'monthly' && s.monthDay === anchorDateObj.getDate()) { 
        isMatch = true; 
        label = '每月排班'; 
      }

      if (isMatch) {
        const hrs = (() => {
          const sHour = parseInt(s.start.split(':')[0]);
          const eHour = parseInt(s.end.split(':')[0]);
          return isNaN(eHour - sHour) ? 4 : eHour - sHour;
        })();
        generatedNotifications.push({
          id: `notify-shift-${s.id}`,
          text: `今日排班提示：1小時後有「${s.remark}」打工時段 (${s.start}-${s.end}，時薪:$${s.hourlyRate || 190})。`,
          type: '打工',
          icon: DollarSign,
          iconColor: 'text-amber-500',
          bgColor: 'bg-amber-50',
          isRead: profile.readNotificationIds.includes(`notify-shift-${s.id}`)
        });
      }
    });
  }

  // 3. Task Warnings
  if (prefs.notifyTasks) {
    tasks.forEach(t => {
      if (t.completed) return;
      const today = new Date();
      const taskDate = new Date(t.dueDate);
      const isOverdue = taskDate < today;
      const isToday = t.dueDate === anchorTodayStr;

      if (isOverdue) {
        generatedNotifications.push({
          id: `notify-task-over-${t.id}`,
          text: `緊急任務逾期：報告「${t.title}」已超過截止期限！請儘速回報進度。`,
          type: '逾期',
          icon: AlertCircle,
          iconColor: 'text-red-500',
          bgColor: 'bg-red-50',
          isRead: profile.readNotificationIds.includes(`notify-task-over-${t.id}`)
        });
      } else if (isToday) {
        generatedNotifications.push({
          id: `notify-task-today-${t.id}`,
          text: `今日截止：作業「${t.title}」需在今天 ${t.dueTime} 前繳交完成！`,
          type: '今天到期',
          icon: Clock,
          iconColor: 'text-orange-500',
          bgColor: 'bg-orange-50',
          isRead: profile.readNotificationIds.includes(`notify-task-today-${t.id}`)
        });
      }
    });
  }

  const unreadNotifications = generatedNotifications.filter(n => !n.isRead);
  const showDot = unreadNotifications.length > 0;

  const handleMarkAllRead = () => {
    const ids = generatedNotifications.map(n => n.id);
    markAllNotificationsRead(ids);
  };

  return (
    <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 md:px-8 flex items-center justify-between shrink-0 relative select-none">
      <div className="min-w-0 pr-2">
        <h2 className="text-base md:text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 truncate">
          早安，{profile.name}！👋
        </h2>
        <p className="text-[10px] md:text-xs text-slate-400 dark:text-slate-400 font-medium truncate">{dateStr}</p>
      </div>

      <div className="flex items-center space-x-2 md:space-x-4 shrink-0">
        {/* BELL NOTIFICATIONS TRIGGER */}
        <div className="relative" ref={dropdownRef}>
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="relative cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 p-2.5 rounded-xl transition-all"
          >
            <Bell className="h-5 w-5 text-slate-500 dark:text-slate-400" />
            {showDot && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            )}
          </button>

          {/* DYNAMIC DROPDOWN DIALOG */}
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-xl z-50 overflow-hidden">
              <div className="p-4 border-b border-slate-50 dark:border-slate-700/60 flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <BellRing className="h-4 w-4 text-primary" />
                  <span>通知中心</span>
                </h4>
                {unreadNotifications.length > 0 && (
                  <button 
                    onClick={handleMarkAllRead}
                    className="text-[10px] font-semibold text-primary hover:text-primary-hover cursor-pointer"
                  >
                    全部標記為已讀
                  </button>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-700">
                {generatedNotifications.length === 0 ? (
                  <div className="p-6 text-center text-slate-400 text-xs">
                    <p className="font-semibold mb-1">目前通知為空</p>
                    <p className="text-[10px] opacity-75">您的待辦或課程行程今天很輕鬆！</p>
                  </div>
                ) : (
                  generatedNotifications.map((item) => {
                    const NotificationIcon = item.icon;
                    return (
                      <div 
                        key={item.id} 
                        onClick={() => markNotificationRead(item.id)}
                        className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-start space-x-3 transition-all cursor-pointer ${
                          item.isRead ? 'opacity-70' : 'bg-primary-light/10 dark:bg-primary-light-dark/10'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${item.bgColor} ${item.iconColor}`}>
                          <NotificationIcon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs leading-relaxed ${item.isRead ? 'text-slate-500' : 'font-semibold text-slate-800 dark:text-slate-100'}`}>
                            {item.text}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            <span className="text-[9px] px-1.5 py-0.2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded font-medium">
                              {item.type}
                            </span>
                            {!item.isRead && (
                              <span className="h-1.5 w-1.5 rounded-full bg-primary"></span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>



        {/* LOGOUT BUTTON */}
        <button
          onClick={onLogout}
          title="登出帳戶"
          className="flex items-center justify-center p-2.5 rounded-xl border border-slate-200/50 bg-white dark:bg-slate-800 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-950/20 text-slate-400 hover:text-red-500 transition-all select-none gap-1.5 cursor-pointer shadow-sm text-xs font-semibold"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">{isGuest ? '離開訪客' : '登出'}</span>
        </button>
      </div>
    </header>
  );
};
