import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiRequest, ApiRecord, isRecord, recordFrom, valueOf } from '@/lib/api';

const SESSION_KEY = 'alamira_patient_session';

export type Patient = ApiRecord;

export type PatientSession = {
  patient: Patient;
  patientId: string;
};

type AuthContextValue = {
  session: PatientSession | null;
  ready: boolean;
  login: (phone: string, password: string) => Promise<void>;
  register: (data: { name: string; phone: string; email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function findPatient(payload: unknown): Patient | null {
  const direct = recordFrom(payload, ['patient', 'user', 'account']);
  if (direct && (valueOf(direct, ['id', 'patient_id', 'patientId']) || valueOf(direct, ['name', 'phone']))) {
    return direct;
  }
  if (isRecord(payload) && isRecord(payload.data)) {
    return findPatient(payload.data);
  }
  return null;
}

function patientIdOf(patient: Patient): string | null {
  return valueOf(patient, ['id', 'patient_id', 'patientId']);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<PatientSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(SESSION_KEY)
      .then((raw) => {
        if (!raw) return;
        try {
          const saved = JSON.parse(raw) as PatientSession;
          if (saved?.patient && saved?.patientId) setSession(saved);
        } catch {
          // An invalid local session is ignored and replaced by a fresh login.
        }
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      ready,
      async login(phone, password) {
        const payload = await apiRequest('login', {
          method: 'POST',
          body: { phone: phone.trim(), password },
        });
        const patient = findPatient(payload);
        const patientId = patient ? patientIdOf(patient) : null;
        if (!patient || !patientId) {
          throw new Error('تم تسجيل الدخول، لكن بيانات المريض لم تصل من الخدمة.');
        }
        const next = { patient, patientId };
        await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(next));
        setSession(next);
      },
      async register(data) {
        await apiRequest('register', {
          method: 'POST',
          body: {
            name: data.name.trim(),
            phone: data.phone.trim(),
            email: data.email.trim(),
            password: data.password,
          },
        });
      },
      async logout() {
        await SecureStore.deleteItemAsync(SESSION_KEY);
        setSession(null);
      },
    }),
    [ready, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}