import React, { useState } from 'react';
import { Compass, LogIn, ShieldAlert, Sparkles, ArrowRight } from 'lucide-react';

interface LoginScreenProps {
  login: () => Promise<void>;
  firebaseConfigured: boolean;
  onEnterGuestMode: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ 
  login, 
  firebaseConfigured, 
  onEnterGuestMode 
}) => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await login();
    } catch (err: any) {
      if (err.message === "firebase_not_configured" || !firebaseConfigured) {
        setError("尚未設定 Firebase 連線憑證！我們現在已自動引導您切換為「訪客預覽模式」，讓您能立刻自由體驗 UniFlow Pro！");
      } else {
        setError(err.message || "登入失敗，請確認您的 Firebase 配置或網路連線。");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-slate-100 to-indigo-50/10 p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden transform hover:scale-[1.01] transition-all duration-300">
        
        {/* Banner header logo */}
        <div className="bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-600 p-8 text-white text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Compass className="h-40 w-40 transform rotate-12" />
          </div>
          
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-md text-white shadow-xl mx-auto mb-4 border border-white/20 animate-pulse">
            <Compass className="h-9 w-9" />
          </div>
          
          <h1 className="text-2xl font-black tracking-tight leading-none mb-1">UniFlow Pro</h1>
          <p className="text-xs text-indigo-100 font-medium">大學學生全方位行事曆、排班明細與效率小助理</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-2 text-center">
            <h2 className="text-lg font-bold text-slate-800">歡迎使用 UniFlow Pro</h2>
            <p className="text-xs text-slate-400">登入您的 Google 帳戶，一鍵啟用學生課表、打工計薪與待辦清單之雲端多端同步 persistence：</p>
          </div>

          {/* Configuration alert indicator */}
          {!firebaseConfigured && (
            <div className="p-4 bg-amber-50/60 border border-amber-100 rounded-2xl flex items-start space-x-3 text-xs leading-relaxed text-amber-700">
              <ShieldAlert className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">雲端 Firebase 尚未設定：</span>
                現在處於開發預覽階段。您可以立刻點選下方的「訪客模式」直接體驗完整功能，您的任何資料將暫存在本機瀏覽器。
              </div>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50/80 border border-red-100 rounded-2xl flex items-start space-x-3 text-xs leading-relaxed text-red-600">
              <ShieldAlert className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">連線通知：</span>
                {error}
                <div className="mt-2">
                  <button 
                    onClick={onEnterGuestMode}
                    className="flex items-center space-x-1.5 font-bold text-indigo-600 hover:text-indigo-700 underline"
                  >
                    <span>立刻開啟訪客模式</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Login actions stack */}
          <div className="space-y-3 pt-2">
            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full h-12 flex items-center justify-center space-x-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white font-bold rounded-2xl text-sm transition-all shadow-md shadow-indigo-200"
            >
              <LogIn className="h-5 w-5" />
              <span>{loading ? '正在連線中...' : '連接 Google 帳戶登入'}</span>
            </button>

            <button
              onClick={onEnterGuestMode}
              className="w-full h-12 flex items-center justify-center space-x-2 bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-800 font-bold rounded-2xl text-xs transition-all border border-slate-200/60"
            >
              <Sparkles className="h-4 w-4 text-emerald-500" />
              <span>開啟非登入訪客模式 (Local Storage Mode)</span>
            </button>
          </div>

          {/* Footnotes */}
          <p className="text-center text-xxxxs text-slate-400">
            本專案遵循 MIT License 的標準，您的學業或計薪機密數據均儲存於安全的零信任 Firebase Cloud Sandbox / 您的瀏覽器。
          </p>
        </div>

      </div>
    </div>
  );
};
