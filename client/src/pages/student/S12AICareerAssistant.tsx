import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  RotateCcw,
  Paperclip,
  X,
  Copy,
  Check,
  Bot,
  User,
  ShieldAlert,
  GraduationCap,
  Briefcase,
  Target,
  ArrowRight,
  Code2,
} from 'lucide-react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
  imagePreview?: string;
  isDemoFallback?: boolean;
}

const STORAGE_KEY = 'skillbridge_ai_chat_history_v1';

export const S12AICareerAssistant: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // Fallback
    }
    return [];
  });

  const [inputMessage, setInputMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState<{
    file: File;
    previewUrl: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Storage quota or private browsing
    }
  }, [messages]);

  // Scroll to bottom on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle Image Selection (Screenshot/Photo)
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size exceeds 5MB limit.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      setSelectedImage({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: base64String,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  const clearSelectedImage = () => {
    if (selectedImage) {
      URL.revokeObjectURL(selectedImage.previewUrl);
      setSelectedImage(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Start fresh chat / Clear session
  const handleNewChat = () => {
    if (messages.length > 0 && !window.confirm('Start a fresh conversation? Current chat history will be cleared.')) {
      return;
    }
    setMessages([]);
    localStorage.removeItem(STORAGE_KEY);
    clearSelectedImage();
    setInputMessage('');
  };

  // Send message
  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if ((!text && !selectedImage) || isLoading) return;

    const userMessageId = `msg-${Date.now()}`;
    const newUserMessage: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: text || 'Please inspect the attached screenshot/image.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      imagePreview: selectedImage?.previewUrl,
    };

    const imagePayload = selectedImage
      ? { base64: selectedImage.base64, mimeType: selectedImage.mimeType }
      : undefined;

    // Format history for backend API (sliding window: last 6 items)
    const formattedHistory = messages.slice(-6).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, newUserMessage]);
    setInputMessage('');
    clearSelectedImage();
    setIsLoading(true);

    try {
      const response = await api.post<{ reply: string; isDemoFallback: boolean }>('/ai/career-chat', {
        message: text,
        history: formattedHistory,
        image: imagePayload,
      });

      let replyText = '';
      let isDemo = false;

      if (response.success && response.data) {
        const payload: any = response.data;
        replyText = payload.reply || payload.data?.reply || '';
        isDemo = Boolean(payload.isDemoFallback || payload.data?.isDemoFallback);
      } else {
        replyText = (response as any).error?.message || 'Unable to receive response from advisor.';
        isDemo = true;
      }

      if (!replyText) {
        replyText = 'Received guidance from advisor.';
      }

      const aiMessage: ChatMessage = {
        id: `msg-ai-${Date.now()}`,
        role: 'model',
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isDemoFallback: isDemo,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err: any) {
      console.error('Failed to get AI advisor response:', err);
      const errorMessage: ChatMessage = {
        id: `msg-err-${Date.now()}`,
        role: 'model',
        content: `⚠️ **Advisory Notice:** Unable to reach AI service right now. Please check your internet connection or verify your API key in the server configuration.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isDemoFallback: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Quick Starter Prompts
  const quickPrompts = [
    {
      title: 'Placement Readiness Improvement',
      prompt: 'How can I raise my placement readiness score above 80% to achieve the Advanced Milestone?',
    },
    {
      title: 'Docker & Kubernetes Plan',
      prompt: 'Suggest an actionable 2-week study plan for Docker & Containerization with practical exercises.',
    },
    {
      title: 'Cloud Opportunity Readiness',
      prompt: 'Am I eligible for the Cloud Ops Intern position at CloudScale Technologies, and what should I prepare?',
    },
    {
      title: 'Hinglish Guidance',
      prompt: 'Mera Docker score 60% hai aur Cloud Engineer banna hai. Mujhe agle 10 din me kya karna chahiye?',
    },
  ];

  // Helper to render markdown-style text cleanly
  const renderFormattedContent = (content: string) => {
    // Split into code blocks and normal paragraphs
    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const codeLines = part.slice(3, -3).trim().split('\n');
        const language = codeLines[0].match(/^[a-zA-Z0-9_-]+$/) ? codeLines[0] : '';
        const code = language ? codeLines.slice(1).join('\n') : codeLines.join('\n');

        return (
          <div key={index} className="my-3 rounded-lg overflow-hidden border border-[#1b304c] bg-[#020813]">
            <div className="flex items-center justify-between px-3 py-1.5 bg-[#07172e] border-b border-[#1b304c] text-xs text-slate-400">
              <span className="flex items-center gap-1.5 font-mono">
                <Code2 className="w-3.5 h-3.5 text-[#4fdbc8]" />
                {language || 'code'}
              </span>
              <button
                onClick={() => copyToClipboard(code, `code-${index}`)}
                className="hover:text-white flex items-center gap-1 transition-colors"
                title="Copy Code"
              >
                {copiedId === `code-${index}` ? (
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
            </div>
            <pre className="p-3 text-xs md:text-sm font-mono overflow-x-auto text-emerald-300 leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Render regular text paragraphs
      return (
        <div key={index} className="space-y-2 text-sm leading-relaxed">
          {part.split('\n\n').map((paragraph, pIdx) => {
            if (!paragraph.trim()) return null;

            // Check if alert/blockquote
            if (paragraph.startsWith('>')) {
              return (
                <div
                  key={pIdx}
                  className="pl-3 border-l-2 border-[#4fdbc8] text-slate-300 text-xs py-1 bg-[#4fdbc8]/5 rounded-r"
                >
                  {paragraph.replace(/^>\s*/, '')}
                </div>
              );
            }

            // Bullet list
            if (paragraph.includes('\n* ') || paragraph.startsWith('* ') || paragraph.includes('\n- ') || paragraph.startsWith('- ')) {
              const items = paragraph.split(/\n[*|-]\s+/).filter(Boolean);
              return (
                <ul key={pIdx} className="list-disc list-inside space-y-1 my-1.5 text-slate-200">
                  {items.map((item, iIdx) => (
                    <li key={iIdx}>
                      <span
                        dangerouslySetInnerHTML={{
                          __html: item
                            .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
                            .replace(/`([^`]+)`/g, '<code class="bg-[#132c52] px-1 py-0.5 rounded text-xs text-[#4fdbc8] font-mono">$1</code>'),
                        }}
                      />
                    </li>
                  ))}
                </ul>
              );
            }

            // Headings
            if (paragraph.startsWith('### ')) {
              return (
                <h4 key={pIdx} className="font-semibold text-base text-[#4fdbc8] mt-3 mb-1">
                  {paragraph.replace('### ', '')}
                </h4>
              );
            }

            // Standard paragraph with bold and inline code
            return (
              <p
                key={pIdx}
                className="text-slate-200"
                dangerouslySetInnerHTML={{
                  __html: paragraph
                    .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
                    .replace(/`([^`]+)`/g, '<code class="bg-[#132c52] px-1 py-0.5 rounded text-xs text-[#4fdbc8] font-mono">$1</code>'),
                }}
              />
            );
          })}
        </div>
      );
    });
  };

  return (
    <div className="flex-1 flex flex-col bg-[#020813] text-slate-100 min-h-[calc(100vh-4rem)]">
      {/* Top Header Bar */}
      <div className="border-b border-[#132c52] bg-[#051329]/80 backdrop-blur-md px-4 sm:px-6 py-3.5 sticky top-16 z-30 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2563eb] to-[#4fdbc8] p-0.5 shadow-lg shadow-teal-500/10">
            <div className="w-full h-full bg-[#051329] rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-[#4fdbc8]" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-bold text-white tracking-tight">AI Assistant</h1>
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Grounded
              </span>
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-2">
              <span>Sagar Institute Of Science & Technology (SISTec)</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleNewChat}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#1b304c] bg-[#091e3d] hover:bg-[#132c52] text-xs font-medium text-slate-200 transition-colors shadow-sm"
            title="Start Fresh Chat"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#4fdbc8]" />
            <span className="hidden sm:inline">New Chat</span>
          </button>
        </div>
      </div>

      {/* Main Chat Thread Area */}
      <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col justify-between">
        {messages.length === 0 ? (
          /* Empty State / Welcome Screen */
          <div className="flex-1 flex flex-col justify-center items-center text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1b304c] to-[#07172e] border border-[#132c52] flex items-center justify-center shadow-xl mb-4">
              <Bot className="w-8 h-8 text-[#4fdbc8]" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
              Hello, {user?.fullName || user?.studentProfile?.fullName || 'Engineer'}! 👋
            </h2>
            <p className="text-sm text-slate-300 max-w-lg mb-8 leading-relaxed">
              I am your <strong>SkillBridge AI Assistant</strong>, grounded in your real assessment scores,
              target role benchmarks, and active college campus drives.
            </p>

            {/* Feature Pills */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-xl w-full mb-8 text-left">
              <div className="p-3 rounded-xl border border-[#1b304c] bg-[#051329]/50 flex items-start gap-2.5">
                <Target className="w-4 h-4 text-[#4fdbc8] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-white">Skill Gap Clarifications</p>
                  <p className="text-[11px] text-slate-400">Contextual advice on benchmark gaps.</p>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[#1b304c] bg-[#051329]/50 flex items-start gap-2.5">
                <Briefcase className="w-4 h-4 text-[#38bdf8] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-white">Job Readiness</p>
                  <p className="text-[11px] text-slate-400">Matching with portal opportunities.</p>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-[#1b304c] bg-[#051329]/50 flex items-start gap-2.5">
                <GraduationCap className="w-4 h-4 text-[#a855f7] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-white">Multilingual & Vision</p>
                  <p className="text-[11px] text-slate-400">English, Hinglish, & screenshots.</p>
                </div>
              </div>
            </div>

            {/* Quick Starters */}
            <div className="w-full max-w-xl text-left">
              <p className="text-xs font-medium text-slate-400 mb-2.5 uppercase tracking-wider">
                Suggested Starters
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {quickPrompts.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(q.prompt)}
                    className="p-3 rounded-xl border border-[#1b304c] bg-[#091e3d]/40 hover:bg-[#091e3d] hover:border-[#4fdbc8]/40 transition-all text-left group"
                  >
                    <p className="text-xs font-semibold text-white group-hover:text-[#4fdbc8] flex items-center justify-between mb-1">
                      {q.title}
                      <ArrowRight className="w-3 h-3 text-slate-500 group-hover:text-[#4fdbc8] transition-colors" />
                    </p>
                    <p className="text-[11px] text-slate-400 line-clamp-2">{q.prompt}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Message List */
          <div className="space-y-6 pb-4">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';

              return (
                <div
                  key={msg.id}
                  className={`flex gap-3.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#4fdbc8] p-0.5 shrink-0 mt-1">
                      <div className="w-full h-full bg-[#051329] rounded-[6px] flex items-center justify-center">
                        <Bot className="w-4 h-4 text-[#4fdbc8]" />
                      </div>
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 shadow-md ${
                      isUser
                        ? 'bg-[#132c52] text-white rounded-tr-none border border-[#1b304c]'
                        : 'bg-[#051329] text-slate-200 rounded-tl-none border border-[#1b304c]'
                    }`}
                  >
                    {/* User Attached Image Preview */}
                    {msg.imagePreview && (
                      <div className="mb-3 rounded-lg overflow-hidden border border-[#1b304c] max-w-sm">
                        <img
                          src={msg.imagePreview}
                          alt="Attached analysis"
                          className="max-h-60 w-auto object-contain bg-black/40"
                        />
                      </div>
                    )}

                    {/* Content */}
                    <div className="prose prose-invert max-w-none">
                      {renderFormattedContent(msg.content)}
                    </div>

                    {/* Metadata Footer */}
                    <div className="mt-2.5 pt-2 border-t border-[#1b304c]/60 flex items-center justify-between text-[10px] text-slate-400">
                      <div className="flex items-center gap-2">
                        <span>{msg.timestamp}</span>
                        {msg.isDemoFallback && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20 font-mono">
                            Fallback Mode
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        className="hover:text-white flex items-center gap-1 transition-colors"
                        title="Copy message"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-8 h-8 rounded-lg bg-[#1b304c] flex items-center justify-center shrink-0 mt-1 border border-[#2b446a]">
                      <User className="w-4 h-4 text-slate-200" />
                    </div>
                  )}
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex gap-3.5 justify-start">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#2563eb] to-[#4fdbc8] p-0.5 shrink-0 mt-1">
                  <div className="w-full h-full bg-[#051329] rounded-[6px] flex items-center justify-center">
                    <Bot className="w-4 h-4 text-[#4fdbc8]" />
                  </div>
                </div>
                <div className="rounded-2xl rounded-tl-none p-4 bg-[#051329] border border-[#1b304c] text-xs text-slate-300 flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-[#4fdbc8] animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span>Analyzing assessment scores and formulating guidance...</span>
                </div>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>
        )}

        {/* Input Bar Section */}
        <div className="sticky bottom-4 pt-2">
          {/* Selected Image Preview Chip */}
          {selectedImage && (
            <div className="mb-2 inline-flex items-center gap-2 p-1.5 pr-2.5 rounded-lg border border-[#1b304c] bg-[#051329] shadow-md animate-fadeIn">
              <img
                src={selectedImage.previewUrl}
                alt="Selected preview"
                className="w-10 h-10 rounded object-cover border border-[#132c52]"
              />
              <div className="text-xs">
                <p className="font-medium text-white truncate max-w-[180px]">{selectedImage.file.name}</p>
                <p className="text-[10px] text-[#4fdbc8]">Attached for Vision Analysis</p>
              </div>
              <button
                type="button"
                onClick={clearSelectedImage}
                className="p-1 hover:bg-[#132c52] rounded text-slate-400 hover:text-white transition-colors"
                title="Remove image"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="relative rounded-2xl border border-[#1b304c] bg-[#051329]/95 backdrop-blur-md shadow-2xl p-2 focus-within:border-[#4fdbc8]/60 transition-all">
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              placeholder="Ask me anything..."
              className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none resize-none px-2 py-1 max-h-32 min-h-[44px]"
              rows={1}
            />

            <div className="flex items-center justify-between pt-1 border-t border-[#132c52]/40 px-1">
              {/* Attachment File Input */}
              <div className="flex items-center gap-1.5">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageChange}
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`p-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                    selectedImage
                      ? 'border-[#4fdbc8] text-[#4fdbc8] bg-[#4fdbc8]/10'
                      : 'border-[#1b304c] text-slate-400 hover:text-white hover:bg-[#132c52]'
                  }`}
                  title="Upload screenshot of code error, question, or diagram"
                >
                  <Paperclip className="w-4 h-4" />
                  <span className="hidden sm:inline text-[11px]">Upload Photo / Error</span>
                </button>
              </div>

              {/* Send Button */}
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={(!inputMessage.trim() && !selectedImage) || isLoading}
                className={`px-3.5 py-1.5 rounded-xl font-medium text-xs flex items-center gap-1.5 transition-all shadow-md ${
                  (!inputMessage.trim() && !selectedImage) || isLoading
                    ? 'bg-[#091e3d] text-slate-500 cursor-not-allowed border border-[#1b304c]'
                    : 'bg-gradient-to-r from-[#2563eb] to-[#4fdbc8] text-white hover:opacity-95 shadow-blue-500/20'
                }`}
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between mt-2 px-1 text-[11px] text-slate-500">
            <span className="flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
              Grounded in your portal assessment data.
            </span>
            <span className="hidden sm:inline">Press Enter to send, Shift+Enter for new line</span>
          </div>
        </div>
      </div>
    </div>
  );
};
export default S12AICareerAssistant;
