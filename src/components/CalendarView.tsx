import React, { useState, useMemo } from 'react';
import { CalendarEvent, FamilyMember, EventCategory, RecurrenceType, ReminderOption } from '../types';
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  MapPin, 
  Bell, 
  BellRing,
  Repeat, 
  User, 
  Users,
  Edit3, 
  Trash2, 
  X, 
  Check, 
  Filter,
  Search,
  Eye,
  CalendarDays,
  ListFilter,
  CheckCircle2,
  Share2,
  Download,
  AlertCircle,
  Sparkles,
  Info,
  Loader2,
  Wand2
} from 'lucide-react';

interface CalendarViewProps {
  events: CalendarEvent[];
  familyMembers: FamilyMember[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onUpdateEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: string) => void;
}

type ViewMode = 'month' | 'week' | 'day' | 'agenda';

export const CalendarView: React.FC<CalendarViewProps> = ({
  events,
  familyMembers,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
}) => {
  // Find a good default date based on existing events or today
  const defaultDate = useMemo(() => {
    // Check if there are events in November 2026 or current year
    const novEvents = events.find(e => e.startDate.startsWith('2026-11'));
    if (novEvents) return new Date(2026, 10, 3); // Nov 3, 2026
    const augEvents = events.find(e => e.startDate.startsWith('2026-08'));
    if (augEvents) return new Date(2026, 7, 1); // Aug 1, 2026
    return new Date();
  }, [events]);

  const [currentDate, setCurrentDate] = useState<Date>(defaultDate);
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'All'>('All');
  const [activeViewerId, setActiveViewerId] = useState<string>('all'); // 'all' or specific familyMember.id
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modals & Panels
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [viewingDetailEvent, setViewingDetailEvent] = useState<CalendarEvent | null>(null);
  const [reminderToast, setReminderToast] = useState<string | null>(null);
  const [showRemindersBanner, setShowRemindersBanner] = useState(true);

  // Gemini AI Smart Schedule State
  const [isAiScheduleModalOpen, setIsAiScheduleModalOpen] = useState(false);
  const [aiSchedulePrompt, setAiSchedulePrompt] = useState('');
  const [aiScheduleLoading, setAiScheduleLoading] = useState(false);
  const [aiScheduleError, setAiScheduleError] = useState<string | null>(null);
  const [aiParsedEvents, setAiParsedEvents] = useState<any[]>([]);
  const [aiScheduleSummary, setAiScheduleSummary] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    startDate: string;
    endDate: string;
    startTime: string;
    endTime: string;
    isAllDay: boolean;
    category: EventCategory;
    assignedMemberId: string;
    assignedMemberName: string;
    invitedMemberIds: string[];
    createdById: string;
    createdByName: string;
    location: string;
    recurrence: RecurrenceType;
    reminder: ReminderOption;
  }>({
    title: '',
    description: '',
    startDate: '2026-11-03',
    endDate: '2026-11-03',
    startTime: '10:00',
    endTime: '11:00',
    isAllDay: false,
    category: 'Family',
    assignedMemberId: familyMembers[0]?.id || '',
    assignedMemberName: familyMembers[0]?.name || 'Eleanor Vance',
    invitedMemberIds: familyMembers.map(m => m.id),
    createdById: familyMembers[0]?.id || '',
    createdByName: familyMembers[0]?.name || 'Eleanor Vance',
    location: '',
    recurrence: 'none',
    reminder: '1_hour',
  });

  // Calendar Date Math
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(year, month - 1, 1));
    } else if (viewMode === 'week') {
      const d = new Date(currentDate);
      d.setDate(d.getDate() - 7);
      setCurrentDate(d);
    } else {
      const d = new Date(currentDate);
      d.setDate(d.getDate() - 1);
      setCurrentDate(d);
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(new Date(year, month + 1, 1));
    } else if (viewMode === 'week') {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + 7);
      setCurrentDate(d);
    } else {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + 1);
      setCurrentDate(d);
    }
  };

  const handleToday = () => {
    setCurrentDate(defaultDate);
    const m = (defaultDate.getMonth() + 1).toString().padStart(2, '0');
    const d = defaultDate.getDate().toString().padStart(2, '0');
    setSelectedDateStr(`${defaultDate.getFullYear()}-${m}-${d}`);
  };

  // Month Days calculation
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const paddingDays = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  // Formatting date string YYYY-MM-DD
  const formatDateStr = (d: number, mIdx = month, y = year) => {
    const m = (mIdx + 1).toString().padStart(2, '0');
    const day = d.toString().padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const dateToYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, '0');
    const day = d.getDate().toString().padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  // Check if an event matches the active viewer (connected family member access)
  const isEventVisibleToActiveViewer = (evt: CalendarEvent, viewerId: string) => {
    if (viewerId === 'all') return true;
    // Check if the viewer is the creator
    if (evt.createdById === viewerId) return true;
    // Check if the viewer is assigned lead
    if (evt.assignedMemberId === viewerId) return true;
    // Check if the viewer is in the invited list
    if (evt.invitedMemberIds && evt.invitedMemberIds.includes(viewerId)) return true;
    // Fallback: If no invitees specified, household events are visible to all
    if (!evt.invitedMemberIds || evt.invitedMemberIds.length === 0) return true;
    return false;
  };

  // Filter events based on activeViewerId, selectedCategory, and searchQuery
  const filteredEvents = useMemo(() => {
    return events.filter(evt => {
      const matchesViewer = isEventVisibleToActiveViewer(evt, activeViewerId);
      const matchesCategory = selectedCategory === 'All' || evt.category === selectedCategory;
      const matchesSearch = searchQuery === '' || 
        evt.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (evt.location && evt.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (evt.description && evt.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (evt.assignedMemberName && evt.assignedMemberName.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesDate = !selectedDateStr || evt.startDate === selectedDateStr || evt.endDate === selectedDateStr;

      return matchesViewer && matchesCategory && matchesSearch && matchesDate;
    });
  }, [events, activeViewerId, selectedCategory, searchQuery, selectedDateStr]);

  // Upcoming events with active reminders
  const eventsWithReminders = useMemo(() => {
    return events
      .filter(e => e.reminder && e.reminder !== 'none')
      .slice(0, 4);
  }, [events]);

  // Open modal for creating new event
  const handleOpenAddModal = (dateStr?: string) => {
    setEditingEvent(null);
    const targetDate = dateStr || dateToYMD(currentDate);
    setFormData({
      title: '',
      description: '',
      startDate: targetDate,
      endDate: targetDate,
      startTime: '10:00',
      endTime: '11:00',
      isAllDay: false,
      category: 'Family',
      assignedMemberId: activeViewerId !== 'all' ? activeViewerId : (familyMembers[0]?.id || ''),
      assignedMemberName: (activeViewerId !== 'all' 
        ? familyMembers.find(m => m.id === activeViewerId)?.name 
        : familyMembers[0]?.name) || 'Eleanor Vance',
      invitedMemberIds: familyMembers.map(m => m.id), // By default invite all family members
      createdById: activeViewerId !== 'all' ? activeViewerId : (familyMembers[0]?.id || ''),
      createdByName: (activeViewerId !== 'all' 
        ? familyMembers.find(m => m.id === activeViewerId)?.name 
        : familyMembers[0]?.name) || 'Eleanor Vance',
      location: '',
      recurrence: 'none',
      reminder: '1_hour',
    });
    setIsFormModalOpen(true);
  };

  // Open modal for editing event
  const handleOpenEditModal = (event: CalendarEvent) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description || '',
      startDate: event.startDate,
      endDate: event.endDate || event.startDate,
      startTime: event.startTime || '09:00',
      endTime: event.endTime || '10:00',
      isAllDay: event.isAllDay,
      category: event.category,
      assignedMemberId: event.assignedMemberId || familyMembers[0]?.id || '',
      assignedMemberName: event.assignedMemberName || familyMembers[0]?.name || 'Eleanor Vance',
      invitedMemberIds: event.invitedMemberIds && event.invitedMemberIds.length > 0 
        ? event.invitedMemberIds 
        : (event.assignedMemberId ? [event.assignedMemberId] : familyMembers.map(m => m.id)),
      createdById: event.createdById,
      createdByName: event.createdByName,
      location: event.location || '',
      recurrence: event.recurrence,
      reminder: event.reminder,
    });
    setIsFormModalOpen(true);
    if (viewingDetailEvent) {
      setViewingDetailEvent(null);
    }
  };

  // Toggle inviting a member in the form
  const handleToggleInviteMember = (memberId: string) => {
    setFormData(prev => {
      const exists = prev.invitedMemberIds.includes(memberId);
      const nextInvited = exists
        ? prev.invitedMemberIds.filter(id => id !== memberId)
        : [...prev.invitedMemberIds, memberId];
      return { ...prev, invitedMemberIds: nextInvited };
    });
  };

  // Select all or clear all invitees
  const handleToggleSelectAllInvitees = () => {
    if (formData.invitedMemberIds.length === familyMembers.length) {
      // Clear to just assigned member
      setFormData(prev => ({
        ...prev,
        invitedMemberIds: prev.assignedMemberId ? [prev.assignedMemberId] : [],
      }));
    } else {
      // Invite all
      setFormData(prev => ({
        ...prev,
        invitedMemberIds: familyMembers.map(m => m.id),
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const assignedMember = familyMembers.find(m => m.id === formData.assignedMemberId);
    const creatorMember = familyMembers.find(m => m.id === formData.createdById);

    // Ensure assigned member is included in invitedMemberIds
    const finalInvited = Array.from(new Set([
      ...formData.invitedMemberIds,
      ...(formData.assignedMemberId ? [formData.assignedMemberId] : [])
    ]));

    const payload = {
      ...formData,
      invitedMemberIds: finalInvited,
      assignedMemberName: assignedMember ? assignedMember.name : formData.assignedMemberName,
      createdByName: creatorMember ? creatorMember.name : formData.createdByName,
    };

    if (editingEvent) {
      onUpdateEvent({
        ...payload,
        id: editingEvent.id,
      });
      setReminderToast(`Updated event "${payload.title}" and notified ${finalInvited.length} family member${finalInvited.length !== 1 ? 's' : ''}`);
    } else {
      onAddEvent(payload);
      setReminderToast(`Added "${payload.title}" to family calendar. ${finalInvited.length} member${finalInvited.length !== 1 ? 's' : ''} invited.`);
    }

    setIsFormModalOpen(false);
    setTimeout(() => setReminderToast(null), 4000);
  };

  const handleDelete = (id: string, title?: string) => {
    if (window.confirm(`Are you sure you want to delete "${title || 'this event'}" from the shared family calendar?`)) {
      onDeleteEvent(id);
      if (viewingDetailEvent?.id === id) {
        setViewingDetailEvent(null);
      }
      setReminderToast(`Event removed from family calendar.`);
      setTimeout(() => setReminderToast(null), 3000);
    }
  };

  // Gemini AI Smart Schedule Handlers
  const handleAiSmartSchedule = async (customPrompt?: string) => {
    const q = customPrompt || aiSchedulePrompt;
    if (!q.trim() || aiScheduleLoading) return;
    setAiScheduleLoading(true);
    setAiScheduleError(null);
    setAiParsedEvents([]);
    setAiScheduleSummary(null);

    try {
      const res = await fetch('/api/gemini/smart-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: q,
          referenceDate: dateToYMD(currentDate),
          familyMembers: familyMembers,
          existingEvents: events,
        }),
      });

      const data = await res.json();
      if (data.success && data.events && data.events.length > 0) {
        setAiParsedEvents(data.events);
        setAiScheduleSummary(data.summary || 'Event details extracted successfully.');
      } else {
        setAiScheduleError(data.error || 'Could not parse schedule request. Please try rephrasing.');
      }
    } catch (err: any) {
      setAiScheduleError('Network error connecting to Gemini schedule service.');
    } finally {
      setAiScheduleLoading(false);
    }
  };

  const handleConfirmAiEvent = (aiEvt: any) => {
    // Resolve assigned member
    const assignedMember = familyMembers.find(m => m.name.toLowerCase() === (aiEvt.assignedMemberName || '').toLowerCase()) || familyMembers[0];
    
    // Resolve invited members
    let invitedIds: string[] = [];
    if (Array.isArray(aiEvt.invitedMemberNames) && aiEvt.invitedMemberNames.length > 0) {
      invitedIds = familyMembers
        .filter(m => aiEvt.invitedMemberNames.some((n: string) => m.name.toLowerCase().includes(n.toLowerCase())))
        .map(m => m.id);
    }
    if (invitedIds.length === 0) {
      invitedIds = familyMembers.map(m => m.id);
    }

    const newEventData: Omit<CalendarEvent, 'id'> = {
      title: aiEvt.title || 'Family Event',
      description: aiEvt.description || 'Scheduled via Gemini 3.8 Flash AI',
      startDate: aiEvt.startDate || dateToYMD(currentDate),
      endDate: aiEvt.endDate || aiEvt.startDate || dateToYMD(currentDate),
      startTime: aiEvt.startTime || '10:00',
      endTime: aiEvt.endTime || '11:00',
      isAllDay: Boolean(aiEvt.isAllDay),
      category: (aiEvt.category as EventCategory) || 'Family',
      assignedMemberId: assignedMember?.id || familyMembers[0]?.id || '',
      assignedMemberName: assignedMember?.name || familyMembers[0]?.name || 'Eleanor Vance',
      invitedMemberIds: invitedIds,
      createdById: familyMembers[0]?.id || '',
      createdByName: 'Gemini AI Assistant',
      location: aiEvt.location || 'Home',
      recurrence: (aiEvt.recurrence as RecurrenceType) || 'none',
      reminder: (aiEvt.reminder as ReminderOption) || '1_hour',
    };

    onAddEvent(newEventData);
    setReminderToast(`Scheduled "${newEventData.title}" on ${newEventData.startDate}!`);
    setTimeout(() => setReminderToast(null), 4000);
    setAiParsedEvents(prev => prev.filter(e => e !== aiEvt));
    if (aiParsedEvents.length <= 1) {
      setIsAiScheduleModalOpen(false);
      setAiSchedulePrompt('');
    }
  };

  // Simulate downloading an .ics file or sharing calendar
  const handleExportIcs = (event?: CalendarEvent) => {
    const title = event ? event.title : 'Family_Calendar';
    const icsContent = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Homely//Shared Family Calendar//EN\nBEGIN:VEVENT\nSUMMARY:${event?.title || 'Shared Household Events'}\nDESCRIPTION:${event?.description || 'Exported from Homely'}\nLOCATION:${event?.location || 'Home'}\nSTATUS:CONFIRMED\nEND:VEVENT\nEND:VCALENDAR`;
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${title.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setReminderToast(`Calendar file (${title}.ics) exported successfully.`);
    setTimeout(() => setReminderToast(null), 3000);
  };

  const getCategoryBadgeClass = (category: EventCategory) => {
    switch (category) {
      case 'Appointment':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Birthday':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Chore':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'School':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Family':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Health':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'Work':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getCategoryDotClass = (category: EventCategory) => {
    switch (category) {
      case 'Appointment': return 'bg-blue-600';
      case 'Birthday': return 'bg-amber-500';
      case 'Chore': return 'bg-emerald-600';
      case 'School': return 'bg-purple-600';
      case 'Family': return 'bg-rose-500';
      case 'Health': return 'bg-teal-600';
      case 'Work': return 'bg-indigo-600';
      default: return 'bg-slate-500';
    }
  };

  const formatReminderLabel = (rem: ReminderOption) => {
    switch (rem) {
      case '15_min': return '15 mins before';
      case '30_min': return '30 mins before';
      case '1_hour': return '1 hour before';
      case '2_hours': return '2 hours before';
      case '1_day': return '1 day before';
      case '1_week': return '1 week before';
      default: return 'No reminder';
    }
  };

  const formatRecurrenceLabel = (rec: RecurrenceType) => {
    switch (rec) {
      case 'daily': return 'Repeats Daily';
      case 'weekly': return 'Repeats Weekly';
      case 'monthly': return 'Repeats Monthly';
      case 'yearly': return 'Repeats Yearly';
      default: return null;
    }
  };

  // Helper to find member by ID
  const getMemberById = (id?: string) => {
    return familyMembers.find(m => m.id === id);
  };

  // Week View calculation
  const getDaysOfWeek = (referenceDate: Date) => {
    const curr = new Date(referenceDate);
    const firstDay = curr.getDate() - curr.getDay(); // First day is the day of the month - the day of the week
    const weekDays: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const nextDay = new Date(curr.getFullYear(), curr.getMonth(), firstDay + i);
      weekDays.push(nextDay);
    }
    return weekDays;
  };

  const weekDays = useMemo(() => getDaysOfWeek(currentDate), [currentDate]);

  // Active viewer name
  const activeViewer = familyMembers.find(m => m.id === activeViewerId);

  return (
    <div className="space-y-6">
      {/* Toast Notification Alert */}
      {reminderToast && (
        <div className="fixed top-5 right-5 z-[1100] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-3 border border-slate-700 animate-in fade-in slide-in-from-top-2 duration-200">
          <BellRing className="w-5 h-5 text-amber-400 shrink-0 animate-bounce" />
          <span className="text-xs font-medium">{reminderToast}</span>
          <button 
            onClick={() => setReminderToast(null)} 
            className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Header with Title & Action Controls */}
      <div className="bg-white rounded-3xl p-6 border border-[#F3F4F6] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="text-xs uppercase tracking-widest font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Shared Family Calendar
            </span>
            <span className="text-xs text-[#6B7280] font-medium">
              {events.length} Total Events • Real-time Household Sync
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-light text-[#1A1A1A] tracking-tight flex items-center gap-2.5">
            <CalendarIcon className="w-8 h-8 text-blue-600 shrink-0" />
            <span>Family Schedule & Events</span>
          </h1>
          <p className="text-[#6B7280] text-xs sm:text-sm mt-1 font-normal">
            Coordinate appointments, celebrations, school schedules, and chores across all connected family members.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          <button
            onClick={() => {
              setIsAiScheduleModalOpen(true);
              setAiParsedEvents([]);
              setAiScheduleError(null);
            }}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white flex items-center gap-1.5 shadow-sm shadow-indigo-200 transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-200 animate-pulse" />
            <span>Gemini AI Schedule</span>
          </button>

          <button
            onClick={() => handleExportIcs()}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-[#F8F9FA] hover:bg-[#E5E7EB] text-[#4B5563] flex items-center gap-1.5 border border-[#E5E7EB] transition-colors"
            title="Export calendar to iCal / Google Calendar"
          >
            <Download className="w-3.5 h-3.5 text-[#6B7280]" />
            <span className="hidden sm:inline">Export .ics</span>
          </button>

          <button
            onClick={() => handleOpenAddModal()}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-sm shadow-blue-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Event</span>
          </button>
        </div>
      </div>

      {/* Connected Family Member Persona Bar: Real-time Family Access */}
      <div className="bg-gradient-to-r from-blue-50/70 via-indigo-50/40 to-white rounded-2xl p-4 border border-blue-100 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              <Eye className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-[#1A1A1A]">Connected Family Members</span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                  All Synced
                </span>
              </div>
              <p className="text-[11px] text-[#6B7280]">
                Filter perspective by connected family member to inspect invitations and individual schedules:
              </p>
            </div>
          </div>

          {/* Member Switcher Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setActiveViewerId('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                activeViewerId === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-[#4B5563] hover:bg-blue-50/80 border border-blue-100'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>All Household ({events.length})</span>
            </button>

            {familyMembers.map((member) => {
              const isSelected = activeViewerId === member.id;
              const memberEventCount = events.filter(e => isEventVisibleToActiveViewer(e, member.id)).length;
              return (
                <button
                  key={member.id}
                  onClick={() => setActiveViewerId(member.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-blue-600 text-white font-semibold shadow-xs'
                      : 'bg-white text-[#4B5563] hover:bg-blue-50/80 border border-blue-100'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${member.avatarColor} shrink-0 ring-1 ring-white`}></span>
                  <span>{member.name.split(' ')[0]}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {memberEventCount}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {activeViewer && (
          <div className="mt-2.5 pt-2.5 border-t border-blue-100/80 flex items-center justify-between text-xs text-blue-900">
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${activeViewer.avatarColor}`}></span>
              <span>Showing events for <strong>{activeViewer.name}</strong> ({activeViewer.relation}) — includes organized events, personal assignments, and family invitations.</span>
            </span>
            <button
              onClick={() => setActiveViewerId('all')}
              className="text-[11px] text-blue-700 underline font-medium hover:text-blue-900 ml-2"
            >
              Switch back to all household
            </button>
          </div>
        )}
      </div>

      {/* Reminders & Alerts Notification Banner */}
      {showRemindersBanner && eventsWithReminders.length > 0 && (
        <div className="bg-amber-50/90 border border-amber-200/80 rounded-2xl p-4 shadow-xs relative">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0 mt-0.5">
                <BellRing className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="text-xs font-bold text-amber-950 uppercase tracking-wide">
                    Upcoming Family Reminders & Alerts
                  </h4>
                  <span className="text-[10px] bg-amber-200 text-amber-900 font-semibold px-2 py-0.5 rounded-full">
                    {eventsWithReminders.length} Active Reminders
                  </span>
                </div>
                <p className="text-xs text-amber-900 font-normal">
                  Reminders notify invited family members prior to events:
                </p>

                {/* Reminder Chips */}
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  {eventsWithReminders.map(evt => (
                    <div 
                      key={evt.id}
                      onClick={() => setViewingDetailEvent(evt)}
                      className="cursor-pointer bg-white/90 hover:bg-white text-xs px-3 py-1.5 rounded-xl border border-amber-200 text-[#1A1A1A] flex items-center gap-2 shadow-2xs transition-all"
                    >
                      <span className={`w-2 h-2 rounded-full ${getCategoryDotClass(evt.category)}`}></span>
                      <span className="font-semibold">{evt.title}</span>
                      <span className="text-[10px] text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded-md flex items-center gap-1 font-medium">
                        <Clock className="w-3 h-3" />
                        {evt.startDate} • {formatReminderLabel(evt.reminder)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowRemindersBanner(false)}
              className="text-amber-700 hover:text-amber-900 p-1 rounded-lg hover:bg-amber-100 transition-colors"
              title="Dismiss reminder banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Navigation, View Switcher & Filters */}
      <div className="bg-white rounded-2xl p-4 border border-[#F3F4F6] shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* View Mode Switcher + Month/Day Nav */}
        <div className="flex items-center gap-2 flex-wrap justify-between sm:justify-start">
          {/* View Mode Buttons */}
          <div className="bg-[#F8F9FA] p-1 rounded-xl border border-[#E5E7EB] flex items-center gap-1">
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'month' ? 'bg-white text-blue-600 shadow-xs' : 'text-[#6B7280] hover:text-[#1A1A1A]'
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'week' ? 'bg-white text-blue-600 shadow-xs' : 'text-[#6B7280] hover:text-[#1A1A1A]'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('day')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'day' ? 'bg-white text-blue-600 shadow-xs' : 'text-[#6B7280] hover:text-[#1A1A1A]'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode('agenda')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'agenda' ? 'bg-white text-blue-600 shadow-xs' : 'text-[#6B7280] hover:text-[#1A1A1A]'
              }`}
            >
              Agenda
            </button>
          </div>

          {/* Date Navigator */}
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="p-1.5 rounded-xl text-[#6B7280] hover:text-[#1A1A1A] hover:bg-[#F8F9FA] border border-[#E5E7EB] transition-colors"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-2.5 py-1.5 rounded-xl text-xs font-medium bg-[#F8F9FA] hover:bg-[#E5E7EB] text-[#1A1A1A] border border-[#E5E7EB] transition-colors"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              className="p-1.5 rounded-xl text-[#6B7280] hover:text-[#1A1A1A] hover:bg-[#F8F9FA] border border-[#E5E7EB] transition-colors"
              title="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <span className="text-sm font-semibold text-[#1A1A1A] ml-2">
              {viewMode === 'month' && `${monthNames[month]} ${year}`}
              {viewMode === 'week' && `Week of ${weekDays[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekDays[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`}
              {viewMode === 'day' && currentDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              {viewMode === 'agenda' && `${monthNames[month]} ${year} & Upcoming`}
            </span>
          </div>
        </div>

        {/* Category Pills & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          {/* Category Dropdown on small screens, Pills on large */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            {(['All', 'Family', 'Appointment', 'Birthday', 'Chore', 'School', 'Health'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-[#F8F9FA] text-[#6B7280] hover:text-[#1A1A1A] hover:bg-[#E5E7EB]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search events, places..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs text-[#1A1A1A] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-full sm:w-44"
            />
          </div>
        </div>
      </div>

      {/* Selected Date Filter Badge */}
      {selectedDateStr && (
        <div className="flex items-center gap-2 text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-xl border border-blue-200">
          <span>Filtering by selected date: <strong>{selectedDateStr}</strong></span>
          <button
            onClick={() => setSelectedDateStr(null)}
            className="p-0.5 hover:bg-blue-100 rounded-md transition-colors"
            title="Clear date filter"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* VIEW MODES RENDERING */}

      {/* 1. MONTH VIEW */}
      {viewMode === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Calendar Month Card (8 Cols) */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-[#F3F4F6] shadow-sm flex flex-col justify-between">
            <div>
              {/* Weekday Names Header */}
              <div className="grid grid-cols-7 text-center text-[11px] font-semibold text-[#9CA3AF] uppercase tracking-wider mb-2">
                <div>Sun</div>
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1.5">
                {/* Padding empty slots */}
                {paddingDays.map((_, i) => (
                  <div key={`pad-${i}`} className="h-20 sm:h-24 bg-[#F8F9FA]/40 rounded-2xl border border-transparent" />
                ))}

                {/* Month Days */}
                {daysArray.map((dayNum) => {
                  const dateStr = formatDateStr(dayNum);
                  // Find events on this day that match the active viewer
                  const dayEvents = events.filter(e => {
                    const matchesDate = e.startDate === dateStr || (e.endDate && e.startDate <= dateStr && e.endDate >= dateStr);
                    const matchesViewer = isEventVisibleToActiveViewer(e, activeViewerId);
                    const matchesCategory = selectedCategory === 'All' || e.category === selectedCategory;
                    return matchesDate && matchesViewer && matchesCategory;
                  });
                  const isSelected = selectedDateStr === dateStr;
                  const isToday = dateStr === dateToYMD(defaultDate);

                  return (
                    <div
                      key={dayNum}
                      onClick={() => setSelectedDateStr(isSelected ? null : dateStr)}
                      className={`h-20 sm:h-24 p-1.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                        isSelected
                          ? 'bg-blue-50/90 border-blue-400 ring-2 ring-blue-500/20'
                          : isToday
                          ? 'bg-white border-blue-500 shadow-xs'
                          : 'bg-white border-[#F3F4F6] hover:border-blue-200 hover:bg-[#F8F9FA]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center ${
                            isToday
                              ? 'bg-blue-600 text-white'
                              : isSelected
                              ? 'bg-blue-100 text-blue-700 font-bold'
                              : 'text-[#1A1A1A]'
                          }`}
                        >
                          {dayNum}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenAddModal(dateStr);
                          }}
                          className="opacity-0 group-hover:opacity-100 text-[#9CA3AF] hover:text-blue-600 transition-opacity p-0.5 rounded-md hover:bg-blue-50"
                          title="Schedule event on this date"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Events list preview inside day cell */}
                      <div className="space-y-1 overflow-hidden">
                        {dayEvents.slice(0, 2).map((evt) => (
                          <div
                            key={evt.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setViewingDetailEvent(evt);
                            }}
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-medium truncate flex items-center gap-1 border hover:scale-[1.02] transition-transform ${getCategoryBadgeClass(evt.category)}`}
                            title={`${evt.title} (${evt.isAllDay ? 'All Day' : evt.startTime || ''}) • ${evt.invitedMemberIds?.length || 1} invited`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${getCategoryDotClass(evt.category)}`}></span>
                            <span className="truncate">{evt.title}</span>

                            {/* Mini indicator if invited members */}
                            {evt.invitedMemberIds && evt.invitedMemberIds.length > 1 && (
                              <span className="text-[8px] bg-white/70 px-1 rounded-full font-bold ml-auto shrink-0">
                                {evt.invitedMemberIds.length}👥
                              </span>
                            )}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <span className="text-[9px] font-semibold text-[#6B7280] block pl-1">
                            +{dayEvents.length - 2} more
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Agenda List Panel (4 Cols) */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-[#F3F4F6] shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-[#F3F4F6] mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <h3 className="text-sm font-semibold text-[#1A1A1A]">
                    {selectedDateStr ? `Events for ${selectedDateStr}` : 'Upcoming Household Agenda'}
                  </h3>
                </div>
                <span className="text-[11px] font-medium text-[#6B7280] bg-[#F8F9FA] px-2 py-0.5 rounded-full border border-[#E5E7EB]">
                  {filteredEvents.length} Events
                </span>
              </div>

              {/* List of Filtered Events */}
              <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
                {filteredEvents.length === 0 ? (
                  <div className="p-8 text-center text-[#9CA3AF] space-y-2">
                    <CalendarIcon className="w-10 h-10 mx-auto text-[#D1D5DB]" />
                    <p className="text-xs font-medium text-[#6B7280]">No events scheduled for the current selection.</p>
                    <button
                      onClick={() => handleOpenAddModal(selectedDateStr || undefined)}
                      className="text-xs text-blue-600 font-semibold hover:underline"
                    >
                      + Schedule a family event
                    </button>
                  </div>
                ) : (
                  filteredEvents.map((evt) => (
                    <div
                      key={evt.id}
                      onClick={() => setViewingDetailEvent(evt)}
                      className="p-3.5 rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] hover:border-blue-300 transition-all cursor-pointer space-y-2 group"
                    >
                      {/* Top Badges */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryBadgeClass(evt.category)}`}>
                              {evt.category}
                            </span>
                            {evt.isAllDay && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-800">
                                All Day
                              </span>
                            )}
                            {formatRecurrenceLabel(evt.recurrence) && (
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-600 flex items-center gap-0.5">
                                <Repeat className="w-2.5 h-2.5" />
                                {formatRecurrenceLabel(evt.recurrence)}
                              </span>
                            )}
                          </div>
                          <h4 className="font-semibold text-[#1A1A1A] text-xs group-hover:text-blue-600 transition-colors">
                            {evt.title}
                          </h4>
                        </div>

                        <div className="flex items-center gap-1 shrink-0" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => handleOpenEditModal(evt)}
                            className="p-1 rounded-lg text-[#9CA3AF] hover:text-blue-600 hover:bg-white transition-colors"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(evt.id, evt.title)}
                            className="p-1 rounded-lg text-[#9CA3AF] hover:text-rose-600 hover:bg-white transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Date & Time */}
                      <div className="text-[11px] text-[#6B7280] flex items-center gap-2 flex-wrap">
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3 text-blue-600 shrink-0" />
                          {evt.startDate} {!evt.isAllDay && evt.startTime && `at ${evt.startTime}`}
                        </span>

                        {evt.location && (
                          <span className="flex items-center gap-1 truncate max-w-[150px]">
                            <MapPin className="w-3 h-3 text-blue-600 shrink-0" />
                            {evt.location}
                          </span>
                        )}
                      </div>

                      {/* Invited Family Members Avatars */}
                      <div className="flex items-center justify-between pt-1.5 border-t border-[#E5E7EB]/70 text-[11px]">
                        <div className="flex items-center gap-1">
                          <span className="text-[10px] text-[#9CA3AF] mr-1">Invited:</span>
                          <div className="flex -space-x-1.5 overflow-hidden">
                            {(evt.invitedMemberIds && evt.invitedMemberIds.length > 0 
                              ? evt.invitedMemberIds 
                              : [evt.assignedMemberId || evt.createdById]
                            ).map((mId) => {
                              const m = getMemberById(mId);
                              if (!m) return null;
                              return (
                                <div
                                  key={m.id}
                                  className={`w-5 h-5 rounded-full ${m.avatarColor} text-white flex items-center justify-center text-[9px] font-bold ring-2 ring-white`}
                                  title={`${m.name} (${m.relation})`}
                                >
                                  {m.name.charAt(0)}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {evt.reminder && evt.reminder !== 'none' && (
                          <div className="flex items-center gap-1 text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md border border-amber-200">
                            <Bell className="w-2.5 h-2.5" />
                            <span>{formatReminderLabel(evt.reminder)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. WEEK VIEW */}
      {viewMode === 'week' && (
        <div className="bg-white rounded-3xl p-6 border border-[#F3F4F6] shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {weekDays.map((date) => {
              const dateStr = dateToYMD(date);
              const isToday = dateStr === dateToYMD(defaultDate);
              const dayEvents = events.filter(e => {
                const matchesDate = e.startDate === dateStr || (e.endDate && e.startDate <= dateStr && e.endDate >= dateStr);
                const matchesViewer = isEventVisibleToActiveViewer(e, activeViewerId);
                const matchesCategory = selectedCategory === 'All' || e.category === selectedCategory;
                return matchesDate && matchesViewer && matchesCategory;
              });

              return (
                <div
                  key={dateStr}
                  className={`rounded-2xl border p-3 flex flex-col min-h-[360px] ${
                    isToday ? 'bg-blue-50/40 border-blue-400' : 'bg-[#F8F9FA]/60 border-[#E5E7EB]'
                  }`}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between pb-2 border-b border-[#E5E7EB]/80 mb-2">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                        {date.toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                      <div className={`text-base font-semibold ${isToday ? 'text-blue-600' : 'text-[#1A1A1A]'}`}>
                        {date.getDate()}
                      </div>
                    </div>
                    <button
                      onClick={() => handleOpenAddModal(dateStr)}
                      className="p-1 rounded-lg text-[#9CA3AF] hover:text-blue-600 hover:bg-white"
                      title="Add event"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Events */}
                  <div className="space-y-2 flex-1 overflow-y-auto">
                    {dayEvents.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-[11px] text-[#9CA3AF] italic">
                        No events
                      </div>
                    ) : (
                      dayEvents.map(evt => (
                        <div
                          key={evt.id}
                          onClick={() => setViewingDetailEvent(evt)}
                          className={`p-2.5 rounded-xl border bg-white hover:border-blue-300 transition-all cursor-pointer shadow-2xs space-y-1.5`}
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`w-2 h-2 rounded-full ${getCategoryDotClass(evt.category)}`}></span>
                            <span className="text-[10px] font-bold text-[#6B7280]">
                              {evt.isAllDay ? 'All Day' : evt.startTime}
                            </span>
                          </div>

                          <h5 className="text-xs font-semibold text-[#1A1A1A] line-clamp-2">
                            {evt.title}
                          </h5>

                          {/* Invited Avatars */}
                          <div className="flex items-center justify-between pt-1 text-[10px]">
                            <div className="flex -space-x-1">
                              {(evt.invitedMemberIds || [evt.assignedMemberId || '']).slice(0, 3).map((mId) => {
                                const m = getMemberById(mId);
                                if (!m) return null;
                                return (
                                  <div
                                    key={m.id}
                                    className={`w-4 h-4 rounded-full ${m.avatarColor} text-white flex items-center justify-center text-[8px] font-bold ring-1 ring-white`}
                                  >
                                    {m.name.charAt(0)}
                                  </div>
                                );
                              })}
                            </div>
                            {evt.reminder && evt.reminder !== 'none' && (
                              <Bell className="w-3 h-3 text-amber-600" />
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. DAY VIEW */}
      {viewMode === 'day' && (
        <div className="bg-white rounded-3xl p-6 border border-[#F3F4F6] shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F3F4F6]">
            <div>
              <h3 className="text-base font-semibold text-[#1A1A1A]">
                {currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
              </h3>
              <p className="text-xs text-[#6B7280]">
                Showing scheduled family commitments and invites for this date
              </p>
            </div>
            <button
              onClick={() => handleOpenAddModal(dateToYMD(currentDate))}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Schedule Event
            </button>
          </div>

          <div className="space-y-3">
            {filteredEvents.length === 0 ? (
              <div className="py-12 text-center text-[#9CA3AF] space-y-2">
                <CalendarDays className="w-12 h-12 mx-auto text-[#D1D5DB]" />
                <p className="text-sm font-medium text-[#6B7280]">No events scheduled for this day.</p>
                <button
                  onClick={() => handleOpenAddModal(dateToYMD(currentDate))}
                  className="text-xs text-blue-600 font-semibold hover:underline"
                >
                  + Add an event for {dateToYMD(currentDate)}
                </button>
              </div>
            ) : (
              filteredEvents.map(evt => (
                <div
                  key={evt.id}
                  onClick={() => setViewingDetailEvent(evt)}
                  className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] hover:border-blue-300 transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryBadgeClass(evt.category)}`}>
                        {evt.category}
                      </span>
                      {evt.isAllDay ? (
                        <span className="text-xs font-bold text-slate-700 bg-slate-200 px-2 py-0.5 rounded-md">All Day</span>
                      ) : (
                        <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                          {evt.startTime} - {evt.endTime}
                        </span>
                      )}
                      {evt.reminder && evt.reminder !== 'none' && (
                        <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 flex items-center gap-1">
                          <Bell className="w-3 h-3" /> {formatReminderLabel(evt.reminder)}
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-semibold text-[#1A1A1A]">{evt.title}</h4>
                    {evt.description && <p className="text-xs text-[#6B7280]">{evt.description}</p>}
                    {evt.location && (
                      <p className="text-xs text-[#4B5563] flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-blue-600" /> {evt.location}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-[11px] text-[#9CA3AF] mb-1">Invited Family:</div>
                      <div className="flex -space-x-1.5 justify-end">
                        {(evt.invitedMemberIds || [evt.assignedMemberId || '']).map((mId) => {
                          const m = getMemberById(mId);
                          if (!m) return null;
                          return (
                            <div
                              key={m.id}
                              className={`w-6 h-6 rounded-full ${m.avatarColor} text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white`}
                              title={`${m.name} (${m.relation})`}
                            >
                              {m.name.charAt(0)}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 border-l border-[#E5E7EB] pl-3" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => handleOpenEditModal(evt)}
                        className="p-1.5 rounded-xl hover:bg-white text-[#6B7280] hover:text-blue-600 transition-colors"
                        title="Edit Event"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(evt.id, evt.title)}
                        className="p-1.5 rounded-xl hover:bg-white text-[#6B7280] hover:text-rose-600 transition-colors"
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. AGENDA VIEW */}
      {viewMode === 'agenda' && (
        <div className="bg-white rounded-3xl p-6 border border-[#F3F4F6] shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#F3F4F6]">
            <div>
              <h3 className="text-base font-semibold text-[#1A1A1A]">Household Agenda & Upcoming Schedule</h3>
              <p className="text-xs text-[#6B7280]">
                All upcoming events sorted chronologically for connected family members
              </p>
            </div>
            <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100">
              {filteredEvents.length} Scheduled
            </span>
          </div>

          <div className="space-y-4">
            {filteredEvents.length === 0 ? (
              <div className="py-12 text-center text-[#9CA3AF] space-y-2">
                <CalendarDays className="w-12 h-12 mx-auto text-[#D1D5DB]" />
                <p className="text-sm font-medium text-[#6B7280]">No events match the current filter.</p>
              </div>
            ) : (
              filteredEvents.map(evt => (
                <div
                  key={evt.id}
                  onClick={() => setViewingDetailEvent(evt)}
                  className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] hover:border-blue-300 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    {/* Date Block */}
                    <div className="w-14 h-14 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs flex flex-col items-center justify-center shrink-0">
                      <span className="text-[10px] font-bold text-blue-600 uppercase">
                        {new Date(evt.startDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short' })}
                      </span>
                      <span className="text-lg font-bold text-[#1A1A1A]">
                        {new Date(evt.startDate + 'T00:00:00').getDate()}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryBadgeClass(evt.category)}`}>
                          {evt.category}
                        </span>
                        {evt.isAllDay ? (
                          <span className="text-xs font-semibold text-slate-700 bg-slate-200 px-2 py-0.5 rounded-md">All Day</span>
                        ) : (
                          <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-blue-600" /> {evt.startTime} - {evt.endTime}
                          </span>
                        )}
                        {formatRecurrenceLabel(evt.recurrence) && (
                          <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                            <Repeat className="w-3 h-3" /> {formatRecurrenceLabel(evt.recurrence)}
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-semibold text-[#1A1A1A]">{evt.title}</h4>
                      {evt.description && <p className="text-xs text-[#6B7280] line-clamp-2">{evt.description}</p>}
                      {evt.location && (
                        <p className="text-xs text-[#4B5563] flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-600" /> {evt.location}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Attendees & Actions */}
                  <div className="flex items-center justify-between md:justify-end gap-4 pt-2 md:pt-0 border-t md:border-t-0 border-[#E5E7EB]">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-[#9CA3AF]">Invited:</span>
                      <div className="flex -space-x-1.5">
                        {(evt.invitedMemberIds || [evt.assignedMemberId || '']).map((mId) => {
                          const m = getMemberById(mId);
                          if (!m) return null;
                          return (
                            <div
                              key={m.id}
                              className={`w-6 h-6 rounded-full ${m.avatarColor} text-white flex items-center justify-center text-[10px] font-bold ring-2 ring-white`}
                              title={`${m.name} (${m.relation})`}
                            >
                              {m.name.charAt(0)}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => handleOpenEditModal(evt)}
                        className="p-1.5 rounded-xl hover:bg-white text-[#6B7280] hover:text-blue-600 transition-colors"
                        title="Edit Event"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(evt.id, evt.title)}
                        className="p-1.5 rounded-xl hover:bg-white text-[#6B7280] hover:text-rose-600 transition-colors"
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* EVENT DETAIL MODAL */}
      {viewingDetailEvent && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#E5E7EB] space-y-5 animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#F3F4F6]">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getCategoryBadgeClass(viewingDetailEvent.category)}`}>
                    {viewingDetailEvent.category}
                  </span>
                  {viewingDetailEvent.isAllDay && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 text-slate-800">
                      All Day Event
                    </span>
                  )}
                  {formatRecurrenceLabel(viewingDetailEvent.recurrence) && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-600 flex items-center gap-1">
                      <Repeat className="w-3 h-3" />
                      {formatRecurrenceLabel(viewingDetailEvent.recurrence)}
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-[#1A1A1A]">{viewingDetailEvent.title}</h3>
              </div>
              <button
                onClick={() => setViewingDetailEvent(null)}
                className="p-1 rounded-xl text-[#9CA3AF] hover:text-[#1A1A1A] hover:bg-[#F8F9FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Event Info Grid */}
            <div className="bg-[#F8F9FA] rounded-2xl p-4 border border-[#E5E7EB] space-y-3 text-xs">
              {/* Date & Time */}
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#1A1A1A]">
                    {viewingDetailEvent.startDate}
                    {viewingDetailEvent.endDate && viewingDetailEvent.endDate !== viewingDetailEvent.startDate && ` to ${viewingDetailEvent.endDate}`}
                  </div>
                  <div className="text-[#6B7280]">
                    {viewingDetailEvent.isAllDay 
                      ? 'Full day family schedule' 
                      : `${viewingDetailEvent.startTime || '09:00'} - ${viewingDetailEvent.endTime || '10:00'}`}
                  </div>
                </div>
              </div>

              {/* Location */}
              {viewingDetailEvent.location && (
                <div className="flex items-start gap-3 pt-2 border-t border-[#E5E7EB]/80">
                  <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold text-[#1A1A1A]">{viewingDetailEvent.location}</div>
                    <div className="text-[#6B7280]">Shared household location</div>
                  </div>
                </div>
              )}

              {/* Reminder info */}
              <div className="flex items-start gap-3 pt-2 border-t border-[#E5E7EB]/80">
                <Bell className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#1A1A1A]">
                    {formatReminderLabel(viewingDetailEvent.reminder)}
                  </div>
                  <div className="text-[#6B7280]">
                    {viewingDetailEvent.reminder !== 'none'
                      ? 'Alert configured for all invited household members'
                      : 'No alert scheduled'}
                  </div>
                </div>
              </div>
            </div>

            {/* Description / Notes */}
            {viewingDetailEvent.description && (
              <div>
                <h4 className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1.5">
                  Event Notes & Details
                </h4>
                <p className="text-xs text-[#374151] bg-[#F8F9FA] p-3 rounded-xl border border-[#E5E7EB] leading-relaxed">
                  {viewingDetailEvent.description}
                </p>
              </div>
            )}

            {/* Invited Family Members */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>Invited Family Members ({(viewingDetailEvent.invitedMemberIds || []).length || 1})</span>
                </h4>
                <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  All Invited Synced
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(viewingDetailEvent.invitedMemberIds && viewingDetailEvent.invitedMemberIds.length > 0 
                  ? viewingDetailEvent.invitedMemberIds 
                  : [viewingDetailEvent.assignedMemberId || '']
                ).map((mId) => {
                  const m = getMemberById(mId);
                  if (!m) return null;
                  const isLead = m.id === viewingDetailEvent.assignedMemberId;
                  const isCreator = m.id === viewingDetailEvent.createdById;

                  return (
                    <div
                      key={m.id}
                      className="p-2 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] flex items-center gap-2"
                    >
                      <div className={`w-7 h-7 rounded-full ${m.avatarColor} text-white flex items-center justify-center text-xs font-bold shrink-0`}>
                        {m.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#1A1A1A] truncate">{m.name}</div>
                        <div className="text-[10px] text-[#6B7280] flex items-center gap-1">
                          <span>{m.relation}</span>
                          {isLead && <span className="text-blue-600 font-bold">• Lead</span>}
                          {isCreator && !isLead && <span className="text-slate-500">• Organizer</span>}
                        </div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-[#E5E7EB]">
              <button
                onClick={() => handleExportIcs(viewingDetailEvent)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-[#4B5563] hover:bg-[#F8F9FA] border border-[#E5E7EB] flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export (.ics)</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleDelete(viewingDetailEvent.id, viewingDetailEvent.title)}
                  className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 border border-rose-200 transition-colors"
                >
                  Delete
                </button>
                <button
                  onClick={() => handleOpenEditModal(viewingDetailEvent)}
                  className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                >
                  Edit Event
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CREATE & EDIT EVENT MODAL */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-[#E5E7EB] max-h-[92vh] overflow-y-auto space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#F3F4F6]">
              <div>
                <h3 className="font-bold text-[#1A1A1A] text-lg">
                  {editingEvent ? 'Edit Family Event' : 'Schedule New Family Event'}
                </h3>
                <p className="text-xs text-[#6B7280]">
                  This event will be shared with and visible to all connected family members.
                </p>
              </div>
              <button
                onClick={() => setIsFormModalOpen(false)}
                className="p-1 rounded-xl text-[#9CA3AF] hover:text-[#1A1A1A] hover:bg-[#F8F9FA]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Event Title */}
              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Doctor Appointment, Maya's Robotics Match, Family Pizza Night..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs text-[#1A1A1A] outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Category & Lead Assignee */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Event Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as EventCategory })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs font-medium text-[#1A1A1A] outline-none"
                  >
                    <option value="Family">👨‍👩‍👧‍👦 Family Gathering</option>
                    <option value="Appointment">🩺 Appointment</option>
                    <option value="Birthday">🎂 Birthday & Celebration</option>
                    <option value="Chore">🧹 Household Chore</option>
                    <option value="School">🏫 School / Extracurricular</option>
                    <option value="Health">💊 Medical & Health</option>
                    <option value="Work">💼 Work / Office</option>
                    <option value="General">📌 General</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Primary Organizer / Lead</label>
                  <select
                    value={formData.assignedMemberId}
                    onChange={(e) => {
                      const selected = familyMembers.find(m => m.id === e.target.value);
                      setFormData({ 
                        ...formData, 
                        assignedMemberId: e.target.value,
                        assignedMemberName: selected?.name || formData.assignedMemberName,
                        // Ensure assigned is also in invited list
                        invitedMemberIds: Array.from(new Set([...formData.invitedMemberIds, e.target.value]))
                      });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs font-medium text-[#1A1A1A] outline-none"
                  >
                    {familyMembers.map(m => (
                      <option key={m.id} value={m.id}>{m.name} ({m.relation})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* INVITE FAMILY MEMBERS SECTION (Multi-select) */}
              <div className="bg-[#F8F9FA] p-3.5 rounded-2xl border border-[#E5E7EB] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-blue-600" />
                    <span className="font-semibold text-[#1A1A1A]">
                      Invite Family Members ({formData.invitedMemberIds.length} Selected)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleSelectAllInvitees}
                    className="text-[11px] font-semibold text-blue-600 hover:text-blue-700"
                  >
                    {formData.invitedMemberIds.length === familyMembers.length ? 'Clear to lead only' : 'Invite all household'}
                  </button>
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  Invited family members will see this event synced on their personal schedule and receive reminders.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {familyMembers.map(member => {
                    const isInvited = formData.invitedMemberIds.includes(member.id);
                    const isLead = formData.assignedMemberId === member.id;

                    return (
                      <div
                        key={member.id}
                        onClick={() => handleToggleInviteMember(member.id)}
                        className={`p-2.5 rounded-xl border cursor-pointer flex items-center justify-between transition-all ${
                          isInvited
                            ? 'bg-blue-50/80 border-blue-300 shadow-2xs'
                            : 'bg-white border-[#E5E7EB] hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full ${member.avatarColor} text-white flex items-center justify-center text-[10px] font-bold`}>
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-xs font-medium text-[#1A1A1A] leading-tight">
                              {member.name}
                            </div>
                            <div className="text-[10px] text-[#6B7280]">
                              {member.relation} {isLead && <span className="text-blue-600 font-semibold">(Lead)</span>}
                            </div>
                          </div>
                        </div>

                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${
                          isInvited ? 'bg-blue-600 border-blue-600 text-white' : 'border-[#D1D5DB] bg-white'
                        }`}>
                          {isInvited && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Schedule Dates & Times */}
              <div className="bg-[#F8F9FA] p-3.5 rounded-2xl border border-[#E5E7EB] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#1A1A1A]">Event Schedule</span>
                  <label className="flex items-center gap-1.5 font-medium text-[#6B7280] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isAllDay}
                      onChange={(e) => setFormData({ ...formData, isAllDay: e.target.checked })}
                      className="rounded border-[#E5E7EB] text-blue-600 focus:ring-blue-500"
                    />
                    <span>All Day Event</span>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[#6B7280] mb-1 font-medium">Start Date</label>
                    <input
                      type="date"
                      required
                      value={formData.startDate}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        startDate: e.target.value,
                        // If end date is earlier, sync it
                        endDate: formData.endDate < e.target.value ? e.target.value : formData.endDate 
                      })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-xs outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#6B7280] mb-1 font-medium">End Date</label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-xs outline-none"
                    />
                  </div>
                </div>

                {!formData.isAllDay && (
                  <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[#E5E7EB]/60">
                    <div>
                      <label className="block text-[#6B7280] mb-1 font-medium">Start Time</label>
                      <input
                        type="time"
                        value={formData.startTime}
                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-xs outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[#6B7280] mb-1 font-medium">End Time</label>
                      <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-xs outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Recurrence & Reminder Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1">Recurrence</label>
                  <select
                    value={formData.recurrence}
                    onChange={(e) => setFormData({ ...formData, recurrence: e.target.value as RecurrenceType })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs font-medium text-[#1A1A1A] outline-none"
                  >
                    <option value="none">Does not repeat</option>
                    <option value="daily">Every day</option>
                    <option value="weekly">Every week</option>
                    <option value="monthly">Every month</option>
                    <option value="yearly">Every year</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#1A1A1A] mb-1 flex items-center justify-between">
                    <span>Set Reminder</span>
                    <Bell className="w-3.5 h-3.5 text-amber-500" />
                  </label>
                  <select
                    value={formData.reminder}
                    onChange={(e) => setFormData({ ...formData, reminder: e.target.value as ReminderOption })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs font-medium text-[#1A1A1A] outline-none"
                  >
                    <option value="none">No reminder</option>
                    <option value="15_min">15 minutes before</option>
                    <option value="30_min">30 minutes before</option>
                    <option value="1_hour">1 hour before</option>
                    <option value="2_hours">2 hours before</option>
                    <option value="1_day">1 day before</option>
                    <option value="1_week">1 week before</option>
                  </select>
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">Location / Venue</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="e.g. Home, 400 Main St, High School Auditorium..."
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs text-[#1A1A1A] outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
              </div>

              {/* Notes & Description */}
              <div>
                <label className="block font-semibold text-[#1A1A1A] mb-1">Event Description & Notes</label>
                <textarea
                  rows={3}
                  placeholder="Add details, instructions, packing list, or notes for invited family members..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs text-[#1A1A1A] outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5E7EB]">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-[#6B7280] font-medium hover:bg-[#F8F9FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm shadow-blue-200"
                >
                  {editingEvent ? 'Save Changes' : 'Schedule Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Gemini AI Smart Schedule Modal */}
      {isAiScheduleModalOpen && (
        <div className="fixed inset-0 z-[1200] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-[#F3F4F6] space-y-5 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-[#F3F4F6]">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
                  <Sparkles className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#1A1A1A]">Gemini Family Scheduler</h3>
                    <span className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full border border-indigo-100">
                      Gemini 3.8 Flash
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280]">
                    Describe your family event in natural language. Gemini extracts dates, invitees, reminders, and categories.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsAiScheduleModalOpen(false)}
                className="p-1.5 rounded-xl text-[#9CA3AF] hover:text-[#1A1A1A] hover:bg-[#F8F9FA] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Inspiration Chips */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider block">
                Quick Prompts:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  "Family game & pizza night on Friday at 7:00 PM, invite everyone",
                  "Dentist appointment for Emma next Tuesday at 3:30 PM with 1 hour reminder",
                  "Maya's piano recital on Saturday at 4 PM at Music Hall",
                  "Weekend family deep clean on Sunday 10 AM, repeat weekly"
                ].map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setAiSchedulePrompt(promptText);
                      handleAiSmartSchedule(promptText);
                    }}
                    className="text-[11px] px-2.5 py-1 rounded-xl bg-[#F8F9FA] hover:bg-blue-50 hover:text-blue-600 text-[#4B5563] border border-[#E5E7EB] transition-colors text-left"
                  >
                    ✨ {promptText}
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt Input Area */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleAiSmartSchedule();
              }}
              className="space-y-3"
            >
              <div className="relative">
                <textarea
                  rows={3}
                  value={aiSchedulePrompt}
                  onChange={(e) => setAiSchedulePrompt(e.target.value)}
                  placeholder="e.g. Maya's soccer tournament this Sunday from 9am to 1pm at West Field, reminder 1 day before..."
                  disabled={aiScheduleLoading}
                  className="w-full px-4 py-3 rounded-2xl border border-[#E5E7EB] bg-[#F8F9FA] text-xs md:text-sm text-[#1A1A1A] placeholder-[#9CA3AF] outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>

              <div className="flex justify-between items-center gap-2">
                <span className="text-[11px] text-[#9CA3AF]">
                  Reference date: {dateToYMD(currentDate)}
                </span>

                <button
                  type="submit"
                  disabled={aiScheduleLoading || !aiSchedulePrompt.trim()}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-blue-200 transition-all cursor-pointer disabled:opacity-40"
                >
                  {aiScheduleLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Parsing with Gemini...</span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="w-4 h-4" />
                      <span>Parse & Schedule</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Error Display */}
            {aiScheduleError && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>{aiScheduleError}</span>
              </div>
            )}

            {/* Parsed Events Preview Cards */}
            {aiParsedEvents.length > 0 && (
              <div className="space-y-3 pt-2 border-t border-[#F3F4F6]">
                {aiScheduleSummary && (
                  <p className="text-xs text-slate-600 font-medium">
                    {aiScheduleSummary}
                  </p>
                )}

                <div className="space-y-2.5">
                  {aiParsedEvents.map((evt, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-gradient-to-br from-blue-50/50 to-indigo-50/30 border border-blue-200/80 shadow-xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getCategoryBadgeClass(evt.category)}`}>
                              {evt.category}
                            </span>
                            <span className="text-[10px] text-[#6B7280]">
                              {evt.startDate} {!evt.isAllDay && evt.startTime && `• ${evt.startTime} - ${evt.endTime || ''}`}
                            </span>
                          </div>
                          <h4 className="font-bold text-[#1A1A1A] text-sm mt-1">
                            {evt.title}
                          </h4>
                          {evt.description && (
                            <p className="text-xs text-[#4B5563] mt-0.5">
                              {evt.description}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleConfirmAiEvent(evt)}
                          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm shadow-blue-200 transition-colors shrink-0 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Add to Calendar</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#6B7280] pt-2 border-t border-blue-100/70 flex-wrap gap-2">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-600" />
                          {evt.location || 'Home'}
                        </span>

                        <span className="flex items-center gap-1">
                          <Bell className="w-3 h-3 text-amber-600" />
                          {formatReminderLabel(evt.reminder)}
                        </span>

                        {evt.recurrence && evt.recurrence !== 'none' && (
                          <span className="flex items-center gap-1">
                            <Repeat className="w-3 h-3 text-purple-600" />
                            {evt.recurrence}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
