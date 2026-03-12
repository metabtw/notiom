import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/core/fonts/inter.css";
import "@blocknote/mantine/style.css";
import { useDataStore } from "../../store/useDataStore";
import { useAppStore } from "../../store/useAppStore";

export function NoteEditor() {
  const { activeNoteId } = useAppStore();
  const { notes, updateNote } = useDataStore();
  
  const activeNote = notes.find(n => n.id === activeNoteId);

  // Editör içeriğini başlat
  const editor = useCreateBlockNote({
    initialContent: activeNote?.content ? JSON.parse(activeNote.content) : undefined,
  });

  if (!activeNote) {
    return (
      <div className="flex h-full items-center justify-center text-gray-400">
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
        className="text-4xl font-bold text-gray-900 border-none outline-none w-full mb-8 bg-transparent px-12 placeholder:text-gray-300"
        placeholder="Not Başlığı..."
      />
      <BlockNoteView 
        editor={editor} 
        theme="light"
        onChange={() => {
          // Editör her değiştiğinde içeriği JSON olarak store'a kaydet
          updateNote(activeNote.id, { content: JSON.stringify(editor.document) });
        }}
      />
    </div>
  );
}
