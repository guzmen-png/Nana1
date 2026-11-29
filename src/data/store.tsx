import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { parseISODate, todayISO } from "../model/dates";
import type { Project } from "../model/types";
import { PROJECT_COLORS } from "../model/types";
import { DEMO_PHOTOS, type PhotoSource } from "./demo";
import { deleteImportFile, loadImportUri, saveImportFile } from "./files";
import { chooseLibraryPhotos, librarySupported, loadLibrary, type LibraryPhoto } from "./library";
import { pickPhotos, type PickedPhoto } from "./pick";

const PROJECTS_KEY = "nana.projects.v1";
const IMPORTS_KEY = "nana.imports.v1";
const LIBRARY_KEY = "nana.library.v1";
const SETTINGS_KEY = "nana.settings.v1";

export type ImportRecord = {
  id: string;
  takenOn: string;
  title: string;
  mime: string;
  width: number;
  height: number;
  uri: string;
};

export type PhotoItem = {
  id: string;
  takenOn: string;
  title: string;
  source: PhotoSource;
  width: number;
  height: number;
  kind: "demo" | "import" | "library";
  deletable: boolean;
};

type Settings = { seeded: boolean; showDemo: boolean };

type StoreValue = {
  ready: boolean;
  projects: Project[];
  photos: PhotoItem[];
  showDemo: boolean;
  selectedDate: string;
  visibleYear: number;
  visibleMonth: number;
  librarySupported: boolean;
  libraryAccess: "all" | "limited" | null;
  libraryBusy: boolean;
  notice: string | null;
  setSelectedDate: (iso: string) => void;
  setVisibleMonth: (year: number, month: number) => void;
  toggleDemo: () => void;
  saveProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  addFromPicker: () => Promise<void>;
  syncLibrary: () => Promise<void>;
  widenLibrary: () => Promise<void>;
  deletePhoto: (photo: PhotoItem) => Promise<void>;
  clearNotice: () => void;
};

const StoreContext = createContext<StoreValue | null>(null);

const SEED_PROJECTS: Project[] = [
  { id: "p-oct-2026", name: "2026년 10월", start: "2026-10-01", end: "2026-10-31", color: PROJECT_COLORS[0] },
  { id: "p-hangang", name: "한강 산책", start: "2026-11-07", end: "2026-11-09", color: PROJECT_COLORS[1] },
  { id: "p-yearend", name: "연말 준비", start: "2026-11-20", end: "2026-12-05", color: PROJECT_COLORS[2] },
];

