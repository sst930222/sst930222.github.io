import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  MapPin, 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Clock, 
  CheckSquare, 
  BookOpen, 
  Briefcase, 
  Activity, 
  Trash2, 
  X,
  Sparkles,
  Loader2,
  HelpCircle
} from 'lucide-react';
import { Course, Shift, Task, UserProfile } from '../types';

interface DashboardViewProps {
  profile: UserProfile;
  courses: Course[];
  shifts: Shift[];
  tasks: Task[];
  addCourse: (title: string, location: string, day: number, period: number) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  addShift: (shift: Omit<Shift, "userId" | "createdAt">) => Promise<void>;
  deleteShift: (id: string) => Promise<void>;
  addTask: (title: string, dueDate: string, dueTime: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  switchView: (view: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  todayAIAnalysis: string | null;
  isAnalyzingToday: boolean;
  generateTodayAIAnalysis: () => Promise<string>;
  onOpenOnboarding?: (step: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  courses,
  shifts,
  tasks,
  addCourse,
  deleteCourse,
  addShift,
  deleteShift,
  addTask,
  toggleTaskComplete,
  deleteTask,
  switchView,
  showToast,
  todayAIAnalysis,
  isAnalyzingToday,
  generateTodayAIAnalysis,
  onOpenOnboarding
}) => {
  // Target date for preview is 2026-05-22
  const [viewDate, setViewDate] = useState<Date>(new Date('2026-05-22'));
  const [activeTaskFilter, setActiveTaskFilter] = useState<'all' | 'pending' | 'completed' | 'past'>('all');
  
  // Real-time tracking for the red timeline indicator "now"
  // Initialize to 2026-05-22 with current custom time or system hour
  const [currentTime, setCurrentTime] = useState<Date>(() => {
    const d = new Date();
    // Keep it on the simulation date of 2026-05-22 but preserve current HH:MM:SS
    const simulated = new Date('2026-05-22');
    simulated.setHours(d.getHours(), d.getMinutes(), d.getSeconds());
    return simulated;
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(prev => {
        const next = new Date(prev);
        next.setSeconds(next.getSeconds() + 10);
        return next;
      });
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  // Form states
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showPersonalEventModal, setShowPersonalEventModal] = useState(false);

  // Form fields
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseLocation, setNewCourseLocation] = useState('');
  const [newCourseDay, setNewCourseDay] = useState(1);
  const [newCoursePeriod, setNewCoursePeriod] = useState(1);

  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('2026-05-22');
  const [newEventStart, setNewEventStart] = useState('14:00');
  const [newEventEnd, setNewEventEnd] = useState('16:00');
  const [newEventColor, setNewEventColor] = useState('purple');
  const [newEventMode, setNewEventMode] = useState<'single' | 'weekly' | 'monthly'>('single');
  const [newEventDayOfWeek, setNewEventDayOfWeek] = useState<number>(1);
  const [newEventMonthDay, setNewEventMonthDay] = useState<number>(1);
  const [newEventCategory, setNewEventCategory] = useState<string>('個人行程');

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDate, setNewTaskDate] = useState('2026-05-22');
  const [newTaskTime, setNewTaskTime] = useState('23:59');

  // Helpers for time string conversions
  const getFractionalHours = (timeStr: string) => {
    if (!timeStr) return 0;
    const parts = timeStr.split(':');
    const h = parseInt(parts[0], 10) || 0;
    const m = parseInt(parts[1], 10) || 0;
    return h + m / 60;
  };

  const getCourseHours = (periodId: number) => {
    if (periodId === 1) return { start: 8, end: 8.83, text: '08:00 - 08:50' };
    if (periodId === 2) return { start: 9, end: 9.83, text: '09:00 - 09:50' };
    if (periodId === 3) return { start: 10, end: 10.83, text: '10:00 - 10:50' };
    if (periodId === 4) return { start: 11, end: 11.83, text: '11:00 - 11:50' };
    if (periodId === 5) return { start: 12, end: 12.83, text: '12:00 - 12:50' };
    if (periodId === 6) return { start: 13, end: 13.83, text: '13:00 - 13:50' };
    if (periodId === 7) return { start: 14, end: 14.83, text: '14:00 - 14:50' };
    if (periodId === 8) return { start: 15, end: 15.83, text: '15:00 - 15:50' };
    if (periodId === 9) return { start: 16, end: 16.83, text: '16:00 - 16:50' };
    if (periodId === 10) return { start: 17, end: 17.83, text: '17:00 - 17:50' };
    if (periodId === 11) return { start: 18, end: 18.83, text: '18:00 - 18:50' };
    if (periodId === 12) return { start: 19, end: 19.83, text: '19:00 - 19:50' };
    if (periodId === 13) return { start: 20, end: 20.83, text: '20:00 - 20:50' };
    return { start: 9, end: 10, text: '09:00 - 09:50' };
  };

  // Extract events specifically scheduled for today (Simulation date 2026-05-22, Friday)
  const getTodayTimelineEvents = () => {
    const todayStr = '2026-05-22';
    const todayDayOfWeek = 5; // Friday

    const events: Array<{
      time: string;
      title: string;
      desc: string;
      color: string;
      textColor: string;
      bgColor: string;
      borderColor: string;
      type: string;
      startHour: number;
      endHour: number;
    }> = [];

    // Courses matches Friday
    courses.forEach(c => {
      if (c.day === todayDayOfWeek) {
        const { start, end, text } = getCourseHours(c.period);
        events.push({
          time: text,
          title: c.title,
          desc: c.location || '課堂教室',
          color: 'bg-primary',
          textColor: 'text-primary dark:text-primary-light',
          bgColor: 'bg-primary-light/70 dark:bg-primary-light-dark/40',
          borderColor: 'border-primary dark:border-primary-hover',
          type: '課堂',
          startHour: start,
          endHour: end
        });
      }
    });

    // Shifts / Personal events matching today
    shifts.forEach(s => {
      let isTodayMatch = false;
      let label = '行程';
      let textCol = 'text-purple-700 dark:text-purple-400';
      let bgCol = 'bg-purple-50/70 dark:bg-purple-950/20';
      let borderCol = 'border-purple-500';

      if (s.isPersonalEvent) {
        if (s.type === 'single' && s.date === todayStr) {
          isTodayMatch = true;
          label = '個人行程';
        }
      } else {
        if (s.type === 'single' && s.date === todayStr) {
          isTodayMatch = true;
          label = '單次排班';
          textCol = 'text-red-700 dark:text-red-400';
          bgCol = 'bg-red-50/70 dark:bg-red-950/20';
          borderCol = 'border-red-500';
        } else if (s.type === 'weekly' && s.day === todayDayOfWeek) {
          isTodayMatch = true;
          label = '每週排班';
          textCol = 'text-amber-700 dark:text-amber-400';
          bgCol = 'bg-amber-50/70 dark:bg-amber-950/20';
          borderCol = 'border-amber-500';
        } else if (s.type === 'monthly' && s.monthDay === 22) { // 22nd day of the month matches today
          isTodayMatch = true;
          label = '每月排班';
          textCol = 'text-emerald-700 dark:text-emerald-400';
          bgCol = 'bg-emerald-50/70 dark:bg-emerald-950/20';
          borderCol = 'border-emerald-500';
        }
      }

      if (isTodayMatch) {
        const startH = getFractionalHours(s.start);
        const endH = getFractionalHours(s.end);
        events.push({
          time: `${s.start} - ${s.end}`,
          title: s.remark || (s.isPersonalEvent ? '單次個人行程' : '兼職打工'),
          desc: s.isPersonalEvent ? '自主規劃時間' : `估算薪資: $${(getHoursBetween(s.start, s.end) * (s.hourlyRate || 190)).toLocaleString()}`,
          color: s.isPersonalEvent ? 'bg-purple-550' : (s.type === 'single' ? 'bg-red-500' : 'bg-amber-500'),
          textColor: textCol,
          bgColor: bgCol,
          borderColor: borderCol,
          type: label,
          startHour: startH,
          endHour: endH
        });
      }
    });

    // 3. Tasks deadlines (DDL) matching today
    tasks.forEach(t => {
      if (t.dueDate === todayStr) {
        const timeVal = t.dueTime || "23:59";
        const startH = getFractionalHours(timeVal);
        events.push({
          time: timeVal,
          title: `📌 待辦 DDL: ${t.title}`,
          desc: t.completed ? '✅ 項目已完成' : '⏳ 項目待辦中（今日截止！）',
          color: 'bg-rose-500',
          textColor: 'text-rose-700 dark:text-rose-400',
          bgColor: t.completed ? 'bg-slate-50/70 dark:bg-slate-800/40' : 'bg-rose-50/70 dark:bg-rose-950/20',
          borderColor: 'border-rose-500 dark:border-rose-700',
          type: '待辦截止',
          startHour: startH,
          endHour: startH + 0.5
        });
      }
    });

    // Sort by starting hour
    return events.sort((a, b) => a.startHour - b.startHour);
  };

  const getHoursBetween = (startStr: string, endStr: string): number => {
    try {
      const startParts = startStr.split(':').map(Number);
      const endParts = endStr.split(':').map(Number);
      const startMs = new Date(2000, 0, 1, startParts[0], startParts[1]).getTime();
      const endMs = new Date(2000, 0, 1, endParts[0], endParts[1]).getTime();
      const diffHrs = (endMs - startMs) / (1000 * 60 * 60);
      return Math.max(0, Math.round(diffHrs * 10) / 10);
    } catch {
      return 0;
    }
  };

  const timelineEvents = getTodayTimelineEvents();

  // Tasks statistics or labels helpers
  const isPastAndCompleted = (t: Task): boolean => {
    if (!t.completed) return false;
    const todayStr = '2026-05-22';
    return t.dueDate < todayStr;
  };

  const getTaskStatusLabel = (t: Task): 'today' | 'overdue' | 'future' => {
    const todayStr = '2026-05-22';
    if (t.dueDate === todayStr) return 'today';
    if (t.dueDate < todayStr) return 'overdue';
    return 'future';
  };

  // Hourly statistics calculations for money widgets
  const getStats = () => {
    const monthlyTotalShifts = shifts.filter(s => {
      if (s.isPersonalEvent) return false;
      // Filter for May (05) - simulation target
      if (s.type === 'single' && s.date.startsWith('2026-05')) return true;
      if (s.type === 'weekly') return true;
      if (s.type === 'monthly') return true;
      return false;
    });

    let singleHours = 0;
    let recurringHours = 0;

    monthlyTotalShifts.forEach(s => {
      const hrs = getHoursBetween(s.start, s.end);
      if (s.type === 'single') {
        singleHours += hrs;
      } else {
        // Assume weekly meets 4 times per month, monthly is once
        recurringHours += s.type === 'weekly' ? hrs * 4 : hrs;
      }
    });

    return {
      singleHours,
      recurringHours,
      totalHours: singleHours + recurringHours
    };
  };

  const stats = getStats();

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) {
      showToast("請輸入課程行程名稱！", "error");
      return;
    }
    await addCourse(newCourseTitle, newCourseLocation, newCourseDay, newCoursePeriod);
    setNewCourseTitle('');
    setNewCourseLocation('');
    setShowCourseModal(false);
    showToast("成功安排新課堂行程資訊！", "success");
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) {
      showToast("請填寫待辦卡片任務名稱！", "error");
      return;
    }
    await addTask(newTaskTitle, newTaskDate, newTaskTime);
    setNewTaskTitle('');
    setShowTaskModal(false);
    showToast("成功編寫並登錄新增工作小卡！", "success");
  };

  // Red line calculations for Pipeline representation
  // Starts early and ends late based on current scheduled items
  const startHours = timelineEvents.map(e => e.startHour);
  const endHours = timelineEvents.map(e => e.endHour);
  const timelineStartHour = startHours.length > 0 ? Math.max(0, Math.floor(Math.min(...startHours)) - 1) : 8;
  const timelineEndHour = endHours.length > 0 ? Math.min(24, Math.ceil(Math.max(...endHours)) + 1) : 22;
  const totalTimelineSpan = timelineEndHour - timelineStartHour;

  // Simulate current hour based on our custom clock time
  const currentSimulatedHour = currentTime.getHours() + currentTime.getMinutes() / 60;
  // Is the simulated red line within our display schedule interval?
  const isTimeInTimelineRange = currentSimulatedHour >= timelineStartHour && currentSimulatedHour <= timelineEndHour;
  const redLinePercentPosition = totalTimelineSpan > 0 
    ? ((currentSimulatedHour - timelineStartHour) / totalTimelineSpan) * 100 
    : 0;

  return (
    <div className="space-y-6">
      
      {/* Top Welcome Title Widget row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center gap-2 tracking-tight">
            <span>👋 早安，學伴 {profile.name || '同學'} </span>
            <span className="text-xs bg-slate-150 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2 py-0.5 rounded-full font-mono text-slate-500 font-bold">
              {profile.university} · {profile.major}
            </span>
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-bold">
            我們在 2026/05/22 今天，為您精心整合了今日智慧行程概評，助您完美掌控生活步調與薪資！
          </p>
          {onOpenOnboarding && (
            <div className="flex flex-wrap gap-1.5 mt-3 select-none">
              <button 
                onClick={() => onOpenOnboarding(0)}
                className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-[10px] font-black rounded-lg border border-indigo-100/30 dark:border-indigo-900/30 flex items-center gap-1 cursor-pointer transition-all active:scale-98"
                title="查看系統完整介紹"
              >
                <span>🚀 系統總覽</span>
              </button>
              <button 
                onClick={() => onOpenOnboarding(1)}
                className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-black rounded-lg border border-emerald-100/30 dark:border-emerald-900/30 flex items-center gap-1 cursor-pointer transition-all active:scale-98"
                title="大空表功能指引"
              >
                <span>🏫 大空表整合指引</span>
              </button>
              <button 
                onClick={() => onOpenOnboarding(2)}
                className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/40 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 text-[10px] font-black rounded-lg border border-amber-100/30 dark:border-amber-900/30 flex items-center gap-1 cursor-pointer transition-all active:scale-98"
                title="打工與排班計薪指引"
              >
                <span>💼 排班與智慧計薪</span>
              </button>
              <button 
                onClick={() => onOpenOnboarding(3)}
                className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-[10px] font-black rounded-lg border border-rose-100/30 dark:border-rose-900/30 flex items-center gap-1 cursor-pointer transition-all active:scale-98"
                title="課課到期與待辦指引"
              >
                <span>🚩 課待辦到期小卡</span>
              </button>
              <button 
                onClick={() => onOpenOnboarding(4)}
                className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/40 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-[10px] font-black rounded-lg border border-purple-100/30 dark:border-purple-900/30 flex items-center gap-1 cursor-pointer transition-all active:scale-98"
                title="AI 智慧日程診斷指引"
              >
                <span>✨ AI 智慧日程診斷</span>
              </button>
            </div>
          )}
        </div>

        {/* Dynamic / simulated Live Clock card */}
        <div className="flex items-center space-x-3.5 bg-white dark:bg-slate-900 px-5 py-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-3xs cursor-default">
          <div className="h-2 w-2 rounded-full bg-red-500 animate-ping"></div>
          <div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 font-extrabold uppercase leading-none tracking-wide">目前系統時間 (仿真同步)</p>
            <p className="text-base font-black text-slate-700 dark:text-slate-200 mt-0.5 font-mono">
              2026-05-22 {currentTime.toTimeString().split(' ')[0]}
            </p>
          </div>
        </div>
      </div>


      {/* Row 2: Standard Bento Area (Table Summary Grid View) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Grid Pane: Timetable Area (8/12) */}
        <div className="xl:col-span-8 flex flex-col space-y-6">
          
          {/* Calendar Gateway Portal Promotion Simple Jumping Button */}
          <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 rounded-2xl p-3.5 px-4">
            <div className="flex items-center space-x-2 min-w-0">
              <span className="text-xs font-extrabold text-slate-650 dark:text-slate-300 truncate">
                📅 個人整合行程：您的 7-Day 沉浸式功課表、行事曆、兼職排班與備忘錄已全數統合
              </span>
            </div>
            <button 
              onClick={() => switchView('schedule')}
              className="shrink-0 flex items-center gap-1 bg-primary hover:bg-primary-hover text-white text-[11px] font-black px-3.5 py-1.5 rounded-xl transition-all shadow-xs cursor-pointer hover:scale-102 active:scale-98 select-none"
            >
              <span>立即開啟</span>
              <span>&rarr;</span>
            </button>
          </div>

          {/* TODAY'S SCHEDULE TIMELINE PIPELINE WITH RED NOW MARKER INDICATOR LINE */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5 border-b border-slate-50 dark:border-slate-850 pb-3">
              <div className="space-y-0.5">
                <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 flex items-center gap-2 select-none">
                  <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse"></span>
                  <span>今日行程流水線 (Today Schedule Pipeline)</span>
                </h3>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
                  依時間區間排序的今日排程。紅色橫線為「現在時刻」標示線。
                </p>
              </div>
              <div className="flex items-center space-x-2 select-none">
                <button
                  onClick={() => setShowPersonalEventModal(true)}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-[10px] font-extrabold shadow-2xs transition-transform active:scale-95 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>快捷新增單次排程</span>
                </button>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-1.5 rounded-lg font-bold text-slate-500 dark:text-slate-400">
                  5/22 今天共 {timelineEvents.length} 項安排
                </span>
              </div>
            </div>

            {timelineEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed border-slate-100 dark:border-slate-800 rounded-2xl p-4">
                <p className="text-xs font-bold text-slate-450 dark:text-slate-500">🎉 今天無任何課表或兼職排班，盡情享受美好的自主時間吧！</p>
                <button 
                  onClick={() => switchView('schedule')}
                  className="mt-3 text-[11px] text-primary hover:underline font-bold"
                >
                  去新增一些行程 &gt;
                </button>
              </div>
            ) : (
              /* Vertical Timeline Grid with exact absolute-positioned elements */
              <div className="relative mt-2 border-l-2 border-slate-150 dark:border-slate-800 pl-4 sm:pl-6 space-y-6 pb-2 min-h-[300px]">
                
                {/* Simulated Real-time Red Horizontal Indicator Line */}
                {isTimeInTimelineRange && (
                  <div 
                    className="absolute left-0 right-0 z-20 pointer-events-none transition-all duration-300 flex items-center pr-4"
                    style={{ 
                      top: `${redLinePercentPosition}%`,
                      transform: 'translateY(-50%)'
                    }}
                  >
                    <div className="absolute left-0 -ml-1 text-red-500 font-extrabold bg-red-500 h-2 w-2 rounded-full ring-4 ring-red-100 dark:ring-red-950/50"></div>
                    <div className="w-full border-t-2 border-dashed border-red-500 select-none"></div>
                    <span className="absolute right-2 px-2 py-0.5 bg-red-500 text-white rounded-md text-[9px] font-black font-mono shadow-md whitespace-nowrap">
                      現在時刻 {currentTime.toTimeString().substring(0, 5)}
                    </span>
                  </div>
                )}

                {/* Timeline Events Stacked List with Duration Displays */}
                {timelineEvents.map((ev, idx) => {
                  const durationHrs = getHoursBetween(
                    ev.time.split(' - ')[0] || '08:00', 
                    ev.time.split(' - ')[1] || '09:00'
                  );
                  const displayDuration = durationHrs > 0 
                    ? `${durationHrs} 小時` 
                    : '50 分鐘';

                  return (
                    <div 
                      key={idx} 
                      className={`relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-2xl transition-all hover:shadow-xs group border-slate-100 dark:border-slate-800 ${ev.bgColor} ${ev.textColor}`}
                    >
                      {/* Left Side: Detail & Label */}
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-2 select-none">
                          <span className="text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-350 shadow-3xs">{ev.type}</span>
                          <span className="text-[9px] font-mono font-bold opacity-80 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{ev.time}</span>
                          </span>
                        </div>
                        <p className="font-extrabold text-sm text-slate-850 dark:text-slate-100 truncate mt-1">
                          {ev.title}
                        </p>
                        <p className="text-[10px] opacity-80 flex items-center gap-1 truncate font-medium">
                          <MapPin className="h-3 w-3 shrink-0" />
                          <span>{ev.desc}</span>
                        </p>
                      </div>

                      {/* Right Side: Duration & Callbacks Gateways */}
                      <div className="flex items-center gap-3 shrink-0 select-none">
                        <span className="inline-flex items-center px-2.5 py-1.5 rounded-xl text-[10px] font-black bg-white/70 dark:bg-slate-800 text-slate-700 dark:text-slate-350 border border-slate-150 dark:border-slate-700/50 shadow-3xs">
                          ⏱️ 持續時間: {displayDuration}
                        </span>
                        
                        <button 
                          onClick={() => switchView('schedule')}
                          className="p-1 px-3 bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-800 rounded-xl hover:text-slate-900 border border-slate-150-50 text-slate-600 dark:text-slate-300 font-bold text-[10.5px] cursor-pointer"
                        >
                          詳情
                        </button>
                      </div>
                    </div>
                  );
                })}

              </div>
            )}
          </div>
        </div>

        {/* Right Grid Pane: Mini modules (4/12) */}
        <div className="xl:col-span-4 flex flex-col space-y-6">
          
          {/* Module: 待辦清單模組 */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 select-none">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-250 flex items-center gap-2">
                  <CheckSquare className="h-4.5 w-4.5 text-primary" />
                  <span>待辦清單模組</span>
                </h3>
                <button 
                  onClick={() => setShowTaskModal(true)}
                  className="flex items-center space-x-1 text-white bg-primary hover:bg-primary-hover text-xs font-bold px-2.5 py-1.5 rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  <span>新增任務</span>
                </button>
              </div>

              {/* Tabs All / Pending / Completed / Past (過去事項) */}
              <div className="flex border-b border-slate-100 dark:border-slate-800 mb-4 text-xs select-none">
                {(['all', 'pending', 'completed', 'past'] as const).map((tab) => {
                  const getTabLabel = () => {
                    if (tab === 'all') return `全部 (${tasks.length})`;
                    if (tab === 'pending') return `進行中 (${tasks.filter(t => !t.completed).length})`;
                    if (tab === 'completed') return `已完成 (${tasks.filter(t => t.completed && !isPastAndCompleted(t)).length})`;
                    return `過去事項 (${tasks.filter(t => isPastAndCompleted(t)).length})`;
                  };
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTaskFilter(tab)}
                      className={`flex-1 pb-2 font-bold cursor-pointer text-center whitespace-nowrap text-[11px] ${
                        activeTaskFilter === tab 
                          ? 'border-b-2 border-primary text-primary' 
                          : 'text-slate-400 font-medium hover:text-slate-600'
                      }`}
                    >
                      {getTabLabel()}
                    </button>
                  );
                })}
              </div>

              {/* Tasks List Content Container */}
              <div className="space-y-4 max-h-[260px] overflow-y-auto pr-1">
                {tasks.length === 0 ? (
                  <p className="text-center text-slate-400 text-xs py-8 font-bold">目前無任何待辦工作 🎉</p>
                ) : (
                  <div className="space-y-2">
                    {tasks
                      .filter(t => {
                        if (activeTaskFilter === 'pending') return !t.completed;
                        if (activeTaskFilter === 'completed') return t.completed && !isPastAndCompleted(t);
                        if (activeTaskFilter === 'past') return isPastAndCompleted(t);
                        return true; // All
                      })
                      .map((task) => {
                        const status = getTaskStatusLabel(task);
                        return (
                          <div 
                            key={task.id} 
                            className={`group flex items-center justify-between p-3 border rounded-xl transition-all shadow-xs ${
                              task.completed 
                                ? 'bg-slate-50/50 dark:bg-slate-950/20 border-slate-100 dark:border-slate-800/60 opacity-70' 
                                : 'bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 border-slate-100 dark:border-slate-800'
                            }`}
                          >
                            <div className="flex items-center space-x-3 min-w-0">
                              <input 
                                type="checkbox" 
                                checked={task.completed} 
                                onChange={() => toggleTaskComplete(task.id)} 
                                className="rounded border-slate-300 dark:border-slate-700 text-primary focus:ring-primary h-4 w-4 cursor-pointer" 
                              />
                              <div className="min-w-0">
                                <p className={`text-xs font-semibold truncate ${
                                  task.completed 
                                    ? 'line-through text-slate-400 dark:text-slate-500' 
                                    : 'text-slate-800 dark:text-slate-200'
                                }`}>
                                  {task.title}
                                </p>
                                <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-0.5 flex items-center gap-1 leading-none font-medium">
                                  <Clock className="h-3 w-3 text-slate-300" />
                                  <span>{task.dueDate.substring(5).replace('-', '/')} {task.dueTime}</span>
                                </p>
                              </div>
                            </div>
                            
                            <div className="flex items-center space-x-1 shrink-0 select-none">
                              {!task.completed && status === 'overdue' && (
                                <span className="px-1.5 py-0.5 rounded bg-red-50 dark:bg-red-950/30 text-red-500 font-bold text-[8.5px]">逾期</span>
                              )}
                              {!task.completed && status === 'today' && (
                                <span className="px-1.5 py-0.5 rounded bg-orange-50 dark:bg-orange-950/30 text-orange-500 font-bold text-[8.5px]">今天</span>
                              )}
                              {task.completed && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 font-bold text-[8.5px]">已完成</span>
                              )}
                              <button 
                                onClick={() => {
                                  deleteTask(task.id);
                                  showToast("已成功移除非必要工作小卡！", "info");
                                }}
                                className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40 text-slate-300 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
            
            <div className="text-center pt-3 border-t border-slate-50 dark:border-slate-800 mt-4 select-none">
              <button 
                onClick={() => switchView('tasks')}
                className="text-xs font-bold text-primary hover:text-primary-hover transition-all cursor-pointer"
              >
                查看完整工作備忘錄 &gt;
              </button>
            </div>
          </div>

          {/* Module: 本月排班時數分佈 */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col">
            <div className="flex items-center justify-between mb-4 border-b border-slate-50 dark:border-slate-850 pb-3 select-none">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-250 flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-primary" />
                <span>本月打工時數分佈</span>
              </h3>
              <button 
                onClick={() => switchView('money')}
                className="text-xs font-semibold text-primary hover:text-primary-hover transition-all cursor-pointer"
              >
                工作記帳 &gt;
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1.5 select-none">
                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-semibold"><span className="h-2.5 w-2.5 rounded-full bg-red-500"></span>單次排班工時</span>
                    <span className="font-extrabold text-slate-700 dark:text-slate-300">{stats.singleHours} 小時</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${stats.totalHours > 0 ? (stats.singleHours / stats.totalHours) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1.5 select-none">
                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-semibold"><span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span>常規每週規律工時</span>
                    <span className="font-extrabold text-slate-700 dark:text-slate-300">{stats.recurringHours} 小時</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div 
                      className="bg-amber-500 h-2 rounded-full transition-all duration-500" 
                      style={{ width: `${stats.totalHours > 0 ? (stats.recurringHours / stats.totalHours) * 100 : 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-950 p-3.5 border border-slate-100/50 dark:border-slate-800/80 text-center select-none rounded-2xl">
                <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase leading-none mb-1">本月累計總工時</p>
                <p className="text-lg font-black text-slate-700 dark:text-slate-200 mt-0.5">{stats.totalHours} 小時</p>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* MODAL 1: ADD COURSE */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-100 dark:border-slate-800 m-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 select-none">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Calendar className="h-5 w-5 text-primary" />
                <span>新增課程行程</span>
              </h3>
              <button 
                onClick={() => setShowCourseModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div className="text-xs">
                <label className="block text-slate-450 dark:text-slate-450 font-bold mb-1.5">課程名稱</label>
                <input 
                  type="text" 
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="如：微積分（一）" 
                  required
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
                />
              </div>

              <div className="text-xs">
                <label className="block text-slate-450 dark:text-slate-455 font-bold mb-1.5">上課教室/地點</label>
                <input 
                  type="text" 
                  value={newCourseLocation}
                  onChange={(e) => setNewCourseLocation(e.target.value)}
                  placeholder="如：博學樓 101" 
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-450 dark:text-slate-455 font-bold mb-1.5">上課星期</label>
                  <select 
                    value={newCourseDay}
                    onChange={(e) => setNewCourseDay(Number(e.target.value))}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                  >
                    <option value="1">星期一</option>
                    <option value="2">星期二</option>
                    <option value="3">星期三</option>
                    <option value="4">星期四</option>
                    <option value="5">星期五</option>
                    <option value="6">星期六</option>
                    <option value="7">星期日</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-450 dark:text-slate-455 font-bold mb-1.5">節次時段</label>
                  <select 
                    value={newCoursePeriod}
                    onChange={(e) => setNewCoursePeriod(Number(e.target.value))}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                  >
                    <option value="1">第一節 (08:00-08:50)</option>
                    <option value="2">第二節 (09:00-09:50)</option>
                    <option value="3">第三節 (10:00-10:50)</option>
                    <option value="4">第四節 (11:00-11:50)</option>
                    <option value="5">中午時段 (12:00-12:50)</option>
                    <option value="6">第五節 (13:00-13:50)</option>
                    <option value="7">第六節 (14:00-14:50)</option>
                    <option value="8">第七節 (15:00-15:50)</option>
                    <option value="9">第八節 (16:00-16:50)</option>
                    <option value="10">第九節 (17:00-17:50)</option>
                    <option value="11">晚上 A 節 (18:00-18:50)</option>
                    <option value="12">晚上 B 節 (19:00-19:50)</option>
                    <option value="13">晚上 C 節 (20:00-20:50)</option>
                  </select>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-2xl text-xs transition-colors shadow-md cursor-pointer"
              >
                建立課程行程
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD TASK */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
          <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-md p-6 shadow-2xl border border-slate-100 dark:border-slate-800 m-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 select-none">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                <Activity className="h-5 w-5 text-primary" />
                <span>新增待辦任務</span>
              </h3>
              <button 
                onClick={() => setShowTaskModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-350 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div className="text-xs">
                <label className="block text-slate-455 dark:text-slate-450 font-bold mb-1.5">任務主題</label>
                <input 
                  type="text" 
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="如：微積分課堂作業" 
                  required
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-455 dark:text-slate-450 font-bold mb-1.5">截止日期</label>
                  <input 
                    type="date" 
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-slate-455 dark:text-slate-450 font-bold mb-1.5">截止時間</label>
                  <input 
                    type="time" 
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-705 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-2xl text-xs transition-colors shadow-md cursor-pointer"
              >
                建立待辦工單小卡
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: ADD PERSONAL EVENT */}
      {showPersonalEventModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-slate-100 m-4 relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowPersonalEventModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-all cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!newEventTitle.trim()) {
                showToast("請輸入行程主題名稱！", "error");
                return;
              }
              const startNum = parseInt(newEventStart.replace(':', ''));
              const endNum = parseInt(newEventEnd.replace(':', ''));
              if (startNum >= endNum) {
                showToast("開始時間必須早於結束時間！", "error");
                return;
              }

              await addShift({
                type: newEventMode,
                start: newEventStart,
                end: newEventEnd,
                remark: newEventTitle,
                hourlyRate: 0,
                isPersonalEvent: true,
                category: newEventCategory.trim() || '個人行程',
                color: newEventColor,
                ...(newEventMode === 'single' && { date: newEventDate }),
                ...(newEventMode === 'weekly' && { day: newEventDayOfWeek }),
                ...(newEventMode === 'monthly' && { monthDay: newEventMonthDay })
              });

              setNewEventTitle('');
              setNewEventCategory('個人行程');
              setNewEventMode('single');
              setShowPersonalEventModal(false);
              showToast("更全面了！個人整合行程已成功加入配置表！", "success");
            }} className="space-y-4">
              <div className="flex items-center space-x-2 text-purple-600 mb-2">
                <Calendar className="h-5 w-5 animate-pulse" />
                <h4 className="font-extrabold text-sm text-slate-800">新增個人整合日程（規律重複）</h4>
              </div>

              {/* Recurrence Mode Selector */}
              <div className="text-xs">
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5">重複性質安排</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-50 dark:bg-slate-900/65 p-1 rounded-xl text-[10px] select-none">
                  <button 
                    type="button"
                    onClick={() => setNewEventMode('single')}
                    className={`py-1.5 font-bold rounded-lg transition-all text-center cursor-pointer ${
                      newEventMode === 'single' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-500 hover:bg-slate-200/50'
                    }`}
                  >
                    單次行程
                  </button>
                  <button 
                    type="button"
                    onClick={() => setNewEventMode('weekly')}
                    className={`py-1.5 font-bold rounded-lg transition-all text-center cursor-pointer ${
                      newEventMode === 'weekly' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-500 hover:bg-slate-200/50'
                    }`}
                  >
                    每週固定
                  </button>
                  <button 
                    type="button"
                    onClick={() => setNewEventMode('monthly')}
                    className={`py-1.5 font-bold rounded-lg transition-all text-center cursor-pointer ${
                      newEventMode === 'monthly' ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-500 hover:bg-slate-200/50'
                    }`}
                  >
                    每月固定
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">行程名稱</label>
                <input 
                  type="text" 
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="如：社團會議、約會、運動、圖書館"
                  className="w-full text-xs font-semibold px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-750 bg-white text-slate-800 focus:outline-purple"
                  required
                />
              </div>

              {/* Category selector */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">類別標籤</label>
                <input 
                  type="text" 
                  value={newEventCategory}
                  onChange={(e) => setNewEventCategory(e.target.value)}
                  placeholder="自訂類別..."
                  className="w-full text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-805 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {['讀書', '運動', '社團', '開會', '娛樂', '個人行程'].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNewEventCategory(preset)}
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold border transition-all cursor-pointer ${
                        newEventCategory === preset 
                          ? 'bg-purple-600 border-purple-605 text-white' 
                          : 'bg-slate-50 text-slate-500 border-slate-100 hover:bg-slate-100'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional Recurrence Fields */}
              {newEventMode === 'single' && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">行程日期</label>
                  <input 
                    type="date" 
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 focus:outline-none"
                    required
                  />
                </div>
              )}

              {newEventMode === 'weekly' && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">重複星期</label>
                  <select 
                    value={newEventDayOfWeek}
                    onChange={(e) => setNewEventDayOfWeek(Number(e.target.value))}
                    className="w-full text-xs font-bold px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 cursor-pointer"
                  >
                    <option value="1">星期一</option>
                    <option value="2">星期二</option>
                    <option value="3">星期三</option>
                    <option value="4">星期四</option>
                    <option value="5">星期五</option>
                    <option value="6">星期六</option>
                    <option value="7">星期日</option>
                  </select>
                </div>
              )}

              {newEventMode === 'monthly' && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">每月固定日期</label>
                  <select 
                    value={newEventMonthDay}
                    onChange={(e) => setNewEventMonthDay(Number(e.target.value))}
                    className="w-full text-xs font-bold px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-800 cursor-pointer"
                  >
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} 號</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">開始時間</label>
                  <input 
                    type="time" 
                    value={newEventStart}
                    onChange={(e) => setNewEventStart(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">結束時間</label>
                  <input 
                    type="time" 
                    value={newEventEnd}
                    onChange={(e) => setNewEventEnd(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-800"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">視覺色系</label>
                <div className="flex space-x-2">
                  {['blue', 'amber', 'emerald', 'rose', 'purple', 'indigo'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewEventColor(c)}
                      className={`h-5 w-5 rounded-full cursor-pointer transition-all flex items-center justify-center bg-${c}-500`}
                    >
                      {newEventColor === c && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white"></span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs transition-colors shadow-md cursor-pointer"
                >
                  確認建立個人日程
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
