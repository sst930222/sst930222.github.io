import { Course, Shift, Task, UserProfile } from './types';

export const initialProfile: UserProfile = {
  uid: 'guest_user',
  name: '王小明',
  role: '大學生',
  notificationPreferences: {
    notifyCourses: true,
    notifyShifts: true,
    notifyTasks: true
  },
  readNotificationIds: [],
  updatedAt: new Date().toISOString()
};

export const initialCourses: Course[] = [
  { id: 'c1', userId: 'default', title: '微積分 (一)', location: '博學樓 101 教室', day: 1, period: 1, createdAt: new Date().toISOString() },
  { id: 'c2', userId: 'default', title: '經濟學', location: '博學樓 201 教室', day: 1, period: 2, createdAt: new Date().toISOString() },
  { id: 'c3', userId: 'default', title: '微積分 (一)', location: '博學樓 101 教室', day: 3, period: 1, createdAt: new Date().toISOString() },
  { id: 'c4', userId: 'default', title: '微積分 (一)', location: '博學樓 101 教室', day: 5, period: 1, createdAt: new Date().toISOString() },
  { id: 'c5', userId: 'default', title: '經濟學', location: '博學樓 201 教室', day: 5, period: 2, createdAt: new Date().toISOString() }
];

export const initialShifts: Shift[] = [
  { id: 's1', userId: 'default', type: 'single', date: '2026-05-22', start: '14:00', end: '18:00', remark: '咖啡廳站前店支援', hourlyRate: 195, createdAt: new Date().toISOString() },
  { id: 's2', userId: 'default', type: 'weekly', day: 1, start: '19:00', end: '22:00', remark: '超市民生門市打工', hourlyRate: 190, createdAt: new Date().toISOString() },
  { id: 's3', userId: 'default', type: 'weekly', day: 3, start: '17:00', end: '20:00', remark: '超市民生門市打工', hourlyRate: 190, createdAt: new Date().toISOString() },
  { id: 's4', userId: 'default', type: 'weekly', day: 5, start: '17:00', end: '22:00', remark: '超市民生門市打工', hourlyRate: 190, createdAt: new Date().toISOString() },
  { id: 's5', userId: 'default', type: 'weekly', day: 7, start: '17:00', end: '22:00', remark: '超市民生門市打工', hourlyRate: 190, createdAt: new Date().toISOString() },
  { id: 's6', userId: 'default', type: 'monthly', monthDay: 20, start: '18:00', end: '20:00', remark: '家教補習', hourlyRate: 350, createdAt: new Date().toISOString() },
  { id: 's7', userId: 'default', type: 'monthly', monthDay: 21, start: '18:00', end: '20:00', remark: '家教補習', hourlyRate: 350, createdAt: new Date().toISOString() }
];

export const initialTasks: Task[] = [
  { id: 't1', userId: 'default', title: '大學部專案報告', dueDate: '2026-05-20', dueTime: '23:59', completed: false, createdAt: new Date().toISOString() },
  { id: 't2', userId: 'default', title: '微積分作業', dueDate: '2026-05-22', dueTime: '17:00', completed: false, createdAt: new Date().toISOString() },
  { id: 't3', userId: 'default', title: '經濟學閱讀報告', dueDate: '2026-05-24', dueTime: '23:59', completed: false, createdAt: new Date().toISOString() },
  { id: 't4', userId: 'default', title: '系學會會議準備', dueDate: '2026-05-26', dueTime: '12:00', completed: false, createdAt: new Date().toISOString() },
  { id: 't5', userId: 'default', title: '英文線上測驗', dueDate: '2026-05-28', dueTime: '23:59', completed: false, createdAt: new Date().toISOString() },
  { id: 't6', userId: 'default', title: '計算機結構實作', dueDate: '2026-05-30', dueTime: '18:00', completed: true, createdAt: new Date().toISOString() },
  { id: 't7', userId: 'default', title: '普通物理學預習報告', dueDate: '2026-05-18', dueTime: '23:59', completed: true, createdAt: new Date().toISOString() },
  { id: 't8', userId: 'default', title: '體育課心得紀錄', dueDate: '2026-05-19', dueTime: '23:59', completed: true, createdAt: new Date().toISOString() },
  { id: 't9', userId: 'default', title: '離散數學課後習題', dueDate: '2026-05-15', dueTime: '12:00', completed: true, createdAt: new Date().toISOString() },
  { id: 't10', userId: 'default', title: '作業系統小組報告', dueDate: '2026-05-12', dueTime: '23:59', completed: true, createdAt: new Date().toISOString() },
  { id: 't11', userId: 'default', title: '資料結構複習', dueDate: '2026-05-10', dueTime: '23:59', completed: true, createdAt: new Date().toISOString() },
  { id: 't12', userId: 'default', title: '程式解題練習', dueDate: '2026-05-09', dueTime: '23:59', completed: true, createdAt: new Date().toISOString() },
  { id: 't13', userId: 'default', title: '微積分第一次模擬試題', dueDate: '2026-05-05', dueTime: '23:59', completed: true, createdAt: new Date().toISOString() },
  { id: 't14', userId: 'default', title: '英文對話演練', dueDate: '2026-05-02', dueTime: '23:59', completed: false, createdAt: new Date().toISOString() },
  { id: 't15', userId: 'default', title: '物理學第二章導讀', dueDate: '2026-05-01', dueTime: '23:59', completed: false, createdAt: new Date().toISOString() }
];
