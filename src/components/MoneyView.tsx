import React, { useState } from 'react';
import { 
  ArrowLeft, 
  PiggyBank, 
  PieChart, 
  PlusCircle, 
  CalendarPlus, 
  List, 
  Trash2, 
  DollarSign,
  Filter,
  Tag,
  Briefcase,
  Calendar
} from 'lucide-react';
import { Shift } from '../types';

interface MoneyViewProps {
  shifts: Shift[];
  addShift: (shift: Omit<Shift, "userId" | "createdAt">) => Promise<void>;
  deleteShift: (id: string) => Promise<void>;
  switchView: (view: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  onOpenOnboarding?: (step: number) => void;
}

export const MoneyView: React.FC<MoneyViewProps> = ({
  shifts,
  addShift,
  deleteShift,
  switchView,
  showToast,
  onOpenOnboarding
}) => {
  const [shiftType, setShiftType] = useState<'single' | 'weekly' | 'monthly'>('single');
  const [logTab, setLogTab] = useState<'single' | 'weekly' | 'monthly'>('single');

  // Add shift state fields
  const [singleDate, setSingleDate] = useState('2026-05-22');
  const [weeklyDay, setWeeklyDay] = useState(5); // Friday
  const [monthlyDay, setMonthlyDay] = useState(22);

  const [hourlyRate, setHourlyRate] = useState(190);
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('18:00');
  const [remark, setRemark] = useState('');

  // Custom states for types and categories
  const [categoryText, setCategoryText] = useState('一般打工');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Settle hour ranges
  const getHoursBetween = (start: string, end: string): number => {
    try {
      const startParts = start.split(':').map(Number);
      const endParts = end.split(':').map(Number);
      const startMs = new Date(2000, 0, 1, startParts[0], startParts[1]).getTime();
      const endMs = new Date(2000, 0, 1, endParts[0], endParts[1]).getTime();
      const diffHrs = (endMs - startMs) / (1000 * 60 * 60);
      return Math.max(0, Math.round(diffHrs));
    } catch {
      return 4;
    }
  };

  // Dynamically extract all custom category tags present in logged events
  const allAvailableCategories = Array.from(
    new Set(
      shifts.map(s => s.category || (s.isPersonalEvent ? '個人行程' : '一般打工'))
    )
  );

  // Filter shifts based on category selection for the financial & hour statistics
  const filteredShiftsForStats = shifts.filter(s => {
    if (selectedCategory === 'all') return true;
    const cat = s.category || (s.isPersonalEvent ? '個人行程' : '一般打工');
    return cat === selectedCategory;
  });

  // Finance calculations
  const getFinancialStats = () => {
    let singleEarned = 0;
    let recurringEstimated = 0;
    let singleHours = 0;
    let recurringHours = 0;

    filteredShiftsForStats.forEach(s => {
      const hrs = getHoursBetween(s.start, s.end);
      const rate = s.hourlyRate || 0;
      if (s.type === 'single') {
        singleEarned += hrs * rate;
        singleHours += hrs;
      } else if (s.type === 'weekly') {
        recurringEstimated += hrs * rate * 4;
        recurringHours += hrs * 4;
      } else if (s.type === 'monthly') {
        recurringEstimated += hrs * rate * 1;
        recurringHours += hrs;
      }
    });

    return {
      singleEarned,
      recurringEstimated,
      total: singleEarned + recurringEstimated,
      singleHours,
      recurringHours,
      totalHours: singleHours + recurringHours
    };
  };

  const stats = getFinancialStats();

  // Create shift log payload
  const handleAddShiftSubmit = async () => {
    if (getHoursBetween(startTime, endTime) <= 0) {
      showToast("結束時間必須晚於開始時間！", "error");
      return;
    }

    if (hourlyRate <= 0) {
      showToast("請填寫正確有效的時薪！", "error");
      return;
    }

    const payload: Omit<Shift, "userId" | "createdAt"> = {
      id: '', // initialized in context
      type: shiftType,
      start: startTime,
      end: endTime,
      remark: remark.trim() || '日常打工',
      hourlyRate,
      isPersonalEvent: false,
      category: categoryText.trim() || '一般打工'
    };

    if (shiftType === 'single') {
      payload.date = singleDate;
    } else if (shiftType === 'weekly') {
      payload.day = weeklyDay;
    } else if (shiftType === 'monthly') {
      payload.monthDay = monthlyDay;
    }

    await addShift(payload);
    setRemark('');
    // Reset category default
    setCategoryText('一般打工');
    showToast("成功登錄打工排班！", "success");
  };

  const filteredLogs = filteredShiftsForStats.filter(s => s.type === logTab);

  return (
    <div className="space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2 select-none">
        <div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">打工計薪與財務分析</h3>
          <p className="text-xs text-slate-400 dark:text-slate-500">自由設定每次排班時薪，多維度預估您的打工收入。</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onOpenOnboarding && (
            <button 
              type="button"
              onClick={() => onOpenOnboarding(2)}
              className="px-3 py-2 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/45 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 text-xs font-black rounded-xl border border-amber-150/40 dark:border-amber-900/40 transition-all cursor-pointer shadow-3xs active:scale-95 flex items-center gap-1 select-none"
              title="查看薪資與多軌排班計費指引"
            >
              <span>💡 功能指引</span>
            </button>
          )}
          <button 
            onClick={() => switchView('dashboard')}
            className="px-4 py-2 bg-white dark:bg-slate-850 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-850 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 transition-all shadow-xs flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回儀表板</span>
          </button>
        </div>
      </div>

      {/* CATEGORY FILTER SECTION */}
      <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-100/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4 select-none">
        <div className="text-xs">
          <p className="font-extrabold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Filter className="h-4 w-4 text-primary" />
            <span>類別統計篩選</span>
          </p>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">點選特定標籤以切換特定打工（家教、實習、行政）或個人行程，時數分析與紀錄將即時重算。</p>
        </div>
        <div className="flex flex-wrap gap-1.5 max-w-full md:max-w-2xl">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              selectedCategory === 'all'
                ? 'bg-primary text-white border-primary shadow-xs'
                : 'bg-white dark:bg-slate-850 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
            }`}
          >
            🌟 全部合併分析 ({shifts.length})
          </button>
          {allAvailableCategories.map(cat => {
            const count = shifts.filter(s => {
              const itemCat = s.category || (s.isPersonalEvent ? '個人行程' : '一般打工');
              return itemCat === cat;
            }).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                  selectedCategory === cat
                    ? 'bg-primary text-white border-primary shadow-xs'
                    : 'bg-white dark:bg-slate-850 text-slate-650 dark:text-slate-350 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                📁 {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* TOP STAT CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-xs text-slate-400 dark:text-slate-550 mb-3 flex items-center gap-1.5 uppercase select-none">
              <PiggyBank className="h-4 w-4 text-primary" />
              <span>本月預估預算收入</span>
            </h4>
            <p className="text-3xl font-black text-primary">NT$ {stats.total.toLocaleString()}</p>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-3 border-t border-slate-50 dark:border-slate-850 pt-2 font-medium leading-normal select-none">
            此預估數據是由「單次排班實際收入」與「每週/每月常態固定工作」加總計算。包含單次支援已入帳及尚未發生之固定班表。
          </p>
        </div>
        
        <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between select-none">
          <div>
            <h4 className="font-bold text-xs text-slate-400 dark:text-slate-550 mb-3 flex items-center gap-1.5 uppercase">
              <PieChart className="h-4 w-4 text-primary" />
              <span>排班工作時數分佈 (本月)</span>
            </h4>
            <div className="space-y-2 text-xs text-slate-600 font-semibold">
              <p className="flex justify-between">單次打工排班：<span className="font-black text-slate-800">{stats.singleHours} 小時</span></p>
              <p className="flex justify-between">每月規律打工預估：<span className="font-black text-slate-800">{stats.recurringHours} 小時</span></p>
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-3 border-t border-slate-50 pt-2">
            總打工時數：{stats.totalHours} 小時。您可使用時數對比例配，自由分配上課和休息時段。
          </p>
        </div>
      </div>

      {/* DETAILED LOG RECORD GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left column add shift form (5/12) */}
        <div className="xl:col-span-5 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 border-b border-slate-50 dark:border-slate-800 pb-3 mb-4 flex items-center gap-2 select-none">
            <PlusCircle className="h-5 w-5 text-primary" />
            <span>新增工作班表</span>
          </h3>

          <div className="space-y-4">
            {/* Shift type tabs selection */}
            <div className="flex bg-slate-50 dark:bg-slate-900/60 p-1 rounded-xl text-xs select-none">
              <button 
                type="button"
                onClick={() => setShiftType('single')}
                className={`flex-1 py-1.5 font-bold rounded-lg transition-all text-center cursor-pointer ${
                  shiftType === 'single' ? 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-xs border border-slate-100 dark:border-slate-700' : 'text-slate-400'
                }`}
              >
                單次
              </button>
              <button 
                type="button"
                onClick={() => setShiftType('weekly')}
                className={`flex-1 py-1.5 font-bold rounded-lg transition-all text-center cursor-pointer ${
                  shiftType === 'weekly' ? 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-xs border border-slate-100 dark:border-slate-700' : 'text-slate-400'
                }`}
              >
                每週固定
              </button>
              <button 
                type="button"
                onClick={() => setShiftType('monthly')}
                className={`flex-1 py-1.5 font-bold rounded-lg transition-all text-center cursor-pointer ${
                  shiftType === 'monthly' ? 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 shadow-xs border border-slate-100 dark:border-slate-700' : 'text-slate-400'
                }`}
              >
                每月固定
              </button>
            </div>

            {/* Shift date container fields depending on type */}
            <div>
              {shiftType === 'single' && (
                <div className="text-xs">
                  <label className="block text-slate-400 font-bold mb-1.5">排班日期</label>
                  <input 
                    type="date"
                    value={singleDate}
                    onChange={(e) => setSingleDate(e.target.value)}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                  />
                </div>
              )}
              {shiftType === 'weekly' && (
                <div className="text-xs">
                  <label className="block text-slate-400 font-bold mb-1.5">重複星期</label>
                  <select 
                    value={weeklyDay}
                    onChange={(e) => setWeeklyDay(Number(e.target.value))}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer"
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
              {shiftType === 'monthly' && (
                <div className="text-xs">
                  <label className="block text-slate-400 font-bold mb-1.5">每月固定日期</label>
                  <select 
                    value={monthlyDay}
                    onChange={(e) => setMonthlyDay(Number(e.target.value))}
                    className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer"
                  >
                    {Array.from({ length: 31 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{i + 1} 號</option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Editable hourly rate check */}
            <div className="text-xs">
              <div className="flex justify-between mb-1.5 font-bold select-none">
                <span className="text-slate-400">此排班時薪 (NT$/小時)</span>
                <span className="text-primary font-medium text-[10px]">可自由配置</span>
              </div>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 text-slate-400 font-bold">NT$</span>
                <input 
                  type="number"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl py-2.5 pl-12 pr-4 font-black text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                />
              </div>
            </div>

            {/* Custom categories tag selector component */}
            <div className="text-xs">
              <label className="block text-slate-400 font-bold mb-1.5 flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5 text-primary" />
                <span>類別標籤 (可鍵入自訂)</span>
              </label>
              <input 
                type="text"
                value={categoryText}
                onChange={(e) => setCategoryText(e.target.value)}
                placeholder="如：家教、行政、實習、餐飲"
                className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200"
              />
              <div className="flex flex-wrap gap-1 mt-2">
                {['家教', '行政', '實習', '餐飲', '櫃檯', '一般打工'].map(preset => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCategoryText(preset)}
                    className={`px-2 py-1 rounded-lg text-[9.5px] font-bold border transition-all cursor-pointer ${
                      categoryText === preset 
                        ? 'bg-primary border-primary text-white shadow-3xs' 
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-100 dark:border-slate-800/40 hover:bg-slate-100'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Shift times pickers */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1.5">開始時間</label>
                <select 
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer"
                >
                  {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-slate-400 font-bold mb-1.5">結束時間</label>
                <select 
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary cursor-pointer"
                >
                  {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00', '23:00'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Description remark */}
            <div className="text-xs">
              <label className="block text-slate-400 font-bold mb-1.5">排班備註 (選填)</label>
              <input 
                type="text"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="如：咖啡廳站前店支援"
                className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200"
              />
            </div>

            <button 
              onClick={handleAddShiftSubmit}
              className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-2xl text-xs transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>確認新增排班</span>
            </button>
          </div>
        </div>

        {/* Right column detailed shift list logs (7/12) */}
        <div className="xl:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 border-b border-slate-50 dark:border-slate-850 pb-3 mb-4 flex items-center gap-2 select-none">
              <List className="h-5 w-5 text-primary" />
              <span>排班紀錄列表</span>
            </h3>

             {/* Shift logs selection tabs */}
            <div className="flex border-b border-slate-100 dark:border-slate-850 mb-4 text-xs select-none">
              <button 
                type="button"
                onClick={() => setLogTab('single')}
                className={`flex-1 pb-2 font-bold text-center cursor-pointer ${
                  logTab === 'single' ? 'border-b-2 border-primary text-primary' : 'text-slate-400 dark:text-slate-500 font-medium'
                }`}
              >
                單次紀錄 ({filteredShiftsForStats.filter(s => s.type === 'single').length})
              </button>
              <button 
                type="button"
                onClick={() => setLogTab('weekly')}
                className={`flex-1 pb-2 font-bold text-center cursor-pointer ${
                  logTab === 'weekly' ? 'border-b-2 border-primary text-primary' : 'text-slate-400 dark:text-slate-500 font-medium'
                }`}
              >
                每週班表 ({filteredShiftsForStats.filter(s => s.type === 'weekly').length})
              </button>
              <button 
                type="button"
                onClick={() => setLogTab('monthly')}
                className={`flex-1 pb-2 font-bold text-center cursor-pointer ${
                  logTab === 'monthly' ? 'border-b-2 border-primary text-primary' : 'text-slate-400 dark:text-slate-500 font-medium'
                }`}
              >
                每月班表 ({filteredShiftsForStats.filter(s => s.type === 'monthly').length})
              </button>
            </div>

            {/* Display list items list */}
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {filteredLogs.length === 0 ? (
                <p className="text-center text-slate-400 text-xs py-12">目前尚無對應打工班表與排程資料 🌴</p>
              ) : (
                filteredLogs.map((shift) => {
                  const hrs = getHoursBetween(shift.start, shift.end);
                  const rate = shift.hourlyRate || 0;
                  
                  let dateLabel = '';
                  if (shift.type === 'single') {
                    dateLabel = `${shift.date}`;
                  } else if (shift.type === 'weekly') {
                    const weekdayLabelMap = ['', '週一', '週二', '週三', '週四', '週五', '週六', '週日'];
                    dateLabel = `每週固定 (${weekdayLabelMap[shift.day || 1]})`;
                  } else if (shift.type === 'monthly') {
                    dateLabel = `每月固定 (${shift.monthDay} 號)`;
                  }

                  return (
                    <div 
                      key={shift.id} 
                      className="group flex items-center justify-between p-3.5 bg-slate-50 hover:bg-slate-100/70 border border-slate-100/60 rounded-xl transition-all shadow-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-bold text-slate-700">{dateLabel}</span>
                          <span className="text-xs text-slate-400 font-medium">{shift.start} - {shift.end}</span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded font-black ${
                            shift.isPersonalEvent 
                              ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400' 
                              : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400'
                          }`}>
                            {shift.category || (shift.isPersonalEvent ? '個人行程' : '一般打工')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 truncate max-w-[200px]">{shift.remark}</p>
                      </div>
                      
                      <div className="flex items-center space-x-4 shrink-0 text-right select-none">
                        <div>
                          <p className="text-xs font-bold text-slate-700">{hrs}.0 小時</p>
                          <div className="flex items-center justify-end gap-1.5 mt-0.5">
                            {shift.isPersonalEvent ? (
                              <span className="text-[10px] px-1.5 py-0.2 bg-indigo-50/50 text-indigo-550 rounded font-bold">
                                個人規劃無薪 🍀
                              </span>
                            ) : (
                              <>
                                <span className="text-[10px] px-1.5 py-0.5 bg-primary-light text-primary dark:bg-primary-light-dark/40 dark:text-primary-light rounded font-black">
                                  NT$ {rate}
                                </span>
                                <span className="text-xs font-extrabold text-slate-600">
                                  NT$ {(hrs * rate).toLocaleString()}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        
                        <button 
                          onClick={() => {
                            deleteShift(shift.id);
                            showToast("此排班記錄已刪除！", "info");
                          }}
                          className="p-1.5 rounded hover:bg-red-50 text-slate-300 hover:text-red-500 transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                          title="刪除"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          <p className="text-[10px] text-slate-400 italic text-center border-t border-slate-50 pt-2.5 mt-4 select-none">
            打工時計預算表一目了然 💰
          </p>
        </div>

      </div>

    </div>
  );
};
