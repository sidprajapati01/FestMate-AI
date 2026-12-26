export type RoutePath =
  | 'home'
  | 'explore'
  | 'event-details'
  | 'schedule'
  | 'map'
  | 'faq'
  | 'login'
  | 'student-dashboard'
  | 'student-profile'
  | 'ai-recommendations'
  | 'ai-chat'
  | 'organizer-dashboard'
  | 'manage-events'
  | 'participants'
  | 'admin-dashboard';

export type UserRole = 'student' | 'organizer' | 'admin';

export type EventCategory =
  | 'AI & Data Science'
  | 'Coding'
  | 'Business & Management'
  | 'Cultural'
  | 'Workshops'
  | 'Art & Creativity'
  | 'Gaming'
  | 'Robotics'
  | 'Music & Dance'
  | 'Technology'
  | 'Sports'
  | 'Competitions';

export type EventStatus = 'Open' | 'Closing Soon' | 'Live' | 'Pending' | 'Draft' | 'Changes Requested';

export interface FestivalEvent {
  id: string;
  title: string;
  category: EventCategory;
  status: EventStatus;
  shortDesc: string;
  fullDesc: string;
  date: string;
  day: 1 | 2 | 3;
  timeSlot: string;
  startHour: number; // 24h decimal e.g. 9.0, 14.0
  endHour: number;   // 24h decimal e.g. 12.0, 16.0
  venue: string;
  venueId: string;
  department: string;
  organizer: string;
  facultyCoordinator: string;
  eventType: 'Individual' | 'Team';
  teamSizeLabel: string;
  capacity: number;
  registeredCount: number;
  deadline: string;
  prizePool?: string;
  image?: string;
  rules: string[];
  eligibility: string[];
  faqs: { q: string; a: string }[];
  popularityScore: number;
  isFeatured?: boolean;
  isManagedByOrganizer?: boolean;
  adminNote?: string;
}

export interface RegistrationRecord {
  id: string;
  eventId: string;
  eventTitle: string;
  date: string;
  timeSlot: string;
  venue: string;
  teamName: string;
  teamSize: number;
  status: 'Confirmed' | 'Pending Review' | 'Cancelled';
  studentName: string;
  studentId: string;
  department: string;
  semester: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  category: 'Registration' | 'Venue' | 'Announcement';
  read: boolean;
  accent: 'emerald' | 'indigo' | 'amber';
}

export interface StudentProfileData {
  name: string;
  studentId: string;
  department: string;
  semester: string;
  email: string;
  university: string;
  avatar: string;
  interests: string[];
  skills: string[];
}

export interface CampusVenue {
  id: string;
  block: string;
  name: string;
  eventsSummary: string;
  access: string;
  zone: string;
  accent: 'cyan' | 'emerald' | 'violet' | 'amber';
  occupancy: string;
  gridPos: { x: number; y: number };
}

export interface FaqEntry {
  id: string;
  category:
    | 'Festival Information'
    | 'Event Registration'
    | 'Participation Rules'
    | 'Venues & Schedule'
    | 'AI Assistant';
  question: string;
  answer: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  recommendedEventIds?: string[];
  toolSummary?: string;
  isError?: boolean;
  feedback?: 'up' | 'down' | null;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  title: string;
  subtitle: string;
  messages: ChatMessage[];
}

export interface ParticipantRecord {
  id: string;
  name: string;
  regId: string;
  eventId: string;
  eventTitle: string;
  team: string;
  department: string;
  status: 'Confirmed' | 'Waitlisted';
  checkedIn: boolean;
  checkInTime: string;
}

export interface DirectoryUser {
  id: string;
  name: string;
  email: string;
  department: string;
  role: UserRole;
  status: 'Active' | 'Invited';
}

export interface OpsTask {
  id: string;
  text: string;
  done: boolean;
}

export interface FestivalSettings {
  name: string;
  dates: string;
  registrationWindow: string;
  aiMode: string;
  campus: string;
}

export interface BroadcastAnnouncement {
  id: string;
  targetEvent: string;
  channel: string;
  message: string;
  sentAt: string;
}

export interface NavigationOptions {
  eventId?: string;
  tab?: string;
  category?: string;
  search?: string;
  portal?: UserRole;
}
