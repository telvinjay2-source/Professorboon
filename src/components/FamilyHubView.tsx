import React, { useState } from 'react';
import { FamilyMember, FamilyNotice, HouseholdChore, FamilyMemberStatus } from '../types';
import { 
  Users, 
  Phone, 
  Mail, 
  MapPin, 
  Plus, 
  Pin, 
  CheckCircle, 
  Clock, 
  ShieldAlert, 
  Calendar, 
  MessageSquare, 
  Edit3,
  X,
  Check
} from 'lucide-react';

interface FamilyHubViewProps {
  familyMembers: FamilyMember[];
  notices: FamilyNotice[];
  chores: HouseholdChore[];
  onUpdateMemberStatus: (memberId: string, status: FamilyMemberStatus, statusMessage: string) => void;
  onAddNotice: (notice: Omit<FamilyNotice, 'id' | 'createdAt'>) => void;
  onDeleteNotice: (id: string) => void;
  onToggleChore: (id: string) => void;
  onAddChore: (chore: Omit<HouseholdChore, 'id' | 'isCompleted'>) => void;
  onDeleteChore: (id: string) => void;
}

export const FamilyHubView: React.FC<FamilyHubViewProps> = ({
  familyMembers,
  notices,
  chores,
  onUpdateMemberStatus,
  onAddNotice,
  onDeleteNotice,
  onToggleChore,
  onAddChore,
  onDeleteChore,
}) => {
  const [selectedMemberForStatus, setSelectedMemberForStatus] = useState<FamilyMember | null>(null);
  const [newStatus, setNewStatus] = useState<FamilyMemberStatus>('at_home');
  const [newStatusMsg, setNewStatusMsg] = useState('');

  // Notice Modal
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [noticeForm, setNoticeForm] = useState({
    authorId: familyMembers[0]?.id || '',
    authorName: familyMembers[0]?.name || 'Eleanor Vance',
    authorAvatarColor: familyMembers[0]?.avatarColor || 'bg-amber-500',
    title: '',
    content: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
    pinToTop: false,
  });

  // Chore Modal
  const [isChoreModalOpen, setIsChoreModalOpen] = useState(false);
  const [choreForm, setChoreForm] = useState({
    title: '',
    assignedMemberId: familyMembers[0]?.id || '',
    assignedMemberName: familyMembers[0]?.name || 'Eleanor Vance',
    dueDate: 'Daily at 6:00 PM',
    frequency: 'daily' as 'daily' | 'weekly' | 'monthly' | 'one-time',
    category: 'General',
  });

  const handleSaveStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberForStatus) return;
    onUpdateMemberStatus(selectedMemberForStatus.id, newStatus, newStatusMsg);
    setSelectedMemberForStatus(null);
  };

  const handleNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeForm.title || !noticeForm.content) return;
    onAddNotice(noticeForm);
    setIsNoticeModalOpen(false);
    setNoticeForm({
      authorId: familyMembers[0]?.id || '',
      authorName: familyMembers[0]?.name || 'Eleanor Vance',
      authorAvatarColor: familyMembers[0]?.avatarColor || 'bg-amber-500',
      title: '',
      content: '',
      priority: 'medium',
      pinToTop: false,
    });
  };

  const handleChoreSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!choreForm.title) return;
    const assignedMember = familyMembers.find(m => m.id === choreForm.assignedMemberId);
    onAddChore({
      ...choreForm,
      assignedMemberName: assignedMember ? assignedMember.name : choreForm.assignedMemberName,
    });
    setIsChoreModalOpen(false);
    setChoreForm({
      title: '',
      assignedMemberId: familyMembers[0]?.id || '',
      assignedMemberName: familyMembers[0]?.name || 'Eleanor Vance',
      dueDate: 'Daily at 6:00 PM',
      frequency: 'daily',
      category: 'General',
    });
  };

  const getStatusBadge = (status: FamilyMemberStatus) => {
    switch (status) {
      case 'at_home':
        return { label: '🏡 At Home', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'school':
        return { label: '🏫 At School', color: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'work':
        return { label: '💼 At Work', color: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
      case 'shopping':
        return { label: '🛒 Shopping', color: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'traveling':
        return { label: '✈️ Traveling', color: 'bg-purple-100 text-purple-800 border-purple-300' };
      default:
        return { label: '📍 Away', color: 'bg-slate-100 text-slate-800 border-slate-300' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">
              Family Connection Hub
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {familyMembers.length} Members Connected
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-1 flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600 shrink-0" />
            Family Network & Household Chores
          </h1>
          <p className="text-slate-600 text-sm mt-0.5 font-medium">
            Stay connected with real-time location statuses, household bulletins, and shared chores.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsNoticeModalOpen(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-100 flex items-center gap-1.5 transition-colors"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Post Bulletin Notice</span>
          </button>
          <button
            onClick={() => setIsChoreModalOpen(true)}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 shadow-sm shadow-blue-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Family Chore</span>
          </button>
        </div>
      </div>

      {/* Family Members Grid */}
      <div>
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
          <span>👨‍👩‍👧‍👦 Connected Family Members</span>
          <span className="text-xs text-slate-400 font-normal font-sans">(Click edit to update status)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {familyMembers.map((member) => {
            const badge = getStatusBadge(member.status);
            const initials = member.name.split(' ').map(n => n[0]).join('').substring(0, 2);

            return (
              <div
                key={member.id}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-10 h-10 rounded-full ${member.avatarColor} text-white font-bold flex items-center justify-center text-sm shadow-sm ring-2 ring-slate-100`}>
                        {initials}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{member.name}</h4>
                        <span className="text-xs text-slate-500">{member.relation}</span>
                      </div>
                    </div>

                    {member.emergencyContact && (
                      <span className="p-1 rounded bg-rose-50 text-rose-600" title="Emergency Contact">
                        <ShieldAlert className="w-4 h-4" />
                      </span>
                    )}
                  </div>

                  <div className="mt-3">
                    <div className="flex items-center justify-between">
                      <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${badge.color}`}>
                        {badge.label}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedMemberForStatus(member);
                          setNewStatus(member.status);
                          setNewStatusMsg(member.statusMessage);
                        }}
                        className="text-[11px] text-indigo-600 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Edit3 className="w-3 h-3" /> Update
                      </button>
                    </div>

                    <p className="mt-2 text-xs text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-200/60 italic font-sans">
                      "{member.statusMessage}"
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    <a href={`tel:${member.phone}`} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700" title={`Call ${member.name}`}>
                      <Phone className="w-3.5 h-3.5" />
                    </a>
                    <a href={`mailto:${member.email}`} className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700" title={`Email ${member.name}`}>
                      <Mail className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <span className="text-[10px] text-slate-400">Checked in {member.lastCheckIn}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Two Column Section: Family Bulletin Board + Shared Household Chores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Family Bulletin Board */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Pin className="w-4 h-4 text-amber-500 transform -rotate-45" />
                <span>Family Bulletin Board</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold">
                  {notices.length} Notices
                </span>
              </h3>
              <button
                onClick={() => setIsNoticeModalOpen(true)}
                className="text-xs font-semibold text-amber-600 hover:underline"
              >
                + Post Notice
              </button>
            </div>

            <div className="space-y-3">
              {notices.map((notice) => (
                <div
                  key={notice.id}
                  className={`p-3.5 rounded-xl border relative ${
                    notice.pinToTop ? 'bg-amber-50/50 border-amber-200' : 'bg-slate-50 border-slate-200/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full ${notice.authorAvatarColor} text-white flex items-center justify-center text-[10px] font-bold`}>
                        {notice.authorName[0]}
                      </div>
                      <span className="font-bold text-slate-900 text-xs">{notice.title}</span>
                      {notice.pinToTop && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-200 text-amber-900 uppercase">
                          Pinned
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => onDeleteNotice(notice.id)}
                      className="text-slate-400 hover:text-rose-600 text-xs"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 mt-1.5 leading-relaxed font-sans">{notice.content}</p>

                  <div className="mt-2 text-[10px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-200/40">
                    <span>By {notice.authorName}</span>
                    <span>{notice.createdAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Shared Household Chores */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" />
                <span>Shared Household Chores</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                  {chores.filter(c => !c.isCompleted).length} Pending
                </span>
              </h3>
              <button
                onClick={() => setIsChoreModalOpen(true)}
                className="text-xs font-semibold text-emerald-600 hover:underline"
              >
                + Add Chore
              </button>
            </div>

            <div className="space-y-3">
              {chores.map((chore) => (
                <div
                  key={chore.id}
                  className={`p-3 rounded-xl border flex items-start justify-between gap-3 transition-colors ${
                    chore.isCompleted ? 'bg-slate-50 border-slate-200/50 opacity-60 line-through' : 'bg-white border-slate-200/80 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <button
                      onClick={() => onToggleChore(chore.id)}
                      className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                        chore.isCompleted ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 hover:border-emerald-500'
                      }`}
                    >
                      {chore.isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>
                    <div>
                      <h4 className="font-bold text-slate-900 text-xs">{chore.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-500">
                        <span className="font-medium text-indigo-600">👤 {chore.assignedMemberName}</span>
                        <span>•</span>
                        <span className="text-slate-500">{chore.dueDate}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => onDeleteChore(chore.id)}
                    className="text-slate-300 hover:text-rose-600 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Update Status Modal */}
      {selectedMemberForStatus && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-base">Update Location & Status</h3>
            <p className="text-xs text-slate-500 mt-0.5">Change status for {selectedMemberForStatus.name}</p>

            <form onSubmit={handleSaveStatus} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Current Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as FamilyMemberStatus)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs font-medium"
                >
                  <option value="at_home">🏡 At Home</option>
                  <option value="school">🏫 At School</option>
                  <option value="work">💼 At Work</option>
                  <option value="shopping">🛒 Shopping</option>
                  <option value="traveling">✈️ Traveling</option>
                  <option value="away">📍 Away</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Status Message</label>
                <input
                  type="text"
                  placeholder="e.g. In back garden, buying milk..."
                  value={newStatusMsg}
                  onChange={(e) => setNewStatusMsg(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedMemberForStatus(null)}
                  className="px-3.5 py-1.5 rounded-xl text-slate-600 font-semibold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  Save Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notice Modal */}
      {isNoticeModalOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-base">Post Bulletin Notice</h3>
            <form onSubmit={handleNoticeSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Posted By</label>
                <select
                  value={noticeForm.authorId}
                  onChange={(e) => {
                    const m = familyMembers.find(mem => mem.id === e.target.value);
                    if (m) {
                      setNoticeForm({
                        ...noticeForm,
                        authorId: m.id,
                        authorName: m.name,
                        authorAvatarColor: m.avatarColor,
                      });
                    }
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none text-xs"
                >
                  {familyMembers.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Plumber Visiting Thursday"
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Message Details</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Write clear instructions for family members..."
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none text-xs"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pinToTop"
                  checked={noticeForm.pinToTop}
                  onChange={(e) => setNoticeForm({ ...noticeForm, pinToTop: e.target.checked })}
                  className="rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                />
                <label htmlFor="pinToTop" className="font-semibold text-slate-700">Pin to top of Bulletin Board</label>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsNoticeModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl text-slate-600 font-semibold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold"
                >
                  Post Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Chore Modal */}
      {isChoreModalOpen && (
        <div className="fixed inset-0 z-[1000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-slate-200">
            <h3 className="font-bold text-slate-900 text-base">Add Household Chore</h3>
            <form onSubmit={handleChoreSubmit} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Chore Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Empty dishwasher, Take out trash..."
                  value={choreForm.title}
                  onChange={(e) => setChoreForm({ ...choreForm, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Assign To</label>
                  <select
                    value={choreForm.assignedMemberId}
                    onChange={(e) => setChoreForm({ ...choreForm, assignedMemberId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none text-xs"
                  >
                    {familyMembers.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Frequency</label>
                  <select
                    value={choreForm.frequency}
                    onChange={(e) => setChoreForm({ ...choreForm, frequency: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none text-xs"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="one-time">One-time</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Due Date / Schedule</label>
                <input
                  type="text"
                  value={choreForm.dueDate}
                  onChange={(e) => setChoreForm({ ...choreForm, dueDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 outline-none text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsChoreModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-xl text-slate-600 font-semibold hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold"
                >
                  Create Chore
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
