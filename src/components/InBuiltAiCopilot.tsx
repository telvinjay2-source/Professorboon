import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  X, 
  Send, 
  Loader2, 
  Bot, 
  User, 
  Mic, 
  MicOff, 
  RotateCcw, 
  ChevronDown, 
  ShoppingCart, 
  CheckSquare, 
  ChefHat, 
  Wrench,
  Check,
  Calendar
} from 'lucide-react';
import Markdown from 'react-markdown';
import { 
  InventoryItem, 
  FamilyMember, 
  ShoppingItem, 
  HouseholdChore, 
  CalendarEvent, 
  HomeLocation,
  InventoryCategory,
  EventCategory,
  ReminderOption,
  RecurrenceType 
} from '../types';

interface InBuiltAiCopilotProps {
  activeTab: string;
  homeLocation: HomeLocation;
  inventoryItems: InventoryItem[];
  familyMembers: FamilyMember[];
  shoppingItems: ShoppingItem[];
  chores: HouseholdChore[];
  events: CalendarEvent[];
  onAddShoppingItem: (item: Omit<ShoppingItem, 'id' | 'isCompleted'>) => void;
  onAddChore: (chore: Omit<HouseholdChore, 'id' | 'isCompleted'>) => void;
  onAddEvent?: (event: Omit<CalendarEvent, 'id'>) => void;
  onNavigateToTab?: (tab: any) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  actionItems?: {
    type: 'add_shopping' | 'add_chore' | 'add_event';
    name?: string;
    title?: string;
    quantity?: number;
    unit?: string;
    category?: string;
    assignedMemberName?: string;
    startDate?: string;
    startTime?: string;
    endTime?: string;
    location?: string;
    reminder?: ReminderOption;
    recurrence?: RecurrenceType;
    executed?: boolean;
  }[];
}

