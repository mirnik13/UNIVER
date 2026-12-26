import { ArrowLeft, Star, Download, BookOpen, Bot, Send } from "lucide-react";
import { Book, Review } from "../../types";
import React, { useState } from "react";
import { motion } from "motion/react";
import { GoogleGenAI } from "@google/genai";

interface BookDetailsProps {
  book: Book;
  onBack: () => void;
  onStartReading: () => void;
}

export default function BookDetails({ book, onBack, onStartReading }: BookDetailsProps) {
  const [summary, setSummary] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [comment, setComment] = useState("");
  const [reviews, setReviews] = useState<Review[]>(book.reviews || []);

  const generateSummary = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Составь краткое содержание книги "${book.title}" автора "${book.author}". Опиши основные идеи и почему ее стоит прочесть. Отвечай на русском языке.`,
      });
      setSummary(response.text || "Не удалось сгенерировать пересказ.");
    } catch (error) {
      console.error("AI Generation error:", error);
      setSummary("Произошла ошибка при генерации пересказа. Пожалуйста, попробуйте позже.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    const newReview: Review = {
      id: Date.now().toString(),
      user: "Вы",
      rating: 5,
      comment: comment,
      date: new Date().toLocaleDateString("ru-RU"),
    };

    setReviews([newReview, ...reviews]);
    setComment("");
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="max-w-6xl mx-auto py-8 px-4"
    >
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-stone-500 hover:text-primary-700 transition-colors mb-8 group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        <span>Назад к списку</span>
      </button>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Left Column */}
        <div className="md:col-span-4 lg:col-span-3 space-y-6">
          <div className="rounded-2xl overflow-hidden shadow-2xl shadow-stone-200/50">
            <img 
              src={book.cover} 
              alt={book.title} 
              className="w-full aspect-[2/3] object-cover"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="space-y-3">
            <button 
              onClick={onStartReading}
              className="w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg shadow-primary-200/20 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <BookOpen size={20} />
              Читать онлайн
            </button>
            <button className="w-full py-3 bg-white border-2 border-stone-200 hover:border-primary-600 hover:text-primary-600 text-stone-700 font-bold rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2">
              <Download size={20} />
              Скачать файл
            </button>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-stone-100 flex flex-col items-center gap-2 shadow-sm">
            <span className="text-sm font-bold text-stone-400 uppercase tracking-wider">Рейтинг</span>
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  size={20} 
                  className={i < Math.floor(book.rating) ? "text-amber-400 fill-amber-400" : "text-stone-200"} 
                />
              ))}
            </div>
            <span className="text-2xl font-black text-stone-900">{book.rating}</span>
          </div>
        </div>

        {/* Right Column */}
        <div className="md:col-span-8 lg:col-span-9 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {book.genres.map(genre => (
                <span key={genre} className="px-3 py-1 bg-accent-100 text-primary-700 text-xs font-bold rounded-full uppercase tracking-tight">
                  {genre}
                </span>
              ))}
            </div>
            <h1 className="text-4xl lg:text-5xl font-black text-stone-900 leading-tight">
              {book.title}
            </h1>
            <p className="text-xl">
              <span className="text-stone-400">Автор: </span>
              <a href="#" className="text-primary-600 font-semibold hover:underline">{book.author}</a>
            </p>
          </div>

          <div className="prose prose-stone max-w-none">
            <h3 className="text-xl font-bold text-stone-900 mb-4">Аннотация</h3>
            <p className="text-lg text-stone-600 leading-relaxed italic border-l-4 border-accent-100 pl-6">
              {book.description}
            </p>
          </div>

          {/* AI Block */}
          <div className="relative p-8 rounded-3xl bg-gradient-to-br from-primary-600/5 to-stone-500/5 border border-white/50 backdrop-blur-xl overflow-hidden shadow-xl">
            <div className="absolute top-0 right-0 p-8 text-primary-600/5 pointer-events-none">
              <Bot size={120} />
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-600 text-white rounded-lg">
                  <Bot size={24} />
                </div>
                <h3 className="text-xl font-bold text-stone-900">
                  ✨ Интеллектуальный пересказ (AI)
                </h3>
              </div>

              {summary ? (
                <div className="bg-white/60 p-6 rounded-2xl text-stone-700 leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {summary}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-stone-500">
                    Хотите узнать краткое содержание этой книги? Наш AI-ассистент подготовит для вас выжимку самых важных идей.
                  </p>
                  <button 
                    onClick={generateSummary}
                    disabled={isGenerating}
                    className="px-6 py-3 bg-primary-700 text-white font-bold rounded-xl hover:bg-stone-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-primary-200/20"
                  >
                    {isGenerating ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Анализирую книгу...
                      </>
                    ) : (
                      "Сгенерировать краткое содержание"
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Reviews Section */}
          <div className="pt-12 space-y-8 border-t border-stone-100">
            <h3 className="text-2xl font-bold text-stone-900 flex items-center gap-3">
              Отзывы читателей
              <span className="text-sm font-normal text-stone-400 bg-accent-100 px-3 py-1 rounded-full">
                {reviews.length}
              </span>
            </h3>

            {/* Review Form */}
            <form onSubmit={handleAddReview} className="bg-accent-50/50 p-6 rounded-2xl space-y-4">
              <textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Что вы думаете об этой книге?"
                className="w-full p-4 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-primary-600/20 focus:border-primary-600 outline-none transition-all resize-none h-32"
              />
              <div className="flex justify-end">
                <button 
                  type="submit"
                  className="px-6 py-2 bg-primary-700 text-white font-bold rounded-full hover:bg-primary-800 transition-all flex items-center gap-2 active:scale-95"
                >
                  <Send size={18} />
                  Отправить
                </button>
              </div>
            </form>

            <div className="space-y-6">
              {reviews.map((review) => (
                <div key={review.id} className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-accent-100 text-primary-700 rounded-full flex items-center justify-center font-bold">
                        {review.user[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-stone-900">{review.user}</p>
                        <p className="text-xs text-stone-400">{review.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          size={14} 
                          className={i < review.rating ? "text-amber-400 fill-amber-400" : "text-stone-200"} 
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-stone-600 leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
