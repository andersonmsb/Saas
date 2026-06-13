import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  UserPlus, 
  Mail, 
  Shield, 
  MoreHorizontal, 
  X,
  CheckCircle2,
  AlertCircle,
  User as UserIcon,
  ShieldCheck,
  Stethoscope,
  Trash2
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useClinic } from '../contexts/ClinicContext';
import { membershipService } from '../services/api';

const roleLabels: any = {
  ADMIN: 'Administrador',
  PROFESSIONAL: 'Profissional',
  RECEPTIONIST: 'Repcecionista',
};

const roleColors: any = {
  ADMIN: 'bg-slate-900 text-white border-slate-900',
  PROFESSIONAL: 'bg-slate-900 text-white border-slate-900',
  RECEPTIONIST: 'bg-slate-900 text-white border-slate-900',
};

export default function Team() {
  const { currentClinic } = useClinic();
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('123456'); // Senha padrão inicial
  const [role, setRole] = useState('PROFESSIONAL');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchMembers = useCallback(async () => {
    if (!currentClinic) return;
    setLoading(true);
    try {
      const data = await membershipService.list(currentClinic.id);
      setMembers(data);
    } catch (error) {
      console.error('Erro ao buscar membros:', error);
    } finally {
      setLoading(false);
    }
  }, [currentClinic]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const handleSave = async () => {
    if (!currentClinic || !name || !email) return;
    setSaving(true);
    setError('');
    
    try {
      await membershipService.create({
        name,
        email,
        password,
        role,
        clinicId: currentClinic.id
      });
      setIsModalOpen(false);
      fetchMembers();
      // Reset form
      setName('');
      setEmail('');
      setRole('PROFESSIONAL');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao adicionar membro.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMember = async (userId: string) => {
    if (!currentClinic) return;
    if (!confirm('Tem certeza que deseja remover este membro da clínica?')) return;

    try {
      await membershipService.delete(currentClinic.id, userId);
      fetchMembers();
    } catch (error) {
      console.error('Erro ao remover membro:', error);
      alert('Erro ao remover membro. Tente novamente.');
    }
  };

  return (
    <div className="space-y-8 text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Equipe</h1>
          <p className="text-slate-900 font-bold">Gerencie os profissionais e acessos da sua clínica.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-slate-900/10 hover:bg-brand-600 transition-all active:scale-95"
        >
          <UserPlus size={18} />
          Adicionar Membro
        </button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center">
            <UserIcon size={24} />
          </div>
          <div>
            <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Total</p>
            <h3 className="text-2xl font-black text-slate-900">{members.length} membros</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Admins</p>
            <h3 className="text-2xl font-black text-slate-900">{members.filter(m => m.role === 'ADMIN').length} chefes</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center">
            <Stethoscope size={24} />
          </div>
          <div>
            <p className="text-xs font-black text-slate-900 uppercase tracking-widest">Atendimento</p>
            <h3 className="text-2xl font-black text-slate-900">{members.filter(m => m.role === 'PROFESSIONAL').length} profissionais</h3>
          </div>
        </div>
      </div>

      {/* Members List */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-8 py-6 text-[10px] font-black text-slate-900 uppercase tracking-widest">Membro</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-900 uppercase tracking-widest">Cargo</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-900 uppercase tracking-widest">Status</th>
                <th className="px-8 py-6 text-[10px] font-black text-slate-900 uppercase tracking-widest text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} className="animate-pulse border-b border-slate-50">
                    <td colSpan={4} className="px-8 py-6 h-16 bg-slate-50/50" />
                  </tr>
                ))
              ) : members.map((member) => (
                <tr key={member.id} className="group hover:bg-slate-50/50 transition-colors border-b border-slate-50 last:border-0">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center font-black text-white border border-slate-900 group-hover:bg-brand-600 transition-all">
                        {member.name[0]}
                      </div>
                      <div>
                        <p className="font-black text-slate-900">{member.name}</p>
                        <p className="text-xs font-black text-slate-900/60">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <span className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                      roleColors[member.role]
                    )}>
                      {roleLabels[member.role]}
                    </span>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                       <span className="text-xs font-bold text-slate-600">Ativo</span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button onClick={() => handleDeleteMember(member.id)} className="p-2 hover:bg-rose-50 rounded-xl text-slate-300 hover:text-rose-500 transition-all border border-transparent hover:border-rose-100">
                         <Trash2 size={18} />
                       </button>
                       <button className="p-2 hover:bg-white rounded-xl text-slate-300 hover:text-slate-600 border border-transparent hover:border-slate-200 transition-all">
                         <MoreHorizontal size={20} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col">
               <div className="p-8 pb-4 flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">Adicionar Membro</h2>
                    <p className="text-slate-700 font-bold text-sm">Convide um profissional para sua equipe.</p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400"><X size={20} /></button>
               </div>
               
               <div className="p-8 space-y-5">
                  {error && (
                    <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl flex gap-3 text-rose-600 text-sm font-bold">
                       <AlertCircle size={20} className="flex-shrink-0" />
                       {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest ml-1">Nome Completo</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Dr. Rodrigo Silva" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest ml-1">E-mail (Login)</label>
                    <div className="relative">
                       <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                       <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="rodrigo@email.com" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 pl-12 font-bold text-slate-900 outline-none" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest ml-1">Cargo / Função</label>
                    <div className="grid grid-cols-3 gap-2">
                       {['PROFESSIONAL', 'ADMIN', 'RECEPTIONIST'].map(r => (
                         <button
                           key={r}
                           onClick={() => setRole(r)}
                           className={cn(
                             "py-3 rounded-xl font-bold text-[10px] uppercase tracking-wider border-2 transition-all cursor-pointer",
                             role === r 
                               ? "bg-slate-900 border-slate-900 text-white" 
                               : "bg-white border-slate-100 text-slate-400 hover:border-slate-200"
                           )}
                         >
                           {roleLabels[r]}
                         </button>
                       ))}
                    </div>
                  </div>

                  <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex gap-3">
                     <Shield className="text-indigo-500" size={20} />
                     <p className="text-[11px] text-indigo-700 font-medium leading-relaxed">
                        O membro receberá uma senha padrão (123456) e poderá alterá-la no primeiro acesso.
                     </p>
                  </div>
               </div>

               <div className="p-8 bg-slate-50 flex gap-4">
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-500 font-bold py-4 rounded-2xl hover:bg-slate-100 transition-all">Cancelar</button>
                  <button 
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
                  >
                    {saving ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Plus size={20} />}
                    Adicionar Membro
                  </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