export const InBuiltAiCopilot: React.FC<InBuiltAiCopilotProps> = ({
  activeTab,
  homeLocation,
  inventoryItems,
  familyMembers,
  shoppingItems,
  chores,
  events,
  onAddShoppingItem,
  onAddChore,
  onAddEvent,
  onNavigateToTab,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `👋 Hi! I'm your in-built **Homely AI Copilot**.\n\nI'm connected to your live household data (${inventoryItems.length} inventory items, ${shoppingItems.filter(s => !s.isCompleted).length} restock items, and ${chores.filter(c => !c.isCompleted).length} pending chores).\n\nAsk me anything or pick a quick action below!`,
      timestamp: 'Just now',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Setup SpeechRecognition if supported
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Voice input is not supported in this browser. Please type your message.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error(err);
        setIsListening(false);
      }
    }
  };

  const parseActionItems = (text: string) => {
    // Try to extract JSON actions block if present
    const actions: ChatMessage['actionItems'] = [];
    const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch && jsonMatch[1]) {
      try {
        const parsed = JSON.parse(jsonMatch[1]);
        if (Array.isArray(parsed.actions)) {
          return parsed.actions;
        }
      } catch (e) {
        // ignore parsing error
      }
    }

    // Heuristics: if text mentions adding items
    const lowStock = inventoryItems.filter(i => i.quantity <= i.minThreshold);
    if (text.toLowerCase().includes('low stock') && lowStock.length > 0) {
      lowStock.slice(0, 3).forEach(item => {
        actions.push({
          type: 'add_shopping',
          name: item.name,
          quantity: Math.max(1, item.minThreshold - item.quantity + 1),
          unit: item.unit,
          category: item.category,
        });
      });
    }

    return actions.length > 0 ? actions : undefined;
  };

  const handleSendMessage = async (textToSend?: string) => {
    const userText = textToSend || input;
    if (!userText.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMessage]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map(m => ({ role: m.role, content: m.content })),
          context: {
            activeTab,
            homeName: homeLocation.homeName,
            address: homeLocation.address,
            inventory: inventoryItems,
            shopping: shoppingItems,
            family: familyMembers,
            chores: chores,
            events: events,
          },
        }),
      });

      const data = await res.json();
      if (data.success) {
        const rawReply = data.reply;
        // Clean out JSON block from markdown if we extract it for UI buttons
        const actions = parseActionItems(rawReply);
        const cleanContent = rawReply.replace(/```json[\s\S]*?```/g, '').trim();

        const assistantMessage: ChatMessage = {
          id: `reply-${Date.now()}`,
          role: 'assistant',
          content: cleanContent || rawReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          actionItems: actions,
        };

        setMessages(prev => [...prev, assistantMessage]);
      } else {
        setMessages(prev => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content: `⚠️ ${data.error || 'Unable to connect to Homely AI right now.'}`,
            timestamp: 'Just now',
          },
        ]);
      }
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ Network error: Could not reach Homely AI backend.`,
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteAction = (msgIndex: number, actionIndex: number) => {
    const msg = messages[msgIndex];
    if (!msg || !msg.actionItems) return;
    const action = msg.actionItems[actionIndex];
    if (!action || action.executed) return;

    if (action.type === 'add_shopping' && action.name) {
      onAddShoppingItem({
        name: action.name,
        category: (action.category as InventoryCategory) || 'Pantry & Groceries',
        quantity: action.quantity || 1,
        unit: action.unit || 'Item',
        addedBy: 'Homely AI',
        notes: 'Added via Homely In-Built AI Assistant',
      });
    } else if (action.type === 'add_chore' && action.title) {
      onAddChore({
        title: action.title,
        assignedMemberId: familyMembers[0]?.id || '1',
        assignedMemberName: action.assignedMemberName || familyMembers[0]?.name || 'Family Member',
        dueDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
        frequency: 'weekly',
        category: 'AI Recommendation',
      });
    } else if (action.type === 'add_event' && action.title && onAddEvent) {
      const todayStr = new Date().toISOString().slice(0, 10);
      onAddEvent({
        title: action.title,
        description: 'Scheduled via Homely In-Built AI Copilot',
        startDate: action.startDate || todayStr,
        endDate: action.startDate || todayStr,
        startTime: action.startTime || '10:00',
        endTime: action.endTime || '11:00',
        isAllDay: false,
        category: (action.category as EventCategory) || 'Family',
        assignedMemberId: familyMembers[0]?.id || '1',
        assignedMemberName: action.assignedMemberName || familyMembers[0]?.name || 'Eleanor Vance',
        invitedMemberIds: familyMembers.map(m => m.id),
        createdById: familyMembers[0]?.id || '1',
        createdByName: 'Homely AI',
        location: action.location || 'Home',
        recurrence: action.recurrence || 'none',
        reminder: action.reminder || '1_hour',
      });
    }

    // Mark as executed
    setMessages(prev => prev.map((m, i) => {
      if (i === msgIndex && m.actionItems) {
        const updated = [...m.actionItems];
        updated[actionIndex] = { ...updated[actionIndex], executed: true };
        return { ...m, actionItems: updated };
      }
      return m;
    }));
  };

  const quickPrompts = [
    { label: "🍳 Meal from pantry", query: "What dinner recipes can we cook using our in-stock pantry items?" },
    { label: "🛒 Low-stock check", query: "Audit our low stock items and suggest what we need to buy immediately." },
    { label: "🧹 Plan weekend chores", query: "Create a balanced weekend chore plan for our family members." },
    { label: "💡 Home maintenance", query: "What home safety and maintenance checks should we do this month?" },
  ];

  return (
    <>
      {/* Floating Trigger Button (Always visible on all screens) */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2">
        {!isOpen && (
          <div className="hidden sm:flex items-center gap-2 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full shadow-lg border border-blue-100 text-xs text-slate-700 animate-fade-in pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-medium text-slate-800">In-built AI Ready</span>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open In-Built AI Copilot"
          className="relative w-14 h-14 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-600 to-blue-500 text-white flex items-center justify-center shadow-xl shadow-blue-500/30 hover:scale-105 active:scale-95 transition-all cursor-pointer border-2 border-white"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <Sparkles className="w-6 h-6 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></span>
            </>
          )}
        </button>
      </div>

      {/* Floating Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[620px] h-[82vh] bg-white rounded-3xl shadow-2xl border border-slate-200/90 z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-bold border border-white/20">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="font-bold text-sm tracking-tight">Homely AI Copilot</h3>
                  <span className="px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-400 text-slate-900 uppercase tracking-wider">
                    In-Built
                  </span>
                </div>
                <p className="text-[11px] text-blue-100 flex items-center gap-1">
                  <span>{homeLocation.homeName}</span> • <span className="capitalize">{activeTab} tab</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setMessages([
                    {
                      id: 'welcome',
                      role: 'assistant',
                      content: `👋 Hi! I'm your in-built **Homely AI Copilot**.\n\nI'm connected to your live household data. What can I do for you today?`,
                      timestamp: 'Just now',
                    },
                  ]);
                }}
                title="Reset conversation"
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Household Live Context Bar */}
          <div className="bg-slate-50 border-b border-slate-200/70 px-4 py-2 flex items-center justify-between text-[11px] text-slate-600 overflow-x-auto whitespace-nowrap">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              {inventoryItems.length} pantry items
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              {inventoryItems.filter(i => i.quantity <= i.minThreshold).length} low stock
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              {shoppingItems.filter(s => !s.isCompleted).length} restock
            </span>
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              {chores.filter(c => !c.isCompleted).length} chores
            </span>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50">
            {messages.map((msg, msgIndex) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold shadow-xs">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl p-3 text-xs shadow-xs ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-xs'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs'
                }`}>
                  <div className="prose prose-xs max-w-none leading-relaxed break-words">
                    <Markdown>{msg.content}</Markdown>
                  </div>

                  {/* Action items generated by AI */}
                  {msg.actionItems && msg.actionItems.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Suggested Actions
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {msg.actionItems.map((act, actIndex) => (
                          <button
                            key={actIndex}
                            disabled={act.executed}
                            onClick={() => handleExecuteAction(msgIndex, actIndex)}
                            className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl text-[11px] font-medium border text-left transition-all ${
                              act.executed
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 cursor-default'
                                : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 hover:border-blue-300 cursor-pointer shadow-xs'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              {act.executed ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              ) : act.type === 'add_shopping' ? (
                                <ShoppingCart className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                              ) : act.type === 'add_event' ? (
                                <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                              ) : (
                                <CheckSquare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                              )}
                              <span className="truncate">
                                {act.executed ? 'Added: ' : act.type === 'add_event' ? 'Schedule: ' : 'Add '}
                                {act.name || act.title}
                              </span>
                            </span>
                            <span className="text-[9px] font-semibold uppercase opacity-75 shrink-0">
                              {act.executed ? 'Done' : '+ 1-Click'}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <span className={`block text-[9px] mt-1 text-right ${
                    msg.role === 'user' ? 'text-blue-100' : 'text-slate-400'
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 text-xs">
                  <Sparkles className="w-3.5 h-3.5" />
                </div>
                <div className="bg-white border border-slate-200/80 rounded-2xl rounded-bl-xs p-3 text-xs text-slate-500 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  <span>Homely AI is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Chips */}
          <div className="p-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                disabled={loading}
                onClick={() => handleSendMessage(qp.query)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 text-[11px] font-medium transition-colors border border-slate-200/60 shrink-0"
              >
                {qp.label}
              </button>
            ))}
          </div>

          {/* Input Box & Voice Button */}
          <div className="p-3 bg-white border-t border-slate-200/80">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2 bg-slate-100 rounded-2xl p-1.5 border border-slate-200 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 transition-all"
            >
              <button
                type="button"
                onClick={toggleListening}
                title={isListening ? "Listening... click to stop" : "Speak to Homely AI"}
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <input
                type="text"
                placeholder={isListening ? "Listening... speak now" : "Ask Homely AI about pantry, chores..."}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={loading}
                className="flex-1 bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none px-1"
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white transition-colors cursor-pointer shadow-xs"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
