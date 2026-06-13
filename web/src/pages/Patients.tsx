import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  User, 
  Phone, 
  Mail, 
  ChevronRight,
  Sparkles,
  Calendar,
  X
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useClinic } from '../contexts/ClinicContext';
import { patientService } from '../services/api';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function Patients() {
  const { currentClinic } = useClinic();
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');

  const fetchPatients = useCallback(async () => {
    if (!currentClinic) return;
    setLoading(true);
    try {
      const data = await patientService.list(currentClinic.id);
      setPatients(data);
    } catch (error) {
      console.error('Erro ao buscar pacientes:', error);
    } finally {
      setLoading(false);
    }
  }, [currentClinic]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const handleCreatePatient = async () => {
    if (!currentClinic || !name || !email) return;
    try {
      await patientService.create({
        name,
        email,
        phone,
        birthDate: birthDate ? new Date(birthDate).toISOString() : undefined,
        clinicId: currentClinic.id
      });
      setIsModalOpen(false);
      fetchPatients();
      // Reset form
      setName(''); setEmail(''); setPhone(''); setBirthDate('');
    } catch (error) {
      console.error('Erro ao criar paciente:', error);
    }
  };

  const filteredPatients = patients.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.phone?.includes(searchTerm)
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Clientes</h1>
          <p className="text-slate-900 font-bold">Gerencie sua base de clientes e históricos.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-slate-900/10 hover:bg-brand-600 transition-all active:scale-95"
        >
          <Plus size={18} />
          Cadastrar Cliente
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-500 transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Buscar por nome, e-mail ou telefone..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-[1.5rem] py-4 pl-12 pr-4 text-slate-900 font-bold shadow-sm focus:ring-4 focus:ring-brand-500/5 outline-none transition-all"
          />
        </div>
        <button className="flex items-center gap-2 bg-white px-6 py-4 rounded-[1.5rem] border border-slate-900 text-slate-900 font-black shadow-sm hover:bg-slate-50 transition-all">
          <Filter size={20} />
          Filtros Avançados
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-black text-slate-900 uppercase tracking-widest">Cliente</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-900 uppercase tracking-widest">Contato</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-900 uppercase tracking-widest">Última Visita</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-900 uppercase tracking-widest text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="px-8 py-6 h-20 bg-slate-50/50" />
                  </tr>
                ))
              ) : filteredPatients.map((patient) => (
                <tr 
                  key={patient.id} 
                  className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/patients/${patient.id}`)}
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center font-black text-white border border-slate-900 group-hover:bg-brand-600 transition-all">
                        {patient.name?.[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-black text-slate-900 group-hover:text-brand-600 transition-colors">{patient.name}</p>
                        <p className="text-xs font-black text-slate-900/40">Cliente desde {new Date(patient.createdAt).getFullYear()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-slate-900 text-sm font-bold">
                        <Phone size={14} className="text-slate-400" />
                        {patient.phone || 'Sem telefone'}
                      </div>
                      <div className="flex items-center gap-2 text-slate-900/60 text-xs font-bold">
                        <Mail size={14} className="text-slate-400" />
                        {patient.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-slate-900 text-sm font-black">
                       <Calendar size={14} className="text-slate-400" />
                       {patient.appointments?.[0] 
                         ? format(new Date(patient.appointments[0].startTime), "dd 'de' MMM", { locale: ptBR })
                         : 'Nenhum registro'
                       }
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button className="p-2 text-slate-400 hover:text-brand-500 hover:bg-brand-50 rounded-xl transition-all">
                         <MoreVertical size={18} />
                       </button>
                       <button 
                         className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-xl transition-all"
                         onClick={(e) => {
                           e.stopPropagation();
                           navigate(`/patients/${patient.id}`);
                         }}
                       >
                         <ChevronRight size={20} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Cadastro */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setIsModalOpen(false)} 
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }} 
              className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden"
            >
               <div className="p-8 border-b border-slate-50 flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Novo Cliente</h2>
                    <p className="text-slate-700 font-bold text-sm">Preencha os dados básicos para o cadastro.</p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-all"><X size={20} /></button>
               </div>
               
               <div className="p-8 space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest ml-1">Nome Completo</label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ex: Maria Oliveira" 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" 
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">E-mail</label>
                      <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="maria@email.com" 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">WhatsApp</label>
                      <input 
                        type="tel" 
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="(00) 00000-0000" 
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none" 
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Data de Nascimento</label>
                    <input 
                      type="date" 
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none" 
                    />
                  </div>
               </div>

               <div className="p-8 bg-slate-50 flex gap-4">
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-500 font-bold py-4 rounded-2xl hover:bg-slate-100 transition-all cursor-pointer">Cancelar</button>
                  <button onClick={handleCreatePatient} className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all shadow-lg active:scale-95 cursor-pointer">Cadastrar</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
