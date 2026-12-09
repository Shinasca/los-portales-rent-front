import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  propiedadService,
  departamentosService,
  citasService,
  serviciosCatalogoService,
  syncAllFromBackend,
  isBackendOnline
} from '../services/storageService';

const DataContext = createContext();

export function DataProvider({ children }) {
  const [propiedad, setPropiedad] = useState(null);
  const [departamentos, setDepartamentos] = useState([]);
  const [citas, setCitas] = useState([]);
  const [servicios, setServicios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendOnline, setBackendOnline] = useState(() => isBackendOnline());

  const readFromMemory = useCallback(() => {
    const prop = propiedadService.get();
    setPropiedad(prop ? { ...prop } : null);
    setDepartamentos([...departamentosService.getAll()]);
    setCitas([...citasService.getAll()]);
    setServicios([...serviciosCatalogoService.getAll()]);
    setBackendOnline(isBackendOnline());
  }, []);

  const refreshAll = useCallback(async () => {
    const ok = await syncAllFromBackend();
    readFromMemory();
    setLoading(false);
    return ok;
  }, [readFromMemory]);

  useEffect(() => {
    refreshAll();

    const handleStorageUpdate = () => readFromMemory();
    const handleBackendStatus = (e) => {
      setBackendOnline(Boolean(e.detail?.online));
    };
    const handleFocus = () => {
      syncAllFromBackend().then(readFromMemory);
    };

    window.addEventListener('alq_storage_updated', handleStorageUpdate);
    window.addEventListener('alq_backend_status', handleBackendStatus);
    window.addEventListener('focus', handleFocus);

    const interval = setInterval(() => {
      syncAllFromBackend().then(readFromMemory);
    }, 15000);

    return () => {
      window.removeEventListener('alq_storage_updated', handleStorageUpdate);
      window.removeEventListener('alq_backend_status', handleBackendStatus);
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, [refreshAll, readFromMemory]);

  return (
    <DataContext.Provider
      value={{
        propiedad,
        departamentos,
        citas,
        servicios,
        loading,
        backendOnline,
        refreshAll
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData debe usarse dentro de DataProvider');
  return ctx;
}
