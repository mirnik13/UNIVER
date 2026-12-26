import React, { useState } from "react";
import { User, Mail, Lock, Book, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

interface RegisterPageProps {
  onBackToLogin: () => void;
  onRegisterSuccess: () => void;
}

export default function RegisterPage({ onBackToLogin, onRegisterSuccess }: RegisterPageProps) {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate registration
    onRegisterSuccess();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gradient-to-br from-[#f5f0e6] via-[#fdfaf6] to-[#e8e2d2]">
      {/* Decorative blobs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-stone-400/10 rounded-full blur-3xl animate-pulse duration-1000" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="bg-white/40 backdrop-blur-xl p-8 rounded-3xl border border-white/50 shadow-2xl shadow-stone-200/50">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl mb-6 shadow-lg shadow-primary-200/50">
              <Book className="text-white" size={32} />
            </div>
            <h1 className="text-3xl font-black text-stone-900 tracking-tight">Создать аккаунт</h1>
            <p className="text-stone-500 font-medium mt-2">Присоединяйтесь к сообществу BookHub</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-primary-600 transition-colors">
                <User size={18} />
              </div>
              <input
                type="text"
                required
                placeholder="Имя пользователя"
                className="w-full pl-11 pr-4 py-3 bg-white/60 border border-stone-200 rounded-2xl focus:ring-4 focus:ring-primary-600/10 focus:border-primary-600 outline-none transition-all placeholder:text-stone-400 font-medium"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-primary-600 transition-colors">
                <Mail size={18} />
              </div>
              <input
                type="email"
                required
                placeholder="Email адрес"
                className="w-full pl-11 pr-4 py-3 bg-white/60 border border-stone-200 rounded-2xl focus:ring-4 focus:ring-primary-600/10 focus:border-primary-600 outline-none transition-all placeholder:text-stone-400 font-medium"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-primary-600 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type="password"
                required
                placeholder="Пароль"
                className="w-full pl-11 pr-4 py-3 bg-white/60 border border-stone-200 rounded-2xl focus:ring-4 focus:ring-primary-600/10 focus:border-primary-600 outline-none transition-all placeholder:text-stone-400 font-medium"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            </div>

            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-stone-400 group-focus-within:text-primary-600 transition-colors">
                <Lock size={18} />
              </div>
              <input
                type="password"
                required
                placeholder="Повторите пароль"
                className="w-full pl-11 pr-4 py-3 bg-white/60 border border-stone-200 rounded-2xl focus:ring-4 focus:ring-primary-600/10 focus:border-primary-600 outline-none transition-all placeholder:text-stone-400 font-medium"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 bg-primary-600 text-white font-bold rounded-2xl shadow-xl shadow-primary-200/30 hover:bg-primary-700 transition-all active:scale-[0.98] flex items-center justify-center gap-2 mt-4"
            >
              Создать аккаунт
              <ArrowRight size={20} />
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-stone-500 font-medium whitespace-nowrap">
              Уже есть аккаунт?{" "}
              <button 
                onClick={onBackToLogin}
                className="text-primary-600 font-bold hover:underline ml-1"
              >
                Войти
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
