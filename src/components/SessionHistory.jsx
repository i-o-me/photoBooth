import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'photobooth_sessions';
const MAX_SESSIONS = 3;

function loadSessions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveSessions(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  } catch {
    console.warn('Failed to save session history');
  }
}

export function useSessionHistory() {
  const [sessions, setSessions] = useState(() => loadSessions());

  const saveSession = useCallback((compositeUrl) => {
    if (!compositeUrl) return;
    const newSession = {
      id: Date.now(),
      url: compositeUrl,
      date: new Date().toLocaleString(),
    };
    setSessions((prev) => {
      const updated = [newSession, ...prev].slice(0, MAX_SESSIONS);
      saveSessions(updated);
      return updated;
    });
  }, []);

  const deleteSession = useCallback((id) => {
    setSessions((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      saveSessions(updated);
      return updated;
    });
  }, []);

  const clearAll = useCallback(() => {
    setSessions([]);
    saveSessions([]);
  }, []);

  return { sessions, saveSession, deleteSession, clearAll };
}

export default function SessionHistory({ sessions, onDelete, onClearAll, onDownload }) {
  const [expanded, setExpanded] = useState(false);

  if (sessions.length === 0) return null;

  return (
    <div className="w-full">
      <button
        onClick={() => setExpanded((p) => !p)}
        className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 uppercase tracking-[0.2em] font-semibold transition-colors cursor-pointer"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        Session History ({sessions.length})
        <span className={`ml-auto transition-transform ${expanded ? 'rotate-180' : ''}`}>▾</span>
      </button>

      {expanded && (
        <div className="mt-3 flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex justify-end">
            <button
              onClick={onClearAll}
              className="text-xs text-rose-400 hover:text-rose-300 uppercase tracking-widest font-semibold transition-colors cursor-pointer"
            >
              Clear All
            </button>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {sessions.map((session) => (
              <div key={session.id} className="relative group rounded-xl overflow-hidden border border-slate-700 bg-slate-900/60">
                <img
                  src={session.url}
                  alt="Past session"
                  className="w-full object-cover aspect-[1/2]"
                />
                <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/60 transition-all flex flex-col items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() => onDownload(session.url, session.id)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-sky-400/90 text-white shadow-md hover:scale-105 transition-transform cursor-pointer"
                    title="Download"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDelete(session.id)}
                    className="w-8 h-8 flex items-center justify-center rounded-full bg-rose-500/90 text-white shadow-md hover:scale-105 transition-transform cursor-pointer"
                    title="Delete"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="absolute bottom-0 left-0 right-0 text-[9px] text-slate-300 bg-slate-950/70 px-2 py-1 text-center truncate">
                  {session.date}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
