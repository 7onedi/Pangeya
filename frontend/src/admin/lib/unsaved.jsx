import { createContext, useContext, useEffect, useId, useMemo, useRef } from 'react';

const LEAVE_TEXT = 'Є незбережені зміни. Вийти без збереження?';
const NOOP = { setDirty: () => {}, confirmLeave: () => true };
const UnsavedContext = createContext(null);

// Збирає, які форми зараз мають незбережені зміни. Попереджає при закритті/перезавантаженні вкладки
// (beforeunload) і дає confirmLeave() для внутрішніх посилань адмінки.
export const UnsavedProvider = ({ children }) => {
  const dirtyIds = useRef(new Set());

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (dirtyIds.current.size === 0) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, []);

  const api = useMemo(
    () => ({
      setDirty: (id, dirty) => (dirty ? dirtyIds.current.add(id) : dirtyIds.current.delete(id)),
      confirmLeave: () => dirtyIds.current.size === 0 || window.confirm(LEAVE_TEXT),
    }),
    []
  );

  return <UnsavedContext.Provider value={api}>{children}</UnsavedContext.Provider>;
};

// Без провайдера (наприклад, редактор у тесті окремо) охорона просто вимкнена
export const useUnsaved = () => useContext(UnsavedContext) ?? NOOP;

// Редактор повідомляє, що має незбережені зміни
export const useUnsavedGuard = (dirty) => {
  const id = useId();
  const { setDirty } = useUnsaved();
  useEffect(() => {
    setDirty(id, dirty);
    return () => setDirty(id, false);
  }, [id, dirty, setDirty]);
};
