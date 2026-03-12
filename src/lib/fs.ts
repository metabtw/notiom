import { readTextFile, writeTextFile, exists, BaseDirectory, mkdir } from '@tauri-apps/plugin-fs';
import { DataState } from '../store/useDataStore';

const DATA_FILE = 'blocknote_data.json';

// Tauri ortamında olup olmadığımızı kontrol eden yardımcı fonksiyon
declare global {
  interface Window {
    __TAURI__: any;
  }
}

export const isTauri = () => {
  return typeof window !== 'undefined' && window.__TAURI__ !== undefined;
};

// Uygulama ilk açıldığında klasör yapısını kontrol et ve oluştur
export const initFileSystem = async () => {
  if (!isTauri()) return;
  
  try {
    const dataDirExists = await exists('', { baseDir: BaseDirectory.AppData });
    if (!dataDirExists) {
      await mkdir('', { baseDir: BaseDirectory.AppData, recursive: true });
    }
  } catch (error) {
    console.error('Dosya sistemi başlatılamadı:', error);
  }
};

// Verileri yerel diske kaydet
export const saveToLocalDisk = async (data: Partial<DataState>) => {
  if (!isTauri()) {
    // Web ortamındaysak localStorage'a kaydet (Geliştirme/Önizleme için)
    localStorage.setItem(DATA_FILE, JSON.stringify(data));
    return;
  }

  try {
    // Sadece serialize edilebilir verileri kaydet (fonksiyonları hariç tut)
    const dataToSave = {
      folders: data.folders,
      notes: data.notes,
      tasks: data.tasks,
    };
    
    await writeTextFile(DATA_FILE, JSON.stringify(dataToSave, null, 2), { 
      baseDir: BaseDirectory.AppData 
    });
  } catch (error) {
    console.error('Veri kaydedilemedi:', error);
  }
};

// Verileri yerel diskten oku
export const loadFromLocalDisk = async (): Promise<Partial<DataState> | null> => {
  if (!isTauri()) {
    // Web ortamındaysak localStorage'dan oku
    const saved = localStorage.getItem(DATA_FILE);
    return saved ? JSON.parse(saved) : null;
  }

  try {
    const fileExists = await exists(DATA_FILE, { baseDir: BaseDirectory.AppData });
    if (!fileExists) return null;

    const content = await readTextFile(DATA_FILE, { baseDir: BaseDirectory.AppData });
    return JSON.parse(content);
  } catch (error) {
    console.error('Veri okunamadı:', error);
    return null;
  }
};

