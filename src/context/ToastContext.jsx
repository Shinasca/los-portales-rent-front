import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remove = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({ type = 'info', title, message, duration = 4000 }) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, type, title, message }]);
      if (duration > 0) {
        setTimeout(() => remove(id), duration);
      }
    },
    [remove]
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          zIndex: 2000,
          maxWidth: '380px',
          width: 'calc(100vw - 32px)'
        }}
      >
        {toasts.map((t) => {
          const isError = t.type === 'danger' || t.type === 'error';
          const isSuccess = t.type === 'success';
          const borderLeftColor = isError ? '#B91C1C' : isSuccess ? '#BA9245' : '#287D7B';
          return (
            <div
              key={t.id}
              role="status"
              style={{
                backgroundColor: '#0B1526',
                color: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #1E3352',
                borderLeft: `4px solid ${borderLeftColor}`,
                padding: '14px 16px',
                boxShadow: '0 12px 28px rgba(11, 21, 38, 0.34)',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px'
              }}
            >
              <div style={{ marginTop: '2px', color: isError ? '#FCA5A5' : isSuccess ? '#D4B26E' : '#6AB0CE' }}>
                {isError ? <AlertCircle size={18} /> : isSuccess ? <CheckCircle2 size={18} /> : <Info size={18} />}
              </div>
              <div style={{ flex: 1 }}>
                {t.title && <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '2px' }}>{t.title}</div>}
                {t.message && <div style={{ fontSize: '13px', color: '#CBD5E1' }}>{t.message}</div>}
              </div>
              <button
                type="button"
                onClick={() => remove(t.id)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94A3B8',
                  cursor: 'pointer',
                  padding: '2px'
                }}
                aria-label="Cerrar notificación"
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}
