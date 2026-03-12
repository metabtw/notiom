import { useEffect, useState } from 'react';
import { AppLayout } from './components/layout/AppLayout';
import { useAppStore } from './store/useAppStore';
import { useDataStore, Folder, Note, Task } from './store/useDataStore';
import { NoteEditor } from './components/editor/NoteEditor';
import { KanbanBoard } from './components/kanban/KanbanBoard';
import { TaskList } from './components/tasks/TaskList';
import { auth, db, signInWithGoogle } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { LogIn } from 'lucide-react';
import { handleFirestoreError, OperationType } from './lib/errorHandling';

export default function App() {
  const { activeView, activeNoteId, theme } = useAppStore();
  const { setFolders, setNotes, setTasks, setIsLoaded, isLoaded } = useDataStore();
  const [user, setUser] = useState(auth.currentUser);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (!isAuthReady) return;
    if (!user) {
      setIsLoaded(true);
      return;
    }

    setIsLoaded(false);

    const qFolders = query(collection(db, 'folders'), where('userId', '==', user.uid));
    const unsubFolders = onSnapshot(qFolders, (snapshot) => {
      const folders: Folder[] = [];
      snapshot.forEach((doc) => folders.push(doc.data() as Folder));
      setFolders(folders);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'folders');
    });

    const qNotes = query(collection(db, 'notes'), where('userId', '==', user.uid));
    const unsubNotes = onSnapshot(qNotes, (snapshot) => {
      const notes: Note[] = [];
      snapshot.forEach((doc) => notes.push(doc.data() as Note));
      setNotes(notes);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'notes');
    });

    const qTasks = query(collection(db, 'tasks'), where('userId', '==', user.uid));
    const unsubTasks = onSnapshot(qTasks, (snapshot) => {
      const tasks: Task[] = [];
      snapshot.forEach((doc) => tasks.push(doc.data() as Task));
      setTasks(tasks);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'tasks');
    });

    // Mark as loaded after initial fetch (a bit hacky but works for small apps)
    setTimeout(() => setIsLoaded(true), 1000);

    return () => {
      unsubFolders();
      unsubNotes();
      unsubTasks();
    };
  }, [user, isAuthReady, setFolders, setNotes, setTasks, setIsLoaded]);

  if (!isAuthReady || (user && !isLoaded)) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-gray-950">
        <div className="animate-pulse text-gray-400 dark:text-gray-500">Yükleniyor...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="max-w-md w-full p-8 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-800 text-center">
          <div className="w-16 h-16 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
            M
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">MetaNote'a Hoş Geldiniz</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            Notlarınızı ve görevlerinizi tüm cihazlarınızda senkronize etmek için giriş yapın.
          </p>
          <button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors font-medium"
          >
            <LogIn className="w-5 h-5" />
            Google ile Giriş Yap
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out h-full">
        {activeView === 'notes' && (
          <NoteEditor key={activeNoteId || 'empty'} />
        )}

        {activeView === 'kanban' && (
          <KanbanBoard />
        )}

        {activeView === 'tasks' && (
          <TaskList />
        )}
      </div>
    </AppLayout>
  );
}
