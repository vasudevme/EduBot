import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { 
  User, GraduationCap, Copy, Check, RefreshCw, AlertTriangle, Sparkles 
} from 'lucide-react';
import { useChat } from '../context/ChatContext';

export default function MessageItem({ message, isLastAssistantMessage }) {
  const { regenerateResponse, isGenerating } = useChat();
  const [copied, setCopied] = useState(false);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState(null);

  const isUser = message.role === 'user';

  const handleCopyText = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyCode = (codeText, index) => {
    navigator.clipboard.writeText(codeText);
    setCopiedCodeIndex(index);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  return (
    <div className={`py-4 sm:py-6 px-4 sm:px-6 transition-colors ${
      isUser ? 'bg-transparent' : 'bg-slate-900/40 border-y border-slate-800/40'
    }`}>
      <div className="max-w-4xl mx-auto flex gap-3 sm:gap-4 items-start">
        {/* Avatar */}
        <div className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
          isUser 
            ? 'bg-gradient-to-tr from-cyan-500 to-blue-600 text-white' 
            : 'bg-slate-900 border border-slate-700/80 p-1 shadow-indigo-500/10'
        }`}>
          {isUser ? <User className="w-5 h-5" /> : <img src="/logo.png" alt="EduAI Avatar" className="w-full h-full object-contain" />}
        </div>

        {/* Content Box */}
        <div className="flex-1 min-w-0 space-y-2">
          {/* Header Info */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-display font-semibold text-sm text-slate-200">
                {isUser ? 'You' : 'EduAI Assistant'}
              </span>
              {!isUser && message.model_used && (
                <span className="text-[10px] bg-slate-800 border border-slate-700 text-slate-400 px-2 py-0.5 rounded-md font-mono">
                  {message.model_used.split('/')[1] || message.model_used}
                </span>
              )}
            </div>
            
            {/* Timestamp & Actions */}
            <div className="flex items-center gap-2 text-slate-500 text-xs">
              {!isUser && (
                <button
                  onClick={handleCopyText}
                  className="p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition flex items-center gap-1 text-[11px]"
                  title="Copy response"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Off-Topic Refusal Warning Badge */}
          {!isUser && message.educational === false && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-lg text-xs font-medium my-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Educational Focus Guardrail Triggered</span>
            </div>
          )}

          {/* Message Markdown Body */}
          <div className="prose prose-invert max-w-none text-slate-200 text-sm leading-relaxed overflow-x-auto">
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeKatex]}
              components={{
                code({ node, inline, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  const codeString = String(children).replace(/\n$/, '');
                  const codeIndex = node?.position?.start?.line || Math.random();

                  return !inline && match ? (
                    <div className="relative my-4 rounded-xl overflow-hidden border border-slate-700/60 bg-slate-950 shadow-lg">
                      {/* Code Block Top Header */}
                      <div className="flex items-center justify-between px-4 py-1.5 bg-slate-900 border-b border-slate-800 text-xs font-mono text-slate-400">
                        <span className="uppercase text-indigo-400 font-semibold">{match[1]}</span>
                        <button
                          onClick={() => handleCopyCode(codeString, codeIndex)}
                          className="flex items-center gap-1 text-[11px] hover:text-white transition px-2 py-0.5 rounded hover:bg-slate-800"
                        >
                          {copiedCodeIndex === codeIndex ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>
                      
                      <SyntaxHighlighter
                        style={vscDarkPlus}
                        language={match[1]}
                        PreTag="div"
                        showLineNumbers={true}
                        customStyle={{
                          margin: 0,
                          padding: '1rem',
                          background: '#090d16',
                          fontSize: '0.85rem',
                          fontFamily: 'var(--font-mono)'
                        }}
                        {...props}
                      >
                        {codeString}
                      </SyntaxHighlighter>
                    </div>
                  ) : (
                    <code className="bg-slate-800/90 text-indigo-300 px-1.5 py-0.5 rounded font-mono text-xs border border-indigo-500/20" {...props}>
                      {children}
                    </code>
                  );
                },
                table({ children }) {
                  return (
                    <div className="overflow-x-auto my-4 rounded-xl border border-slate-700/60">
                      <table className="min-w-full divide-y divide-slate-800 text-sm">
                        {children}
                      </table>
                    </div>
                  );
                },
                th({ children }) {
                  return (
                    <th className="bg-slate-900 px-4 py-2 text-left font-semibold text-indigo-300 text-xs tracking-wider border-b border-slate-800">
                      {children}
                    </th>
                  );
                },
                td({ children }) {
                  return (
                    <td className="px-4 py-2 border-b border-slate-800/60 text-slate-300">
                      {children}
                    </td>
                  );
                }
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>

          {/* Regenerate Action Button for Latest AI Message */}
          {!isUser && isLastAssistantMessage && !isGenerating && (
            <div className="pt-2 flex items-center gap-2">
              <button
                onClick={regenerateResponse}
                className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 transition shadow-xs"
              >
                <RefreshCw className="w-3 h-3 text-indigo-400" />
                <span>Regenerate Response</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
