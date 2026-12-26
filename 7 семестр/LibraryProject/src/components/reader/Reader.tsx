import React, { useState, useEffect } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Settings, Moon, Sun, Coffee, Minus, Plus } from "lucide-react";
import { Book } from "../../types";
import { motion, AnimatePresence } from "motion/react";

interface ReaderProps {
  book: Book;
  onBack: () => void;
}

type Theme = "light" | "sepia" | "dark";

export default function Reader({ book, onBack }: ReaderProps) {
  const [fontSize, setFontSize] = useState(18);
  const [theme, setTheme] = useState<Theme>("light");
  const [showSettings, setShowSettings] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 42; // Mock total pages

  const mockText = `
    Глава 1

    Далеко-далеко за словесными горами в стране гласных и согласных живут рыбные тексты. Вдали от всех живут они в птичьих домах на берегу Семантика, большого языкового океана. Маленький ручеек Даль журчит по всей стране и обеспечивает ее всеми необходимыми правилами. Эта парадигматическая страна, в которой жареные предложения залетают в рот.

    Даже всемогущая пунктуация не имеет власти над рыбными текстами, ведущими безорфографичный образ жизни. Однажды одна маленькая строчка рыбного текста по имени Лорем ипсум решила выйти в большой мир грамматики. Великий Оксмокс предупреждал ее о злых запятых, диких знаках вопроса и коварных точках с запятой, но текст не дал сбить себя с толку.

    Он собрал семь своих заглавных букв, подпоясал инициал за пояс и пустился в дорогу. Взобравшись на первую вершину курсивных гор, он бросил последний взгляд на силуэт своего родного города Буквоград, на заголовок деревни Алфавит и на подзаголовок своего переулка Строчка. Грустный реторический вопрос скатился по его щеке и он продолжил свой путь. По дороге он встретил рукопись. Рукопись предупредила маленького текста: «В моей стране коварные заглавные буквы превратили бы тебя в себе подобного. С возвращением в свой алфавит!»

    Но наш текст не дал сбить себя с толку. Он продолжил свой путь и вскоре встретил коварную заглавную букву. Буква напоила его своим шрифтовым вином и заманила в свою библиотеку. Там она предложила ему остаться и стать частью ее большой коллекции. Маленький текст уже было согласился, но тут он вспомнил слова Великого Оксмокса и вовремя сбежал.

    Прошло много времени, маленький текст прошел через множество испытаний. Он научился обходить острые углы кавычек, не проваливаться в пустые строки и не теряться в бесконечных скобках. И вот, наконец, он достиг цели своего пути — Великого Окса. Окс был мудрым и старым шрифтом, который знал все тайны языка. Он принял маленького текста как родного и позволил ему остаться в своей библиотеке навсегда.
  `;

  const getThemeColors = () => {
    switch (theme) {
      case "sepia": return "bg-sepia-bg text-sepia-text";
      case "dark": return "bg-stone-900 text-stone-300";
      default: return "bg-[#fdfaf6] text-stone-900";
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 font-serif ${getThemeColors()}`}>
      {/* Header */}
      <header className={`fixed top-0 left-0 right-0 h-16 flex items-center px-6 z-50 border-b transition-colors duration-500 ${
        theme === 'dark' ? 'bg-stone-900/80 border-stone-800' : 
        theme === 'sepia' ? 'bg-sepia-bg/80 border-sepia-text/10' : 
        'bg-[#fdfaf6]/80 border-stone-200'
      } backdrop-blur-md`}>
        <div className="flex items-center gap-4 w-full max-w-5xl mx-auto">
          <button 
            onClick={onBack}
            className="p-2 hover:bg-black/5 rounded-full transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 text-center font-sans">
            <h1 className="text-sm font-bold truncate max-w-[200px] sm:max-w-xs mx-auto">
              {book.title}
            </h1>
            <div className="w-48 h-1 bg-black/5 mx-auto mt-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary-600 transition-all duration-500" 
                style={{ width: `${(currentPage / totalPages) * 100}%` }}
              />
            </div>
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-full transition-colors ${showSettings ? 'bg-primary-600 text-white' : 'hover:bg-black/5'}`}
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-32 pb-32 px-6 max-w-3xl mx-auto min-h-screen">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: `${fontSize}px`, lineHeight: "1.8" }}
          className="selection:bg-primary-200/30 selection:text-primary-900"
        >
          {mockText.split('\n\n').map((para, i) => (
            <p key={i} className="mb-8">{para}</p>
          ))}
        </motion.div>
      </main>

      {/* Floating Settings */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-24 right-6 sm:right-12 p-6 rounded-2xl shadow-2xl border z-50 w-64 ${
              theme === 'dark' ? 'bg-stone-800 border-stone-700 text-white' : 'bg-white border-stone-100 text-stone-900'
            }`}
          >
            <div className="space-y-6">
              {/* Font Size */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Размер шрифта</p>
                <div className="flex items-center justify-between bg-black/5 rounded-xl p-1">
                  <button 
                    onClick={() => setFontSize(Math.max(14, fontSize - 2))}
                    className="p-2 hover:bg-white rounded-lg transition-all active:scale-95 shadow-sm"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="font-sans font-bold">{fontSize}px</span>
                  <button 
                    onClick={() => setFontSize(Math.min(32, fontSize + 2))}
                    className="p-2 hover:bg-white rounded-lg transition-all active:scale-95 shadow-sm"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {/* Theme Selector */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Цветовая схема</p>
                <div className="grid grid-cols-3 gap-2">
                  <button 
                    onClick={() => setTheme("light")}
                    className={`flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all ${
                      theme === 'light' ? 'border-primary-600 bg-accent-50' : 'border-transparent bg-stone-50'
                    }`}
                  >
                    <Sun size={18} className="text-amber-500" />
                    <span className="text-[10px] font-bold">Светлая</span>
                  </button>
                  <button 
                    onClick={() => setTheme("sepia")}
                    className={`flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all ${
                      theme === 'sepia' ? 'border-primary-600 bg-sepia-bg' : 'border-transparent bg-sepia-bg/50'
                    }`}
                  >
                    < Coffee size={18} className="text-sepia-text" />
                    <span className="text-[10px] font-bold">Сепия</span>
                  </button>
                  <button 
                    onClick={() => setTheme("dark")}
                    className={`flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all ${
                      theme === 'dark' ? 'border-primary-600 bg-stone-700' : 'border-transparent bg-stone-700/50'
                    }`}
                  >
                    <Moon size={18} className="text-primary-400" />
                    <span className="text-[10px] font-bold">Темная</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Navigation */}
      <div className={`fixed bottom-0 left-0 right-0 h-20 flex items-center justify-between px-6 border-t transition-colors duration-500 ${
        theme === 'dark' ? 'bg-stone-900/80 border-stone-800' : 
        theme === 'sepia' ? 'bg-sepia-bg/80 border-sepia-text/10' : 
        'bg-[#fdfaf6]/80 border-stone-200'
      } backdrop-blur-md`}>
        <div className="flex items-center justify-between w-full max-w-5xl mx-auto">
          <button 
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-sans font-bold"
          >
            <ChevronLeft size={20} />
            <span className="hidden sm:inline">Назад</span>
          </button>
          
          <div className="font-sans font-bold text-sm text-slate-400">
            {currentPage} из {totalPages}
          </div>

          <button 
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-black/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-sans font-bold"
          >
            <span className="hidden sm:inline">Вперед</span>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
