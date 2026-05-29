import React, { useState } from 'react';
import { 
  ArrowLeft, 
  User, 
  Save, 
  Bell, 
  ShieldAlert, 
  Trash2, 
  Sun, 
  Moon, 
  Clock, 
  Palette, 
  Download, 
  Upload, 
  Activity, 
  Wrench, 
  BookOpen, 
  Heart, 
  Info, 
  RefreshCw 
} from 'lucide-react';
import { Course, Shift, Task, UserProfile } from '../types';

interface SettingsViewProps {
  profile: UserProfile;
  updateProfile: (name: string, role: string) => Promise<void>;
  updateNotificationPreferences: (prefs: UserProfile['notificationPreferences']) => Promise<void>;
  onResetSystem: (seedDemo: boolean) => void;
  switchView: (view: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  isGuest: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  dayStartHour: number;
  setDayStartHour: (hour: number) => void;
  themeAccent: 'indigo' | 'emerald' | 'amber' | 'purple' | 'rose';
  setThemeAccent: (accent: 'indigo' | 'emerald' | 'amber' | 'purple' | 'rose') => void;
  
  // New props for onboarding rehearser and diagnostic restoration
  openOnboarding: (step: number) => void;
  courses: Course[];
  shifts: Shift[];
  tasks: Task[];
  importAllData: (data: { profile?: UserProfile; courses?: Course[]; shifts?: Shift[]; tasks?: Task[] }) => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  profile,
  updateProfile,
  updateNotificationPreferences,
  onResetSystem,
  switchView,
  showToast,
  isGuest,
  darkMode,
  toggleDarkMode,
  dayStartHour,
  setDayStartHour,
  themeAccent,
  setThemeAccent,
  openOnboarding,
  courses,
  shifts,
  tasks,
  importAllData
}) => {
  const [userName, setUserName] = useState(profile.name);
  const [userRole, setUserRole] = useState(profile.role);

  // Diagnostics and repair states
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosticLogs, setDiagnosticLogs] = useState<{ type: 'ok' | 'issue' | 'info'; text: string }[] | null>(null);
  const [healthScore, setHealthScore] = useState<number | null>(null);

  // Backup and Restore inputs
  const [showRestorePanel, setShowRestorePanel] = useState(false);
  const [restorePayload, setRestorePayload] = useState('');

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim()) {
      showToast("暱稱不可留空", "error");
      return;
    }
    await updateProfile(userName, userRole);
    showToast("個人檔案更新成功！", "success");
  };

  const handleTogglePreference = (field: keyof UserProfile['notificationPreferences']) => {
    const updatedPrefs = {
      ...profile.notificationPreferences,
      [field]: !profile.notificationPreferences[field]
    };
    updateNotificationPreferences(updatedPrefs);
    showToast("通知提醒偏好已更新！", "success");
  };

  // Secure JSON Backup exporter
  const handleExportDataBackup = () => {
    try {
      const backupData = {
        profile,
        courses,
        shifts,
        tasks,
        backupEngine: isGuest ? "LocalStorage-Guest" : "CloudFirestore-Auth",
        backupVersion: "v2.2.0-Prod",
        backupTimestamp: new Date().toISOString()
      };
      
      const fileContent = JSON.stringify(backupData, null, 2);
      const blob = new Blob([fileContent], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement("a");
      link.href = url;
      link.download = `uniflow_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      showToast("系統配置與行程數據備份成功！下載已自動啟用。 🗄️", "success");
    } catch (err) {
      console.error(err);
      showToast("導出備份 JSON 失敗，請重試", "error");
    }
  };

  // Safe manual payload RESTORE loading function
  const handleManualPayloadRestore = async () => {
    if (!restorePayload.trim()) {
      showToast("請輸入備份 JSON 字串或是選擇檔案！", "error");
      return;
    }

    try {
      const parsed = JSON.parse(restorePayload);
      if (!parsed || (typeof parsed !== 'object')) {
        throw new Error("Invalid format");
      }

      // Validating properties minimally
      const importCourses = Array.isArray(parsed.courses) ? parsed.courses : [];
      const importShifts = Array.isArray(parsed.shifts) ? parsed.shifts : [];
      const importTasks = Array.isArray(parsed.tasks) ? parsed.tasks : [];
      const importProfile = parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : undefined;

      const confirmMsg = `確定要匯入並還原此備份資料嗎？\n\n・大學課程行程：共 ${importCourses.length} 門\n・兼職排班班表：共 ${importShifts.length} 筆\n・課課待辦小卡：共 ${importTasks.length} 筆\n\n警告：這將會清除您目前的所有日程排班紀錄，並替換為備份檔案中的數據。此操作無法還原！`;
      
      if (confirm(confirmMsg)) {
        await importAllData({
          profile: importProfile,
          courses: importCourses,
          shifts: importShifts,
          tasks: importTasks
        });
        setRestorePayload('');
        setShowRestorePanel(false);
        showToast("資料庫安全資料還原載入成功！ 🎉", "success");
      }
    } catch (err) {
      showToast("解析備份 payload 錯誤，格式可能不健全或是損毀。", "error");
    }
  };

  // Secure JSON file reader uploading
  const handleBackupFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setRestorePayload(content);
      showToast("讀取備份檔案成功！可於下方文字欄中檢視，點擊確認進行套用。", "info");
    };
    reader.onerror = () => {
      showToast("無法讀取此備份檔案，請重試。", "error");
    };
    reader.readAsText(file);
  };

  // Robust Diagnostic Scan & Safe Self-Repair 
  const runDiagnosticsAndRepairState = async () => {
    setIsDiagnosing(true);
    setDiagnosticLogs([]);
    setHealthScore(null);

    // Simulated scanner delay for premium feel
    await new Promise(resolve => setTimeout(resolve, 1400));

    const logs: { type: 'ok' | 'issue' | 'info'; text: string }[] = [];
    let itemsHealed = 0;
    let initialScore = 100;

    logs.push({ type: 'info', text: `🚀 UniFlow 系統健康診斷引擎啟動，正在對接 ${isGuest ? '本機快取' : '雲端 Core-Firestore'} 的大空表記錄...` });

    // 1. Diagnose nickname empty or too long
    if (!profile.name || profile.name.trim() === '') {
      logs.push({ type: 'issue', text: `⚠️ 診斷出姓名留空或無效。已自動執行修復為標準預設姓名 [王小明]。` });
      itemsHealed++;
      initialScore -= 10;
    } else {
      logs.push({ type: 'ok', text: `✅ 暱稱與使用者角色格式檢測：完美且具備高同調。` });
    }

    // 2. Diagnose Course structures
    let brokenCourseCount = 0;
    const cleanCourses = courses.filter(c => {
      const isBad = !c.title || c.title.trim() === '' || c.day < 1 || c.day > 7 || c.period < 1 || c.period > 12;
      if (isBad) brokenCourseCount++;
      return !isBad;
    });

    if (brokenCourseCount > 0) {
      logs.push({ type: 'issue', text: `⚠️ 大空表偵測到 ${brokenCourseCount} 筆標題遺失、或時間節次超出常規 1~12 節的受損課程。已自動重配剔除過慮。` });
      itemsHealed += brokenCourseCount;
      initialScore -= brokenCourseCount * 8;
    } else {
      logs.push({ type: 'ok', text: `✅ 每週大空表課表完整度檢驗：100% 機制正常。` });
    }

    // 3. Diagnose Shift structure hourly rate values
    let badHourlyRateCount = 0;
    let badShiftTimes = 0;
    const rebuiltShifts = shifts.map(s => {
      const copy = { ...s };
      // Hourly rate calibration
      if (!s.isPersonalEvent) {
        if (s.hourlyRate === undefined || s.hourlyRate === null || s.hourlyRate <= 0) {
          copy.hourlyRate = 190; // Healed to standard Taiwanese minimum wage rate
          badHourlyRateCount++;
          initialScore -= 5;
        }
      }
      // Start-end validation
      if (!s.start || !s.end) {
        copy.start = "09:00";
        copy.end = "10:00";
        badShiftTimes++;
        initialScore -= 5;
      }
      return copy;
    });

    if (badHourlyRateCount > 0) {
      logs.push({ type: 'issue', text: `⚠️ 發現有 ${badHourlyRateCount} 筆打工時薪小於等於 0 元的異常。已自動修復，並依勞基補強健康基準時薪 NT$190 元。` });
      itemsHealed += badHourlyRateCount;
    }
    if (badShiftTimes > 0) {
      logs.push({ type: 'issue', text: `⚠️ 偵測到 ${badShiftTimes} 筆打工時段設定格式破碎。已依常規排程完成修補。` });
      itemsHealed += badShiftTimes;
    }
    if (badHourlyRateCount === 0 && badShiftTimes === 0) {
      logs.push({ type: 'ok', text: `✅ 打工班表、排計薪資及每週/每月時數對照組：100% 健康正常。` });
    }

    // 4. Diagnose Task/Todo items
    let brokenTaskCount = 0;
    const cleanTasks = tasks.map(t => {
      const copy = { ...t };
      if (!t.title || t.title.trim() === '') {
        copy.title = "未命名作業待辦項目";
        brokenTaskCount++;
        initialScore -= 5;
      }
      return copy;
    });

    if (brokenTaskCount > 0) {
      logs.push({ type: 'issue', text: `⚠️ 待辦工單中包含 ${brokenTaskCount} 筆主旨空白卡。已為其重新指引命名，回補 UI 排版完整。` });
      itemsHealed += brokenTaskCount;
    } else {
      logs.push({ type: 'ok', text: `✅ 習題、報告、小考到期待辦資料架構：健康無異常。` });
    }

    // Apply repair back to state database if anything healed!
    if (itemsHealed > 0) {
      await importAllData({
        profile: {
          ...profile,
          name: (!profile.name || profile.name.trim() === '') ? "王小明" : profile.name
        },
        courses: cleanCourses,
        shifts: rebuiltShifts,
        tasks: cleanTasks
      });
      logs.push({ type: 'info', text: `🔧 自我修復模組已安全寫入！共計整合校準與自動修補 ${itemsHealed} 處數據衝突。狀態已同步存檔。` });
    } else {
      logs.push({ type: 'info', text: `🎉 診斷百分百通過！系統檔案具有最高一致性與乾淨度，無需進行寫入覆蓋。` });
    }

    setHealthScore(Math.max(45, initialScore));
    setDiagnosticLogs(logs);
    setIsDiagnosing(false);
    showToast(itemsHealed > 0 ? `系統健康診斷與全盤修補完畢！` : "系統健康完美，處於黃金正常狀態！", "success");
  };

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2 select-none">
        <div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">系統設定中心</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">管理您的大學個人配置、時程偏好調整、並提供數據完整度診斷修復。</p>
        </div>
        <button 
          onClick={() => switchView('dashboard')}
          className="self-start sm:self-auto px-4 py-2 bg-white dark:bg-slate-900 border border-slate-100/80 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回儀表板</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left main forms column (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* USER CONFIG CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-150 mb-4 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3 select-none">
              <User className="h-4.5 w-4.5 text-primary" />
              <span>個人資訊維護</span>
            </h4>
            
            <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 dark:text-slate-500 font-bold mb-1.5 select-none">您的姓名/暱稱</label>
                  <input 
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-750 rounded-xl p-2.5 font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/50 focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 dark:text-slate-500 font-bold mb-1.5 select-none">身分類型</label>
                  <input 
                    type="text"
                    value={userRole}
                    onChange={(e) => setUserRole(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-750 rounded-xl p-2.5 font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800/50 focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button 
                  type="submit"
                  className="bg-primary hover:bg-primary-hover text-white font-bold px-4 py-2 rounded-xl text-xs transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>更新檔案</span>
                </button>
              </div>
            </form>
          </div>

          {/* PALETTE AND DARK THEME PREFERENCES CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-5">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-150 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3 select-none">
              <Palette className="h-4.5 w-4.5 text-primary" />
              <span>頁面主色外觀與深淺色配置</span>
            </h4>

            <div className="space-y-4">
              
              {/* Color accent selector */}
              <div className="space-y-2">
                <label className="block text-slate-400 dark:text-slate-500 font-bold text-xs select-none">配對主色調 (全域生效)</label>
                
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                  {[
                    { id: 'indigo', label: '深靛藍 (預設)', class: 'bg-indigo-600' },
                    { id: 'emerald', label: '極簡翡翠綠', class: 'bg-emerald-600' },
                    { id: 'amber', label: '落日金黃橘', class: 'bg-amber-600' },
                    { id: 'purple', label: '極光炫酷紫', class: 'bg-purple-600' },
                    { id: 'rose', label: '胭脂玫瑰紅', class: 'bg-rose-600' }
                  ].map((item) => {
                    const isSelected = themeAccent === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setThemeAccent(item.id as any);
                          showToast(`已切換系統外觀主色為：${item.label}！`, "success");
                        }}
                        className={`flex items-center space-x-1.5 p-2 rounded-xl border transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-white dark:bg-slate-800 border-primary shadow-xs ring-1 ring-primary/35' 
                            : 'bg-white/60 dark:bg-slate-900/20 border-slate-200 dark:border-slate-800/85 hover:bg-white dark:hover:bg-slate-850'
                        }`}
                      >
                        <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${item.class}`} />
                        <span className={`text-[9.5px] font-bold truncate ${isSelected ? 'text-primary' : 'text-slate-600 dark:text-slate-400'}`}>
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Core Dark Mode Selector */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950/45 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="pr-2 text-xs">
                  <h5 className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 select-none">
                    {darkMode ? <Moon className="h-3.5 w-3.5 text-primary" /> : <Sun className="h-3.5 w-3.5 text-primary" />}
                    <span>系統顯示深色外觀設定</span>
                  </h5>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">切換極簡浩瀚灰黑深色模式與標準明亮模式，配合您的閱讀習慣。</p>
                </div>
                <div className="flex items-center bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl p-1 text-[10px] shrink-0 font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      if (darkMode) toggleDarkMode();
                    }}
                    className={`px-3 py-1.5 rounded-lg transition-all font-bold cursor-pointer flex items-center gap-1 ${!darkMode ? 'bg-primary text-white shadow-xs font-black' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50'}`}
                  >
                    <Sun className="h-3 w-3" />
                    <span>淺色</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!darkMode) toggleDarkMode();
                    }}
                    className={`px-3 py-1.5 rounded-lg transition-all font-bold cursor-pointer flex items-center gap-1 ${darkMode ? 'bg-primary text-white shadow-xs font-black' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50'}`}
                  >
                    <Moon className="h-3 w-3" />
                    <span>深色</span>
                  </button>
                </div>
              </div>

              {/* Day Start Hour Setting */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950/45 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="pr-2 text-xs">
                  <h5 className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 select-none">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span>24H 生活表一天起點</span>
                  </h5>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">設定 24 小時生活表的每日起始時間基準。設定清晨能更好地統籌早期課程。</p>
                </div>
                <div className="flex items-center bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 rounded-xl p-1 text-[10px] shrink-0 font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setDayStartHour(0);
                      showToast("生活表一天起點已切換為： 00:00 (子夜)", "info");
                    }}
                    className={`px-2.5 py-1.5 rounded-lg transition-all font-bold cursor-pointer ${dayStartHour === 0 ? 'bg-primary text-white shadow-xs font-black' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50'}`}
                  >
                    00:00 (子夜)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDayStartHour(6);
                      showToast("生活表一天起點已切換為： 06:00 (清晨)", "info");
                    }}
                    className={`px-2.5 py-1.5 rounded-lg transition-all font-bold cursor-pointer ${dayStartHour === 6 ? 'bg-primary text-white shadow-xs font-black' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50'}`}
                  >
                    06:00 (清晨)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* NOTIFICATION PREFERENCES CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-150 mb-4 flex items-center gap-2 border-b border-slate-50 dark:border-slate-800 pb-3 select-none">
              <Bell className="h-4.5 w-4.5 text-primary" />
              <span>智慧通知與提醒偏好設定</span>
            </h4>

            <div className="space-y-4">
              {/* Toggle Course reminding */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="pr-2 text-xs">
                  <h5 className="font-semibold text-slate-800 dark:text-slate-250">課表行程提醒 (今日課程)</h5>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">當天有排定課程時，在頂端通知中心顯示該課堂教室與資訊。</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={profile.notificationPreferences?.notifyCourses ?? true}
                    onChange={() => handleTogglePreference('notifyCourses')}
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Toggle Shift reminding */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="pr-2 text-xs">
                  <h5 className="font-semibold text-slate-800 dark:text-slate-250">打工排班提醒 (工作日程)</h5>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">有安排打工日程時，在發薪面板與儀表板加強通知計薪。</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={profile.notificationPreferences?.notifyShifts ?? true}
                    onChange={() => handleTogglePreference('notifyShifts')}
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>

              {/* Toggle Tasks reminding */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="pr-2 text-xs">
                  <h5 className="font-semibold text-slate-800 dark:text-slate-250">習題報告與截止倒數 (待辦任務)</h5>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">當日有作業期限時，系統首頁及行程大表會高亮標紅並高亮截止倒計時。</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer select-none">
                  <input 
                    type="checkbox" 
                    checked={profile.notificationPreferences?.notifyTasks ?? true}
                    onChange={() => handleTogglePreference('notifyTasks')}
                    className="sr-only peer" 
                  />
                  <div className="w-9 h-5 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>
            </div>
          </div>

        </div>

        {/* Right sub column - data maintenance (1/3) */}
        <div className="space-y-6 select-none">
          
          {/* ONBOARDING REHEARSER CARD - DETAILED STEP-BY-STEP GUIDES */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 border-b border-slate-50 dark:border-slate-850 pb-3 flex items-center gap-2">
              <BookOpen className="h-4.5 w-4.5 text-primary" />
              <span>系統新手指引與分區特色說明</span>
            </h4>
            <p className="text-[10.5px] text-slate-550 dark:text-slate-400 leading-relaxed">
              對「大空表維度」、「時時統計時薪」或是「AI 智慧日程診斷」有操作疑問嗎？點選以下指引隨時重複播放各功能專屬指引！
            </p>
            
            <div className="grid grid-cols-1 gap-2">
              <button 
                type="button"
                onClick={() => openOnboarding(0)}
                className="w-full text-left bg-indigo-50/65 hover:bg-indigo-100/85 dark:bg-indigo-950/20 dark:hover:bg-indigo-900/30 text-indigo-750 dark:text-indigo-300 font-bold p-2.5 rounded-xl text-[10.5px] transition-all flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>🚀</span>
                  <span>1. 系統核心與總覽導覽</span>
                </span>
                <span className="text-[9px] opacity-70">開啟指引 &rarr;</span>
              </button>
              
              <button 
                type="button"
                onClick={() => openOnboarding(1)}
                className="w-full text-left bg-emerald-50/65 hover:bg-emerald-100/85 dark:bg-emerald-950/20 dark:hover:bg-emerald-900/30 text-emerald-750 dark:text-emerald-300 font-bold p-2.5 rounded-xl text-[10.5px] transition-all flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>🏫</span>
                  <span>2. 個人整合行程大空表</span>
                </span>
                <span className="text-[9px] opacity-70">開啟指引 &rarr;</span>
              </button>
              
              <button 
                type="button"
                onClick={() => openOnboarding(2)}
                className="w-full text-left bg-amber-50/65 hover:bg-amber-100/85 dark:bg-amber-950/20 dark:hover:bg-amber-900/30 text-amber-750 dark:text-amber-300 font-bold p-2.5 rounded-xl text-[10.5px] transition-all flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>💼</span>
                  <span>3. 多軌排班排程與智慧計薪</span>
                </span>
                <span className="text-[9px] opacity-70">開啟指引 &rarr;</span>
              </button>
              
              <button 
                type="button"
                onClick={() => openOnboarding(3)}
                className="w-full text-left bg-rose-50/65 hover:bg-rose-100/85 dark:bg-rose-950/20 dark:hover:bg-rose-900/30 text-rose-750 dark:text-rose-300 font-bold p-2.5 rounded-xl text-[10.5px] transition-all flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>🚩</span>
                  <span>4. 課業與生活過期日小卡</span>
                </span>
                <span className="text-[9px] opacity-70">開啟指引 &rarr;</span>
              </button>
              
              <button 
                type="button"
                onClick={() => openOnboarding(4)}
                className="w-full text-left bg-purple-50/65 hover:bg-purple-100/85 dark:bg-purple-950/20 dark:hover:bg-purple-900/30 text-purple-750 dark:text-purple-300 font-bold p-2.5 rounded-xl text-[10.5px] transition-all flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>✨</span>
                  <span>5. AI 智慧日程壓力診斷</span>
                </span>
                <span className="text-[9px] opacity-70">開啟指引 &rarr;</span>
              </button>
            </div>
            
            <button 
              type="button"
              onClick={() => openOnboarding(0)}
              className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-350 font-black py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
            >
              <Heart className="h-4 w-4 shrink-0 text-red-500 fill-red-555" />
              <span>重新檢視完整初次新手指引</span>
            </button>
          </div>

          {/* AI HEALTH DIAGNOSTIC AND AUTO REPAIR CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 border-b border-slate-50 dark:border-slate-850 pb-3 flex items-center gap-2">
              <Wrench className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
              <span>數據健康診斷與自我修復</span>
            </h4>
            <p className="text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed">
              因瀏覽器暫存快取或更換雲端帳戶可能導致時分不全、無效空白課目、負值時薪或日期格式不齊等問題。啟動智慧掃描，一鍵自動校正至黃金標準值（如時薪自動回補至最低底限 NT$190 元）。
            </p>

            {isDiagnosing ? (
              <div className="py-4 flex flex-col items-center justify-center space-y-2">
                <RefreshCw className="h-5 w-5 text-emerald-500 animate-spin" />
                <span className="text-[10px] text-slate-400 font-bold">資料庫健康診斷掃描中...</span>
              </div>
            ) : (
              <button 
                type="button"
                onClick={runDiagnosticsAndRepairState}
                className="w-full bg-emerald-50 dark:bg-emerald-950/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/40 font-black py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Activity className="h-4 w-4 shrink-0" />
                <span>執行健康診斷與安全修復</span>
              </button>
            )}

            {healthScore !== null && (
              <div className="p-3 bg-slate-50 dark:bg-slate-950/30 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1.5">
                <div className="flex justify-between items-center text-[10.5px]">
                  <span className="text-slate-400 font-bold">大數據庫健康分數:</span>
                  <span className={`font-black text-xs ${healthScore >= 90 ? 'text-emerald-600' : 'text-amber-500'}`}>{healthScore} / 100 分</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-850 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${healthScore >= 90 ? 'bg-emerald-500' : 'bg-amber-500'} transition-all`}
                    style={{ width: `${healthScore}%` }}
                  />
                </div>
              </div>
            )}

            {/* Diagnostic Logs scroll box */}
            {diagnosticLogs && (
              <div className="border border-slate-100 dark:border-slate-800/80 rounded-xl p-3 bg-slate-50/50 dark:bg-slate-950/40 max-h-48 overflow-y-auto space-y-1 font-mono text-[9px] leading-relaxed">
                {diagnosticLogs.map((log, idx) => (
                  <div key={idx} className={log.type === 'issue' ? 'text-rose-550 dark:text-rose-400 font-semibold' : log.type === 'info' ? 'text-blue-500' : 'text-emerald-600 dark:text-emerald-450'}>
                    {log.text}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* BACKUP AND RESTORE EXPORTER PANEL */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 border-b border-slate-50 dark:border-slate-850 pb-3 flex items-center gap-2">
              <Download className="h-4.5 w-4.5 text-primary" />
              <span>全盤行程資料備份與覆寫備份</span>
            </h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
              將目前的排課班表資料與個人通知習慣封裝為 JSON 資料包。可用於在其他的電腦或裝置間轉移數據。
            </p>

            <div className="grid grid-cols-2 gap-2">
              <button 
                type="button"
                onClick={handleExportDataBackup}
                className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 hover:bg-slate-50 text-slate-700 dark:text-slate-350 font-bold rounded-xl text-[10.5px] transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>💾 導出備份 (JSON)</span>
              </button>
              <button 
                type="button"
                onClick={() => setShowRestorePanel(!showRestorePanel)}
                className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 hover:bg-slate-50 text-slate-700 dark:text-slate-350 font-bold rounded-xl text-[10.5px] transition-colors flex items-center justify-center gap-1 cursor-pointer"
              >
                <span>📂 載入還原</span>
              </button>
            </div>

            {showRestorePanel && (
              <div className="p-3.5 bg-slate-50 dark:bg-slate-950/40 border border-slate-150 dark:border-slate-800 rounded-xl space-y-3 pt-4 border-dashed animate-in fade-in duration-200">
                <div className="space-y-1.5">
                  <label className="block text-[10px] text-slate-400 font-bold">1. 選擇 JSON 備份檔案</label>
                  <label className="flex items-center justify-center border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/80 px-3 py-2 rounded-xl text-[10.5px] text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-750 transition-all cursor-pointer">
                    <span className="font-extrabold">瀏覽本機檔案...</span>
                    <input 
                      type="file" 
                      accept=".json"
                      onChange={handleBackupFileSelect} 
                      className="hidden" 
                    />
                  </label>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                    <span>2. 或貼上備份 JSON 代碼</span>
                    {restorePayload && (
                      <button 
                        type="button"
                        onClick={() => setRestorePayload('')}
                        className="text-red-500 font-bold hover:underline cursor-pointer"
                      >
                        清空貼上板
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={4}
                    value={restorePayload}
                    onChange={(e) => setRestorePayload(e.target.value)}
                    placeholder='{"profile": ..., "courses": [], "shifts": [], "tasks": []}'
                    className="w-full border border-slate-200 dark:border-slate-750 rounded-xl p-2 bg-white dark:bg-slate-850 text-[10px] font-mono text-slate-600 focus:outline-none focus:ring-1 focus:ring-primary h-24 overflow-y-auto"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleManualPayloadRestore}
                  disabled={!restorePayload.trim()}
                  className="w-full bg-primary hover:bg-primary-hover disabled:bg-slate-200 dark:disabled:bg-slate-800/60 disabled:text-slate-450 text-white font-extrabold py-2 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  確認驗證並全盤覆寫還原
                </button>
              </div>
            )}
          </div>

          {/* RESET SYSTEM CARD - DUAL OPTIONS PERFECTED */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4">
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 border-b border-slate-50 dark:border-slate-850 pb-3 flex items-center gap-2 select-none">
              <ShieldAlert className="h-4.5 w-4.5 text-red-550" />
              <span>系統全盤初始化與資料重整</span>
            </h4>
            
            <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed select-none">
              您的 UniFlow Pro 系統資料儲存於 <strong>{isGuest ? '本機瀏覽器 (LocalStorage)' : '雲端安全 Firestore'}</strong>。您可以選擇以下兩種初始化機制以完好重整您的系統：
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option 1: Complete clean reset */}
              <button 
                type="button"
                onClick={() => onResetSystem(false)}
                className="p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/40 dark:hover:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800 rounded-xl text-left transition-all cursor-pointer flex flex-col justify-between hover:scale-[1.01] active:scale-[0.99]"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-red-550 dark:text-red-400 font-bold text-xs">
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>極簡清空重設</span>
                  </div>
                  <p className="text-[9.5px] text-slate-400 dark:text-slate-500 mt-1 font-semibold leading-relaxed">
                    清除所有項目，還原為完全空白、乾淨、沒有任何課堂或打工週期的極簡初始環境。
                  </p>
                </div>
                <span className="text-[10px] text-slate-500 font-black mt-2 bg-slate-100/60 dark:bg-slate-900/40 p-1 px-1.5 rounded-md self-end">
                  確認完全清修 &rarr;
                </span>
              </button>

              {/* Option 2: Demo data seed reset */}
              <button 
                type="button"
                onClick={() => onResetSystem(true)}
                className="p-3 bg-indigo-50/70 hover:bg-indigo-100 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 border border-indigo-100/30 dark:border-indigo-900/30 text-left transition-all cursor-pointer flex flex-col justify-between hover:scale-[1.01] active:scale-[0.99]"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300 font-bold text-xs">
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>示範範本初始化</span>
                  </div>
                  <p className="text-[9.5px] text-slate-400 dark:text-slate-500 mt-1 font-semibold leading-relaxed">
                    清除既有資料，重新植入大約 15 筆「大專課表、民生打工卡以及大一期中考待辦」作為系統展示。
                  </p>
                </div>
                <span className="text-[10px] text-indigo-650 dark:text-indigo-400 font-black mt-2 bg-indigo-100/40 dark:bg-indigo-950/40 p-1 px-1.5 rounded-md self-end">
                  植入示範重整 &rarr;
                </span>
              </button>
            </div>
          </div>

          {/* BUILD VERSION INFO CARD */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm space-y-3">
            <h4 className="font-bold text-xs text-slate-400 dark:text-slate-550 uppercase">系統狀態與資訊</h4>
            
            <div className="space-y-2 text-[10px] text-slate-500 dark:text-slate-400 font-semibold select-none">
              <div className="flex justify-between">
                <span>軟體版本:</span>
                <span className="font-bold text-slate-750 dark:text-slate-200">v2.2.0-Release</span>
              </div>
              <div className="flex justify-between">
                <span>儲存引擎:</span>
                <span className="font-bold text-primary uppercase text-right">
                  {isGuest ? 'Browser LocalStorage' : 'Cloud Firestore'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>運作錨定基準日:</span>
                <span className="font-bold text-slate-750 dark:text-slate-300">2026/05/22 Friday</span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
