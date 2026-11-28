import React, { useState } from 'react';
import { ShoppingItem, InventoryCategory } from '../types';
import { 
  ShoppingCart, 
  CheckSquare, 
  Square, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  RefreshCw, 
  Copy, 
  Check,
  PackageCheck,
  X
} from 'lucide-react';

interface ShoppingListViewProps {
  shoppingItems: ShoppingItem[];
  onToggleComplete: (id: string) => void;
  onAddShoppingItem: (item: Omit<ShoppingItem, 'id' | 'isCompleted'>) => void;
  onDeleteShoppingItem: (id: string) => void;
  onClearCompleted: () => void;
  onRestockCompletedItems: () => void;
}

const CATEGORIES: InventoryCategory[] = [
  'Pantry & Groceries',
  'Household Cleaning',
  'Toiletries & Personal',
  'Tools & Hardware',
  'Medicines & First Aid',
  'Electronics & Cables',
  'General',
];

export const ShoppingListView: React.FC<ShoppingListViewProps> = ({
  shoppingItems,
  onToggleComplete,
  onAddShoppingItem,
  onDeleteShoppingItem,
  onClearCompleted,
  onRestockCompletedItems,
}) => {
  const [copied, setCopied] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Pantry & Groceries' as InventoryCategory,
    quantity: 1,
    unit: 'pcs',
    addedBy: 'Marcus Vance',
    notes: '',
  });

  const pendingItems = shoppingItems.filter(i => !i.isCompleted);
  const completedItems = shoppingItems.filter(i => i.isCompleted);

  const handleCopyList = () => {
    if (shoppingItems.length === 0) return;
    const text = shoppingItems.map(i => `${i.isCompleted ? '[x]' : '[ ]'} ${i.name} - ${i.quantity} ${i.unit} (${i.category})${i.notes ? ` - ${i.notes}` : ''}`).join('\n');
    navigator.clipboard.writeText(`🛒 Household Restock List (${shoppingItems.length} items):\n\n${text}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;
    onAddShoppingItem(formData);
    setFormData({
      name: '',
      category: 'Pantry & Groceries',
      quantity: 1,
      unit: 'pcs',
      addedBy: 'Marcus Vance',
      notes: '',
    });
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Actions */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              Shared Family Restock List
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {pendingItems.length} Needed / {completedItems.length} Purchased
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-emerald-600 shrink-0" />
            Restock & Shopping List
          </h1>
          <p className="text-slate-600 text-sm mt-0.5 font-medium">
            Synced automatically with household low-stock inventory alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {completedItems.length > 0 && (
            <button
              onClick={onRestockCompletedItems}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <PackageCheck className="w-4 h-4" />
              <span>Restock Purchased to Inventory ({completedItems.length})</span>
            </button>
          )}

          <button
            onClick={handleCopyList}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center gap-1.5 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>List Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-500" />
                <span>Copy Text List</span>
              </>
            )}
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-sm shadow-blue-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Shopping Item</span>
          </button>
        </div>
      </div>

      {/* Main Shopping List Body */}
      {shoppingItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">Your Shopping List is Empty!</h3>
          <p className="text-xs text-slate-500 mt-1">
            All household items are fully stocked. When an item reaches low stock threshold, it will auto-populate here.
          </p>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="mt-4 px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl"
          >
            Add Manual Item
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pending Items */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>🛒 Items to Buy</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                  {pendingItems.length}
                </span>
              </h3>
            </div>

            {pendingItems.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4 text-center">No pending items to buy!</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingItems.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 flex items-center justify-between gap-3 group hover:bg-slate-50/80 px-2 rounded-xl transition-colors"
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <button
                        onClick={() => onToggleComplete(item.id)}
                        className="mt-0.5 text-slate-300 hover:text-emerald-600 transition-colors"
                      >
                        <Square className="w-5 h-5" />
                      </button>
                      <div>
                        <span className="font-bold text-slate-900 text-sm">{item.name}</span>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
                          <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10px]">
                            {item.quantity} {item.unit}
                          </span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-600">{item.category}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-500">Added by {item.addedBy}</span>
                        </div>
                        {item.notes && (
                          <p className="text-xs text-slate-500 mt-1 italic font-sans">"{item.notes}"</p>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteShoppingItem(item.id)}
                      className="p-1.5 text-slate-300 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completed Items */}
          {completedItems.length > 0 && (
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200/80 shadow-sm">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/60 mb-3">
                <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Purchased in Cart</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                    {completedItems.length}
                  </span>
                </h3>

                <div className="flex items-center gap-2">
                  <button
                    onClick={onRestockCompletedItems}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition-colors"
                  >
                    Update Inventory Quantities Now
                  </button>

                  <button
                    onClick={onClearCompleted}
                    className="text-xs text-slate-500 hover:text-rose-600 font-medium underline"
                  >
                    Clear Cart
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-200/60">
                {completedItems.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-3 opacity-75 line-through hover:opacity-100 transition-opacity px-2"
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => onToggleComplete(item.id)}
                        className="text-emerald-600 transition-colors"
                      >
                        <CheckSquare className="w-5 h-5" />
                      </button>
                      <div>
                        <span className="font-semibold text-slate-800 text-xs">{item.name}</span>
                        <span className="text-[11px] text-slate-500 ml-2">({item.quantity} {item.unit})</span>
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteShoppingItem(item.id)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Shopping Item Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-emerald-600" />
                Add Shopping Item
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Fresh Eggs, Paper Towels..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as InventoryCategory })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 outline-none text-xs"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quantity & Unit</label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="any"
                      required
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 1 })}
                      className="w-1/2 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 outline-none text-xs"
                    />
                    <input
                      type="text"
                      required
                      placeholder="pcs, pack..."
                      value={formData.unit}
                      onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                      className="w-1/2 px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 outline-none text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Added By</label>
                <input
                  type="text"
                  value={formData.addedBy}
                  onChange={(e) => setFormData({ ...formData, addedBy: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes / Brand Preference</label>
                <input
                  type="text"
                  placeholder="e.g. 12-pack Costco brand"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500/20 outline-none text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm"
                >
                  Add to List
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
