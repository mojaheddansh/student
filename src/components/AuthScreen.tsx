/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useStudentData } from '../lib/StudentDataContext';
import { translations } from '../lib/translations';
import { auth } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { 
  ShieldCheck, 
  ArrowRight, 
  UserPlus, 
  Mail, 
  Lock, 
  User, 
  LogIn, 
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound
} from 'lucide-react';
// @ts-ignore
import AppLogo from '../assets/logo.png';

interface AuthScreenProps {
  onSuccess: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onSuccess }) => {
  const { firebaseActive, addAppNotification, language, setLanguage } = useStudentData();
  const t = translations[language];

  const [isSignUp, setIsSignUp] = useState<boolean>(false);
  const [isResetMode, setIsResetMode] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Handle Firebase Google Login
  const handleGoogleLogin = async () => {
    if (!firebaseActive || !auth) {
      onSuccess();
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        addAppNotification(
          language === 'TR' ? "Giriş Başarılı 🔑" : "Login Successful 🔑",
          language === 'TR' 
            ? `Hoş geldin, ${result.user.displayName || 'Öğrenci'}. Akademik verilerin bulut arşivine otomatik eşitlenecek!` 
            : `Welcome, ${result.user.displayName || 'Student'}. Your academic records will sync to the cloud!`,
          'success'
        );
        onSuccess();
      }
    } catch (err: any) {
      console.error("Google authentication error:", err);
      const errMsg = language === 'TR' ? "Google ile oturum açılırken bir sorun oluştu." : "An error occurred during Google sign in.";
      setError(errMsg);
      addAppNotification(language === 'TR' ? "Giriş Hatası" : "Auth Error", errMsg, "alert");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Email and Password Registration
  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseActive || !auth) return;

    if (!email || !password || !fullName) {
      setError(language === 'TR' ? "Lütfen tüm alanları doldurun." : "Please fill in all fields.");
      return;
    }
    if (password.length < 6) {
      setError(language === 'TR' ? "Şifre en az 6 karakter olmalıdır." : "Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: fullName.trim()
        });
        addAppNotification(
          language === 'TR' ? "Hesap Oluşturuldu 🎉" : "Account Created 🎉",
          language === 'TR'
            ? `Hoş geldin, ${fullName.trim()}. Giriş yapıldı ve bulut eşitlemesi aktifleşti!`
            : `Welcome, ${fullName.trim()}. Account registered and cloud syncing is active!`,
          'success'
        );
        onSuccess();
      }
    } catch (err: any) {
      console.error("Custom sign-up error:", err);
      let errorMsg = language === 'TR' ? "Hesap oluşturulurken bir hata oluştu." : "An error occurred during sign up.";
      if (err.code === "auth/email-already-in-use") {
        errorMsg = language === 'TR' ? "Bu e-posta adresi zaten kullanımda." : "This email address is already in use.";
      } else if (err.code === "auth/invalid-email") {
        errorMsg = language === 'TR' ? "Geçersiz bir e-posta adresi girdiniz." : "An invalid email address was provided.";
      } else if (err.code === "auth/weak-password") {
        errorMsg = language === 'TR' ? "Şifre çok zayıf. Lütfen en az 6 karakter kullanın." : "Password is too weak. Please use at least 6 characters.";
      }
      setError(errorMsg);
      addAppNotification(language === 'TR' ? "Kayıt Hatası" : "Registration Error", errorMsg, "alert");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Email and Password Login
  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseActive || !auth) return;

    if (!email || !password) {
      setError(language === 'TR' ? "Lütfen e-posta adresinizi ve şifrenizi girin." : "Please enter your email and password.");
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      if (userCredential.user) {
        addAppNotification(
          language === 'TR' ? "Giriş Başarılı 🔑" : "Login Successful 🔑",
          language === 'TR'
            ? `Sisteme başarıyla giriş yaptınız. Akademik verileriniz otomatik eşitleniyor.`
            : `Success. Your local academic records are syncing with the cloud.`,
          'success'
        );
        onSuccess();
      }
    } catch (err: any) {
      console.error("Custom sign-in error:", err);
      let errorMsg = language === 'TR' ? "E-posta veya şifre yanlış." : "Wrong email or password.";
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        errorMsg = language === 'TR' ? "Girdiğiniz e-posta veya şifre yanlış." : "Invalid credentials. Please double check.";
      } else if (err.code === "auth/invalid-email") {
        errorMsg = language === 'TR' ? "Geçersiz bir e-posta adresi girdiniz." : "An invalid email address was provided.";
      }
      setError(errorMsg);
      addAppNotification(language === 'TR' ? "Giriş Hatası" : "Log In Error", errorMsg, "alert");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle password reset email request
  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseActive || !auth) return;

    if (!email) {
      setError(language === 'TR' ? "Lütfen e-posta adresinizi girin." : "Please fill in your email address.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResetSuccess(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      const successMsg = t.auth.resetSuccess;
      setResetSuccess(successMsg);
      addAppNotification(t.auth.resetTitle, language === 'TR' ? "Sıfırlama e-postası gönderildi." : "Reset email successfully sent.", "success");
    } catch (err: any) {
      console.error("Password reset error:", err);
      let errorMsg = language === 'TR' ? "Sıfırlama e-postası gönderilirken bir hata oluştu." : "Failed to send password reset email.";
      if (err.code === "auth/user-not-found") {
        errorMsg = t.auth.userNotFound;
      } else if (err.code === "auth/invalid-email") {
        errorMsg = t.auth.invalidEmail;
      }
      setError(errorMsg);
      addAppNotification(language === 'TR' ? "Hata" : "Error", errorMsg, "alert");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="absolute inset-0 bg-slate-950 flex flex-col justify-between p-6 overflow-y-auto no-scrollbar">
      
      {/* Dynamic Floating Language Selector */}
      <div className="absolute top-4 right-4 flex items-center gap-1 z-50">
        <button
          type="button"
          onClick={() => setLanguage('TR')}
          className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${
            language === 'TR'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          TR
        </button>
        <button
          type="button"
          onClick={() => setLanguage('EN')}
          className={`px-2 py-1 text-[10px] font-bold rounded-md transition-all ${
            language === 'EN'
              ? 'bg-indigo-600 text-white shadow-md'
              : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          EN
        </button>
      </div>

      {/* Upper content / Branding */}
      <div className="flex flex-col items-center text-center mt-6">
        <div className="w-14 h-14 bg-slate-950 border border-slate-850 mb-3 rounded-2xl overflow-hidden shadow-lg flex items-center justify-center">
          <img 
            src={AppLogo} 
            alt="App Logo" 
            className="w-full h-full object-cover" 
            referrerPolicy="no-referrer"
          />
        </div>
        
        <h2 className="text-white text-xl font-black tracking-tight uppercase">{t.appName}</h2>
        <p className="text-slate-400 text-[11px] mt-1 max-w-xs leading-relaxed">
          {t.auth.desc}
        </p>
      </div>

      {/* Main Authentication Card */}
      <div className="grow flex flex-col justify-center my-4 max-w-sm w-full mx-auto">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-xl">
          
          {firebaseActive ? (
            <>
              {isResetMode ? (
                /* Password Reset View */
                <form onSubmit={handlePasswordReset} className="flex flex-col gap-3">
                  <div className="flex items-center gap-1.5 mb-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsResetMode(false);
                        setError(null);
                        setResetSuccess(null);
                      }}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1 font-bold cursor-pointer"
                    >
                      ← {t.common.back}
                    </button>
                  </div>

                  <div className="text-center py-1">
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">{t.auth.resetTitle}</h3>
                    <p className="text-[9px] text-slate-500 font-medium">{t.auth.resetSubtitle}</p>
                  </div>

                  {/* Notifications */}
                  {error && (
                    <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] rounded-lg flex items-start gap-1.5">
                      <AlertCircle size={14} className="shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  {resetSuccess && (
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] rounded-lg flex items-start gap-1.5 leading-relaxed">
                      <ShieldCheck size={14} className="shrink-0 mt-0.5" />
                      <span>{resetSuccess}</span>
                    </div>
                  )}

                  {/* Email Input */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t.auth.email}</label>
                    <div className="relative">
                      <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                      <input
                        type="email"
                        placeholder={t.auth.emailPlaceholder}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-slate-950/80 border border-slate-800 text-xs rounded-lg pl-9 pr-3 py-2 text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        required
                      />
                    </div>
                  </div>

                  {/* Primary Reset button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl mt-1 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isLoading ? (
                      <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                    ) : (
                      <>
                        {t.auth.sendResetLink}
                        <KeyRound size={13} />
                      </>
                    )}
                  </button>
                </form>
              ) : (
                /* Authenticate Form View (Sign In / Sign Up) */
                <>
                  {/* Form Tab Switches */}
                  <div className="flex rounded-lg bg-slate-950/80 p-1 mb-4 border border-slate-800">
                    <button
                      type="button"
                      onClick={() => { setIsSignUp(false); setError(null); }}
                      className={`flex-1 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                        !isSignUp ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t.auth.login}
                    </button>
                    <button
                      type="button"
                      onClick={() => { setIsSignUp(true); setError(null); }}
                      className={`flex-1 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                        isSignUp ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {t.auth.signUp}
                    </button>
                  </div>

                  {/* Native Auth Form */}
                  <form onSubmit={isSignUp ? handleEmailSignUp : handleEmailSignIn} className="flex flex-col gap-3">
                    
                    {/* Error Banner */}
                    {error && (
                      <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] rounded-lg flex items-start gap-1.5">
                        <AlertCircle size={14} className="shrink-0 mt-0.5" />
                        <span>{error}</span>
                      </div>
                    )}

                    {/* Name & Surname Form Group (only for Sign Up) */}
                    {isSignUp && (
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t.auth.fullName}</label>
                        <div className="relative">
                          <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                          <input
                            type="text"
                            placeholder={t.auth.fullNamePlaceholder}
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full bg-slate-950/80 border border-slate-800 text-xs rounded-lg pl-9 pr-3 py-2 text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                            required
                          />
                        </div>
                      </div>
                    )}

                    {/* Email Form Group */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t.auth.email}</label>
                      <div className="relative">
                        <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type="email"
                          placeholder={t.auth.emailPlaceholder}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800 text-xs rounded-lg pl-9 pr-3 py-2 text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          required
                        />
                      </div>
                    </div>

                    {/* Password Form Group */}
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{t.auth.password}</label>
                      <div className="relative">
                        <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full bg-slate-950/80 border border-slate-800 text-xs rounded-lg pl-9 pr-10 py-2 text-white placeholder-slate-600 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-450 hover:text-slate-300 transition-colors focus:outline-none cursor-pointer"
                        >
                          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>

                    {/* Forgot Password Button */}
                    {!isSignUp && (
                      <div className="flex justify-end pr-0.5 -mt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsResetMode(true);
                            setError(null);
                            setResetSuccess(null);
                          }}
                          className="text-[10.5px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                        >
                          {t.auth.forgotPassword}
                        </button>
                      </div>
                    )}

                    {/* Primary Button */}
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 px-4 rounded-xl mt-1 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isLoading ? (
                        <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                      ) : isSignUp ? (
                        <>
                          {t.auth.signUpBtn}
                          <UserPlus size={14} />
                        </>
                      ) : (
                        <>
                          {t.auth.signInBtn}
                          <LogIn size={14} />
                        </>
                      )}
                    </button>
                  </form>

                  {/* Divider */}
                  <div className="flex items-center my-3.5">
                    <div className="flex-1 border-t border-slate-800"></div>
                    <span className="px-2 text-[9px] text-slate-500 uppercase font-bold tracking-widest bg-slate-900">{t.common.or}</span>
                    <div className="flex-1 border-t border-slate-800"></div>
                  </div>

                  {/* Google Button */}
                  <button
                    type="button"
                    id="google_signin_button"
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                    className="w-full bg-slate-950 hover:bg-slate-900 text-slate-250 font-semibold text-xs py-2 px-4 rounded-lg border border-slate-800 shadow transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    <svg className="w-3.5 h-3.5 mr-1 shrink-0 bg-white p-0.5 rounded-full" viewBox="0 0 24 24" fill="none">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                    </svg>
                    {t.auth.googleLogin}
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="flex flex-col gap-2 rounded-xl text-center">
              <span className="text-xs text-indigo-400 font-bold block mb-1">{t.auth.notConfigured}</span>
            </div>
          )}

        </div>
      </div>

      {/* Buttons Area / Footer */}
      <div className="flex flex-col gap-2.5 mb-2 max-w-sm w-full mx-auto">
        {firebaseActive && (
          <button
            id="skip_signin_button"
            onClick={onSuccess}
            className="w-full bg-slate-900/60 hover:bg-slate-900 text-slate-400 hover:text-slate-300 font-bold text-xs py-2.5 px-4 rounded-xl border border-slate-800/80 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {language === 'TR' ? "Hesapsız Devam Et (Yerel Kayıt)" : "Continue as Guest (Local Mode)"}
            <ArrowRight size={13} />
          </button>
        )}

        {!firebaseActive && (
          <button
            id="start_local_app_button"
            onClick={onSuccess}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-3 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            {language === 'TR' ? "Uygulamayı Başlat" : "Launch Assistant"}
            <ArrowRight size={14} />
          </button>
        )}
      </div>

    </div>
  );
};
