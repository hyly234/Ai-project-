import React, { useState, useEffect, useRef } from 'react';
import { Message, User } from './types';
import { GeminiService } from './services/geminiService';
import { ChatBubble } from './components/ChatBubble';
import { InputArea } from './components/InputArea';
import { AuthPage } from './components/AuthPage';
import { Sidebar } from './components/Sidebar';
import { Sparkles, Menu } from 'lucide-react';

// Create service instance outside component
const geminiService = new GeminiService();

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check for existing session
  useEffect(() => {
    const session = localStorage.getItem('hunuman_session');
    if (session) {
      setUser(JSON.parse(session));
      initializeChat();
    }
  }, []);

  const initializeChat = () => {
    setMessages([{
      id: 'welcome',
      role: 'model',
      content: "Namaste! I am Hunuman AI. How can I serve you today?",
      timestamp: Date.now()
    }]);
  };

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('hunuman_session', JSON.stringify(loggedInUser));
    initializeChat();
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('hunuman_session');
    setMessages([]);
    geminiService.resetChat();
  };

  const handleSendMessage = async (text: string) => {
    const userMsgId = Date.now().toString();
    const userMessage: Message = {
      id: userMsgId,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const modelMsgId = (Date.now() + 1).toString();
      // Initialize empty model message
      setMessages((prev) => [
        ...prev,
        {
          id: modelMsgId,
          role: 'model',
          content: '',
          timestamp: Date.now(),
        },
      ]);

      let accumulatedText = '';

      await geminiService.sendMessageStream(text, (chunk) => {
        accumulatedText += chunk;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === modelMsgId
              ? { ...msg, content: accumulatedText }
              : msg
          )
        );
      });

    } catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'model',
          content: "I apologize, but I encountered an error processing your request. Please try again.",
          timestamp: Date.now(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewChat = () => {
    geminiService.resetChat();
    initializeChat();
    setIsSidebarOpen(false); // Close sidebar on mobile
  };

  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-sky-50 text-slate-900 font-sans overflow-hidden">
      
      {/* Sidebar */}
      <Sidebar 
        user={user} 
        onNewChat={handleNewChat} 
        onLogout={handleLogout}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full md:pl-64 transition-all duration-300 relative">
        
        {/* Mobile Header */}
        <header className="absolute top-0 w-full z-10 bg-sky-50/80 backdrop-blur-md border-b border-sky-100 md:hidden">
          <div className="px-4 h-16 flex items-center justify-between">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-slate-600 hover:text-sky-600 rounded-lg"
            >
              <Menu size={24} />
            </button>
            <div className="flex items-center gap-2">
              <Sparkles className="text-orange-500" size={18} />
              <span className="font-bold text-slate-800">Hunuman AI</span>
            </div>
            <div className="w-8" /> {/* Spacer for centering */}
          </div>
        </header>

        {/* Desktop Header / Top Bar */}
        <div className="hidden md:flex absolute top-4 left-64 right-4 z-20 justify-end pointer-events-none">
          <div className="bg-white/60 backdrop-blur-sm border border-sky-100 rounded-full px-3 py-1 text-xs text-sky-700 font-medium pointer-events-auto shadow-sm">
             Model: Gemini 2.5 Flash
          </div>
        </div>

        {/* Chat Area */}
        <main className="flex-1 overflow-y-auto pt-20 md:pt-10 pb-40 w-full scroll-smooth">
          <div className="max-w-3xl mx-auto px-4 md:px-0">
            {messages.length === 1 ? (
              <div className="flex flex-col items-center justify-center h-[60vh] text-slate-500 animate-in fade-in zoom-in duration-500">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-sky-900/5 border border-sky-100">
                  <Sparkles size={32} className="text-orange-500" />
                </div>
                <h2 className="text-2xl font-semibold text-slate-800 mb-2">Welcome, {user.name}</h2>
                <p className="text-center max-w-sm text-slate-500 mb-8">
                  How can I help you deepen your knowledge today?
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-lg">
                  {['Explain quantum computing', 'Write a Python script', 'History of ancient India', 'Meditation techniques'].map((prompt) => (
                    <button 
                      key={prompt}
                      onClick={() => handleSendMessage(prompt)}
                      className="px-4 py-3 bg-white border border-sky-100 rounded-xl text-sm text-left hover:bg-sky-50 hover:border-sky-200 transition-all text-slate-600 shadow-sm"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-2 py-4">
                {messages.map((msg) => (
                  <ChatBubble key={msg.id} message={msg} />
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </main>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 md:left-64 right-0 z-20">
           <InputArea onSend={handleSendMessage} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}