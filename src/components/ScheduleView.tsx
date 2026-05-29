import React, { useState } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  X, 
  Clock, 
  Sparkles, 
  Calendar,
  Layers,
  HelpCircle
} from 'lucide-react';
import { Course, Shift, Task, UserProfile } from '../types';

interface ScheduleViewProps {
  profile: UserProfile;
  courses: Course[];
  shifts: Shift[];
  tasks: Task[];
  addCourse: (title: string, location: string, teacher: string, day: number, period: number, color: string) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  addShift: (shift: Omit<Shift, "userId" | "createdAt">) => Promise<void>;
  deleteShift: (id: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  switchView: (view: string) => void;
  dayStartHour: number;
  onOpenOnboarding?: (step: number) => void;
}

export const ScheduleView: React.FC<ScheduleViewProps> = ({
  profile,
  courses,
  shifts,
  tasks,
  addCourse,
  deleteCourse,
  addShift,
  deleteShift,
  toggleTaskComplete,
  showToast,
  switchView,
  dayStartHour,
  onOpenOnboarding
}) => {
  // Calendar Week navigation states
  const [viewDate, setViewDate] = useState<Date>(new Date('2026-05-22'));

  // Timetable view structures
  const [timeSystemMode, setTimeSystemMode] = useState<'period' | '24h'>('period');
  const [filterCourse, setFilterCourse] = useState(true);
  const [filterPersonalEvent, setFilterPersonalEvent] = useState(true);
  const [filterSingleShift, setFilterSingleShift] = useState(true);
  const [filterWeeklyShift, setFilterWeeklyShift] = useState(true);
  const [filterMonthlyShift, setFilterMonthlyShift] = useState(true);

  // Modals management
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [showPersonalEventModal, setShowPersonalEventModal] = useState(false);

  // Course modal draft structures
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseLocation, setNewCourseLocation] = useState('');
  const [newCourseTeacher, setNewCourseTeacher] = useState('');
  const [newCourseDay, setNewCourseDay] = useState(1);
  const [newCoursePeriod, setNewCoursePeriod] = useState(1);
  const [newCourseColor, setNewCourseColor] = useState('blue');

  // Personal Event modal draft structures
  const [newEventTitle, setNewEventTitle] = useState('');
  const [newEventDate, setNewEventDate] = useState('2026-05-22');
  const [newEventStart, setNewEventStart] = useState('09:00');
  const [newEventEnd, setNewEventEnd] = useState('11:00');
  const [newEventColor, setNewEventColor] = useState('purple');
  const [newEventMode, setNewEventMode] = useState<'single' | 'weekly' | 'monthly'>('single');
  const [newEventDayOfWeek, setNewEventDayOfWeek] = useState<number>(1);
  const [newEventMonthDay, setNewEventMonthDay] = useState<number>(1);
  const [newEventCategory, setNewEventCategory] = useState<string>('個人行程');
  const [newEventIsReminder, setNewEventIsReminder] = useState<boolean>(false);

  // 📌 Vague Weekly Matters (本週模糊 / 時間模糊事項)
  const [vagueItems, setVagueItems] = useState<{ id: string; weekMonday: string; title: string; completed: boolean }[]>(() => {
    const saved = localStorage.getItem('vague_weekly_items');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    // Default lovely placeholders for current week
    return [
      { id: 'vague-1', weekMonday: '2026-05-18', title: '領取慢性病藥物 💊', completed: false },
      { id: 'vague-2', weekMonday: '2026-05-18', title: '準備期中考與考點複習 📖', completed: false },
      { id: 'vague-3', weekMonday: '2026-05-18', title: '整理實習書面成果草擬（無具體時間關聯） 📝', completed: true },
    ];
  });

  const [newVagueTitle, setNewVagueTitle] = useState('');

  React.useEffect(() => {
    localStorage.setItem('vague_weekly_items', JSON.stringify(vagueItems));
  }, [vagueItems]);

  const daysOfWeekNames = ["一", "二", "三", "四", "五", "六", "日"];
  const colorPresetList = [
    { id: 'blue', border: 'border-blue-200 dark:border-blue-900', bg: 'bg-blue-50/90 dark:bg-blue-950/40', text: 'text-blue-700 dark:text-blue-300', fill: 'bg-blue-500' },
    { id: 'amber', border: 'border-amber-200 dark:border-amber-900', bg: 'bg-amber-50/90 dark:bg-amber-950/40', text: 'text-amber-700 dark:text-amber-300', fill: 'bg-amber-500' },
    { id: 'emerald', border: 'border-emerald-200 dark:border-emerald-900', bg: 'bg-emerald-50/90 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-300', fill: 'bg-emerald-500' },
    { id: 'rose', border: 'border-rose-200 dark:border-rose-900', bg: 'bg-rose-50/90 dark:bg-rose-950/40', text: 'text-rose-700 dark:text-rose-300', fill: 'bg-rose-500' },
    { id: 'purple', border: 'border-purple-200 dark:border-purple-900', bg: 'bg-purple-50/90 dark:bg-purple-950/40', text: 'text-purple-700 dark:text-purple-300', fill: 'bg-purple-500' },
    { id: 'indigo', border: 'border-indigo-200 dark:border-indigo-900', bg: 'bg-indigo-50/90 dark:bg-indigo-950/40', text: 'text-indigo-700 dark:text-indigo-300', fill: 'bg-indigo-500' }
  ];

  // Helper date conversions
  const getMonday = (d: Date): Date => {
    const dateCopy = new Date(d);
    const day = dateCopy.getDay();
    const diff = dateCopy.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(dateCopy.setDate(diff));
  };

