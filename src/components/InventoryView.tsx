import React, { useState, useMemo } from 'react';
import { InventoryItem, InventoryCategory } from '../types';
import { 
  Package, 
  Search, 
  Plus, 
  AlertTriangle, 
  Calendar, 
  Tag, 
  MapPin, 
  Edit, 
  Trash2, 
  ShoppingCart, 
  ArrowUpDown, 
  CheckCircle2, 
  Filter, 
  QrCode, 
  Download, 
  Printer, 
  X,
  Minus
} from 'lucide-react';

interface InventoryViewProps {
  inventoryItems: InventoryItem[];
  onAddItem: (item: Omit<InventoryItem, 'id' | 'updatedAt'>) => void;
  onUpdateItem: (item: InventoryItem) => void;
  onDeleteItem: (id: string) => void;
  onSendToShoppingList: (item: InventoryItem) => void;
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

export const InventoryView: React.FC<InventoryViewProps> = ({
  inventoryItems,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onSendToShoppingList,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'low_stock' | 'expiring'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: 'Pantry & Groceries' as InventoryCategory,
    location: '',
    quantity: 1,
    minThreshold: 1,
    unit: 'pcs',
    expiryDate: '',
    barcode: '',
    notes: '',
    updatedBy: 'Family Member',
  });

  // Unique storage locations for filter
  const uniqueLocations = useMemo(() => {
    const set = new Set(inventoryItems.map(item => item.location).filter(Boolean));
    return Array.from(set);
  }, [inventoryItems]);

  // Expiry calculation helper
  const getExpiryStatus = (expiryDate?: string) => {
    if (!expiryDate) return { status: 'none', label: 'No Expiry', color: 'text-slate-400 bg-slate-100 border-slate-200' };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryDate);
    const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (diffDays < 0) {
      return { status: 'expired', label: `Expired (${Math.abs(diffDays)}d ago)`, color: 'text-rose-700 bg-rose-50 border-rose-200 font-bold' };
    }
    if (diffDays <= 14) {
      return { status: 'expiring', label: `Expires in ${diffDays}d`, color: 'text-amber-800 bg-amber-50 border-amber-200 font-semibold' };
    }
    return { status: 'fresh', label: `Valid until ${expiryDate}`, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  };

  // Metrics
  const lowStockCount = useMemo(() => {
    return inventoryItems.filter(item => item.quantity <= item.minThreshold).length;
  }, [inventoryItems]);

