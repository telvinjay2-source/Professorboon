/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  HomeLocation, 
  FamilyMember, 
  InventoryItem, 
  ShoppingItem, 
  FamilyNotice, 
  HouseholdChore, 
  FamilyMemberStatus,
  CalendarEvent 
} from './types';
import { 
  initialHomeLocation, 
  initialFamilyMembers, 
  initialInventoryItems, 
  initialShoppingItems, 
  initialFamilyNotices, 
  initialHouseholdChores,
  initialCalendarEvents 
} from './initialData';
import { Navbar, ActiveTab } from './components/Navbar';
import { HomeLocationView } from './components/HomeLocationView';
import { InventoryView } from './components/InventoryView';
import { ShoppingListView } from './components/ShoppingListView';
import { FamilyHubView } from './components/FamilyHubView';
import { CalendarView } from './components/CalendarView';
import { AiAssistantView } from './components/AiAssistantView';
import { InBuiltAiCopilot } from './components/InBuiltAiCopilot';
import { HomelyLogoIcon } from './components/HomelyLogoIcon';
import { RotateCcw } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // LocalStorage State Initialization
  const [homeLocation, setHomeLocation] = useState<HomeLocation>(() => {
    const saved = localStorage.getItem('homehub_location');
    return saved ? JSON.parse(saved) : initialHomeLocation;
  });

  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>(() => {
    const saved = localStorage.getItem('homehub_family');
    return saved ? JSON.parse(saved) : initialFamilyMembers;
  });

  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(() => {
    const saved = localStorage.getItem('homehub_inventory');
    return saved ? JSON.parse(saved) : initialInventoryItems;
  });

  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>(() => {
    const saved = localStorage.getItem('homehub_shopping');
    return saved ? JSON.parse(saved) : initialShoppingItems;
  });

  const [notices, setNotices] = useState<FamilyNotice[]>(() => {
    const saved = localStorage.getItem('homehub_notices');
    return saved ? JSON.parse(saved) : initialFamilyNotices;
  });

  const [chores, setChores] = useState<HouseholdChore[]>(() => {
    const saved = localStorage.getItem('homehub_chores');
    return saved ? JSON.parse(saved) : initialHouseholdChores;
  });

  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('homehub_events');
    return saved ? JSON.parse(saved) : initialCalendarEvents;
  });

  // Save changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('homehub_location', JSON.stringify(homeLocation));
  }, [homeLocation]);

  useEffect(() => {
    localStorage.setItem('homehub_family', JSON.stringify(familyMembers));
  }, [familyMembers]);

  useEffect(() => {
    localStorage.setItem('homehub_inventory', JSON.stringify(inventoryItems));
  }, [inventoryItems]);

  useEffect(() => {
    localStorage.setItem('homehub_shopping', JSON.stringify(shoppingItems));
  }, [shoppingItems]);

  useEffect(() => {
    localStorage.setItem('homehub_notices', JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    localStorage.setItem('homehub_chores', JSON.stringify(chores));
  }, [chores]);

  useEffect(() => {
    localStorage.setItem('homehub_events', JSON.stringify(events));
  }, [events]);

  // Inventory Handlers
  const handleAddInventoryItem = (newItemData: Omit<InventoryItem, 'id' | 'updatedAt'>) => {
    const newItem: InventoryItem = {
      ...newItemData,
      id: `inv-${Date.now()}`,
      updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    };
    setInventoryItems(prev => [newItem, ...prev]);

    // If initial quantity is low, also add to restock list
    if (newItem.quantity <= newItem.minThreshold) {
      handleSendToShoppingList(newItem);
    }
  };

  const handleUpdateInventoryItem = (updatedItem: InventoryItem) => {
    setInventoryItems(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
  };

  const handleDeleteInventoryItem = (id: string) => {
    setInventoryItems(prev => prev.filter(item => item.id !== id));
  };

  const handleSendToShoppingList = (item: InventoryItem) => {
    const existing = shoppingItems.find(s => s.inventoryItemId === item.id || s.name.toLowerCase() === item.name.toLowerCase());
    if (existing) {
      // Uncheck if completed and increase quantity
      setShoppingItems(prev => prev.map(s => s.id === existing.id ? {
        ...s,
        isCompleted: false,
        quantity: s.quantity + 1,
      } : s));
    } else {
      const newShopItem: ShoppingItem = {
        id: `shop-${Date.now()}`,
        inventoryItemId: item.id,
        name: item.name,
        category: item.category,
        quantity: Math.max(1, Math.ceil(item.minThreshold - item.quantity + 1)),
        unit: item.unit,
        isCompleted: false,
        addedBy: 'System (Low Stock)',
        notes: `Restock needed for ${item.location}`,
      };
      setShoppingItems(prev => [newShopItem, ...prev]);
    }
  };

  // Shopping Handlers
  const handleToggleShoppingItem = (id: string) => {
    setShoppingItems(prev => prev.map(i => i.id === id ? { ...i, isCompleted: !i.isCompleted } : i));
  };

  const handleAddShoppingItem = (itemData: Omit<ShoppingItem, 'id' | 'isCompleted'>) => {
    const newItem: ShoppingItem = {
      ...itemData,
      id: `shop-${Date.now()}`,
      isCompleted: false,
    };
    setShoppingItems(prev => [newItem, ...prev]);
  };

  const handleDeleteShoppingItem = (id: string) => {
    setShoppingItems(prev => prev.filter(i => i.id !== id));
  };

  const handleClearCompletedShopping = () => {
    setShoppingItems(prev => prev.filter(i => !i.isCompleted));
  };

  const handleRestockCompletedItems = () => {
    const completed = shoppingItems.filter(i => i.isCompleted);
    if (completed.length === 0) return;

    // Restock corresponding inventory items
    setInventoryItems(prev => prev.map(invItem => {
      const shopItem = completed.find(s => s.inventoryItemId === invItem.id || s.name.toLowerCase() === invItem.name.toLowerCase());
      if (shopItem) {
        return {
          ...invItem,
          quantity: Math.max(invItem.quantity + shopItem.quantity, invItem.minThreshold + 1),
          updatedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        };
      }
      return invItem;
    }));

    // Remove completed from shopping list
    handleClearCompletedShopping();
  };

  // Family Member Handlers
  const handleUpdateMemberStatus = (memberId: string, status: FamilyMemberStatus, statusMessage: string) => {
    setFamilyMembers(prev => prev.map(m => m.id === memberId ? {
      ...m,
      status,
      statusMessage: statusMessage || m.statusMessage,
      lastCheckIn: 'Just now',
    } : m));
  };

  // Notice Handlers
  const handleAddNotice = (noticeData: Omit<FamilyNotice, 'id' | 'createdAt'>) => {
    const newNotice: FamilyNotice = {
      ...noticeData,
      id: `notice-${Date.now()}`,
      createdAt: 'Just now',
    };
    setNotices(prev => [newNotice, ...prev]);
  };

  const handleDeleteNotice = (id: string) => {
    setNotices(prev => prev.filter(n => n.id !== id));
  };

  // Chore Handlers
  const handleToggleChore = (id: string) => {
    setChores(prev => prev.map(c => c.id === id ? {
      ...c,
      isCompleted: !c.isCompleted,
      completedAt: !c.isCompleted ? 'Just now' : undefined,
    } : c));
  };

  const handleAddChore = (choreData: Omit<HouseholdChore, 'id' | 'isCompleted'>) => {
    const newChore: HouseholdChore = {
      ...choreData,
      id: `chore-${Date.now()}`,
      isCompleted: false,
    };
    setChores(prev => [newChore, ...prev]);
  };

  const handleDeleteChore = (id: string) => {
    setChores(prev => prev.filter(c => c.id !== id));
  };

  // Calendar Event Handlers
  const handleAddEvent = (eventData: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
      ...eventData,
      id: `evt-${Date.now()}`,
    };
    setEvents(prev => [newEvent, ...prev]);
  };

  const handleUpdateEvent = (updatedEvent: CalendarEvent) => {
    setEvents(prev => prev.map(e => e.id === updatedEvent.id ? updatedEvent : e));
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  const handleResetDemoData = () => {
    if (window.confirm("Reset all home data, family members, digital inventories, and calendar events to factory defaults?")) {
      setHomeLocation(initialHomeLocation);
      setFamilyMembers(initialFamilyMembers);
      setInventoryItems(initialInventoryItems);
      setShoppingItems(initialShoppingItems);
      setNotices(initialFamilyNotices);
      setChores(initialHouseholdChores);
      setEvents(initialCalendarEvents);
      localStorage.clear();
    }
  };

  const lowStockCount = inventoryItems.filter(i => i.quantity <= i.minThreshold).length;
  const pendingShoppingCount = shoppingItems.filter(s => !s.isCompleted).length;

  return (
    <div className="min-h-screen bg-[#F8F9FA] font-sans text-[#1A1A1A] flex flex-col antialiased">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        homeName={homeLocation.homeName}
        lowStockCount={lowStockCount}
        pendingShoppingCount={pendingShoppingCount}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'home' && (
          <HomeLocationView
            homeLocation={homeLocation}
            familyMembers={familyMembers}
            onUpdateHomeLocation={setHomeLocation}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryView
            inventoryItems={inventoryItems}
            onAddItem={handleAddInventoryItem}
            onUpdateItem={handleUpdateInventoryItem}
            onDeleteItem={handleDeleteInventoryItem}
            onSendToShoppingList={handleSendToShoppingList}
          />
        )}

        {activeTab === 'shopping' && (
          <ShoppingListView
            shoppingItems={shoppingItems}
            onToggleComplete={handleToggleShoppingItem}
            onAddShoppingItem={handleAddShoppingItem}
            onDeleteShoppingItem={handleDeleteShoppingItem}
            onClearCompleted={handleClearCompletedShopping}
            onRestockCompletedItems={handleRestockCompletedItems}
          />
        )}

        {activeTab === 'family' && (
          <FamilyHubView
            familyMembers={familyMembers}
            notices={notices}
            chores={chores}
            onUpdateMemberStatus={handleUpdateMemberStatus}
            onAddNotice={handleAddNotice}
            onDeleteNotice={handleDeleteNotice}
            onToggleChore={handleToggleChore}
            onAddChore={handleAddChore}
            onDeleteChore={handleDeleteChore}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            events={events}
            familyMembers={familyMembers}
            onAddEvent={handleAddEvent}
            onUpdateEvent={handleUpdateEvent}
            onDeleteEvent={handleDeleteEvent}
          />
        )}

        {activeTab === 'ai' && (
          <AiAssistantView
            inventoryItems={inventoryItems}
            familyMembers={familyMembers}
            shoppingItems={shoppingItems}
            chores={chores}
            events={events}
            onAddShoppingItem={handleAddShoppingItem}
            onAddChore={handleAddChore}
            onAddEvent={handleAddEvent}
          />
        )}
      </main>

      {/* Persistent In-Built AI Copilot Widget */}
      <InBuiltAiCopilot
        activeTab={activeTab}
        homeLocation={homeLocation}
        inventoryItems={inventoryItems}
        familyMembers={familyMembers}
        shoppingItems={shoppingItems}
        chores={chores}
        events={events}
        onAddShoppingItem={handleAddShoppingItem}
        onAddChore={handleAddChore}
        onAddEvent={handleAddEvent}
        onNavigateToTab={setActiveTab}
      />

      <footer className="border-t border-[#E5E7EB] bg-white py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B7280]">
          <div className="flex items-center gap-2">
            <HomelyLogoIcon className="w-5 h-5 shrink-0 rounded-md" />
            <span>
              <span className="font-semibold text-[#1A1A1A]">{homeLocation.homeName}</span> · Shared Family & Household Inventory Hub
            </span>
          </div>

          <button
            onClick={handleResetDemoData}
            className="flex items-center gap-1.5 text-[#9CA3AF] hover:text-[#1A1A1A] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo State</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
