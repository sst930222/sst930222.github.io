import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, ArrowLeft, Send, Loader2, Bot, User, Trash2, HelpCircle } from 'lucide-react';
import { Course, Shift, Task, UserProfile } from '../types';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}

interface AIViewProps {
  profile: UserProfile;
  courses: Course[];
  shifts: Shift[];
  tasks: Task[];
  switchView: (view: string) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  todayAIAnalysis: string | null;
  isAnalyzingToday: boolean;
  generateTodayAIAnalysis: () => Promise<string>;
  onOpenOnboarding?: (step: number) => void;
}

export const AIView: React.FC<AIViewProps> = ({
  profile,
  courses,
  shifts,
  tasks,
  switchView,
  showToast,
  todayAIAnalysis,
  isAnalyzingToday,
  generateTodayAIAnalysis,
  onOpenOnboarding
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `哈囉 ${profile.name}！👋 我是您的 AI 智慧小秘書 UniFlow AI。

我已經默默研讀了您的個人課表、下週待辦任務和打工排班數據！
我可以為您：
1. 📊 **分析打工所得與時間分配** —— 試算本月工時與預算效益。
2. 🗓️ **統整近期重要課業報告** —— 自動抓出需要提早準備的挑戰。
3. 🏫 **規劃空白時間分配** —— 幫您揪出哪一天課堂最空閒、如何分配讀書。
4. 💡 **任何排憂解難** —— 提供客觀、同理的生活與學習溫馨提醒。

隨時可以點選下方的快捷指令，或直接在輸入框向我提問喔！加油！✨`,
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Context aggregator to send to server
  const getContextPayload = () => {
    // Collect courses
    const weekdayNames = ['', '週一', '週二', '週三', '週四', '週五', '週六', '週日'];
    const formattedCourses = courses.map(c => {
      let periodLabel = '未知時段';
      if (c.period === 1) periodLabel = '第一節 (08:00 - 08:50)';
      else if (c.period === 2) periodLabel = '第二節 (09:00 - 09:50)';
      else if (c.period === 3) periodLabel = '第三節 (10:00 - 10:50)';
      else if (c.period === 4) periodLabel = '第四節 (11:00 - 11:50)';
      else if (c.period === 5) periodLabel = '中午 (12:00 - 12:50)';
      else if (c.period === 6) periodLabel = '第五節 (13:00 - 13:50)';
      else if (c.period === 7) periodLabel = '第六節 (14:00 - 14:50)';
      else if (c.period === 8) periodLabel = '第七節 (15:00 - 15:50)';
      else if (c.period === 9) periodLabel = '第八節 (16:00 - 16:50)';
      else if (c.period === 10) periodLabel = '第九節 (17:00 - 17:50)';
      else if (c.period === 11) periodLabel = '晚 A (18:00 - 18:50)';
      else if (c.period === 12) periodLabel = '晚 B (19:00 - 19:50)';
      else if (c.period === 13) periodLabel = '晚 C (20:00 - 20:50)';
      return {
        名稱: c.title,
        上課地點: c.location,
        星期: weekdayNames[c.day] || c.day,
        節次時段: periodLabel
      };
    });

    // Collect shifts
    const formattedShifts = shifts.map(s => {
      let timeLabel = '';
      if (s.type === 'single') timeLabel = `單次日期: ${s.date}`;
      else if (s.type === 'weekly') timeLabel = `每週固定 (週${weekdayNames[s.day || 1]})`;
      else if (s.type === 'monthly') timeLabel = `每月固定 (${s.monthDay} 號)`;
      return {
        類型: s.isPersonalEvent ? '個人單次行程' : s.type,
        日期星期: timeLabel,
        時段: `${s.start} - ${s.end}`,
        時薪: s.isPersonalEvent ? 0 : (s.hourlyRate || 190),
        備註說明: s.remark
      };
    });

    // Collect incomplete tasks
    const formattedTasks = tasks.map(t => ({
      名稱: t.title,
      截止日期時間: `${t.dueDate} ${t.dueTime}`,
      是否已完成: t.completed ? '已完成' : '未完成！重要'
    }));

    return {
      使用者檔案: {
        姓名: profile.name,
        身分: profile.role
      },
      學期課表: formattedCourses,
      打工班表及薪資: formattedShifts,
      課業待辦任務: formattedTasks
    };
  };

  const handleSend = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isLoading) return;

    // Add user message
    const userMsg: Message = {
      id: String(Date.now()),
      role: 'user',
      text: trimmed,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Build server query payload
      const historyPayload = messages.map(m => ({
        role: m.role,
        text: m.text
      }));

      const contextPayload = getContextPayload();

      const response = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: trimmed,
          history: historyPayload,
          context: contextPayload
        })
      });

      const resData = await response.json();
      if (!response.ok) {
        throw new Error(resData.error || '無法呼叫 AI 助理');
      }

      setMessages(prev => [...prev, {
        id: String(Date.now() + 1),
        role: 'model',
        text: resData.text,
        timestamp: new Date()
      }]);
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: String(Date.now() + 2),
        role: 'model',
        text: `⚠️ **連線錯誤** \n\n${err.message || '無法存取後端 API。請檢查您的網路連線，或於右上角 Secrets 中確認 GEMINI_API_KEY 已正確賦值。'}`,
        timestamp: new Date()
      }]);
      showToast("智慧助理連線失敗，請檢查 API 金鑰！", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    if (confirm("是否確定清空此次對話對答紀錄？")) {
      setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: `哈囉 ${profile.name}！歡迎回來找我暢聊。今天想如何優化您的效率和排班計劃呢？✨`,
          timestamp: new Date()
        }
      ]);
      showToast("對話紀錄已全部清空！", "info");
    }
  };

  // Safe and clean text markdown rendering
  const renderMessageContent = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, lineIdx) => {
      // Bold syntax conversion **word**
      let elements: React.ReactNode[] = [];
      const parts = line.split('**');
      
      parts.forEach((part, partIdx) => {
        if (partIdx % 2 === 1) {
          elements.push(<strong key={partIdx} className="font-extrabold text-slate-800 bg-slate-100/10 px-0.5 rounded">{part}</strong>);
        } else {
          elements.push(part);
        }
      });

      // Simple list render checking
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        return (
          <li key={lineIdx} className="ml-4 list-disc text-xs leading-relaxed text-slate-700 font-medium my-0.5">
            {elements.slice(1)}
          </li>
        );
      }

      const matchNumberList = line.trim().match(/^(\d+)\.\s(.*)/);
      if (matchNumberList) {
        return (
          <div key={lineIdx} className="ml-1 text-xs leading-relaxed text-slate-700 font-medium my-1 flex items-start gap-1">
            <span className="font-extrabold text-blue-500 shrink-0">{matchNumberList[1]}.</span>
            <div>{matchNumberList[2]}</div>
          </div>
        );
      }

      // Title line matches
      if (line.trim().startsWith('###')) {
        return <h5 key={lineIdx} className="text-sm font-bold text-slate-800 mt-3 mb-1">{line.replace('###', '').trim()}</h5>;
      }
      if (line.trim().startsWith('##')) {
        return <h4 key={lineIdx} className="text-base font-bold text-slate-800 mt-4 mb-1.5 border-b border-slate-100 pb-1">{line.replace('##', '').trim()}</h4>;
      }

      return (
        <p key={lineIdx} className="text-xs leading-relaxed text-slate-600 font-medium min-h-[1.2rem] my-0.5 whitespace-pre-wrap">
          {elements}
        </p>
      );
    });
  };

  const suggestionPills = [
    { label: "📊 打工薪水跟分配分析", text: "幫我分析當前所有的打工排班，包含總工時、預估本月薪資，以及時間規劃建議。" },
    { label: "🏫 空白時間與課表建議", text: "根據我現有的每週課表，我哪幾天時間最大？請幫我統整，並建議自習及休息時段。" },
    { label: "🚩 近期重要待辦預警與準備方案", text: "幫我盤點我所有的待辦任務（尚未完成者），並按到期日前後分析，幫我規劃一個提早準備的甘特/時鐘表建議。" },
    { label: "🍵 大學生活與壓力調適", text: "最近事情好多，課業和工時有點塞，能給我一些兼顧學業與生活的抗壓調適、時間管理妙招嗎？" }
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm flex flex-col h-[calc(100vh-12rem)] md:h-[calc(100vh-10rem)] overflow-hidden">
      
      {/* HEADER BAR */}
      <div className="flex items-center justify-between p-4 border-b border-slate-100 select-none shrink-0 bg-slate-50/50">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-100">
            <Sparkles className="h-5 w-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <span>UniFlow AI 智能效率秘書</span>
              <span className="text-[9px] px-1.5 py-0.2 bg-emerald-50 text-emerald-600 rounded">即時數據連動中</span>
            </h3>
            <p className="text-[10px] text-slate-400 font-semibold">隨時向我諮詢薪資、時間配置，或課堂準備建議！</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {onOpenOnboarding && (
            <button 
              type="button"
              onClick={() => onOpenOnboarding(4)}
              className="px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 dark:bg-purple-950/45 dark:hover:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-[10px] font-black rounded-xl border border-purple-150/40 dark:border-purple-900/40 transition-all cursor-pointer shadow-3xs active:scale-95 flex items-center gap-1 select-none"
              title="查看 AI 日程診斷功能指引"
            >
              <span>💡 功能指引</span>
            </button>
          )}
          <button 
            onClick={clearHistory}
            className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl transition-all cursor-pointer"
            title="清空紀錄"
          >
            <Trash2 className="h-4 w-4" />
          </button>
          <button 
            onClick={() => switchView('dashboard')}
            className="px-3 py-1.5 bg-white border border-slate-200/60 rounded-xl text-[10px] font-bold text-slate-600 hover:bg-slate-50 transition-all flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">返回儀表板</span>
          </button>
        </div>
      </div>

      {/* MESSAGES WORKSPACE CHAT PANEL */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-slate-50/20">
        
        {/* Today's Schedule Quick AI Analysis Helper Launcher Banner */}
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm select-none transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary text-white rounded-xl shadow-sm shrink-0">
                <Sparkles className="h-4.5 w-4.5 animate-pulse" />
              </div>
              <div className="text-left">
                <h4 className="text-xs font-extrabold text-primary dark:text-primary-light flex items-center gap-1.5 leading-none">
                  <span>今日核心日程智慧診斷 (週五 5/22)</span>
                  <span className="text-[8px] bg-primary-light dark:bg-primary-light-dark text-primary dark:text-primary-light px-1.5 py-0.2 rounded font-black">AI 今日智慧日程診斷</span>
                </h4>
                <p className="text-[10px] text-primary/80 dark:text-slate-400 mt-1 leading-normal font-semibold">
                  研讀您今日的課表與兼職排班，提煉潛在衝突時段與最佳休整方案並同步更新。
                </p>
              </div>
            </div>
            
            <div className="shrink-0 flex items-center gap-2 self-start sm:self-center">
              {todayAIAnalysis ? (
                <button 
                  onClick={async () => {
                    try {
                      showToast("正為您重新診斷今日全般行程並同步更新...", "info");
                      await generateTodayAIAnalysis();
                      showToast("今日日程大分析更新成功！", "success");
                    } catch {
                      showToast("深度分析失敗，請確認 GEMINI_API_KEY 正確設置", "error");
                    }
                  }}
                  disabled={isAnalyzingToday}
                  className="px-3.5 py-2 bg-primary hover:bg-primary-hover text-white rounded-xl text-[10px] font-black transition-all shadow-2xs cursor-pointer select-none disabled:opacity-40"
                >
                  {isAnalyzingToday ? "分析中..." : "🔄 重新診斷"}
                </button>
              ) : (
              <button 
                onClick={async () => {
                  try {
                    showToast("AI 即將研讀今日日程數據...", "info");
                    await generateTodayAIAnalysis();
                    showToast("今日日程分析出爐！已同步呈呈！", "success");
                  } catch {
                    showToast("分析失敗，請檢查 API Key 設置", "error");
                  }
                }}
                disabled={isAnalyzingToday}
                className="w-full sm:w-auto px-4 py-2.5 bg-primary text-white rounded-xl text-[10px] font-black hover:bg-primary-hover hover:scale-[1.01] transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5 select-none disabled:opacity-50"
              >
                {isAnalyzingToday ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>智慧分析中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>✨ 開始快速分析今日日程</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
          {todayAIAnalysis ? (
            <div className="mt-3 text-left">
              <div className="p-3.5 bg-white dark:bg-slate-950/60 rounded-2xl border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs leading-relaxed font-semibold font-sans">
                {renderMessageContent(todayAIAnalysis)}
              </div>
              <p className="text-[9px] text-slate-405 dark:text-slate-500 font-bold mt-1.5 text-right select-none">
                * 智慧日程診斷報告已同步推送至首頁「儀表板」，行動版與助理介面完全整合。
              </p>
            </div>
          ) : (
            <div className="mt-3 text-left p-3.5 bg-slate-50/50 dark:bg-slate-950/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 font-bold text-[10.5px] text-center select-none">
              💡 尚未生成診斷。請點擊上方一鍵生成，即可為您預估今日課表與兼職打工的智慧提醒、建議休息時段！
            </div>
          )}
        </div>
        {messages.map((msg) => {
          const isModel = msg.role === 'model';
          return (
            <div 
              key={msg.id} 
              className={`flex items-start space-x-3 max-w-4xl ${
                isModel ? '' : 'flex-row-reverse space-x-reverse ml-auto'
              }`}
            >
              <div className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                isModel 
                  ? 'bg-primary-light text-primary border border-primary/20 dark:bg-primary-light-dark/40 dark:text-primary-light' 
                  : 'bg-primary text-white'
              }`}>
                {isModel ? <Bot className="h-4.5 w-4.5" /> : <User className="h-4.5 w-4.5" />}
              </div>

              <div className={`space-y-1 max-w-[85%]`}>
                {/* Message Bubble Card */}
                <div 
                  className={`p-4 rounded-2xl shadow-xs border ${
                    isModel 
                      ? 'bg-white dark:bg-slate-900 border-slate-100/90 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs text-left' 
                      : 'bg-primary border-primary text-white text-xs text-left'
                  }`}
                >
                  <div className={`space-y-1.5 ${isModel ? 'text-slate-700' : 'text-white'}`}>
                    {isModel ? (
                      renderMessageContent(msg.text)
                    ) : (
                      <p className="whitespace-pre-wrap leading-relaxed font-semibold">{msg.text}</p>
                    )}
                  </div>
                </div>

                {/* Time line indicator */}
                <span className={`text-[9px] text-slate-400 px-1 font-medium block ${!isModel && 'text-right'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          );
        })}

        {/* LOADING PROGRESS DOTS */}
        {isLoading && (
          <div className="flex items-start space-x-3">
            <div className="h-8 w-8 rounded-full bg-primary-light text-primary border border-primary/20 dark:bg-primary-light-dark/40 dark:text-primary-light flex items-center justify-center">
              <Bot className="h-4.5 w-4.5" />
            </div>
            <div className="bg-white dark:bg-slate-900 border border-slate-100/90 dark:border-slate-800 p-4 rounded-2xl flex items-center space-x-2 shadow-xs">
              <Loader2 className="h-4.5 w-4.5 text-primary animate-spin" />
              <span className="text-xs text-slate-400 font-bold animate-pulse">AI 智慧秘書正在閱讀您的行程規劃...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* SUGGESTION QUICK PILLS */}
      <div className="px-4 py-2 border-t border-slate-100 overflow-x-auto whitespace-nowrap bg-white/70 backdrop-blur-md select-none flex gap-2 shrink-0 scrollbar-none items-center">
        <HelpCircle className="h-3.5 w-3.5 text-slate-400 shrink-0" />
        {suggestionPills.map((pill, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(pill.text)}
            disabled={isLoading}
            className="inline-block px-3 py-1.5 bg-slate-50 hover:bg-primary-light hover:text-primary text-slate-500 font-bold text-[10px] rounded-full border border-slate-200/50 transition-all cursor-pointer select-none shrink-0"
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* FOOTER INPUT BOX BAR */}
      <div className="p-4 border-t border-slate-100 bg-white shrink-0">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(inputText);
          }}
          className="flex items-center space-x-2.5"
        >
          <input 
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            disabled={isLoading}
            placeholder={isLoading ? "AI 小秘書正在思考中..." : "在此輸入問題，如：分析我有空的大學日程並對比待辦..."}
            className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200 outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-1 focus:ring-primary focus:border-primary transition-all"
          />
          <button 
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="h-10 w-10 rounded-xl bg-primary hover:bg-primary-hover text-white flex items-center justify-center transition-all shadow-md shadow-primary/10 hover:scale-105 active:scale-95 disabled:opacity-40 disabled:scale-100 disabled:shadow-none cursor-pointer shrink-0"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
      </div>

    </div>
  );
};
