import { Course, Shift, Task, UserProfile } from './types';

export const initialProfile: UserProfile = {
  uid: 'guest_user',
  name: '新使用者',
  role: '大學生',
  notificationPreferences: {
    notifyCourses: true,
    notifyShifts: true,
    notifyTasks: true
  },
  readNotificationIds: [],
  updatedAt: new Date().toISOString()
};

export const initialCourses: Course[] = [];

export const initialShifts: Shift[] = [];

export const initialTasks: Task[] = [];