async function readJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  return JSON.parse(raw) as T;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS);
  const [imports, setImports] = useState<ImportRecord[]>([]);
  const [library, setLibrary] = useState<LibraryPhoto[]>([]);
  const [showDemo, setShowDemo] = useState(true);
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const today = parseISODate(todayISO());
  const [visibleYear, setVisibleYear] = useState(today.getFullYear());
  const [visibleMonth, setVisibleMonthState] = useState(today.getMonth() + 1);
  const [libraryAccess, setLibraryAccess] = useState<"all" | "limited" | null>(null);
  const [libraryBusy, setLibraryBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const settingsRef = useRef<Settings>({ seeded: true, showDemo: true });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [storedProjects, storedImports, storedLibrary, settings] = await Promise.all([
          readJson<Project[]>(PROJECTS_KEY),
          readJson<Omit<ImportRecord, "uri">[]>(IMPORTS_KEY),
          readJson<LibraryPhoto[]>(LIBRARY_KEY),
          readJson<Settings>(SETTINGS_KEY),
        ]);
        let nextProjects = storedProjects ?? [];
        let nextSettings = settings ?? { seeded: false, showDemo: true };
        if (!nextSettings.seeded) {
          nextProjects = SEED_PROJECTS;
          nextSettings = { seeded: true, showDemo: true };
          await AsyncStorage.multiSet([
            [PROJECTS_KEY, JSON.stringify(nextProjects)],
            [SETTINGS_KEY, JSON.stringify(nextSettings)],
          ]);
        }
        const hydrated: ImportRecord[] = [];
        for (const item of storedImports ?? []) {
          const uri = await loadImportUri(item.id, item.mime);
          if (uri) hydrated.push({ ...item, uri });
        }
        if (cancelled) return;
        settingsRef.current = nextSettings;
        setProjects(nextProjects);
        setImports(hydrated);
        setLibrary(storedLibrary ?? []);
        setShowDemo(nextSettings.showDemo);
      } catch (error) {
        if (!cancelled) {
          setNotice(error instanceof Error ? error.message : "저장된 달력을 읽지 못했습니다.");
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistProjects = useCallback((next: Project[]) => {
    setProjects(next);
    void AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(next));
  }, []);

  const persistImports = useCallback((next: ImportRecord[]) => {
    setImports(next);
    const stored = next.map(({ uri: _uri, ...item }) => item);
    void AsyncStorage.setItem(IMPORTS_KEY, JSON.stringify(stored));
  }, []);

  const photos = useMemo<PhotoItem[]>(() => {
    const items: PhotoItem[] = [];
    if (showDemo) {
      for (const photo of DEMO_PHOTOS) {
        items.push({ ...photo, kind: "demo", deletable: false });
      }
    }
    for (const photo of imports) {
      items.push({
        id: photo.id,
        takenOn: photo.takenOn,
        title: photo.title,
        source: { uri: photo.uri },
        width: photo.width,
        height: photo.height,
        kind: "import",
        deletable: true,
      });
    }
    for (const photo of library) {
      items.push({
        id: `library-${photo.id}`,
        takenOn: photo.takenOn,
        title: photo.title,
        source: { uri: photo.uri },
        width: photo.width,
        height: photo.height,
        kind: "library",
        deletable: false,
      });
    }
    return items;
  }, [showDemo, imports, library]);

  const setVisibleMonth = useCallback((year: number, month: number) => {
    setVisibleYear(year);
    setVisibleMonthState(month);
  }, []);

  const toggleDemo = useCallback(() => {
    setShowDemo((current) => {
      const next = !current;
      const settings = { ...settingsRef.current, showDemo: next };
      settingsRef.current = settings;
      void AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      return next;
    });
  }, []);

  const saveProject = useCallback(
    (project: Project) => {
      const exists = projects.some((item) => item.id === project.id);
      persistProjects(exists ? projects.map((item) => (item.id === project.id ? project : item)) : [project, ...projects]);
    },
    [persistProjects, projects],
  );

  const deleteProject = useCallback(
    (id: string) => {
      persistProjects(projects.filter((project) => project.id !== id));
    },
    [persistProjects, projects],
  );

  const rememberPicked = useCallback(
    async (picked: PickedPhoto[]) => {
      const created: ImportRecord[] = [];
      for (const photo of picked) {
        const id = uid("imp");
        const uri = await saveImportFile(id, photo.bytes, photo.mime);
        created.push({
          id,
          takenOn: photo.takenOn,
          title: photo.title,
          mime: photo.mime,
          width: photo.width,
          height: photo.height,
          uri,
        });
      }
      persistImports([...created, ...imports]);
      if (created[0]) {
        const date = parseISODate(created[0].takenOn);
        setSelectedDate(created[0].takenOn);
        setVisibleYear(date.getFullYear());
        setVisibleMonthState(date.getMonth() + 1);
      }
    },
    [imports, persistImports],
  );

  const addFromPicker = useCallback(async () => {
    const result = await pickPhotos(selectedDate);
    if (!result.ok) {
      setNotice(result.message);
      return;
    }
    if (result.photos.length === 0) return;
    await rememberPicked(result.photos);
  }, [rememberPicked, selectedDate]);

  const syncLibrary = useCallback(async () => {
    setLibraryBusy(true);
    const result = await loadLibrary();
    setLibraryBusy(false);
    if (result.status === "unsupported") return;
    if (result.status === "denied" || result.status === "error") {
      setNotice(result.message);
      return;
    }
    setLibrary(result.photos);
    setLibraryAccess(result.access);
    await AsyncStorage.setItem(LIBRARY_KEY, JSON.stringify(result.photos));
    setNotice(
      result.truncated
        ? "최근 2,500장까지 달력에 넣었습니다."
        : result.access === "limited"
          ? "선택한 사진만 불러왔습니다. 더 보려면 사진 선택을 바꿔 주세요."
          : `${result.photos.length}장을 촬영일 기준으로 달력에 넣었습니다.`,
    );
  }, []);

  const widenLibrary = useCallback(async () => {
    await chooseLibraryPhotos();
    await syncLibrary();
  }, [syncLibrary]);

  const deletePhoto = useCallback(
    async (photo: PhotoItem) => {
      if (!photo.deletable) return;
      const record = imports.find((item) => item.id === photo.id);
      if (!record) return;
      await deleteImportFile(record.id, record.mime);
      persistImports(imports.filter((item) => item.id !== record.id));
    },
    [imports, persistImports],
  );

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      projects,
      photos,
      showDemo,
      selectedDate,
      visibleYear,
      visibleMonth,
      librarySupported,
      libraryAccess,
      libraryBusy,
      notice,
      setSelectedDate,
      setVisibleMonth,
      toggleDemo,
      saveProject,
      deleteProject,
      addFromPicker,
      syncLibrary,
      widenLibrary,
      deletePhoto,
      clearNotice: () => setNotice(null),
    }),
    [
      ready,
      projects,
      photos,
      showDemo,
      selectedDate,
      visibleYear,
      visibleMonth,
      libraryAccess,
      libraryBusy,
      notice,
      setVisibleMonth,
      toggleDemo,
      saveProject,
      deleteProject,
      addFromPicker,
      syncLibrary,
      widenLibrary,
      deletePhoto,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const value = useContext(StoreContext);
  if (!value) throw new Error("StoreProvider가 없습니다.");
  return value;
}
