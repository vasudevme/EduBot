import React from 'react';
import { useChat } from '../context/ChatContext';
import { 
  Sparkles, Code, Calculator, BookOpen, Brain, Terminal, 
  Layers, Compass, FileText, HelpCircle, CheckCircle2 
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function HomeState() {
  const { sendMessage } = useChat();

  const samplePrompts = [
    {
      title: "Explain Recursion in C++",
      category: "Computer Science",
      prompt: "Explain recursion in C++ with a clear stack diagram explanation, code example, and time/space complexity analysis.",
      icon: Code,
      color: "from-blue-500/20 to-indigo-500/20 border-blue-500/30 text-blue-400"
    },
    {
      title: "Generate DBMS Notes",
      category: "Notes Generator",
      prompt: "Generate structured revision notes for Database Management Systems covering Normalization (1NF, 2NF, 3NF, BCNF) with examples.",
      icon: FileText,
      color: "from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-400"
    },
    {
      title: "Solve Aptitude Question",
      category: "TCS / AMCAT Aptitude",
      prompt: "A train running at 72 km/hr passes a telegraph post in 15 seconds. Find the length of the train. Show every calculation step clearly.",
      icon: Calculator,
      color: "from-emerald-500/20 to-teal-500/20 border-emerald-500/30 text-emerald-400"
    },
    {
      title: "Operating Systems Memory",
      category: "Core Academics",
      prompt: "Explain Paging vs Segmentation in Operating Systems with a comparative markdown table and memory layout diagram.",
      icon: Terminal,
      color: "from-amber-500/20 to-orange-500/20 border-amber-500/30 text-amber-400"
    },
    {
      title: "DBMS Interview Prep",
      category: "Interview Preparation",
      prompt: "Give me the top 5 most frequently asked DBMS technical interview questions with concise, high-scoring answers.",
      icon: Brain,
      color: "from-cyan-500/20 to-sky-500/20 border-cyan-500/30 text-cyan-400"
    },
    {
      title: "Create Study Roadmap",
      category: "Career Guidance",
      prompt: "Create a detailed step-by-step 12-week learning roadmap to master Data Structures & Algorithms for software engineering interviews.",
      icon: Compass,
      color: "from-indigo-500/20 to-purple-500/20 border-indigo-500/30 text-indigo-400"
    },
    {
      title: "Explain AI Simply",
      category: "Concept Simplifier",
      prompt: "Explain Neural Networks and Deep Learning in simple terms using an everyday analogy suitable for a beginner.",
      icon: Sparkles,
      color: "from-pink-500/20 to-rose-500/20 border-pink-500/30 text-pink-400"
    },
    {
      title: "Create Practice Quiz",
      category: "Quiz Generator",
      prompt: "Create a 5-question multiple choice quiz on Object-Oriented Programming (OOPs) concepts with answer explanations.",
      icon: HelpCircle,
      color: "from-violet-500/20 to-fuchsia-500/20 border-violet-500/30 text-violet-400"
    }
  ];

  const badges = [
    "Programming (C++, Java, Python, JS, SQL)",
    "Mathematics & Physics",
    "Data Structures & Algorithms",
    "DBMS, OS, CN, OOPs",
    "Interview & Aptitude Prep",
    "Career Roadmaps"
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 max-w-5xl mx-auto text-center space-y-8">
      {/* Hero Badge & Heading */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="space-y-4 flex flex-col items-center"
      >
        <img src="/logo.png" alt="EduAI Logo" className="w-20 h-20 object-contain drop-shadow-xl animate-pulse" />

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-medium backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          <span>Powered by OpenRouter LLMs & Supabase Cloud</span>
        </div>

        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
          What would you like to <span className="text-gradient">learn today?</span>
        </h1>

        <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto font-normal leading-relaxed">
          I'm <strong className="text-indigo-300 font-semibold">EduAI</strong>, your 24/7 dedicated educational assistant. Ask me anything about programming, STEM subjects, interview preparation, or study plans!
        </p>

        {/* Feature Badges */}
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {badges.map((b, idx) => (
            <span 
              key={idx} 
              className="text-[11px] font-medium bg-slate-800/60 border border-slate-700/60 text-slate-300 px-3 py-1 rounded-full flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3 h-3 text-indigo-400" />
              {b}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Prompt Cards Grid */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 w-full text-left"
      >
        {samplePrompts.map((card, idx) => {
          const IconComponent = card.icon;
          return (
            <div
              key={idx}
              onClick={() => sendMessage(card.prompt)}
              className={`glass-card p-4 rounded-2xl cursor-pointer group flex flex-col justify-between border bg-gradient-to-br ${card.color}`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold tracking-wider uppercase opacity-80">
                    {card.category}
                  </span>
                  <IconComponent className="w-4 h-4 opacity-75 group-hover:opacity-100 group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="font-display font-semibold text-slate-100 text-sm group-hover:text-indigo-300 transition-colors">
                  {card.title}
                </h3>
              </div>
              <p className="text-xs text-slate-400 line-clamp-2 mt-2 group-hover:text-slate-300 transition-colors">
                {card.prompt}
              </p>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
