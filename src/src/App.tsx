import { useState, useEffect } from 'react';
import { FirebaseProvider, useFirebase } from './FirebaseContext';
import { LoginScreen } from './components/LoginScreen';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { TasksView } from './components/TasksView';
import { MoneyView } from './components/MoneyView';
import { SettingsView } from './components/SettingsView';
import { ScheduleView } from './components/ScheduleView';
import { OnboardingModal } from './components/OnboardingModal';
import { Course, Shift, Task, UserProfile } from './types';
import { CheckCircle2, AlertTriangle, Info, LayoutDashboard, CheckSquare, Wallet, Settings, Sparkles, Calendar } from 'lucide-react';

import {
  initialProfile,
  initialCourses,
  initialShifts,
  initialTasks
} from './initialData';

function MainAppLayout() {
  const {
    user,
    userProfile,
    courses,
    shifts,
    tasks,
    loading,
    firebaseConfigured,
    login,
    logout,
    updateProfile,
    updateNotificationPreferences,
    markNotificationRead,
    markAllNotificationsRead,
    addCourse,
    deleteCourse,
    addShift,
    deleteShift,
    addTask,
    toggleTaskComplete,
    deleteTask
  } = useFirebase();

  // Navigation viewport state
  const [currentView, setCurrentView] = useState('dashboard');

  // Dark mode state and effect hook (Forced always false for Requirement 2)
  const [darkMode, setDarkMode] = useState(false);

  const toggleDarkMode = () => {
    showToast("系統深色模式已停用，改為極簡明亮質感風格", "info");
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('uniflow_dark_theme', 'false');
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Color palette presets definition
  const themePresets: Record<string, { primary: string; hover: string; light: string; lightDark: string }> = {
    indigo: {
      primary: '#4f46e5',
      hover: '#4338ca',
      light: '#eff6ff',
      lightDark: '#1e1b4b'
    },
    emerald: {
      primary: '#059669',
      hover: '#047857',
      light: '#ecfdf5',
      lightDark: '#064e3b'
    },
    amber: {
      primary: '#d97706',
      hover: '#b45309',
      light: '#fffbeb',
      lightDark: '#78350f'
    },
    purple: {
      primary: '#7c3aed',
      hover: '#6d28d9',
      light: '#f5f3ff',
      lightDark: '#3b0764'
    },
    rose: {
      primary: '#e11d48',
      hover: '#be123c',
      light: '#fff1f2',
      lightDark: '#4c0519'
    }
  };

  // Accent theme state and effect
  const [themeAccent, setThemeAccent] = useState<'indigo' | 'emerald' | 'amber' | 'purple' | 'rose'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('uniflow_theme_accent') as any) || 'indigo';
    }
    return 'indigo';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const root = document.documentElement;
      const colors = themePresets[themeAccent] || themePresets.indigo;
      root.style.setProperty('--primary-color', colors.primary);
      root.style.setProperty('--primary-color-hover', colors.hover);
      root.style.setProperty('--primary-color-light', colors.light);
      root.style.setProperty('--primary-color-light-dark', colors.lightDark);
      localStorage.setItem('uniflow_theme_accent', themeAccent);
    }
  }, [themeAccent]);

  // Lifted Day Start Hour state for 24H Living view
  const [dayStartHour, setDayStartHour] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      return Number(localStorage.getItem('uniflow_day_start_hour') || '0');
    }
    return 0;
  });

  const handleSetDayStartHour = (hour: number) => {
    setDayStartHour(hour);
    if (typeof window !== 'undefined') {
      localStorage.setItem('uniflow_day_start_hour', String(hour));
    }
  };
  
  // Custom toast notification states
  const [toasts, setToasts] = useState<Array<{ id: string; message: string; type: 'success' | 'error' | 'info' }>>([]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = String(Date.now() + Math.random());
    setToasts(curr => [...curr, { id, message, type }]);
    setTimeout(() => {
      setToasts(curr => curr.filter(t => t.id !== id));
    }, 4500);
  };

  // State mapping for Guest Mode (LocalStorage fallback)
  const [isGuest, setIsGuest] = useState(false);
  const [guestProfile, setGuestProfile] = useState<UserProfile>(initialProfile);
  const [guestCourses, setGuestCourses] = useState<Course[]>(initialCourses);
  const [guestShifts, setGuestShifts] = useState<Shift[]>(initialShifts);
  const [guestTasks, setGuestTasks] = useState<Task[]>(initialTasks);

  // User onboarding state
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState<number>(0);

  const handleOpenOnboarding = (step: number = 0) => {
    setOnboardingStep(step);
    setOnboardingOpen(true);
  };

  // Import, backup and safe state repair logic handler
  const handleImportAllData = async (data: { profile?: UserProfile; courses?: Course[]; shifts?: Shift[]; tasks?: Task[] }) => {
    try {
      if (isGuest) {
        if (data.profile) {
          const updatedProfile = { ...guestProfile, ...data.profile, name: data.profile.name || guestProfile.name, role: data.profile.role || guestProfile.role };
          setGuestProfile(updatedProfile);
          localStorage.setItem('guest_profile', JSON.stringify(updatedProfile));
        }
        if (data.courses) {
          setGuestCourses(data.courses);
          localStorage.setItem('guest_courses', JSON.stringify(data.courses));
        }
        if (data.shifts) {
          setGuestShifts(data.shifts);
          localStorage.setItem('guest_shifts', JSON.stringify(data.shifts));
        }
        if (data.tasks) {
          setGuestTasks(data.tasks);
          localStorage.setItem('guest_tasks', JSON.stringify(data.tasks));
        }
      } else {
        // Clear all existing
        const coursePromises = courses.map(c => deleteCourse(c.id));
        const shiftPromises = shifts.map(s => deleteShift(s.id));
        const taskPromises = tasks.map(t => deleteTask(t.id));
        await Promise.all([...coursePromises, ...shiftPromises, ...taskPromises]);

        // Restoring database records carefully
        if (data.profile) {
          await updateProfile(data.profile.name, data.profile.role);
          if (data.profile.notificationPreferences) {
            await updateNotificationPreferences(data.profile.notificationPreferences);
          }
        }
        if (data.courses) {
          for (const c of data.courses) {
            await addCourse(c.title, c.location, c.day, c.period);
          }
        }
        if (data.shifts) {
          for (const s of data.shifts) {
            await addShift({
              type: s.type,
              day: s.day,
              monthDay: s.monthDay,
              date: s.date,
              start: s.start,
              end: s.end,
              hourlyRate: s.hourlyRate || 190,
              remark: s.remark || '',
              isPersonalEvent: s.isPersonalEvent,
              category: s.category || '',
              isReminder: s.isReminder
            });
          }
        }
        if (data.tasks) {
          for (const t of data.tasks) {
            await addTask(t.title, t.dueDate, t.dueTime);
          }
        }
      }
    } catch (err: any) {
      console.error("Core database restore exception:", err);
      throw err;
    }
  };

  // Shared state for Today's AI Schedule analysis
  const [todayAIAnalysis, setTodayAIAnalysis] = useState<string | null>(null);
  const [isAnalyzingToday, setIsAnalyzingToday] = useState(false);

  // Generate Today's AI Schedule Analysis using server-side Gemini API
  const handleGenerateTodayAIAnalysis = async () => {
    setIsAnalyzingToday(true);
    try {
      const now = new Date();
      const getLocalDateString = (d: Date) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const date = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${date}`;
      };
      const todayStr = getLocalDateString(now);
      const todayDayOfWeek = now.getDay() === 0 ? 7 : now.getDay();

      const todayCourses = activeCourses.filter(c => c.day === todayDayOfWeek);
      const todayShifts = activeShifts.filter(s => {
        if (s.isPersonalEvent) {
          return s.type === 'single' && s.date === todayStr;
        } else {
          if (s.type === 'single' && s.date === todayStr) return true;
          if (s.type === 'weekly' && s.day === todayDayOfWeek) return true;
          if (s.type === 'monthly' && s.monthDay === now.getDate()) return true;
        }
        return false;
      });
      const todayTasks = activeTasks.filter(t => t.dueDate === todayStr);

      const courseDetails = todayCourses.map(c => `- 🏫 課程：【${c.title}】@ ${c.location}（第${c.period}節）`).join('\n');
      const shiftDetails = todayShifts.map(s => `- ${s.isPersonalEvent ? '📅 個人行程' : '💼 打工排班'}：【${s.remark || '未填寫備註'}】(${s.start} - ${s.end})${s.isPersonalEvent ? '' : ` | 時薪: $${s.hourlyRate || 190}`}`).join('\n');
      const taskDetails = todayTasks.map(t => `- 🚩 待辦項目：【${t.title}】(到期時間：${t.dueTime || '23:59'})[${t.completed ? '已完成' : '未完成！特別注意'}]`).join('\n');

      const promptText = `你現在是 UniFlow AI 智慧秘書，請針對使用者今天 (${todayStr}) 的行程數據進行快速智慧分析。

以下是使用者今天的日程安排與待辦任務：
【今日課程】
${courseDetails || '（本日無課堂）'}

【今日打工與個人日程】
${shiftDetails || '（本日無排班或個人日程）'}

【今日到期待辦任務】
${taskDetails || '（本日無急迫到期代辦）'}

請幫我完成以下任務：
1. **分析行程衝突與時間壓力評估**。看看課堂與打工、個人日程重疊或靠得太近的情況（例如，打工與下一節課或前一節課間隔不到半小時，或者打工時間長達 4 小時以上而沒有足夠緩衝），以及今日到期任務帶來的潛在焦慮或壓力。
2. **規劃/推薦最佳休息與自習時段**。指出今天全天空檔最大的黃金時段是什麼時候，並建議如何分配這段時間（例如用於專注自習、做今天的作業，或是進行 40 分鐘的深呼吸與適當休息）。
3. **UniFlow 能量微提醒**。用極具同理心、熱心且幽默的溫慢口吻（符合「UniFlow AI 課業與打工小秘書」的設定），給使用者一句鼓舞人心、具體可行的打氣與管理溫馨建議！

格式限制：
- 請使用 Markdown 格式輸出。
- 行文務必簡巧雅緻、排班易讀。
- 嚴禁提及程式碼或任何技術術語（如 process.env、JSON、API 等），純粹以智慧秘書分析的角度溫暖輸出！`;

      const response = await fetch('/api/ai/assistant', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          context: {
            profile: activeProfile,
            todayCourses,
            todayShifts,
            todayTasks,
            currentTimeStr: new Date().toISOString()
          }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "智慧分析失敗！");
      }

      setTodayAIAnalysis(data.text);
      if (typeof window !== 'undefined') {
        localStorage.setItem('today_ai_analysis', data.text);
      }
      return data.text;
    } catch (err: any) {
      console.error("Generate AI analysis error:", err);
      throw err;
    } finally {
      setIsAnalyzingToday(false);
    }
  };

  // Synchronously fetch and bootstrap Guest profile on mount or on state switch
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedGuest = localStorage.getItem('guest_mode_status');
      if (storedGuest === 'active') {
        setIsGuest(true);
      }

      // Restore saved AI analysis
      const savedAnalysis = localStorage.getItem('today_ai_analysis');
      if (savedAnalysis) {
        setTodayAIAnalysis(savedAnalysis);
      }

      // Check for saved local items
      const localProfile = localStorage.getItem('guest_profile');
      if (localProfile) {
        try { setGuestProfile(JSON.parse(localProfile)); } catch {}
      }
      const localCourses = localStorage.getItem('guest_courses');
      if (localCourses) {
        try { setGuestCourses(JSON.parse(localCourses)); } catch {}
      }
      const localShifts = localStorage.getItem('guest_shifts');
      if (localShifts) {
        try { setGuestShifts(JSON.parse(localShifts)); } catch {}
      }
      const localTasks = localStorage.getItem('guest_tasks');
      if (localTasks) {
        try { setGuestTasks(JSON.parse(localTasks)); } catch {}
      }

      // Check if first-run onboarding has completed
      const onboarded = localStorage.getItem('uniflow_onboarded');
      if (onboarded !== 'true') {
        setOnboardingOpen(true);
        localStorage.setItem('uniflow_onboarded', 'true');
      }
    }
  }, []);

  const handleEnterGuestMode = () => {
    setIsGuest(true);
    localStorage.setItem('guest_mode_status', 'active');
    showToast("已載入訪客體驗模式！您的所有行程計薪均保存在此瀏覽器 ✨", "info");
  };

  const handleLeaveGuestModeOrLogout = async () => {
    if (isGuest) {
      setIsGuest(false);
      localStorage.removeItem('guest_mode_status');
      showToast("您已離開訪客模式！", "info");
    } else {
      await logout();
      showToast("成功登出帳戶", "info");
    }
  };

  const handleSystemResetAndFlush = async (seedDemo: boolean = false) => {
    const confirmMsg = seedDemo 
      ? "確定要將系統全新重設，並重新植入一組完整的「大學生智慧示範課表與多軌打工作業數據」嗎？這將會覆蓋您目前的設定與所有自訂日程。" 
      : "確定要執行「極簡全盤初始化」嗎？這將會清除您所有的課程、打工排班班表、待辦報告、以及智慧分析紀錄。此動作不可逆！";
    
    if (confirm(confirmMsg)) {
      localStorage.removeItem('today_ai_analysis');
      setTodayAIAnalysis(null);

      const targetCourses = seedDemo ? initialCourses : [];
      const targetShifts = seedDemo ? initialShifts : [];
      const targetTasks = seedDemo ? initialTasks : [];
      const targetProfile = { ...initialProfile, name: "王小明", role: "大學生" };

      try {
        if (isGuest) {
          localStorage.setItem('guest_profile', JSON.stringify(targetProfile));
          localStorage.setItem('guest_courses', JSON.stringify(targetCourses));
          localStorage.setItem('guest_shifts', JSON.stringify(targetShifts));
          localStorage.setItem('guest_tasks', JSON.stringify(targetTasks));
          
          setGuestProfile(targetProfile);
          setGuestCourses(targetCourses);
          setGuestShifts(targetShifts);
          setGuestTasks(targetTasks);
          
          showToast(seedDemo ? "示範排程範本重新植入成功！ 🎉" : "系統極簡初始化重置成功！ 🎉", "success");
        } else {
          showToast("正為您重刻與更新雲端資料項目中，請稍候...", "info");
          await handleImportAllData({
            profile: targetProfile,
            courses: targetCourses,
            shifts: targetShifts,
            tasks: targetTasks
          });
          showToast(seedDemo ? "雲端示範排程範本重新植入成功！ 🎉" : "雲端資料庫系統初始化完全清空！ 🎉", "success");
        }
      } catch (error) {
        console.error("System reset failed:", error);
        showToast("系統初始化重置失敗，請重試", "error");
      }
    }
  };

  // Active resource states delegation wrappers
  const activeProfile = isGuest ? guestProfile : (userProfile || initialProfile);
  const activeCourses = isGuest ? guestCourses : courses;
  const activeShifts = isGuest ? guestShifts : shifts;
  const activeTasks = isGuest ? guestTasks : tasks;

  // Wrapped updater logic handlers
  const handleUpdateProfile = async (name: string, role: string) => {
    if (isGuest) {
      const updated = { ...guestProfile, name, role, updatedAt: new Date().toISOString() };
      setGuestProfile(updated);
      localStorage.setItem('guest_profile', JSON.stringify(updated));
    } else {
      await updateProfile(name, role);
    }
  };

  const handleUpdateNotificationPreferences = async (newPrefs: UserProfile['notificationPreferences']) => {
    if (isGuest) {
      const updated = { ...guestProfile, notificationPreferences: newPrefs, updatedAt: new Date().toISOString() };
      setGuestProfile(updated);
      localStorage.setItem('guest_profile', JSON.stringify(updated));
    } else {
      await updateNotificationPreferences(newPrefs);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    if (isGuest) {
      const currentReadIds = guestProfile.readNotificationIds || [];
      const updatedIds = currentReadIds.includes(id) ? currentReadIds : [...currentReadIds, id];
      const updated = { ...guestProfile, readNotificationIds: updatedIds, updatedAt: new Date().toISOString() };
      setGuestProfile(updated);
      localStorage.setItem('guest_profile', JSON.stringify(updated));
    } else {
      await markNotificationRead(id);
    }
  };

  const handleMarkAllNotificationsRead = async (ids: string[]) => {
    if (isGuest) {
      const currentReadIds = [...(guestProfile.readNotificationIds || [])];
      ids.forEach(id => {
        if (!currentReadIds.includes(id)) {
          currentReadIds.push(id);
        }
      });
      const updated = { ...guestProfile, readNotificationIds: currentReadIds, updatedAt: new Date().toISOString() };
      setGuestProfile(updated);
      localStorage.setItem('guest_profile', JSON.stringify(updated));
    } else {
      await markAllNotificationsRead(ids);
    }
  };

  const handleAddCourse = async (
    title: string,
    location: string,
    teacherOrDay: any,
    dayOrPeriod?: any,
    period?: any,
    color?: any
  ) => {
    let finalTeacher = "";
    let finalColor = "blue";
    let finalDay: number;
    let finalPeriod: number;

    if (typeof teacherOrDay === 'number') {
      finalDay = teacherOrDay;
      finalPeriod = dayOrPeriod || 1;
    } else {
      finalTeacher = teacherOrDay || "";
      finalDay = dayOrPeriod || 1;
      finalPeriod = period || 1;
      finalColor = color || "blue";
    }

    if (isGuest) {
      const newCourse: Course = {
        id: 'course-' + Date.now(),
        userId: 'guest',
        title,
        location: location || '未指定教室',
        day: finalDay,
        period: finalPeriod,
        teacher: finalTeacher,
        color: finalColor,
        createdAt: new Date().toISOString()
      };
      const list = [...guestCourses, newCourse];
      setGuestCourses(list);
      localStorage.setItem('guest_courses', JSON.stringify(list));
    } else {
      await addCourse(title, location, teacherOrDay, dayOrPeriod, period, color);
    }
  };

  const handleDeleteCourse = async (id: string) => {
    if (isGuest) {
      const list = guestCourses.filter(c => c.id !== id);
      setGuestCourses(list);
      localStorage.setItem('guest_courses', JSON.stringify(list));
    } else {
      await deleteCourse(id);
    }
  };

  const handleAddShift = async (fields: Omit<Shift, "userId" | "createdAt">) => {
    if (isGuest) {
      const newShift: Shift = {
        ...fields,
        id: 'shift-' + Date.now(),
        userId: 'guest',
        createdAt: new Date().toISOString()
      };
      const list = [...guestShifts, newShift];
      setGuestShifts(list);
      localStorage.setItem('guest_shifts', JSON.stringify(list));
    } else {
      await addShift(fields);
    }
  };

  const handleDeleteShift = async (id: string) => {
    if (isGuest) {
      const list = guestShifts.filter(s => s.id !== id);
      setGuestShifts(list);
      localStorage.setItem('guest_shifts', JSON.stringify(list));
    } else {
      await deleteShift(id);
    }
  };

  const handleAddTask = async (title: string, dueDate: string, dueTime: string) => {
    if (isGuest) {
      const newTask: Task = {
        id: 'task-' + Date.now(),
        userId: 'guest',
        title,
        dueDate,
        dueTime: dueTime || '23:59',
        completed: false,
        createdAt: new Date().toISOString()
      };
      const list = [...guestTasks, newTask];
      setGuestTasks(list);
      localStorage.setItem('guest_tasks', JSON.stringify(list));
    } else {
      await addTask(title, dueDate, dueTime);
    }
  };

  const handleToggleTaskComplete = async (id: string) => {
    if (isGuest) {
      const list = guestTasks.map(t => {
        if (t.id === id) {
          return { ...t, completed: !t.completed };
        }
        return t;
      });
      setGuestTasks(list);
      localStorage.setItem('guest_tasks', JSON.stringify(list));
    } else {
      await toggleTaskComplete(id);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (isGuest) {
      const list = guestTasks.filter(t => t.id !== id);
      setGuestTasks(list);
      localStorage.setItem('guest_tasks', JSON.stringify(list));
    } else {
      await deleteTask(id);
    }
  };

  // Auth Guard
  const isAuthenticated = !!user;

  if (loading && firebaseConfigured && !isGuest) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent shadow-sm"></div>
          <p className="text-xs font-bold text-slate-500">正在安全獲取雲端資料...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !isGuest) {
    return (
      <LoginScreen 
        login={login} 
        firebaseConfigured={firebaseConfigured}
        onEnterGuestMode={handleEnterGuestMode}
      />
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden text-slate-700 antialiased font-sans">
      
      {/* SIDEBAR NAVIGATION */}
      <Sidebar 
        currentView={currentView} 
        switchView={setCurrentView} 
        profile={activeProfile}
        isGuest={isGuest}
      />

      {/* VIEWWORKSPACE CONTAINER */}
      <main className="flex-1 flex flex-col h-full bg-slate-55 dark:bg-slate-950 overflow-hidden relative transition-colors duration-200">
        
        {/* SHARED HEADER NAVIGATION */}
        <Header 
          profile={activeProfile}
          courses={activeCourses}
          shifts={activeShifts}
          tasks={activeTasks}
          markNotificationRead={handleMarkNotificationRead}
          markAllNotificationsRead={handleMarkAllNotificationsRead}
          onLogout={handleLeaveGuestModeOrLogout}
          isGuest={isGuest}
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
        />

        {/* WORKSPACE VIEW ROUTER */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 pb-24 md:pb-8">
          {currentView === 'dashboard' && (
            <DashboardView
              profile={activeProfile}
              courses={activeCourses}
              shifts={activeShifts}
              tasks={activeTasks}
              addCourse={handleAddCourse}
              deleteCourse={handleDeleteCourse}
              addShift={handleAddShift}
              deleteShift={handleDeleteShift}
              addTask={handleAddTask}
              toggleTaskComplete={handleToggleTaskComplete}
              deleteTask={handleDeleteTask}
              switchView={setCurrentView}
              showToast={showToast}
              todayAIAnalysis={todayAIAnalysis}
              isAnalyzingToday={isAnalyzingToday}
              generateTodayAIAnalysis={handleGenerateTodayAIAnalysis}
              onOpenOnboarding={handleOpenOnboarding}
            />
          )}

          {currentView === 'schedule' && (
            <ScheduleView
              profile={activeProfile}
              courses={activeCourses}
              shifts={activeShifts}
              tasks={activeTasks}
              addCourse={handleAddCourse}
              deleteCourse={handleDeleteCourse}
              addShift={handleAddShift}
              deleteShift={handleDeleteShift}
              toggleTaskComplete={handleToggleTaskComplete}
              showToast={showToast}
              switchView={setCurrentView}
              dayStartHour={dayStartHour}
              onOpenOnboarding={handleOpenOnboarding}
            />
          )}

          {currentView === 'tasks' && (
            <TasksView
              tasks={activeTasks}
              addTask={handleAddTask}
              toggleTaskComplete={handleToggleTaskComplete}
              deleteTask={handleDeleteTask}
              switchView={setCurrentView}
              showToast={showToast}
              onOpenOnboarding={handleOpenOnboarding}
            />
          )}

          {currentView === 'money' && (
            <MoneyView
              shifts={activeShifts}
              addShift={handleAddShift}
              deleteShift={handleDeleteShift}
              switchView={setCurrentView}
              showToast={showToast}
              onOpenOnboarding={handleOpenOnboarding}
            />
          )}

          {currentView === 'settings' && (
            <SettingsView
              profile={activeProfile}
              updateProfile={handleUpdateProfile}
              updateNotificationPreferences={handleUpdateNotificationPreferences}
              onResetSystem={handleSystemResetAndFlush}
              switchView={setCurrentView}
              showToast={showToast}
              isGuest={isGuest}
              darkMode={darkMode}
              toggleDarkMode={toggleDarkMode}
              dayStartHour={dayStartHour}
              setDayStartHour={handleSetDayStartHour}
              themeAccent={themeAccent}
              setThemeAccent={setThemeAccent}
              openOnboarding={handleOpenOnboarding}
              courses={activeCourses}
              shifts={activeShifts}
              tasks={activeTasks}
              importAllData={handleImportAllData}
            />
          )}


        </div>

        {/* FLOATING IN-APP CUSTOM TOAST FEEDBACK notifications */}
        <div className="fixed bottom-20 md:bottom-6 right-6 z-50 space-y-2 pointer-events-none select-none">
          {toasts.map((toast) => {
            let Icon = Info;
            let iconClass = 'text-blue-500';
            if (toast.type === 'error') {
              Icon = AlertTriangle;
              iconClass = 'text-red-500';
            } else if (toast.type === 'success') {
              Icon = CheckCircle2;
              iconClass = 'text-emerald-500';
            }

            return (
              <div 
                key={toast.id} 
                className="flex items-center space-x-2.5 px-4 py-3 bg-white border border-slate-100 rounded-2xl shadow-xl transition-all transform animate-in slide-in-from-bottom-2 text-xs font-bold text-slate-700 pointer-events-auto max-w-sm"
              >
                <Icon className={`h-4.5 w-4.5 ${iconClass} shrink-0`} />
                <span>{toast.message}</span>
              </div>
            );
          })}
        </div>

        {/* MOBILE BOTTOM NAVIGATION BAR */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-100/80 dark:border-slate-800 px-2 py-2 flex items-center justify-around shadow-lg">
          {[
            { id: 'dashboard', label: '儀表板', icon: LayoutDashboard },
            { id: 'schedule', label: '行程表', icon: Calendar },
            { id: 'tasks', label: '待辦', icon: CheckSquare },
            { id: 'money', label: '排班計薪', icon: Wallet },
            { id: 'settings', label: '設定', icon: Settings }
          ].map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id)}
                className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition-all cursor-pointer ${
                  isActive ? 'text-primary font-bold' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'scale-110 text-primary' : ''} transition-transform`} />
                <span className="text-[10px] mt-1 font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* FIRST-TIME USER VISUAL ONBOARDING TOUR MODAL */}
        <OnboardingModal isOpen={onboardingOpen} onClose={() => setOnboardingOpen(false)} initialStep={onboardingStep} />

      </main>

    </div>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <MainAppLayout />
    </FirebaseProvider>
  );
}
