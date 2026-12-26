import React, { useState } from "react";
import { Book, Review } from "../../types";
import { BOOKS } from "../../constants";
import { User, Bookmark, BookOpen, CheckCircle, MessageSquare, ChevronRight, Calendar, Shield } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProfileProps {
  onBookSelect: (id: string) => void;
  onBack: () => void;
}

type TabType = "bookmarks" | "reading" | "read" | "reviews";

export default function Profile({ onBookSelect, onBack }: ProfileProps) {
  const [activeTab, setActiveTab] = useState<TabType>("reading");

  const userData = {
    name: "Николай Миронов",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&h=200&auto=format&fit=crop",
    registeredDate: "12 мая 2024",
    role: "User",
  };

  const readingBooks = [BOOKS[0], BOOKS[2]];
  const bookmarkBooks = [BOOKS[1], BOOKS[4]];
  const readBooks = [BOOKS[5], BOOKS[3]];

  const userReviews: Review[] = [
    {
      id: "u1",
      user: "Вы",
      rating: 5,
      comment: "Потрясающая книга Оруэлла, заставляет задуматься о многом.",
      date: "14.04.2024"
    }
  ];

  const renderHorizontalCard = (book: Book) => (
    <motion.div 
      key={book.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-stone-100 shadow-sm hover:shadow-md hover:border-primary-100 transition-all group"
    >
      <div className="w-16 h-24 flex-shrink-0 rounded-lg overflow-hidden shadow-sm">
        <img 
          src={book.cover} 
          alt={book.title} 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-stone-900 truncate group-hover:text-primary-600 transition-colors">
          {book.title}
        </h4>
        <p className="text-sm text-stone-500 truncate">{book.author}</p>
        <div className="mt-2 flex items-center gap-2">
           <span className="text-[10px] font-bold text-primary-600 bg-accent-100 px-2 py-0.5 rounded uppercase">
             {book.genres[0]}
           </span>
        </div>
      </div>
      <button 
        onClick={() => onBookSelect(book.id)}
        className="p-2 bg-stone-50 text-stone-400 group-hover:bg-primary-600 group-hover:text-white rounded-full transition-all"
      >
        <ChevronRight size={20} />
      </button>
    </motion.div>
  );

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-12">
      {/* Profile Header */}
      <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-xl shadow-stone-200/20 flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5">
           <User size={160} />
        </div>
        
        <div className="relative group">
           <div className="absolute inset-0 bg-primary-600 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity"></div>
           <img 
             src={userData.avatar} 
             alt={userData.name} 
             className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg relative z-10"
           />
        </div>

        <div className="text-center md:text-left space-y-3 relative z-10">
          <h1 className="text-3xl font-black text-stone-900">{userData.name}</h1>
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <div className="flex items-center gap-2 text-sm text-stone-500 bg-stone-50 px-3 py-1.5 rounded-full">
              <Calendar size={14} />
              На BookHub с {userData.registeredDate}
            </div>
            <div className="flex items-center gap-2 text-sm text-primary-600 bg-accent-100 px-3 py-1.5 rounded-full font-bold">
              <Shield size={14} />
              Роль: {userData.role}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="space-y-6">
        <div className="flex border-b border-stone-200 overflow-x-auto scrollbar-hide gap-8">
          <TabButton 
            active={activeTab === "reading"} 
            onClick={() => setActiveTab("reading")}
            icon={<BookOpen size={18} />}
            label="Я читаю"
            count={readingBooks.length}
          />
          <TabButton 
            active={activeTab === "bookmarks"} 
            onClick={() => setActiveTab("bookmarks")}
            icon={<Bookmark size={18} />}
            label="Мои закладки"
            count={bookmarkBooks.length}
          />
          <TabButton 
            active={activeTab === "read"} 
            onClick={() => setActiveTab("read")}
            icon={<CheckCircle size={18} />}
            label="Прочитано"
            count={readBooks.length}
          />
          <TabButton 
            active={activeTab === "reviews"} 
            onClick={() => setActiveTab("reviews")}
            icon={<MessageSquare size={18} />}
            label="Мои отзывы"
            count={userReviews.length}
          />
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {activeTab === "reading" && readingBooks.map(renderHorizontalCard)}
              {activeTab === "bookmarks" && bookmarkBooks.map(renderHorizontalCard)}
              {activeTab === "read" && readBooks.map(renderHorizontalCard)}
              {activeTab === "reviews" && (
                <div className="col-span-full space-y-4">
                   {userReviews.map((review) => (
                     <div key={review.id} className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <p className="text-xs text-stone-400 font-medium">{review.date}</p>
                          <div className="text-amber-400 font-bold flex items-center gap-1">
                            {review.rating} ★
                          </div>
                        </div>
                        <p className="text-stone-600 italic">"{review.comment}"</p>
                        <div className="pt-3 border-t border-stone-100 flex items-center gap-2">
                           <span className="text-xs font-bold text-primary-600">Книга: 1984</span>
                        </div>
                     </div>
                   ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label, count }: { 
  active: boolean; 
  onClick: () => void; 
  icon: React.ReactNode;
  label: string;
  count: number;
}) {
  return (
    <button 
      onClick={onClick}
      className={`pb-4 px-1 flex items-center gap-2 whitespace-nowrap border-b-2 transition-all relative ${
        active 
        ? "border-primary-600 text-primary-600" 
        : "border-transparent text-stone-400 hover:text-stone-600"
      }`}
    >
      {icon}
      <span className="text-sm font-bold">{label}</span>
      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
        active ? "bg-primary-600 text-white" : "bg-stone-100 text-stone-400"
      }`}>
        {count}
      </span>
    </button>
  );
}
