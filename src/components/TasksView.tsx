import React, { useState } from 'react';
import { ArrowLeft, Trash2, CheckCircle2, Circle, Clock, Plus } from 'lucide-react';
import { Task } from '../types';

interface TasksViewProps {
  tasks: Task[];
  addTask: (title: string, dueDate: string, dueTime: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  switchView: (view: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  onOpenOnboarding?: (step: number) => void;
}

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  addTask,
  toggleTaskComplete,
  deleteTask,
  switchView,
  showToast,
  onOpenOnboarding
}) => {
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('2026-05-22');
  const [newTime, setNewTime] = useState('23:59');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      showToast("請輸入任務標題", "error");
      return;
    }
    await addTask(newTitle, newDate, newTime);
    setNewTitle('');
    showToast("成功建立新任務！", "success");
  };

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed && !b.completed) return 1;
    if (!a.completed && b.completed) return -1;
    return new Date(a.dueDate + 'T' + a.dueTime).getTime() - new Date(b.dueDate + 'T' + b.dueTime).getTime();
  });

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 md:p-8 border border-slate-100 dark:border-slate-800 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-50 dark:border-slate-850 pb-4 select-none">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">課業與生活待辦任務</h3>
          <p className="text-xs text-slate-400 dark:text-slate-550">在此視窗管理您所有的報告、習題以及活動排程。</p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {onOpenOnboarding && (
            <button 
              type="button"
              onClick={() => onOpenOnboarding(3)}
              className="px-3 py-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/45 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 text-xs font-black rounded-xl border border-rose-150/40 dark:border-rose-900/40 transition-all cursor-pointer shadow-3xs active:scale-95 flex items-center gap-1 select-none"
              title="查看課業與待辦小卡指引"
            >
              <span>💡 功能指引</span>
            </button>
          )}
          <button 
            type="button"
            onClick={() => switchView('dashboard')}
            className="px-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-100/80 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all cursor-pointer flex items-center gap-1.5"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>返回儀表板</span>
          </button>
        </div>
      </div>

      {/* QUICK ADD INLINE FORM */}
      <form onSubmit={handleSubmit} className="bg-slate-50/70 dark:bg-slate-950/20 p-4 border border-slate-100 dark:border-slate-800 rounded-2xl flex flex-col sm:flex-row gap-4 items-stretch sm:items-end">
        <div className="flex-1 text-xs">
          <label className="block text-slate-400 dark:text-slate-500 font-bold mb-1.5">新增待辦任務名稱</label>
          <input 
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="如：微積分課後習題"
            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          />
        </div>
        <div className="w-full sm:w-36 text-xs">
          <label className="block text-slate-400 dark:text-slate-500 font-bold mb-1.5">截止日期</label>
          <input 
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          />
        </div>
        <div className="w-full sm:w-28 text-xs">
          <label className="block text-slate-400 dark:text-slate-500 font-bold mb-1.5">截止時間</label>
          <input 
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 bg-white dark:bg-slate-800 font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          />
        </div>
        <button 
          type="submit"
          className="w-full sm:w-auto h-10 bg-primary hover:bg-primary-hover text-white text-xs font-bold px-4 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all shadow-sm shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>建立小卡</span>
        </button>
      </form>

      {/* FULL CHECKS CONTAINER */}
      <div className="space-y-3">
        {sortedTasks.length === 0 ? (
          <div className="p-10 text-center text-slate-400 text-xs">
            <p className="font-bold">目前沒有任何任務安排 🎉</p>
            <p className="text-[10px] opacity-75 mt-1">您可以利用上方的小助理快速輸入新工作！</p>
          </div>
        ) : (
          sortedTasks.map((task) => (
            <div 
              key={task.id} 
              className={`flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50 dark:bg-slate-950/20 dark:hover:bg-slate-850/30 border border-slate-100 dark:border-slate-800/80 rounded-xl transition-all ${
                task.completed ? 'opacity-70 bg-slate-50/20 dark:bg-slate-950/10' : ''
              }`}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <button 
                  onClick={() => toggleTaskComplete(task.id)}
                  className="rounded hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer text-slate-400 hover:text-primary"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <Circle className="h-5 w-5 dark:text-slate-600" />
                  )}
                </button>
                <div className="min-w-0">
                  <span className={`text-sm font-bold text-slate-700 dark:text-slate-200 block ${
                    task.completed ? 'line-through text-slate-400 dark:text-slate-500 font-medium' : ''
                  }`}>
                    {task.title}
                  </span>
                  <p className="text-[10px] text-slate-400 dark:text-slate-550 mt-1 flex items-center gap-1 font-medium leading-none">
                    <Clock className="h-3.5 w-3.5 text-slate-300 dark:text-slate-650" />
                    <span>到期時間：{task.dueDate} {task.dueTime}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase select-none ${
                  task.completed 
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600' 
                    : 'bg-primary-light drak:bg-primary-light-dark/10 text-primary dark:text-primary-light'
                }`}>
                  {task.completed ? '已完成' : '進行中'}
                </span>
                <button 
                  onClick={() => {
                    deleteTask(task.id);
                    showToast("已成功刪除待辦任務！", "info");
                  }} 
                  className="text-slate-400 hover:text-red-500 p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer"
                  title="刪除任務"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
