// src/context/AuthContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MOCK_USERS, makeSeedMemos } from '../data';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null);
  const [memos, setMemos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Restore session on app start
  useEffect(() => {
    AsyncStorage.getItem('user').then(json => {
      if (json) {
        const u = JSON.parse(json);
        setUser(u);
        setMemos(makeSeedMemos(u));
      }
      setLoading(false);
    });
  }, []);

  const login = (username, password) => {
    const found = MOCK_USERS.find(
      u => u.username === username.trim().toLowerCase() && u.password === password
    );
    if (!found) return { ok: false, error: 'Username atau password salah' };
    AsyncStorage.setItem('user', JSON.stringify(found));
    setUser(found);
    setMemos(makeSeedMemos(found));
    return { ok: true };
  };

  const logout = () => {
    AsyncStorage.removeItem('user');
    setUser(null);
    setMemos([]);
  };

  const upsertMemo = (updated) => {
    setMemos(ms => {
      const idx = ms.findIndex(m => m.id === updated.id);
      if (idx >= 0) {
        const n = [...ms]; n[idx] = updated; return n;
      }
      return [...ms, { ...updated, id: updated.id || Date.now() }];
    });
  };

  const handleOnHandAction = (memoId, action, reason, addAttach) => {
    setMemos(ms => ms.map(m => {
      if (m.id !== memoId) return m;
      const targetIdx = m.approvalSteps.findIndex(s => s.name === user.name && s.status === 'pending');
      const steps = m.approvalSteps.map((s, idx) => {
        if (idx === targetIdx) {
          const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
          return { ...s, status: action === 'approve' ? 'approved' : 'rejected', note: reason, date: now, addAttach };
        }
        return s;
      });
      const allDone = steps.every(s => s.status === 'approved');
      const anyRej  = steps.some(s => s.status === 'rejected');
      return { ...m, approvalSteps: steps, overallStatus: anyRej ? 'Rejected' : allDone ? 'Approved' : 'In Progress' };
    }));
  };

  return (
    <AuthContext.Provider value={{ user, memos, loading, login, logout, upsertMemo, handleOnHandAction }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
