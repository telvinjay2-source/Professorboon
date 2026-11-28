import React from 'react';
import { 
  Package, 
  ShoppingCart, 
  Users, 
  Sparkles, 
  MapPin,
  Calendar
} from 'lucide-react';
import { HomelyLogoIcon } from './HomelyLogoIcon';

export type ActiveTab = 'home' | 'inventory' | 'shopping' | 'family' | 'calendar' | 'ai';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  homeName: string;
  lowStockCount: number;
  pendingShoppingCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  homeName,
  lowStockCount,
  pendingShoppingCount,
}) => {
  return (
    <header className="sticky top-0 z-[500] bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & House Title */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('home')}>
            <HomelyLogoIcon className="w-10 h-10 shrink-0 rounded-xl shadow-sm shadow-blue-200/70 transition-transform duration-200 group-hover:scale-105" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-[#1A1A1A] text-base leading-none tracking-tight">
                  {homeName || 'Oakwood Residence'}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-600 border border-blue-100 uppercase tracking-widest">
                  Homely
                </span>
              </div>
              <p className="text-[11px] text-[#6B7280] font-normal mt-0.5">
                Digital Residence & Shared Household Hub
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden md:flex items-center gap-1 bg-[#F8F9FA] p-1.5 rounded-2xl border border-[#E5E7EB]">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all ${
                activeTab === 'home'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1A1A1A] hover:bg-white/60'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Residence</span>
            </button>

            <button
              onClick={() => setActiveTab('inventory')}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all relative ${
                activeTab === 'inventory'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1A1A1A] hover:bg-white/60'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Inventory</span>
              {lowStockCount > 0 && (
                <span className={`px-1.5 py-0.2 text-[10px] font-bold rounded-full ${
                  activeTab === 'inventory' ? 'bg-white text-blue-600' : 'bg-red-500 text-white'
                }`}>
                  {lowStockCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('shopping')}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all relative ${
                activeTab === 'shopping'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1A1A1A] hover:bg-white/60'
              }`}
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Restock List</span>
              {pendingShoppingCount > 0 && (
                <span className={`px-1.5 py-0.2 text-[10px] font-bold rounded-full ${
                  activeTab === 'shopping' ? 'bg-white text-blue-600' : 'bg-emerald-600 text-white'
                }`}>
                  {pendingShoppingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('family')}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all ${
                activeTab === 'family'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1A1A1A] hover:bg-white/60'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Family Hub</span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all ${
                activeTab === 'calendar'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-[#6B7280] hover:text-[#1A1A1A] hover:bg-white/60'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all relative ${
                activeTab === 'ai'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-200'
                  : 'bg-blue-50/80 text-blue-700 hover:bg-blue-100/80 border border-blue-200/60'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              <span>In-Built AI</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </button>
          </nav>
        </div>

        {/* Mobile Navigation Row */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-[#E5E7EB] text-[11px] font-medium">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'home' ? 'text-blue-600 font-bold' : 'text-[#6B7280]'}`}
          >
            <MapPin className="w-4 h-4" />
            <span>Residence</span>
          </button>

          <button
            onClick={() => setActiveTab('inventory')}
            className={`flex flex-col items-center gap-1 relative ${activeTab === 'inventory' ? 'text-blue-600 font-bold' : 'text-[#6B7280]'}`}
          >
            <Package className="w-4 h-4" />
            <span>Inventory</span>
            {lowStockCount > 0 && (
              <span className="absolute -top-1 right-1 w-2 h-2 rounded-full bg-red-500"></span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('shopping')}
            className={`flex flex-col items-center gap-1 relative ${activeTab === 'shopping' ? 'text-blue-600 font-bold' : 'text-[#6B7280]'}`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Restock</span>
          </button>

          <button
            onClick={() => setActiveTab('family')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'family' ? 'text-blue-600 font-bold' : 'text-[#6B7280]'}`}
          >
            <Users className="w-4 h-4" />
            <span>Family</span>
          </button>

          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex flex-col items-center gap-1 ${activeTab === 'calendar' ? 'text-blue-600 font-bold' : 'text-[#6B7280]'}`}
          >
            <Calendar className="w-4 h-4" />
            <span>Calendar</span>
          </button>

          <button
            onClick={() => setActiveTab('ai')}
            className={`flex flex-col items-center gap-1 relative ${activeTab === 'ai' ? 'text-blue-600 font-bold' : 'text-blue-700 font-medium'}`}
          >
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            <span>In-Built AI</span>
            <span className="absolute -top-0.5 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
          </button>
        </div>
      </div>
    </header>
  );
};
