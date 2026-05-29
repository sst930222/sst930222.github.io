import React, { useState } from 'react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  Wallet, 
  CheckSquare, 
  Sparkles, 
  Compass, 
  Check,
  Star
} from 'lucide-react';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialStep?: number;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onClose, initialStep }) => {
  const [currentStep, setCurrentStep] = useState(0);

  React.useEffect(() => {
    if (isOpen && initialStep !== undefined) {
      setCurrentStep(initialStep);
    }
  }, [isOpen, initialStep]);

  if (!isOpen) return null;

  const steps = [
    {
      title: "歡迎來到 UniFlow Pro！",
      subtitle: "大專學生的全方位生活調度、排班計薪與 AI 效率秘書",
      icon: Compass,
      iconBg: "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400",
      content: (
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
            我們知道大學生的生活極其充實且忙碌：在繁重課堂、多份工讀排班、個人休閒與無數專題報告之間，您需要一個能夠完美彙總的調度台。
          </p>
          <div className="p-4 bg-gradient-to-r from-indigo-50/50 to-violet-50/30 dark:from-slate-900 dark:to-slate-850 rounded-2xl border border-indigo-100/30 dark:border-slate-800 space-y-2">
            <h5 className="font-bold text-[11px] text-indigo-900 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-indigo-500 text-indigo-500" />
              <span>本系統四大核心優勢</span>
            </h5>
            <ul className="text-[10px] text-slate-500 dark:text-slate-400 space-y-1 md:space-y-1.5 leading-normal">
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>**色彩維度大空表**：通識課表、兼職班表一紙統籌</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>**智慧計薪發薪**：分門別類預估你本月的實收月薪</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>**速記待辦小卡**：課後習題與報告時限自動倒數</span>
              </li>
              <li className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>**AI 助理智慧診斷**：主動幫您看穿疲勞衝突，提供休整良策</span>
              </li>
            </ul>
          </div>
        </div>
      )
    },
    {
      title: "個人整合行程大空表",
      subtitle: "整合「大學課程、打工排班與待辦事項」",
      icon: Calendar,
      iconBg: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
      content: (
        <div className="space-y-3">
          <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
            系統提供了精緻的 24H 整合大空表。您可以點擊右上角新增課程，並將您的兼職打工或個人事項一併登錄。
          </p>
          <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="bg-slate-50 dark:bg-slate-900 px-3 py-2 border-b border-slate-100 dark:border-slate-800 text-[10px] font-bold text-slate-400 uppercase select-none">
              行程圖層多色彩維度
            </div>
            <div className="p-3 space-y-2 text-[10px]">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-primary" /> 大學課程 (🏫)
                </span>
                <span className="text-slate-400">登錄星期與 1~12 節，智慧定錨位置</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> 打工與個人 (💼/📅)
                </span>
                <span className="text-slate-400">涵蓋單次特殊、每週固定、每月規律</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold text-slate-600 dark:text-slate-300">
                  <span className="h-2 w-2 rounded-full bg-rose-500" /> 待辦任務 (🚩)
                </span>
                <span className="text-slate-400">當日時限作業小卡在對應日期精細提示</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "多軌排班與智慧薪資統計",
      subtitle: "告別手工帳本！家教、實習、餐飲等各類所得統計",
      icon: Wallet,
      iconBg: "bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
      content: (
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
            透過排班計薪模組，您可以依照工作性質自訂時薪、備註與時段。系統提供多元化的重複類型：
          </p>
          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
            <div className="p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
              <span className="block text-slate-400 text-[8px] mb-1">彈性支援</span>
              <span className="text-slate-700 dark:text-slate-300">📅 單次排班</span>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
              <span className="block text-slate-400 text-[8px] mb-1">規律工時</span>
              <span className="text-slate-700 dark:text-slate-300">🔁 每週固定</span>
            </div>
            <div className="p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl">
              <span className="block text-slate-400 text-[8px] mb-1">例行結帳</span>
              <span className="text-slate-700 dark:text-slate-300">📆 每月規律</span>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal leading-relaxed">
            當您在排班計薪介面點選「家教」、「行政」等篩選標籤，系統會即刻為您重新統計該專案在當月的累計工時與實收薪水，不論是臨時請假或支援都能輕鬆應對。
          </p>
        </div>
      )
    },
    {
      title: "課業與生活待辦小卡",
      subtitle: "按天統整截止到期時間，拖延症的終極解答",
      icon: CheckSquare,
      iconBg: "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400",
      content: (
        <div className="space-y-3">
          <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
            在「課業待辦」區塊，您可以輕鬆登錄各門課堂指派的習題、報告與小考。
          </p>
          <div className="p-3 bg-rose-50/20 dark:bg-rose-950/10 border border-rose-100/30 dark:border-rose-900/40 rounded-xl text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-700 dark:text-slate-200">🔍 待辦自動連動</span>
              <span className="text-[9px] bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400 px-1.5 py-0.2 rounded font-bold">自動提示</span>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
              只要設定了任務截止日期，該任務便會同步出現在「大空表」當天格子的底端！當天有多少作業要繳交、是否要在打工前完成，在大空表上都能一眼判定。
            </p>
          </div>
        </div>
      )
    },
    {
      title: "AI 智慧日程診斷",
      subtitle: "利用 Gemini 智慧診斷當天行程壓力與最佳休整方案",
      icon: Sparkles,
      iconBg: "bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400",
      content: (
        <div className="space-y-4">
          <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
            UniFlow Pro 全新接入了強大的 Gemini AI 智慧助理。一鍵點擊，AI 會自動彙整您當日的課程課表、排班、與待辦小卡，為您分析：
          </p>
          <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-3.5 space-y-2 text-[10px] font-semibold text-slate-500 list-decimal">
            <div className="flex items-start gap-1.5">
              <span className="text-primary font-bold">1.</span>
              <span>**疲勞衝突警示**：幫您抓出上完三節專業課接著打工四小時的疲勞時段！</span>
            </div>
            <div className="flex items-start gap-1.5">
              <span className="text-primary font-bold">2.</span>
              <span>**黃金休整時段**：幫您精算今天哪兩個小時是完全空閒的黃金自習或深呼吸好時機。</span>
            </div>
            <div className="flex items-start gap-1.5">
              <span className="text-primary font-bold">3.</span>
              <span>**智慧情緒能量**：AI 小助理會給您最溫暖具體的管理建議，伴您度過高效大學生涯！</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "準備好開始高效新生活了嗎？",
      subtitle: "資料均安全儲存。如有需要，隨時可於「設定」中重新參看。",
      icon: Compass,
      iconBg: "bg-primary-light text-primary dark:bg-primary-light-dark/40 dark:text-primary-light",
      content: (
        <div className="space-y-4 text-center py-4">
          <p className="text-slate-600 dark:text-slate-300 text-xs max-w-sm mx-auto leading-relaxed">
            現在，您可以開始登錄您的姓名並前往大空表試試新增第一門課程，或是到待辦功能新增作業囉！
          </p>
          <div className="flex justify-center">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-primary hover:bg-primary-hover text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 active:scale-98"
            >
              <Check className="h-4 w-4" />
              <span>立刻啟用 UniFlow Pro</span>
            </button>
          </div>
        </div>
      )
    }
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const currentInfo = steps[currentStep];
  const StepIcon = currentInfo.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs select-none">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden m-2 flex flex-col max-h-[90vh]">
        
        {/* Modal Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] bg-primary/10 text-primary dark:bg-primary-light-dark/50 dark:text-primary-light px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
              使用指引 ({currentStep + 1} / {steps.length})
            </span>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-300 transition-all cursor-pointer"
            title="關閉指引"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Content Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="flex items-center space-x-4">
            <div className={`p-3.5 rounded-2xl ${currentInfo.iconBg} shrink-0 shadow-xs`}>
              <StepIcon className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-black text-slate-800 dark:text-slate-100 leading-tight">
                {currentInfo.title}
              </h2>
              <p className="text-[10.5px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">
                {currentInfo.subtitle}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-50 dark:border-slate-850 pt-4">
            {currentInfo.content}
          </div>
        </div>

        {/* Modal Bottom Footer Navigation */}
        <div className="border-t border-slate-50 dark:border-slate-850 px-6 py-4 bg-slate-50/50 dark:bg-slate-950/10 flex items-center justify-between">
          
          {/* Step indicators */}
          <div className="flex items-center space-x-1">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${currentStep === idx ? 'w-4 bg-primary' : 'w-1.5 bg-slate-200 dark:bg-slate-800'}`}
                title={`第 ${idx+1} 步`}
              />
            ))}
          </div>

          <div className="flex items-center space-x-2">
            {currentStep > 0 && (
              <button
                onClick={handlePrev}
                className="px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold rounded-xl flex items-center gap-1 transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>上一步</span>
              </button>
            )}

            {currentStep < steps.length - 1 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-primary hover:bg-primary-hover text-white text-xs font-black rounded-xl flex items-center gap-1 transition-all shadow-sm cursor-pointer"
              >
                <span>下一步</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={onClose}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-750 text-white text-xs font-black rounded-xl flex items-center gap-1 transition-all shadow-sm cursor-pointer"
              >
                <span>立刻進入系統</span>
                <Check className="h-4 w-4" />
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
