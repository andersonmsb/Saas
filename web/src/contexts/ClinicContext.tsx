import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { api } from '../lib/axios';
import { useAuth } from './AuthContext';

interface Clinic {
  id: string;
  name: string;
  slug: string;
  role: string;
}

interface ClinicContextData {
  currentClinic: Clinic | null;
  clinics: Clinic[];
  loading: boolean;
  selectClinic: (clinicId: string) => void;
}

const ClinicContext = createContext<ClinicContextData>({} as ClinicContextData);

export function ClinicProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [currentClinic, setCurrentClinic] = useState<Clinic | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(true);
      api.get('/clinics/my-clinics')
        .then(response => {
          const list = response.data.clinics;
          setClinics(list);
          
          if (list.length > 0) {
            // Tenta recuperar a última clínica selecionada ou pega a primeira
            const savedClinicId = localStorage.getItem('@esthify:clinicId');
            const found = list.find((c: Clinic) => c.id === savedClinicId);
            setCurrentClinic(found || list[0]);
          }
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setClinics([]);
      setCurrentClinic(null);
      setLoading(false);
    }
  }, [isAuthenticated]);

  function selectClinic(clinicId: string) {
    const found = clinics.find(c => c.id === clinicId);
    if (found) {
      setCurrentClinic(found);
      localStorage.setItem('@esthify:clinicId', clinicId);
    }
  }

  return (
    <ClinicContext.Provider value={{ currentClinic, clinics, loading, selectClinic }}>
      {children}
    </ClinicContext.Provider>
  );
}

export const useClinic = () => useContext(ClinicContext);
