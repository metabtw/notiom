import { useMemo } from "react";
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { useDataStore, TaskStatus, Task } from "../../store/useDataStore";
import { useAppStore } from "../../store/useAppStore";

// BlockNote dökümanından tüm checkbox'ları (checkListItem) çıkaran yardımcı fonksiyon
const extractTasks = (blocks: any[]): { id: string, title: string, status: TaskStatus }[] => {
  let tasks: { id: string, title: string, status: TaskStatus }[] = [];
  for (const block of blocks) {
    if (block.type === 'checkListItem') {
      let title = '';
      if (Array.isArray(block.content)) {
        title = block.content.map((c: any) => c.text || '').join('');
      }
      tasks.push({
        id: block.id,
        title: title || 'İsimsiz Görev',
        status: block.props?.isChecked ? 'done' : 'todo'
      });
    }
    if (block.children && block.children.length > 0) {
      tasks = tasks.concat(extractTasks(block.children));
    }
  }
  return tasks;
};

// Kanban/Tasks sayfasında durumu değişen görevleri editöre yansıtan yardımcı fonksiyon
const patchContentWithTasks = (blocks: any[], tasks: Task[]): any[] => {
  if (!Array.isArray(blocks)) return blocks;
  return blocks.map(block => {
    const newBlock = { ...block };
    if (newBlock.type === 'checkListItem') {
      const task = tasks.find(t => t.id === newBlock.id);
      if (task) {
        newBlock.props = {
          ...newBlock.props,
          isChecked: task.status === 'done'
        };
      }
    }
    if (newBlock.children && newBlock.children.length > 0) {
      newBlock.children = patchContentWithTasks(newBlock.children, tasks);
    }
    return newBlock;
  });
};

export function NoteEditor() {
  const { activeNoteId, theme } = useAppStore();
  const { notes, updateNote, tasks, syncTasksFromNote } = useDataStore();
  
  const activeNote = notes.find(n => n.id === activeNoteId);

  // Editör yüklenirken Kanban'daki güncel görev durumlarını içeriğe yedir
  const initialContent = useMemo(() => {
    if (!activeNote?.content) return undefined;
    try {
      const parsed = JSON.parse(activeNote.content);
      return patchContentWithTasks(parsed, tasks);
    } catch (e) {
      return undefined;
    }
  }, [activeNote?.content, tasks]);

  // Editör içeriğini başlat
  const editor = useCreateBlockNote({
    initialContent: initialContent,
  });

  if (!activeNote) {
    return (
      <div className="flex h-full items-center justify-center text-gray-400 dark:text-gray-500">
        Lütfen sol menüden bir not seçin veya yeni bir not oluşturun.
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto pb-32">
      <input
        type="text"
        value={activeNote.title}
        onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
        className="text-4xl font-bold text-gray-900 dark:text-gray-100 border-none outline-none w-full mb-8 bg-transparent px-12 placeholder:text-gray-300 dark:placeholder:text-gray-600"
        placeholder="Not Başlığı..."
      />
      <BlockNoteView 
        editor={editor} 
        theme={theme === 'dark' ? 'dark' : 'light'}
        onChange={() => {
          const document = editor.document;
          // Editör her değiştiğinde içeriği JSON olarak store'a kaydet
          updateNote(activeNote.id, { content: JSON.stringify(document) });
          
          // Checkbox'ları bul ve global görevler listesiyle senkronize et
          const editorTasks = extractTasks(document);
          syncTasksFromNote(activeNote.id, editorTasks);
        }}
      />
    </div>
  );
}


