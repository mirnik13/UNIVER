import React from "react";
import { BOOKS } from "../../constants";
import { 
  BarChart3, 
  Users, 
  Book as BookIcon, 
  Sparkles, 
  Plus, 
  Settings, 
  MessageSquare, 
  Edit3, 
  Trash2,
  TrendingUp
} from "lucide-react";
import { motion } from "motion/react";

export default function AdminPanel() {
  const stats = [
    { label: "Всего книг", value: "1,284", icon: <BookIcon size={20} />, color: "bg-stone-600", trend: "+12%" },
    { label: "Всего пользователей", value: "8,542", icon: <Users size={20} />, color: "bg-primary-600", trend: "+5%" },
    { label: "Запросов к ИИ", value: "42,105", icon: <Sparkles size={20} />, color: "bg-amber-600", trend: "+24%" },
  ];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-stone-900">Панель администратора</h1>
          <p className="text-stone-500 font-medium">Добро пожаловать обратно, управление библиотекой в ваших руках.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-200/20 active:scale-95">
            <Plus size={18} />
            Добавить книгу
          </button>
          <button className="p-2 border-2 border-stone-100 text-stone-400 hover:text-primary-600 hover:border-primary-100 rounded-xl transition-all">
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm flex items-center gap-6"
          >
            <div className={`p-4 ${stat.color} text-white rounded-2xl`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-xs font-bold text-stone-400 uppercase tracking-widest">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-stone-900">{stat.value}</span>
                <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
                  <TrendingUp size={12} />
                  {stat.trend}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ActionButton icon={<MessageSquare size={18} />} label="Модерация отзывов" count="14" />
        <ActionButton icon={<Sparkles size={18} />} label="Настройки ИИ" />
        <ActionButton icon={<BarChart3 size={18} />} label="Аналитика трафика" />
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-3xl border border-stone-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-stone-50 flex items-center justify-between">
          <h3 className="font-bold text-stone-900 text-lg">Последние добавленные книги</h3>
          <button className="text-sm font-bold text-primary-600 hover:underline">Смотреть все</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50/50">
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">Название</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">Автор</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">Жанр</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">Рейтинг</th>
                <th className="px-6 py-4 text-xs font-bold uppercase tracking-widest text-stone-400">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-50">
              {BOOKS.map((book) => (
                <tr key={book.id} className="hover:bg-stone-50/30 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={book.cover} className="w-8 h-12 object-cover rounded shadow-sm" alt={book.title} />
                      <span className="font-bold text-stone-900 text-sm">{book.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-stone-500">{book.author}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 bg-accent-100 text-primary-600 text-[10px] font-bold rounded uppercase">
                      {book.genres[0]}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 font-bold text-stone-900 text-sm">
                      <span className="text-amber-400">★</span>
                      {book.rating}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 text-stone-400 hover:text-primary-600 hover:bg-accent-100 rounded-lg transition-all">
                        <Edit3 size={16} />
                      </button>
                      <button className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ActionButton({ icon, label, count }: { icon: React.ReactNode; label: string; count?: string }) {
  return (
    <button className="flex items-center justify-between p-4 bg-stone-50 border border-stone-100 rounded-2xl hover:bg-white hover:border-primary-100 hover:shadow-md transition-all group">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white rounded-lg text-stone-400 group-hover:text-primary-600 transition-colors shadow-sm">
          {icon}
        </div>
        <span className="text-sm font-bold text-stone-600 group-hover:text-stone-900 transition-colors">{label}</span>
      </div>
      {count && (
        <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[10px] font-black rounded-full">
          {count}
        </span>
      )}
    </button>
  );
}
