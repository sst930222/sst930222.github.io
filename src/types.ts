export interface Course {
  id: string;
  userId: string;
  title: string;
  location: string;
  day: number;
  period: number;
  createdAt: string;
  teacher?: string;
  color?: string;
}

export interface Shift {
  id: string;
  userId: string;
  type: 'single' | 'weekly' | 'monthly';
  start: string;
  end: string;
  remark: string;
  hourlyRate: number;
  date?: string;
  day?: number;
  monthDay?: number;
  createdAt: string;
  isPersonalEvent?: boolean;
  category?: string;
  isReminder?: boolean;
  color?: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  dueDate: string;
  dueTime: string;
  completed: boolean;
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  role: string;
  notificationPreferences: {
    notifyCourses: boolean;
    notifyShifts: boolean;
    notifyTasks: boolean;
  };
  readNotificationIds: string[];
  updatedAt: string;
}