  const expiringCount = useMemo(() => {
    return inventoryItems.filter(item => {
      if (!item.expiryDate) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const exp = new Date(item.expiryDate);
      const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 3600 * 24));
      return diffDays <= 14;
    }).length;
  }, [inventoryItems]);

  // Filtered Items
  const filteredItems = useMemo(() => {
    return inventoryItems.filter((item) => {
      const matchesSearch = 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.barcode && item.barcode.includes(searchQuery));

      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesLocation = selectedLocation === 'all' || item.location === selectedLocation;

      let matchesStatus = true;
      if (statusFilter === 'low_stock') {
        matchesStatus = item.quantity <= item.minThreshold;
      } else if (statusFilter === 'expiring') {
        if (!item.expiryDate) matchesStatus = false;
        else {
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const exp = new Date(item.expiryDate);
          const diffDays = Math.ceil((exp.getTime() - today.getTime()) / (1000 * 3600 * 24));
          matchesStatus = diffDays <= 14;
        }
      }

      return matchesSearch && matchesCategory && matchesLocation && matchesStatus;
    });
  }, [inventoryItems, searchQuery, selectedCategory, selectedLocation, statusFilter]);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      name: '',
      category: 'Pantry & Groceries',
      location: 'Kitchen Main Pantry',
      quantity: 1,
      minThreshold: 1,
      unit: 'pcs',
      expiryDate: '',
      barcode: '',
      notes: '',
      updatedBy: 'Family Admin',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      category: item.category,
      location: item.location,
      quantity: item.quantity,
      minThreshold: item.minThreshold,
      unit: item.unit,
      expiryDate: item.expiryDate || '',
      barcode: item.barcode || '',
      notes: item.notes || '',
      updatedBy: 'Family Member',
    });
    setIsModalOpen(true);
  };

  const handleSubmitModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      onUpdateItem({
        ...editingItem,
        ...formData,
        updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      });
    } else {
      onAddItem(formData);
    }
    setIsModalOpen(false);
  };

  const handleQuantityAdjust = (item: InventoryItem, delta: number) => {
    const newQty = Math.max(0, parseFloat((item.quantity + delta).toFixed(2)));
    onUpdateItem({
      ...item,
      quantity: newQty,
      updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(inventoryItems, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `household_inventory_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Overview Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium">Total Inventory Items</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{inventoryItems.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center font-bold">
            <Package className="w-5 h-5" />
          </div>
        </div>

        <div className={`rounded-2xl p-4 border shadow-sm flex items-center justify-between transition-colors ${
          lowStockCount > 0 ? 'bg-amber-50/70 border-amber-200' : 'bg-white border-slate-200/80'
        }`}>
          <div>
            <p className="text-xs text-amber-800 font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              Needs Restock
            </p>
            <h3 className="text-2xl font-bold text-amber-900 mt-1">{lowStockCount}</h3>
          </div>
          <button
            onClick={() => setStatusFilter(statusFilter === 'low_stock' ? 'all' : 'low_stock')}
            className="px-2.5 py-1 text-xs font-semibold bg-amber-200/70 hover:bg-amber-200 text-amber-900 rounded-lg transition-colors"
          >
            {statusFilter === 'low_stock' ? 'Showing' : 'Filter'}
          </button>
        </div>

        <div className={`rounded-2xl p-4 border shadow-sm flex items-center justify-between transition-colors ${
          expiringCount > 0 ? 'bg-rose-50/70 border-rose-200' : 'bg-white border-slate-200/80'
        }`}>
          <div>
            <p className="text-xs text-rose-800 font-semibold flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-rose-600" />
              Expiring Soon
            </p>
            <h3 className="text-2xl font-bold text-rose-900 mt-1">{expiringCount}</h3>
          </div>
          <button
            onClick={() => setStatusFilter(statusFilter === 'expiring' ? 'all' : 'expiring')}
            className="px-2.5 py-1 text-xs font-semibold bg-rose-200/70 hover:bg-rose-200 text-rose-900 rounded-lg transition-colors"
          >
            {statusFilter === 'expiring' ? 'Showing' : 'Filter'}
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium">Storage Locations</p>
            <h3 className="text-2xl font-bold text-slate-900 mt-1">{uniqueLocations.length}</h3>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <MapPin className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Control Toolbar & Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search items by name, barcode, or storage location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={handleExportJSON}
              className="px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F8F9FA] hover:bg-[#E5E7EB] text-[#1A1A1A] border border-[#E5E7EB] flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-[#6B7280]" />
              <span>Export</span>
            </button>

            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F8F9FA] hover:bg-[#E5E7EB] text-[#1A1A1A] border border-[#E5E7EB] flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5 text-[#6B7280]" />
              <span>Print</span>
            </button>

            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-sm shadow-blue-200 transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Household Item</span>
            </button>
          </div>
        </div>

        {/* Dropdown & Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
          <span className="font-semibold text-slate-600 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filters:
          </span>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
          >
            <option value="all">All Categories ({inventoryItems.length})</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>
                {cat} ({inventoryItems.filter(i => i.category === cat).length})
              </option>
            ))}
          </select>

          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
          >
            <option value="all">All Locations ({uniqueLocations.length})</option>
            {uniqueLocations.map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>

          {/* Quick status pills */}
          <div className="flex items-center gap-1 ml-auto">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1 rounded-xl font-medium transition-colors ${
                statusFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              All
            </button>
            <button
              onClick={() => setStatusFilter('low_stock')}
              className={`px-3 py-1 rounded-xl font-medium transition-colors ${
                statusFilter === 'low_stock' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
              }`}
            >
              Low Stock ({lowStockCount})
            </button>
            <button
              onClick={() => setStatusFilter('expiring')}
              className={`px-3 py-1 rounded-xl font-medium transition-colors ${
                statusFilter === 'expiring' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-800 hover:bg-rose-100'
              }`}
            >
              Expiring ({expiringCount})
            </button>
          </div>
        </div>
      </div>

      {/* Inventory Item Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200/80 shadow-sm">
          <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Package className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Household Items Found</h3>
          <p className="text-xs text-slate-500 mt-1">Try adjusting your search query or active filter settings.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('all');
              setSelectedLocation('all');
              setStatusFilter('all');
            }}
            className="mt-4 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => {
            const isLow = item.quantity <= item.minThreshold;
            const expInfo = getExpiryStatus(item.expiryDate);

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl p-4 border transition-all duration-200 hover:shadow-md flex flex-col justify-between ${
                  isLow ? 'border-amber-300 ring-1 ring-amber-300/50' : 'border-slate-200/80'
                }`}
              >
                <div>
                  {/* Category & Status Badges */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700 uppercase tracking-wider">
                      {item.category}
                    </span>

                    {isLow ? (
                      <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-600" /> Low Stock
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded font-semibold text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> In Stock
                      </span>
                    )}
                  </div>

                  {/* Title & Storage Location */}
                  <h4 className="font-bold text-slate-900 text-base leading-snug">{item.name}</h4>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>{item.location}</span>
                  </div>

                  {/* Quantity Controller & Min threshold */}
                  <div className="mt-3 bg-slate-50 p-3 rounded-xl border border-slate-200/60 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase block">Available Qty</span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className={`text-xl font-bold ${isLow ? 'text-amber-700' : 'text-slate-900'}`}>
                          {item.quantity}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">{item.unit}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        Min threshold: {item.minThreshold} {item.unit}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
                      <button
                        onClick={() => handleQuantityAdjust(item, -1)}
                        className="w-7 h-7 rounded-md hover:bg-slate-100 text-slate-700 font-bold flex items-center justify-center transition-colors"
                        title="Decrease 1"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleQuantityAdjust(item, 1)}
                        className="w-7 h-7 rounded-md hover:bg-slate-100 text-slate-700 font-bold flex items-center justify-center transition-colors"
                        title="Increase 1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expiry Badge */}
                  {item.expiryDate && (
                    <div className="mt-2.5 flex items-center gap-1.5 text-xs">
                      <span className={`px-2 py-0.5 rounded text-[11px] border ${expInfo.color}`}>
                        ⏳ {expInfo.label}
                      </span>
                    </div>
                  )}

                  {/* Notes & Barcode */}
                  {item.notes && (
                    <p className="mt-2 text-xs text-slate-600 bg-amber-50/40 p-2 rounded-lg border border-amber-100/60 italic">
                      "{item.notes}"
                    </p>
                  )}
                  {item.barcode && (
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                      <QrCode className="w-3 h-3 text-slate-400" />
                      <span>UPC: {item.barcode}</span>
                    </div>
                  )}
                </div>

                {/* Footer Action Bar */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    onClick={() => onSendToShoppingList(item)}
                    className="flex-1 py-1.5 px-3 rounded-xl text-xs font-semibold bg-amber-50 hover:bg-amber-100 text-amber-900 flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />
                    <span>Add to Restock</span>
                  </button>

                  <button
                    onClick={() => handleOpenEditModal(item)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                    title="Edit Item"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => onDeleteItem(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                    title="Delete Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Inventory Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-500" />
                {editingItem ? 'Edit Household Item' : 'Add New Household Item'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitModal} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Extra Virgin Olive Oil, Dish Soap..."
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as InventoryCategory })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none text-xs"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Storage Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kitchen Pantry Shelf 2"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Current Quantity</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Min Restock Level</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formData.minThreshold}
                    onChange={(e) => setFormData({ ...formData, minThreshold: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Unit Type</label>
                  <input
                    type="text"
                    required
                    placeholder="pcs, bottles, kg..."
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">UPC / Barcode (Optional)</label>
                  <input
                    type="text"
                    placeholder="Barcode string"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notes / Preferences</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Organic preferred, keep away from humidity..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500/20 outline-none text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm shadow-blue-200"
                >
                  {editingItem ? 'Save Updates' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