  const currentMonday = getMonday(viewDate);
  const weekDates: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date(currentMonday);
    date.setDate(currentMonday.getDate() + i);
    weekDates.push(date);
  }

  const formatDateStr = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const navigateWeek = (dir: number) => {
    const nextDate = new Date(viewDate);
    nextDate.setDate(viewDate.getDate() + dir * 7);
    setViewDate(nextDate);
  };

  const goToToday = () => {
    setViewDate(new Date('2026-05-22'));
    showToast("已成功返回今天所在週！", "info");
  };

  const getDecimalHour = (timeStr: string) => {
    if (!timeStr) return 0;
    const parts = timeStr.split(':');
    return (parseInt(parts[0], 10) || 0) + (parseInt(parts[1], 10) || 0) / 60;
  };

  const getDurationTextFromHours = (startHour: number, endHour: number) => {
    const diffInMins = Math.round((endHour - startHour) * 60);
    const hours = Math.floor(diffInMins / 60);
    const mins = diffInMins % 60;
    if (hours === 0) return `${mins}分鐘`;
    if (mins === 0) return `${hours}小時`;
    return `${hours}小時${mins}分`;
  };

  // Safe preset classes mapping function
  const getColorClasses = (colorName: string) => {
    const spec = colorPresetList.find(c => c.id === colorName) || colorPresetList[0];
    return spec;
  };

  // Compile active layout schedule events on specific column date
  const getColEvents = (colDate: Date, colIdx: number) => {
    const events: Array<{
      id: string;
      title: string;
      desc: string;
      startHour: number;
      endHour: number;
      type: 'course' | 'shift' | 'personal' | 'ddl';
      colorStyles: string;
      origRecord: any;
    }> = [];

    const dateStr = formatDateStr(colDate);
    const dayOfWeekNum = colIdx + 1; // 1 (Mon) - 7 (Sun)

    // 1. Course schedule items (aligned on week periods)
    if (filterCourse) {
      const periodsTimes = [
        [8, 8.83], [9, 9.83], [10, 10.83], [11, 11.83], [12, 12.83],
        [13, 13.83], [14, 14.83], [15, 15.83], [16, 16.83], [17, 17.83],
        [18, 18.83], [19, 19.83], [20, 20.83]
      ];
      courses.filter(c => c.day === dayOfWeekNum).forEach(c => {
        const timeBound = periodsTimes[c.period - 1] || [8, 9];
        const cl = getColorClasses(c.color || 'blue');
        events.push({
          id: `course-${c.id}`,
          title: c.title,
          desc: `🏫 ${c.location || '課室未知'} | 👤 ${c.teacher || '未知教師'} (第 ${c.period} 節)`,
          startHour: timeBound[0],
          endHour: timeBound[1],
          type: 'course',
          colorStyles: `${cl.bg} ${cl.border} ${cl.text}`,
          origRecord: c
        });
      });
    }

    // 2. Shifts & Personal calendar items
    shifts.forEach(s => {
      let isMatch = false;
      let labelPrefix = '';
      let type: 'course' | 'shift' | 'personal' = s.isPersonalEvent ? 'personal' : 'shift';

      if (s.isPersonalEvent && !filterPersonalEvent) return;
      if (!s.isPersonalEvent) {
        if (s.type === 'single' && !filterSingleShift) return;
        if (s.type === 'weekly' && !filterWeeklyShift) return;
        if (s.type === 'monthly' && !filterMonthlyShift) return;
      }

      if (s.type === 'single' && s.date === dateStr) {
        isMatch = true;
        labelPrefix = s.isPersonalEvent ? '📅' : '💼 (單)';
      } else if (s.type === 'weekly' && s.day === dayOfWeekNum) {
        isMatch = true;
        labelPrefix = s.isPersonalEvent ? '📅 (每週)' : '💼 (每週)';
      } else if (s.type === 'monthly' && s.monthDay === colDate.getDate()) {
        isMatch = true;
        labelPrefix = s.isPersonalEvent ? '📅 (每月)' : '💼 (每月)';
      }

      if (isMatch) {
        const startDecimal = getDecimalHour(s.start);
        const endDecimal = getDecimalHour(s.end);
        const durationText = getDurationTextFromHours(startDecimal, endDecimal);
        const cl = getColorClasses(s.color || (s.isPersonalEvent ? 'purple' : 'amber'));

        events.push({
          id: `shift-${s.id}`,
          title: s.category ? `[${s.category}] ${s.remark || ''}`.trim() : (s.remark || (s.isPersonalEvent ? '個人行程' : '打工排班')),
          desc: `${labelPrefix} 時段: ${s.start} - ${s.end} ${s.hourlyRate ? `| 預估時薪: $${s.hourlyRate}` : ''}`,
          startHour: startDecimal,
          endHour: endDecimal,
          type: type,
          colorStyles: `${cl.bg} ${cl.border} ${cl.text}`,
          origRecord: s
        });
      }
    });

    // 3. Task Deadlines (DDLs) matching this dateStr
    tasks.filter(t => t.dueDate === dateStr).forEach(t => {
      const dueDecimal = getDecimalHour(t.dueTime || '23:59');
      events.push({
        id: `ddl-${t.id}`,
        title: `🚨 [DDL] ${t.title}`,
        desc: `截止: ${t.dueTime || '23:59'} | ${t.completed ? '已完成' : '待處理'}`,
        startHour: Math.max(0, dueDecimal - 0.5),
        endHour: dueDecimal,
        type: 'ddl' as any,
        colorStyles: t.completed 
          ? 'bg-slate-50 border-slate-200 text-slate-450 line-through dark:bg-slate-900/20 dark:border-slate-800/60 dark:text-slate-500' 
          : 'bg-rose-50 border-rose-300 text-rose-600 dark:bg-rose-900/10 dark:border-rose-950/80 animate-pulse font-bold',
        origRecord: t
      });
    });

    return events.sort((a, b) => a.startHour - b.startHour);
  };

  // Create Courses handler
  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCourseTitle.trim()) {
      showToast("請輸入課程有名之稱！", "error");
      return;
    }
    await addCourse(
      newCourseTitle,
      newCourseLocation,
      newCourseTeacher,
      newCourseDay,
      newCoursePeriod,
      newCourseColor
    );
    setShowCourseModal(false);
    showToast("大功告成！課程已自動佈署到排班表！", "success");
    // reset
    setNewCourseTitle('');
    setNewCourseLocation('');
    setNewCourseTeacher('');
  };

  // Create Personal Event handler
  const handleCreatePersonalEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) {
      showToast("行程名稱不得為空！", "error");
      return;
    }
    await addShift({
      type: newEventMode,
      start: newEventStart,
      end: newEventEnd,
      remark: newEventTitle,
      hourlyRate: 0,
      isPersonalEvent: true,
      isReminder: newEventIsReminder,
      category: newEventCategory.trim() || '個人行程',
      color: newEventIsReminder ? 'indigo' : newEventColor,
      ...(newEventMode === 'single' && { date: newEventDate }),
      ...(newEventMode === 'weekly' && { day: newEventDayOfWeek }),
      ...(newEventMode === 'monthly' && { monthDay: newEventMonthDay })
    });
    setShowPersonalEventModal(false);
    showToast(`個人${newEventIsReminder ? '長期提醒' : (newEventMode === 'single' ? '單次' : '規律重複')}行程已順利登錄整合配表！`, "success");
    setNewEventTitle('');
    setNewEventCategory('個人行程');
    setNewEventMode('single');
    setNewEventIsReminder(false);
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION METADATA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Calendar className="h-5.5 w-5.5 text-primary" />
            <span>個人整合行程大空表</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">智慧匯總通識課表、打工兼職安排與個人待辦事件，以多重色彩維度完整呈現一週全生活流。</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => setShowCourseModal(true)}
            className="flex items-center space-x-1 bg-primary hover:bg-primary-hover text-white text-xs font-bold px-3 py-2 rounded-xl transition-all shadow-sm select-none cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新增課堂</span>
          </button>
          <button 
            onClick={() => setShowPersonalEventModal(true)}
            className="flex items-center space-x-1 bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600 text-white text-xs font-bold px-3 py-2 rounded-xl transition-all shadow-sm select-none cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>新增單次排程</span>
          </button>
          {onOpenOnboarding && (
            <button 
              onClick={() => onOpenOnboarding(1)}
              className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/45 dark:hover:bg-emerald-900/50 text-emerald-705 text-emerald-700 dark:text-emerald-300 text-xs font-black px-3 py-2 rounded-xl border border-emerald-150/40 dark:border-emerald-900/40 transition-all cursor-pointer shadow-3xs active:scale-95 select-none"
              title="查看大空表記錄與調度指引"
            >
              <span>💡 功能指引</span>
            </button>
          )}
          <button 
            onClick={() => switchView('dashboard')}
            className="text-xs font-bold px-3 py-2 select-none text-slate-600 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
          >
            📊 回到儀表板
          </button>
        </div>
      </div>

      {/* CORE TIMETABLE MODULE BENTO LAYOUT */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
        {/* LEFT 3 COLUMNS: SCHEDULER PANEL CARD */}
        <div className="xl:col-span-3 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">一週行程整合管理器</h3>
            
            {/* Week Navigator */}
            <div className="flex items-center space-x-1 bg-slate-50 dark:bg-slate-800/40 rounded-xl p-1 border border-slate-100 dark:border-slate-850 text-xs">
              <button onClick={() => navigateWeek(-1)} className="p-1 hover:bg-white dark:hover:bg-slate-800 hover:shadow-xs rounded-lg transition-all text-slate-500 cursor-pointer">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button onClick={goToToday} className="px-2.5 py-1 hover:bg-white dark:hover:bg-slate-800 hover:shadow-xs rounded-lg transition-all font-semibold text-slate-600 dark:text-slate-300 cursor-pointer text-[10px]">
                回到今天
              </button>
              <button onClick={() => navigateWeek(1)} className="p-1 hover:bg-white dark:hover:bg-slate-800 hover:shadow-xs rounded-lg transition-all text-slate-500 cursor-pointer">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Time View Mode Toggle */}
            <div className="flex items-center bg-slate-50 dark:bg-slate-800/40 rounded-xl p-1 border border-slate-100 dark:border-slate-850 text-xs text-slate-500">
              <button 
                onClick={() => setTimeSystemMode('period')}
                className={`px-2.5 py-1 rounded-lg transition-all font-bold cursor-pointer text-[10px] ${timeSystemMode === 'period' ? 'bg-white dark:bg-slate-800 text-primary dark:text-primary-light shadow-xs' : 'hover:bg-white/40 dark:hover:bg-slate-800/30'}`}
              >
                🏫 課堂節次
              </button>
              <button 
                onClick={() => setTimeSystemMode('24h')}
                className={`px-2.5 py-1 rounded-lg transition-all font-bold cursor-pointer text-[10px] ${timeSystemMode === '24h' ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-xs' : 'hover:bg-white/40 dark:hover:bg-slate-800/30'}`}
              >
                ⏰ 24H 生活表
              </button>
            </div>
          </div>

          {/* Quick Info Tag */}
          <span className="font-mono text-xs font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 px-3 py-1 rounded-lg">
            當前定位：{formatDateStr(weekDates[0])} ~ {formatDateStr(weekDates[6])}
          </span>
        </div>

        {/* FILTERS PANEL */}
        <div className="flex flex-wrap items-center gap-4 bg-slate-50/50 dark:bg-slate-950/20 px-4 py-3 rounded-xl border border-slate-100/60 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 mb-6 font-medium">
          <span className="font-bold flex items-center gap-1.5 shrink-0"><Layers className="h-3.5 w-3.5 text-slate-400" />行程圖層：</span>
          
          <label className="flex items-center space-x-1.5 cursor-pointer select-none">
            <input type="checkbox" checked={filterCourse} onChange={(e) => setFilterCourse(e.target.checked)} className="rounded border-slate-300 text-primary h-3.5 w-3.5 cursor-pointer" />
            <span className="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary"></span>大學課程</span>
          </label>
          
          <label className="flex items-center space-x-1.5 cursor-pointer select-none">
            <input type="checkbox" checked={filterPersonalEvent} onChange={(e) => setFilterPersonalEvent(e.target.checked)} className="rounded border-slate-300 text-purple-600 h-3.5 w-3.5 cursor-pointer" />
            <span className="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-purple-500"></span>單次個人行程</span>
          </label>
          
          <label className="flex items-center space-x-1.5 cursor-pointer select-none">
            <input type="checkbox" checked={filterSingleShift} onChange={(e) => setFilterSingleShift(e.target.checked)} className="rounded border-slate-300 text-amber-600 h-3.5 w-3.5 cursor-pointer" />
            <span className="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500"></span>單打排班</span>
          </label>
          
          <label className="flex items-center space-x-1.5 cursor-pointer select-none">
            <input type="checkbox" checked={filterWeeklyShift} onChange={(e) => setFilterWeeklyShift(e.target.checked)} className="rounded border-slate-300 text-emerald-600 h-3.5 w-3.5 cursor-pointer" />
            <span className="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500"></span>每週排班</span>
          </label>
          
          <label className="flex items-center space-x-1.5 cursor-pointer select-none">
            <input type="checkbox" checked={filterMonthlyShift} onChange={(e) => setFilterMonthlyShift(e.target.checked)} className="rounded border-slate-300 text-pink-600 h-3.5 w-3.5 cursor-pointer" />
            <span className="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-pink-500"></span>每月固定</span>
          </label>
        </div>

        {/* TIMETABLE GRID RENDERING */}
        <div className={`hidden lg:block w-full overflow-x-auto ${timeSystemMode === '24h' ? 'max-h-[600px] overflow-y-auto pr-1' : ''} custom-scrollbar`}>
          <table className="w-full border-collapse text-left text-xs min-w-[800px]">
            <thead className="sticky top-0 bg-white dark:bg-slate-900 z-10 select-none pb-2 border-b border-slate-100 dark:border-slate-800">
              <tr className="bg-slate-50/50 dark:bg-slate-950/40 rounded-xl">
                <th className="py-3 px-2.5 font-bold text-slate-400 text-center w-24">時段 / 節次</th>
                {weekDates.map((date, idx) => {
                  const isToday = formatDateStr(date) === '2026-05-22';
                  return (
                    <th key={idx} className="py-2.5 px-2 font-bold text-slate-500 text-center border-l border-slate-50 dark:border-slate-850">
                      <div className="flex flex-col items-center">
                        <span className="text-slate-400 text-[10px] font-semibold">週{daysOfWeekNames[idx]}</span>
                        {isToday ? (
                          <span className="mt-1 h-6 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-[11px] shadow-sm shadow-primary/30">
                            {date.getMonth() + 1}/{date.getDate()}
                          </span>
                        ) : (
                          <span className="mt-1 font-semibold text-[11px] text-slate-600 dark:text-slate-400">
                            {date.getMonth() + 1}/{date.getDate()}
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            
            <tbody className="divide-y divide-slate-150/40 dark:divide-slate-800/40">
              {(() => {
                const colsCoveredRowsCount = Array(7).fill(0);
                
                const periodsList = [
                  { id: 1, name: '第一節', hours: '08:00 - 08:50', range: [8, 9] },
                  { id: 2, name: '第二節', hours: '09:00 - 09:50', range: [9, 10] },
                  { id: 3, name: '第三節', hours: '10:00 - 10:50', range: [10, 11] },
                  { id: 4, name: '第四節', hours: '11:00 - 11:50', range: [11, 12] },
                  { id: 5, name: '中午',   hours: '12:00 - 12:50', range: [12, 13] },
                  { id: 6, name: '第五節', hours: '13:00 - 13:50', range: [13, 14] },
                  { id: 7, name: '第六節', hours: '14:00 - 14:50', range: [14, 15] },
                  { id: 8, name: '第七節', hours: '15:00 - 15:50', range: [15, 16] },
                  { id: 9, name: '第八節', hours: '16:00 - 16:50', range: [16, 17] },
                  { id: 10, name: '第九節', hours: '17:00 - 17:50', range: [17, 18] },
                  { id: 11, name: '晚 A',  hours: '18:00 - 18:50', range: [18, 19] },
                  { id: 12, name: '晚 B',  hours: '19:00 - 19:50', range: [19, 20] },
                  { id: 13, name: '晚 C',  hours: '20:00 - 20:50', range: [20, 21] }
                ];

                const rowsList = timeSystemMode === 'period' ? periodsList : Array.from({ length: 24 }, (_, idx) => {
                  const hour = (idx + dayStartHour) % 24;
                  const nextHour = (hour + 1) % 24;
                  const startHourStr = String(hour).padStart(2, '0');
                  const endHourStr = String(nextHour).padStart(2, '0');
                  return {
                    id: hour,
                    name: `${startHourStr}:00`,
                    hours: `${startHourStr}:00 - ${endHourStr}:00`,
                    range: [hour, hour === 23 ? 24 : hour + 1]
                  };
                });

                return rowsList.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/20 dark:hover:bg-slate-800/10 transition-all">
                    {/* Time Label Row Side Column */}
                    <td className="py-2.5 px-2 text-center border-r border-slate-100 dark:border-slate-800 shrink-0 select-none bg-slate-50/20 dark:bg-slate-900/40">
                      <p className="font-extrabold text-[10px] text-slate-700 dark:text-slate-300">{row.name}</p>
                      <p className="text-[8px] font-mono text-slate-400 font-medium mt-0.5 whitespace-nowrap">{row.hours}</p>
                    </td>

                    {/* Columns representing Monday to Sunday */}
                    {weekDates.map((date, colIdx) => {
                      if (colsCoveredRowsCount[colIdx] > 0) {
                        colsCoveredRowsCount[colIdx]--;
                        return null;
                      }

                      // Retrieve events falling in this row block range
                      const activeEvents = getColEvents(date, colIdx);

                      if (timeSystemMode === 'period') {
                        // Class period alignment - show courses (課表) and DDL deadlines in this period
                        const matchEvents = activeEvents.filter(ev => {
                          if (ev.type === 'course') {
                            return ev.origRecord.period === row.id;
                          } else if (ev.type === 'ddl') {
                            // Find matching course period bracket
                            const periodStart = row.id + 7; // Approx slot start hour (e.g., Row 1 is 8 AM)
                            return ev.startHour >= periodStart - 1 && ev.startHour <= periodStart;
                          }
                          return false;
                        });

                        if (matchEvents.length > 0) {
                           return (
                            <td key={colIdx} className="p-1 px-1.5 border-l border-slate-100 dark:border-slate-800 align-top max-w-[120px] w-[13.5%]">
                              <div className="flex flex-col space-y-1">
                                {matchEvents.map((ev, evIdx) => (
                                  <div 
                                    key={evIdx} 
                                    title={`${ev.title}\n${ev.desc}`}
                                    className={`rounded-xl border border-dashed select-none relative group transition-all text-left ${
                                      ev.origRecord?.isReminder 
                                        ? 'p-0.5 py-1 px-1.5 text-[9px] border-l-4 border-l-indigo-500 border-r-0 border-y-0 text-indigo-700 font-extrabold bg-indigo-50/75 dark:bg-slate-900/60' 
                                        : ev.type === 'ddl'
                                          ? 'p-1 py-1 px-1.5 text-[9.5px] border-l-4 border-l-rose-500 border-r-0 border-y-0 text-rose-700 dark:text-rose-400 font-extrabold'
                                          : 'p-2'
                                    } ${ev.colorStyles}`}
                                  >
                                    <div className="flex items-center justify-between gap-1 leading-none select-none">
                                      <span className="text-[7px] font-black uppercase tracking-wider bg-white/70 px-1 py-0.2 rounded-md">
                                        {ev.type === 'course' ? '課' : (ev.type === 'ddl' ? '期限' : '提醒')}
                                      </span>
                                      <button 
                                        onClick={async () => {
                                          if (ev.type === 'course') {
                                            await deleteCourse(ev.origRecord.id);
                                            showToast("已成功將課程在課表刪退！", "success");
                                          } else if (ev.type === 'ddl') {
                                            await toggleTaskComplete(ev.origRecord.id);
                                            showToast("已對應切換待辦任務狀態！", "success");
                                          } else {
                                            await deleteShift(ev.origRecord.id);
                                            showToast("已將日程移去！", "success");
                                          }
                                        }}
                                        className="h-3.5 w-3.5 hover:bg-red-50 hover:text-red-500 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0 absolute top-1 right-1 bg-white/95 shadow-3xs z-10"
                                        title={ev.type === 'ddl' ? '標記狀態完成' : '刪除'}
                                      >
                                        <X className="h-2 w-2" />
                                      </button>
                                    </div>
                                    <p className="font-extrabold text-[9.5px] truncate mt-1 leading-tight">{ev.title}</p>
                                    <p className="text-[8px] opacity-75 truncate">{ev.type === 'course' ? ev.origRecord.location : ev.origRecord.dueTime || ev.origRecord.start}</p>
                                  </div>
                                ))}
                              </div>
                            </td>
                          );
                        }
                      } else {
                        // 24-Hour living layout (dynamic spanning structure for large tasks or long working shifts)
                        const exactHourMatch = activeEvents.filter(ev => {
                          const evStart = ev.startHour;
                          return evStart >= row.id && evStart < (row.id + 1);
                        });

                        if (exactHourMatch.length > 0) {
                          const ev = exactHourMatch[0];
                          const spanInHours = Math.max(1, Math.round(ev.endHour - ev.startHour));
                          colsCoveredRowsCount[colIdx] = spanInHours - 1;

                          const isReminder = ev.origRecord?.isReminder;
                          const isDDL = ev.type === 'ddl';

                          return (
                            <td 
                              key={colIdx} 
                              rowSpan={spanInHours}
                              className={`p-1 px-1.5 border-l border-slate-100 dark:border-slate-800 align-top max-w-[120px] w-[13.5%] align-middle ${
                                isReminder ? 'bg-indigo-50/10' : isDDL ? 'bg-rose-50/10' : 'bg-blue-50/5'
                              } animate-fade-in`}
                            >
                              <div 
                                title={`${ev.title}\n${ev.desc}`}
                                className={`rounded-xl border select-none h-full flex flex-col justify-between group relative transition-all text-left ${
                                  isReminder 
                                    ? 'p-1.5 border-l-4 border-l-indigo-500 border-r-0 border-y-0 text-indigo-700 bg-indigo-50/75 dark:bg-slate-900/60 leading-tight rounded-md' 
                                    : isDDL
                                      ? 'p-1.5 border-l-4 border-l-rose-500 border-r-0 border-y-0 text-rose-700 bg-rose-50/75 dark:bg-slate-900/60 leading-tight rounded-md'
                                      : 'p-2.5'
                                } ${ev.colorStyles}`}
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-1 leading-none">
                                    <span className="text-[7px] font-black uppercase tracking-wider bg-white/75 px-1.5 py-0.2 rounded-md">
                                      {ev.type === 'course' ? '科目' : (isDDL ? '期限' : isReminder ? '提醒' : '班表')}
                                    </span>
                                    <span className="text-[7.5px] font-bold opacity-70 font-mono shrink-0">
                                      {isDDL ? ev.origRecord.dueTime : `${ev.origRecord.start} - ${ev.origRecord.end}`}
                                    </span>
                                    <button 
                                      onClick={async () => {
                                        if (ev.type === 'course') {
                                          await deleteCourse(ev.origRecord.id);
                                          showToast("已成功卸載課程行程！", "success");
                                        } else if (isDDL) {
                                          await toggleTaskComplete(ev.origRecord.id);
                                          showToast("已對應切換待辦任務狀態！", "success");
                                        } else {
                                          await deleteShift(ev.origRecord.id);
                                          showToast("已為您剔除此登班或排程！", "success");
                                        }
                                      }}
                                      className="h-3.5 w-3.5 hover:bg-red-50 hover:text-red-500 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shrink-0 absolute top-1 right-1 bg-white/95 shadow-3xs z-10"
                                      title={isDDL ? '完成' : '刪除'}
                                    >
                                      <X className="h-2 w-2" />
                                    </button>
                                  </div>
                                  <p className={`font-extrabold tracking-tight truncate mt-1 leading-tight ${isReminder || isDDL ? 'text-[9.5px]' : 'text-[10.5px] mt-1.5'}`}>
                                    {ev.title}
                                  </p>
                                  {!isReminder && !isDDL && (
                                    <p className="text-[8px] opacity-75 mt-0.5 leading-normal">{ev.desc}</p>
                                  )}
                                </div>
                                {!isReminder && !isDDL && (
                                  <span className="text-[7px] text-right font-semibold mt-2 opacity-70 font-mono block">
                                    ⏱️ {getDurationTextFromHours(ev.startHour, ev.endHour)}
                                  </span>
                                )}
                              </div>
                            </td>
                          );
                        }
                      }

                      // Empty Cell Fallback
                      return <td key={colIdx} className="p-1.5 border-l border-slate-100 dark:border-slate-800 max-w-[120px] w-[13.5%] min-h-[44px]"></td>;
                    })}
                  </tr>
                ));
              })()}
            </tbody>
          </table>
        </div>

        {/* MOBILE REFINED WEEK TIMETABLE (lg:hidden) */}
        <div className="lg:hidden space-y-4">
          {weekDates.map((date, idx) => {
            const activeEvents = getColEvents(date, idx);
            const dateStr = formatDateStr(date);
            const isToday = dateStr === '2026-05-22';
            
            const filteredEventsForMobile = timeSystemMode === 'period' 
              ? activeEvents.filter(ev => ev.type === 'course') 
              : activeEvents;

            return (
              <div 
                key={idx} 
                className={`rounded-2xl border p-4 transition-all ${
                  isToday 
                    ? 'bg-primary-light/50 dark:bg-slate-900 border-primary/30 dark:border-primary-hover shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-3 border-b border-slate-100 dark:border-slate-800/40 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className={`text-xs font-black px-2 py-0.5 rounded-lg ${
                      isToday 
                        ? 'bg-primary text-white shadow-3xs'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}>
                      週{daysOfWeekNames[idx]}
                    </span>
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {date.getMonth() + 1}/{date.getDate()}
                    </span>
                  </div>
                  {isToday && (
                    <span className="text-[9px] font-extrabold text-primary dark:text-primary-light uppercase tracking-wider animate-pulse">
                      ● 今日
                    </span>
                  )}
                </div>

                {filteredEventsForMobile.length === 0 ? (
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center py-2.5 font-medium italic">
                    {timeSystemMode === 'period' ? '本日無課堂安排 ✨' : '本日無安排事項 ✨'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {filteredEventsForMobile.map((ev, evIdx) => {
                      const isCourse = ev.type === 'course';
                      return (
                        <div 
                          key={evIdx}
                          className={`p-2.5 rounded-xl border border-dashed text-left relative group transition-all ${ev.colorStyles}`}
                        >
                          <div className="flex items-center justify-between gap-1 leading-none mb-1.5">
                            <span className="text-[7.5px] font-black uppercase tracking-wider bg-white/80 dark:bg-slate-900/60 px-1.5 py-0.5 rounded">
                              {isCourse ? '課堂' : (ev.type === 'personal' ? '個人' : '打工')}
                            </span>
                            <button 
                              onClick={async () => {
                                if (isCourse) {
                                  await deleteCourse(ev.origRecord.id);
                                  showToast("已成功將課程在課表刪退！", "success");
                                } else {
                                  await deleteShift(ev.origRecord.id);
                                  showToast("已將日程移去！", "success");
                                }
                              }}
                              className="h-4.5 w-4.5 bg-white/90 dark:bg-slate-850 text-slate-400 hover:text-red-500 hover:bg-rose-100 rounded-lg flex items-center justify-center shadow-3xs cursor-pointer focus:outline-none"
                              title="刪除"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </div>
                          <p className="font-extrabold text-xs text-slate-800 dark:text-slate-100">{ev.title}</p>
                          <p className="text-[10px] opacity-85 mt-1 font-semibold flex items-center gap-1">
                            <span>⏱️</span>
                            <span>
                              {isCourse 
                                ? `第 ${ev.origRecord.period} 節課 (${ev.origRecord.location || '教室未填寫'})` 
                                : `${ev.origRecord.start} - ${ev.origRecord.end}`}
                            </span>
                          </p>
                          {ev.origRecord.remark && (
                            <p className="text-[9px] opacity-75 mt-0.5 truncate">{ev.origRecord.remark}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        </div>

        {/* RIGHT 1 COLUMN: TIME-VAGUE WEEKLY MATTERS CHECKLIST (本週事項) */}
        <div className="xl:col-span-1 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 pb-2.5 border-b border-indigo-150/40 dark:border-indigo-900/30">
            <Sparkles className="h-4 w-4 text-indigo-500 animate-pulse" />
            <h4 className="font-extrabold text-xs tracking-tight text-slate-800 dark:text-slate-200">📌 本週備忘與模糊事項</h4>
          </div>
          
          <p className="text-[10px] text-slate-450 dark:text-slate-500 leading-normal font-bold">
            週一至週日無確切或特定安排的時間模糊單週事項（如領藥、返營、期中複習、固定習慣等），可於此添加、勾選，跨週自動整理。
          </p>

          {/* Quick Add Form */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              if (!newVagueTitle.trim()) return;
              const activeWeekMonday = formatDateStr(weekDates[0]);
              const newItem = {
                id: `vague-${Date.now()}`,
                weekMonday: activeWeekMonday,
                title: newVagueTitle.trim(),
                completed: false
              };
              setVagueItems(prev => [...prev, newItem]);
              setNewVagueTitle('');
              showToast("已成功記下一筆本週模糊行程備忘事項！", "success");
            }}
            className="flex items-center gap-1.5"
          >
            <input 
              type="text"
              placeholder="新增模糊事項 (如: 領慢性健康藥)"
              value={newVagueTitle}
              onChange={(e) => setNewVagueTitle(e.target.value)}
              className="flex-1 bg-white dark:bg-slate-950/20 text-[10.5px] px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:border-indigo-400 dark:focus:border-indigo-900 font-bold"
            />
            <button 
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg p-1.5 cursor-pointer flex items-center justify-center transition-all flex-shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Current week's items checklist */}
          {(() => {
            const activeWeekMonday = formatDateStr(weekDates[0]);
            const filtered = vagueItems.filter(item => item.weekMonday === activeWeekMonday);

            if (filtered.length === 0) {
              return (
                <div className="text-center py-7 bg-slate-50 dark:bg-slate-950/20 border border-slate-150/60 border-dashed rounded-xl">
                  <p className="text-[10px] text-slate-450 dark:text-slate-500 font-extrabold italic">本週尚無模糊備忘事項 🍀</p>
                </div>
              );
            }

            return (
              <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1 select-none custom-scrollbar">
                {filtered.map(item => (
                  <div 
                    key={item.id}
                    className={`flex items-start gap-2 p-2 rounded-xl border transition-all ${
                      item.completed 
                        ? 'bg-slate-100/45 border-slate-100 text-slate-400 dark:bg-slate-900/30 dark:border-slate-850/40' 
                        : 'bg-white border-slate-150/45 dark:bg-slate-900 dark:border-slate-800 text-slate-700'
                    }`}
                  >
                    <input 
                      type="checkbox"
                      checked={item.completed}
                      onChange={() => {
                        setVagueItems(prev => prev.map(o => o.id === item.id ? { ...o, completed: !o.completed } : o));
                      }}
                      className="rounded border-slate-350 text-indigo-650 h-3.5 w-3.5 mt-0.5 cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`text-[10.5px] font-bold break-words leading-tight ${item.completed ? 'line-through text-slate-400 dark:text-slate-550' : 'text-slate-755 dark:text-slate-200'}`}>
                        {item.title}
                      </p>
                    </div>
                    <button 
                      onClick={() => {
                        setVagueItems(prev => prev.filter(o => o.id !== item.id));
                        showToast("已刪除模糊事項", "info");
                      }}
                      className="text-slate-305 hover:text-red-500 p-0.5 rounded cursor-pointer transition-colors"
                      title="刪除"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            );
          })()}
        </div>

      </div>

      {/* ================= MODALS SECTION ================= */}
      
      {/* 1. Modal Dialog: Add Course */}
      {showCourseModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-slate-905 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl max-w-sm w-full relative">
            <button 
              onClick={() => setShowCourseModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div className="flex items-center space-x-2 text-primary">
                <Sparkles className="h-5 w-5 animate-pulse" />
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">新增每週固定 大學課程</h4>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">課程名稱 (例如: 計算機概論、微積分)</label>
                <input 
                  type="text" 
                  value={newCourseTitle}
                  onChange={(e) => setNewCourseTitle(e.target.value)}
                  placeholder="請填入科目名稱..."
                  className="w-full text-xs font-semibold px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-blue"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">授課教師</label>
                  <input 
                    type="text" 
                    value={newCourseTeacher}
                    onChange={(e) => setNewCourseTeacher(e.target.value)}
                    placeholder="講師姓名..."
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">上課教室 (Location)</label>
                  <input 
                    type="text" 
                    value={newCourseLocation}
                    onChange={(e) => setNewCourseLocation(e.target.value)}
                    placeholder="如: 資工系館 102"
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">星期幾上課</label>
                  <select 
                    value={newCourseDay}
                    onChange={(e) => setNewCourseDay(parseInt(e.target.value, 10))}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  >
                    <option value={1}>星期一 (Monday)</option>
                    <option value={2}>星期二 (Tuesday)</option>
                    <option value={3}>星期三 (Wednesday)</option>
                    <option value={4}>星期四 (Thursday)</option>
                    <option value={5}>星期五 (Friday)</option>
                    <option value={6}>星期六 (Saturday)</option>
                    <option value={7}>星期日 (Sunday)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">上課節次</label>
                  <select 
                    value={newCoursePeriod}
                    onChange={(e) => setNewCoursePeriod(parseInt(e.target.value, 10))}
                    className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  >
                    <option value={1}>第一節 (08:00 - 08:50)</option>
                    <option value={2}>第二節 (09:00 - 09:50)</option>
                    <option value={3}>第三節 (10:00 - 10:50)</option>
                    <option value={4}>第四節 (11:00 - 11:50)</option>
                    <option value={5}>中午 (12:00 - 12:50)</option>
                    <option value={6}>第五節 (13:00 - 13:50)</option>
                    <option value={7}>第六節 (14:00 - 14:50)</option>
                    <option value={8}>第七節 (15:00 - 15:50)</option>
                    <option value={9}>第八節 (16:00 - 16:50)</option>
                    <option value={10}>第九節 (17:00 - 17:50)</option>
                    <option value={11}>晚 A (18:00 - 18:50)</option>
                    <option value={12}>晚 B (19:00 - 19:50)</option>
                    <option value={13}>晚 C (20:00 - 20:50)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">標籤彩標設計</label>
                <div className="flex space-x-2">
                  {colorPresetList.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNewCourseColor(c.id)}
                      className={`h-6 w-6 rounded-full ${c.fill} cursor-pointer transition-all duration-150 relative flex items-center justify-center`}
                    >
                      {newCourseColor === c.id && (
                        <span className="h-2 w-2 rounded-full bg-white animate-scale-up"></span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-black text-xs transition-all shadow-md active:scale-98 select-none cursor-pointer"
                >
                  確認登錄此課程
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal Dialog: Add Personal Event */}
      {showPersonalEventModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-slate-905 p-6 rounded-3xl border border-slate-100 dark:border-slate-800 shadow-2xl max-w-sm w-full relative">
            <button 
              onClick={() => setShowPersonalEventModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <form onSubmit={handleCreatePersonalEvent} className="space-y-4">
              <div className="flex items-center space-x-2 text-purple-600">
                <Calendar className="h-5 w-5 animate-pulse" />
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">新增個人整合日程（規律重複）</h4>
              </div>

              {/* Recurrence Mode Selector */}
              <div className="text-xs">
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1.5">重複性質安排</label>
                <div className="grid grid-cols-3 gap-1 bg-slate-50 dark:bg-slate-900/60 p-1 rounded-xl text-[10px] select-none">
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
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">行程名稱 (例如: 社團大會、校友聚餐、約會)</label>
                <input 
                  type="text" 
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="請填寫行程要務..."
                  className="w-full text-xs font-semibold px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-purple"
                  required
                />
              </div>

              {/* Category input with preset tags */}
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">類別標籤 (例如: 讀書、運動、社團、娛樂)</label>
                <input 
                  type="text" 
                  value={newEventCategory}
                  onChange={(e) => setNewEventCategory(e.target.value)}
                  placeholder="請填寫或選擇分類標籤..."
                  className="w-full text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-705 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {['讀書', '運動', '社團', '開會', '娛樂', '個人行程'].map(preset => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNewEventCategory(preset)}
                      className={`px-1.5 py-0.5 rounded-md text-[9px] font-bold border transition-all cursor-pointer ${
                        newEventCategory === preset 
                          ? 'bg-purple-600 border-purple-605 text-white shadow-3xs' 
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-550 border-slate-100 hover:bg-slate-100'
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
                    className="w-full text-xs font-semibold px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none"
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
                    className="w-full text-xs font-bold px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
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
                    className="w-full text-xs font-bold px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-750 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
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
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">結束時間</label>
                  <input 
                    type="time" 
                    value={newEventEnd}
                    onChange={(e) => setNewEventEnd(e.target.value)}
                    className="w-full text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                    required
                  />
                </div>
              </div>

              {/* Highlight Option for Longterm Reminder/Thin-bar style */}
              <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-900/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                <input 
                  type="checkbox"
                  id="chk-newEventIsReminder"
                  checked={newEventIsReminder}
                  onChange={(e) => setNewEventIsReminder(e.target.checked)}
                  className="rounded border-slate-350 text-purple-600 h-4 w-4 cursor-pointer"
                />
                <label htmlFor="chk-newEventIsReminder" className="text-[10px] font-bold text-slate-600 dark:text-slate-300 cursor-pointer select-none">
                  📌 設為「長期提醒」（期中考、領藥等）
                  <span className="block text-[8px] font-medium text-slate-400 mt-0.5">啟用後，日程表將以不占版面的超細條（低高度）精緻呈現</span>
                </label>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-extrabold text-slate-400 mb-1">視覺色系設計</label>
                <div className="flex space-x-2">
                  {colorPresetList.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setNewEventColor(c.id)}
                      className={`h-6 w-6 rounded-full ${c.fill} cursor-pointer transition-all duration-150 relative flex items-center justify-center`}
                    >
                      {newEventColor === c.id && (
                        <span className="h-2 w-2 rounded-full bg-white animate-scale-up"></span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-black text-xs transition-all shadow-md active:scale-98 select-none cursor-pointer"
                >
                  確認添加此行程
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
