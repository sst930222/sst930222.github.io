import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  collection, 
  doc, 
  onSnapshot, 
  query, 
  setDoc, 
  getDoc,
  getDocFromServer,
  where, 
  deleteDoc, 
  updateDoc 
} from 'firebase/firestore';
import { auth, db, signInWithGoogle, signOutUser, handleFirestoreError, OperationType } from './firebase';
import { Course, Shift, Task, UserProfile } from './types';
import firebaseConfig from '../firebase-applet-config.json';

interface FirebaseContextType {
  user: User | null;
  userProfile: UserProfile | null;
  courses: Course[];
  shifts: Shift[];
  tasks: Task[];
  loading: boolean;
  firebaseConfigured: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (name: string, role: string) => Promise<void>;
  updateNotificationPreferences: (prefs: UserProfile['notificationPreferences']) => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: (ids: string[]) => Promise<void>;
  addCourse: (title: string, location: string, teacherOrDay: any, dayOrPeriod?: any, period?: any, color?: any) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  addShift: (shift: Omit<Shift, "userId" | "createdAt">) => Promise<void>;
  deleteShift: (id: string) => Promise<void>;
  addTask: (title: string, dueDate: string, dueTime: string) => Promise<void>;
  toggleTaskComplete: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const firebaseConfigured = firebaseConfig.apiKey !== "PLACEHOLDER_API_KEY";

