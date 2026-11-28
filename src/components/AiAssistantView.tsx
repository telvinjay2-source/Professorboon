import React, { useState } from 'react';
import { 
  InventoryItem, 
  FamilyMember, 
  ShoppingItem, 
  HouseholdChore, 
  CalendarEvent,
  InventoryCategory 
} from '../types';
import Markdown from 'react-markdown';
import { 
  Sparkles, 
  ChefHat, 
  ShoppingCart, 
  Wrench, 
  Send, 
  Loader2, 
  Bot, 
  Lightbulb, 
  Copy, 
  Check,
  Plus,
  Flame,
  CheckCircle2,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Zap,
  Tag,
  ArrowRight
} from 'lucide-react';

interface AiAssistantViewProps {
  inventoryItems: InventoryItem[];
  familyMembers: FamilyMember[];
  shoppingItems?: ShoppingItem[];
  chores?: HouseholdChore[];
  events?: CalendarEvent[];
  onAddShoppingItem?: (item: Omit<ShoppingItem, 'id' | 'isCompleted'>) => void;
  onAddChore?: (chore: Omit<HouseholdChore, 'id' | 'isCompleted'>) => void;
  onAddEvent?: (event: Omit<CalendarEvent, 'id'>) => void;
}

type AiMode = 'overview' | 'recipe' | 'restock' | 'maintenance' | 'chore_balance' | 'calendar_plan';

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  inventoryItems,
  familyMembers,
  shoppingItems = [],
  chores = [],
  events = [],
  onAddShoppingItem,
  onAddChore,
  onAddEvent,
}) => {
  const [activeMode, setActiveMode] = useState<AiMode>('overview');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [addedNotification, setAddedNotification] = useState<string | null>(null);

  // Meal preference filters for Recipe mode
  const [mealFilter, setMealFilter] = useState<'quick' | 'kids' | 'healthy' | 'budget' | 'expiring'>('expiring');

  const showNotification = (msg: string) => {
    setAddedNotification(msg);
    setTimeout(() => setAddedNotification(null), 3000);
  };

  const handleAskAssistant = async (queryPrompt: string, type: AiMode = 'overview') => {
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const res = await fetch('/api/gemini/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: queryPrompt,
          inventory: inventoryItems,
          familyMembers: familyMembers,
          shoppingItems: shoppingItems,
          chores: chores,
          events: events,
          type: type,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setResponse(data.response);
      } else {
        setError(data.error || 'Failed to get response from in-built AI.');
      }
    } catch (err: any) {
      console.error(err);
      setError('Network error or server unavailable. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    handleAskAssistant(prompt, activeMode);
  };

  const copyResponse = () => {
    if (!response) return;
    navigator.clipboard.writeText(response);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddAllLowStockToRestock = () => {
    if (!onAddShoppingItem) return;
    const lowStock = inventoryItems.filter(i => i.quantity <= i.minThreshold);
    let count = 0;
    lowStock.forEach(item => {
      // Check if already in shopping list
      const exists = shoppingItems.some(s => s.inventoryItemId === item.id || s.name.toLowerCase() === item.name.toLowerCase());
      if (!exists) {
        onAddShoppingItem({
          name: item.name,
          category: item.category,
          quantity: Math.max(1, item.minThreshold - item.quantity + 1),
          unit: item.unit,
          addedBy: 'In-Built AI Restock',
          notes: `Auto-restocked for ${item.location}`,
        });
        count++;
      }
    });
    showNotification(`Added ${count} low stock items to your restock list!`);
  };

  const lowStockItems = inventoryItems.filter(i => i.quantity <= i.minThreshold);
  const expiringItems = inventoryItems.filter(i => {
    if (!i.expiryDate) return false;
    const exp = new Date(i.expiryDate);
    const now = new Date();
    const diff = (exp.getTime() - now.getTime()) / (1000 * 3600 * 24);
    return diff <= 7;
  });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {addedNotification && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-2 text-xs font-semibold animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{addedNotification}</span>
        </div>
      )}

      {/* Hero In-Built AI Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white p-6 md:p-8 shadow-xl shadow-blue-900/10">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-blue-100 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-blue-300" />
              <span>In-Built Gemini 3.8 Flash AI Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Homely Household Intelligence
            </h1>
            <p className="text-blue-100 text-xs md:text-sm max-w-2xl font-normal leading-relaxed">
              Your home's autonomous AI assistant. It actively syncs with your live pantry items, expiring foods, chore rotations, restock lists, and family members.
            </p>
          </div>

          <div className="flex flex-wrap md:flex-col items-start sm:items-end gap-2 shrink-0">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 text-right">
              <div className="text-[10px] text-blue-200 uppercase font-bold tracking-wider">Pantry Status</div>
              <div className="text-sm font-semibold mt-0.5">
                {lowStockItems.length > 0 ? (
                  <span className="text-amber-300">⚠️ {lowStockItems.length} Low Stock</span>
                ) : (
                  <span className="text-emerald-300">✅ Healthy Levels</span>
                )}
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-3 text-right">
              <div className="text-[10px] text-blue-200 uppercase font-bold tracking-wider">Expiring in 7 Days</div>
              <div className="text-sm font-semibold mt-0.5 text-rose-200">
                {expiringItems.length} items to use
              </div>
            </div>
          </div>
        </div>

        {/* Ambient subtle decorative circle */}
        <div className="absolute -right-10 -bottom-10 w-60 h-60 rounded-full bg-blue-500/20 blur-3xl pointer-events-none"></div>
      </div>

      {/* Mode Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => {
            setActiveMode('overview');
            setResponse(null);
          }}
          className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeMode === 'overview'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <Bot className="w-4 h-4" />
          <span>General Assistant</span>
        </button>

        <button
          onClick={() => {
            setActiveMode('recipe');
            setResponse(null);
          }}
          className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeMode === 'recipe'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <ChefHat className="w-4 h-4" />
          <span>Pantry Chef & Recipes</span>
        </button>

        <button
          onClick={() => {
            setActiveMode('restock');
            setResponse(null);
          }}
          className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeMode === 'restock'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Smart Restock Planner</span>
        </button>

        <button
          onClick={() => {
            setActiveMode('chore_balance');
            setResponse(null);
          }}
          className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeMode === 'chore_balance'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>Chore Harmonizer</span>
        </button>

        <button
          onClick={() => {
            setActiveMode('calendar_plan');
            setResponse(null);
          }}
          className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeMode === 'calendar_plan'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Calendar & Routine</span>
        </button>

        <button
          onClick={() => {
            setActiveMode('maintenance');
            setResponse(null);
          }}
          className={`px-4 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeMode === 'maintenance'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-200'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <Wrench className="w-4 h-4" />
          <span>Home Maintenance</span>
        </button>
      </div>

      {/* Mode Action Panels */}
      {activeMode === 'recipe' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-blue-600" />
                <span>Pantry Chef Engine</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Analyzes {inventoryItems.filter(i => i.category === 'Pantry & Groceries').length} food items currently in your cabinets & fridge.
              </p>
            </div>

            {/* Meal Filter Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'expiring', label: 'Use Expiring First' },
                { id: 'quick', label: '⚡ 15-Min Quick' },
                { id: 'kids', label: '👶 Kid-Friendly' },
                { id: 'healthy', label: '🥗 High-Protein' },
                { id: 'budget', label: '💰 Budget Saver' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setMealFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                    mealFilter === f.id
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => {
                const q = `Suggest 3 dinner recipes that use our current pantry items, with emphasis on '${mealFilter}'. Give step-by-step cooking directions and list ingredients we have vs any missing ingredients.`;
                setPrompt(q);
                handleAskAssistant(q, 'recipe');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 hover:bg-blue-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-blue-900 flex items-center justify-between">
                <span>Cook Tonight's Dinner</span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-blue-700 mt-1">
                Generates complete 3-course or one-pot family meals from your stock.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Find all pantry ingredients in our inventory that expire soon (within 7-10 days) and suggest 2 creative recipes to use them up before they spoil.`;
                setPrompt(q);
                handleAskAssistant(q, 'recipe');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 hover:bg-amber-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-amber-900 flex items-center justify-between">
                <span>Zero-Waste Expiry Buster</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-amber-700 mt-1">
                Prioritizes items with imminent best-by dates to avoid food waste.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Suggest 3 wholesome after-school or work snacks that can be prepared in under 5 minutes with our inventory items.`;
                setPrompt(q);
                handleAskAssistant(q, 'recipe');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 hover:bg-emerald-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-emerald-900 flex items-center justify-between">
                <span>Healthy Family Snacks</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-emerald-700 mt-1">
                Quick nutritious snacks for kids and busy parents.
              </p>
            </button>
          </div>
        </div>
      )}

      {activeMode === 'restock' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-emerald-600" />
                <span>Smart Restock & Supply Optimizer</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Audits household consumption, low thresholds, and suggests bulk restock bundles.
              </p>
            </div>

            {lowStockItems.length > 0 && onAddShoppingItem && (
              <button
                onClick={handleAddAllLowStockToRestock}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm shadow-emerald-200 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Auto-Add {lowStockItems.length} Low Stock Items</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => {
                const q = `Analyze our ${lowStockItems.length} low stock items. Organize an optimal shopping run grouped by store aisle (e.g., Dairy, Produce, Cleaning), recommending optimal purchase quantities.`;
                setPrompt(q);
                handleAskAssistant(q, 'restock');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 hover:bg-emerald-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-emerald-900 flex items-center justify-between">
                <span>Organized Aisle-by-Aisle Run</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-emerald-700 mt-1">
                Optimized store route for faster grocery trips.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Look at our entire household inventory. What essential staple items (paper towels, pantry staples, first aid, batteries) are missing or in critically short supply that every family should keep on hand?`;
                setPrompt(q);
                handleAskAssistant(q, 'restock');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 hover:bg-blue-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-blue-900 flex items-center justify-between">
                <span>Missing Essentials Audit</span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-blue-700 mt-1">
                Discovers household gaps before you run out.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Suggest budget-conscious bulk restock bundles for our cleaning and dry goods items that could save 15-20% when bought at wholesale clubs.`;
                setPrompt(q);
                handleAskAssistant(q, 'restock');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200/80 hover:bg-purple-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-purple-900 flex items-center justify-between">
                <span>Cost-Saving Bulk Plan</span>
                <ArrowRight className="w-3.5 h-3.5 text-purple-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-purple-700 mt-1">
                Wholesale bundle recommendations to save money.
              </p>
            </button>
          </div>
        </div>
      )}

      {activeMode === 'chore_balance' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <span>Chore Harmonizer & Family Rotation</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Distributes pending chores evenly among {familyMembers.length} family members based on age, availability, and task priority.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => {
                const q = `Review our current family chores (${chores.length} total) and family members (${familyMembers.map(m => m.name + ' - ' + m.relation).join(', ')}). Create a balanced, fair weekly chore rotation with specific daily tasks for each person.`;
                setPrompt(q);
                handleAskAssistant(q, 'chore_balance');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 hover:bg-indigo-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-indigo-900 flex items-center justify-between">
                <span>Generate Weekly Schedule</span>
                <ArrowRight className="w-3.5 h-3.5 text-indigo-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-indigo-700 mt-1">
                Fair distribution across all family members.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Design a fun, motivational 30-minute 'Power Clean' routine for our family to reset the house on Saturday morning before weekend activities.`;
                setPrompt(q);
                handleAskAssistant(q, 'chore_balance');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 hover:bg-amber-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-amber-900 flex items-center justify-between">
                <span>Weekend 30-Min Power Clean</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-amber-700 mt-1">
                Fast team sprint to get the house spotless quickly.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Draft a polite, motivating message to post on the Family Notice Board reminding everyone about completing their assigned chores before Sunday evening.`;
                setPrompt(q);
                handleAskAssistant(q, 'chore_balance');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/80 hover:bg-rose-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-rose-900 flex items-center justify-between">
                <span>Draft Family Reminder Notice</span>
                <ArrowRight className="w-3.5 h-3.5 text-rose-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-rose-700 mt-1">
                Warm, encouraging message for the notice board.
              </p>
            </button>
          </div>
        </div>
      )}

      {activeMode === 'maintenance' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Wrench className="w-5 h-5 text-amber-600" />
              <span>Home Maintenance & Safety Advisor</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Preventative checks for electrical, HVAC, plumbing, smoke alarms, and seasonal weather protection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => {
                const q = `Provide a comprehensive 5-point monthly home safety and maintenance inspection checklist for our house (including smoke alarms, air filters, water shutoffs, and exterior care).`;
                setPrompt(q);
                handleAskAssistant(q, 'maintenance');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 hover:bg-amber-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-amber-900 flex items-center justify-between">
                <span>Monthly Safety Inspection</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-amber-700 mt-1">
                Vital safety checks to protect home and family.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `What energy-saving and utility cost-reduction steps can our household take this month to lower electricity, water, and heating bills?`;
                setPrompt(q);
                handleAskAssistant(q, 'maintenance');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 hover:bg-emerald-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-emerald-900 flex items-center justify-between">
                <span>Energy & Utility Reduction</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-emerald-700 mt-1">
                Smart tweaks to lower recurring monthly bills.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Review our First Aid and Medicine inventory. What essential emergency supplies or medications should every home have ready for power outages or storms?`;
                setPrompt(q);
                handleAskAssistant(q, 'maintenance');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200/80 hover:bg-rose-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-rose-900 flex items-center justify-between">
                <span>Emergency Go-Bag & Kit</span>
                <ArrowRight className="w-3.5 h-3.5 text-rose-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-rose-700 mt-1">
                Emergency preparedness readiness audit.
              </p>
            </button>
          </div>
        </div>
      )}

      {activeMode === 'calendar_plan' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-blue-600" />
              <span>Family Calendar & Routine Architect</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Coordinates schedules for {familyMembers.length} family members, balances school and activities, and prevents calendar conflicts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <button
              onClick={() => {
                const q = `Review all ${events.length} current calendar events and ${familyMembers.length} family members. Recommend an optimal weekly routine that sets aside dedicated family dinner, homework hours, and downtime without conflicts.`;
                setPrompt(q);
                handleAskAssistant(q, 'calendar_plan');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 hover:bg-blue-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-blue-900 flex items-center justify-between">
                <span>Weekly Family Rhythm</span>
                <ArrowRight className="w-3.5 h-3.5 text-blue-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-blue-700 mt-1">
                Harmonizes school, work, and family bonding.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Analyze our schedule for potential overlaps or crowded days. Suggest adjustments or early reminders to ensure everyone arrives on time.`;
                setPrompt(q);
                handleAskAssistant(q, 'calendar_plan');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 hover:bg-amber-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-amber-900 flex items-center justify-between">
                <span>Conflict & Rush Detector</span>
                <ArrowRight className="w-3.5 h-3.5 text-amber-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-amber-700 mt-1">
                Flags potential logistics bottlenecks before they happen.
              </p>
            </button>

            <button
              onClick={() => {
                const q = `Plan an engaging, low-stress weekend itinerary for our family including meal prep time, one fun activity, and Sunday relaxation.`;
                setPrompt(q);
                handleAskAssistant(q, 'calendar_plan');
              }}
              disabled={loading}
              className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 hover:bg-emerald-100/70 text-left transition-all cursor-pointer group"
            >
              <div className="text-xs font-bold text-emerald-900 flex items-center justify-between">
                <span>Family Weekend Planner</span>
                <ArrowRight className="w-3.5 h-3.5 text-emerald-600 group-hover:translate-x-1 transition-transform" />
              </div>
              <p className="text-[11px] text-emerald-700 mt-1">
                Curates balanced Saturday & Sunday schedules.
              </p>
            </button>
          </div>
        </div>
      )}

      {/* Input Box for In-Built AI */}
      <form onSubmit={handleCustomSubmit} className="bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm flex items-center gap-3">
        <div className="w-9 h-9 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Bot className="w-5 h-5" />
        </div>
        <input
          type="text"
          placeholder="Ask Homely AI anything about your inventory, recipes, restock, or family chores..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={loading}
          className="flex-1 text-xs md:text-sm text-slate-800 placeholder-slate-400 outline-none"
        />
        <button
          type="submit"
          disabled={loading || !prompt.trim()}
          className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-semibold text-xs flex items-center gap-2 transition-all shadow-md shadow-blue-200 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Ask AI</span>
            </>
          )}
        </button>
      </form>

      {/* Error State */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl p-4 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span><strong>Notice:</strong> {error}</span>
        </div>
      )}

      {/* Generated In-Built AI Response */}
      {response && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/90 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Homely In-Built AI Recommendation
                </h3>
                <p className="text-[11px] text-slate-500">
                  Calculated against your live household state
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={copyResponse}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-500" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="prose prose-slate max-w-none text-xs md:text-sm leading-relaxed font-sans pt-1">
            <Markdown>{response}</Markdown>
          </div>
        </div>
      )}

      {/* Empty State when no response is loaded */}
      {!response && !loading && (
        <div className="bg-slate-50/80 rounded-3xl p-8 border border-slate-200/80 text-center text-slate-500 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mx-auto shadow-xs">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-sm">In-Built Intelligence Hub</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Select one of the smart action cards above or ask custom questions in the text box. The AI continuously syncs with your digital inventory, restock list, and family members.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
