import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
      <header className="mb-10 text-left pt-12">
        <h1 className="text-4xl font-extrabold tracking-tight text-stone-900 mb-2">
          Найди свою следующую историю
        </h1>
        <p className="text-stone-500 text-lg max-w-xl leading-relaxed">
          Исследуй тысячи книг от классики до современных бестселлеров в одном месте.
          Станьте частью нашего сообщества читателей.
        </p>
      </header>
  );
}