  // Test connection on boot per critical specifications
  useEffect(() => {
    if (!firebaseConfigured) {
      setLoading(false);
      return;
    }

    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration: Client is offline.");
        }
      }
    };
    testConnection();
  }, [firebaseConfigured]);

  // Auth Listener
  useEffect(() => {
    if (!firebaseConfigured) {
      setUser(null);
      setUserProfile(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setUserProfile(null);
        setCourses([]);
        setShifts([]);
        setTasks([]);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, [firebaseConfigured]);

  // Real-time Firestore Subscriptions for authenticated users
  useEffect(() => {
    if (!user || !firebaseConfigured) return;

    // 1. Subscribe to User Profile
    const profileRef = doc(db, 'users', user.uid);
    const unsubProfile = onSnapshot(profileRef, async (snapshot) => {
      if (snapshot.exists()) {
        setUserProfile(snapshot.data() as UserProfile);
      } else {
        // Provision new profile document
        const newProfile: UserProfile = {
          uid: user.uid,
          name: user.displayName || "王小明",
          role: "大學生",
          notificationPreferences: {
            notifyCourses: true,
            notifyShifts: true,
            notifyTasks: true
          },
          readNotificationIds: [],
          updatedAt: new Date().toISOString()
        };
        try {
          await setDoc(profileRef, newProfile);
          setUserProfile(newProfile);
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
        }
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    });

    // 2. Subscribe to Courses
    const coursesQuery = query(collection(db, 'courses'), where('userId', '==', user.uid));
    const unsubCourses = onSnapshot(coursesQuery, (snapshot) => {
      const list: Course[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as Course);
      });
      // Sort in-memory if desired
      setCourses(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'courses');
    });

    // 3. Subscribe to Shifts
    const shiftsQuery = query(collection(db, 'shifts'), where('userId', '==', user.uid));
    const unsubShifts = onSnapshot(shiftsQuery, (snapshot) => {
      const list: Shift[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as Shift);
      });
      setShifts(list);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'shifts');
    });

    // 4. Subscribe to Tasks
    const tasksQuery = query(collection(db, 'tasks'), where('userId', '==', user.uid));
    const unsubTasks = onSnapshot(tasksQuery, (snapshot) => {
      const list: Task[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as Task);
      });
      setTasks(list);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'tasks');
    });

    return () => {
      unsubProfile();
      unsubCourses();
      unsubShifts();
      unsubTasks();
    };
  }, [user, firebaseConfigured]);

  const login = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error("Login failed: ", err);
      throw err;
    }
  };

  const logout = async () => {
    await signOutUser();
  };

  // User database updates helper functions
  const updateProfile = async (name: string, role: string) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      const ref = doc(db, 'users', user.uid);
      await updateDoc(ref, {
        name,
        role,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const updateNotificationPreferences = async (prefs: UserProfile['notificationPreferences']) => {
    if (!user) return;
    const path = `users/${user.uid}`;
    try {
      const ref = doc(db, 'users', user.uid);
      await updateDoc(ref, {
        notificationPreferences: prefs,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const markNotificationRead = async (id: string) => {
    if (!user || !userProfile) return;
    const path = `users/${user.uid}`;
    try {
      const ref = doc(db, 'users', user.uid);
      const updated = [...userProfile.readNotificationIds];
      if (!updated.includes(id)) {
        updated.push(id);
      }
      await updateDoc(ref, {
        readNotificationIds: updated,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const markAllNotificationsRead = async (ids: string[]) => {
    if (!user || !userProfile) return;
    const path = `users/${user.uid}`;
    try {
      const ref = doc(db, 'users', user.uid);
      const updated = [...userProfile.readNotificationIds];
      ids.forEach(id => {
        if (!updated.includes(id)) {
          updated.push(id);
        }
      });
      await updateDoc(ref, {
        readNotificationIds: updated,
        updatedAt: new Date().toISOString()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  // Course administration helpers
  const addCourse = async (
    title: string,
    location: string,
    teacherOrDay: any,
    dayOrPeriod?: any,
    period?: any,
    color?: any
  ) => {
    if (!user) return;
    let finalTeacher = "";
    let finalColor = "blue";
    let finalDay: number;
    let finalPeriod: number;

    if (typeof teacherOrDay === 'number') {
      finalDay = teacherOrDay;
      finalPeriod = dayOrPeriod || 1;
    } else {
      finalTeacher = teacherOrDay || "";
      finalDay = dayOrPeriod || 1;
      finalPeriod = period || 1;
      finalColor = color || "blue";
    }

    const id = 'course-' + Date.now();
    const path = `courses/${id}`;
    const newCourse: Course = {
      id,
      userId: user.uid,
      title,
      location: location || '未指定教室',
      day: finalDay,
      period: finalPeriod,
      teacher: finalTeacher,
      color: finalColor,
      createdAt: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, 'courses', id), newCourse);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const deleteCourse = async (id: string) => {
    if (!user) return;
    const path = `courses/${id}`;
    try {
      await deleteDoc(doc(db, 'courses', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  // Shifts maintenance helpers
  const addShift = async (shiftInput: Omit<Shift, "userId" | "createdAt">) => {
    if (!user) return;
    const id = 'shift-' + Date.now();
    const path = `shifts/${id}`;
    const newShift: Shift = {
      ...shiftInput,
      id,
      userId: user.uid,
      createdAt: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, 'shifts', id), newShift);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const deleteShift = async (id: string) => {
    if (!user) return;
    const path = `shifts/${id}`;
    try {
      await deleteDoc(doc(db, 'shifts', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  // Homework checker checklist helpers
  const addTask = async (title: string, dueDate: string, dueTime: string) => {
    if (!user) return;
    const id = 'task-' + Date.now();
    const path = `tasks/${id}`;
    const newTask: Task = {
      id,
      userId: user.uid,
      title,
      dueDate,
      dueTime: dueTime || '23:59',
      completed: false,
      createdAt: new Date().toISOString()
    };
    try {
      await setDoc(doc(db, 'tasks', id), newTask);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const toggleTaskComplete = async (id: string) => {
    if (!user) return;
    const path = `tasks/${id}`;
    try {
      const taskToToggle = tasks.find(t => t.id === id);
      if (taskToToggle) {
        await updateDoc(doc(db, 'tasks', id), {
          completed: !taskToToggle.completed,
          createdAt: new Date().toISOString() // refresh timestamp to trigger server time match or same timezone
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteTask = async (id: string) => {
    if (!user) return;
    const path = `tasks/${id}`;
    try {
      await deleteDoc(doc(db, 'tasks', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  return (
    <FirebaseContext.Provider value={{
      user,
      userProfile,
      courses,
      shifts,
      tasks,
      loading,
      firebaseConfigured,
      login,
      logout,
      updateProfile,
      updateNotificationPreferences,
      markNotificationRead,
      markAllNotificationsRead,
      addCourse,
      deleteCourse,
      addShift,
      deleteShift,
      addTask,
      toggleTaskComplete,
      deleteTask
    }}>
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
};
