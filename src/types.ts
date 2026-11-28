export type FamilyMemberStatus = 
  | 'at_home' 
  | 'away' 
  | 'school' 
  | 'work' 
  | 'shopping' 
  | 'traveling';

export interface FamilyMember {
  id: string;
  name: string;
  relation: string;
  avatarColor: string;
  status: FamilyMemberStatus;
  statusMessage: string;
  lat: number;
  lng: number;
  phone: string;
  email: string;
  emergencyContact: boolean;
  lastCheckIn: string;
}

export interface HomeLocation {
  homeName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  lat: number;
  lng: number;
  wifiName: string;
  wifiPassword: string;
  gateCode: string;
  parkingInfo: string;
  emergencyPhone: string;
  policePhone: string;
  firePhone: string;
  hospitalNearby: string;
  notes: string;
}

export type InventoryCategory = 
  | 'Pantry & Groceries'
  | 'Household Cleaning'
  | 'Toiletries & Personal'
  | 'Tools & Hardware'
  | 'Medicines & First Aid'
  | 'Electronics & Cables'
  | 'General';

export interface InventoryItem {
  id: string;
  name: string;
  category: InventoryCategory;
  location: string;
  quantity: number;
  minThreshold: number;
  unit: string;
  expiryDate?: string; // YYYY-MM-DD
  barcode?: string;
  notes?: string;
  updatedBy: string;
  updatedAt: string;
}

export interface ShoppingItem {
  id: string;
  inventoryItemId?: string;
  name: string;
  category: InventoryCategory;
  quantity: number;
  unit: string;
  isCompleted: boolean;
  addedBy: string;
  notes?: string;
}

export interface FamilyNotice {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatarColor: string;
  title: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  pinToTop: boolean;
}

export interface HouseholdChore {
  id: string;
  title: string;
  assignedMemberId: string;
  assignedMemberName: string;
  dueDate: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'one-time';
  isCompleted: boolean;
  completedAt?: string;
  category: string;
}

export type EventCategory = 
  | 'Appointment'
  | 'Birthday'
  | 'Chore'
  | 'School'
  | 'Family'
  | 'Health'
  | 'Work'
  | 'General';

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';
export type ReminderOption = 'none' | '15_min' | '30_min' | '1_hour' | '2_hours' | '1_day' | '1_week';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startDate: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  isAllDay: boolean;
  category: EventCategory;
  assignedMemberId?: string;
  assignedMemberName?: string;
  invitedMemberIds?: string[]; // Multi-member invitations
  createdById: string;
  createdByName: string;
  location?: string;
  recurrence: RecurrenceType;
  reminder: ReminderOption;
}
