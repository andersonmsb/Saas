import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  User, 
  Phone, 
  Mail, 
  Calendar as CalendarIcon, 
  CreditCard,
  Clock,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Activity,
  Tag
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { patientService, packageService } from '../services/api';
import { useClinic } from '../contexts/ClinicContext';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '../lib/utils';

export default function PatientProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentClinic } = useClinic();
  const [patient, setPatient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isPackageModalOpen, setIsPackageModalOpen] = useState(false);
  const [availablePackages, setAvailablePackages] = useState<any[]>([]);
  const [selectedPackageId, setSelectedPackageId] = useState('');
  const [assigning, setAssigning] = useState(false);

  const loadPatient = async () => {
    if (!id) return;
    try {
      const data = await patientService.getById(id);
      setPatient(data);
    } catch (error) {
      console.error('Erro ao buscar perfil do paciente:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatient();
  }, [id]);

  const handleOpenPackageModal = async () => {
    if (!currentClinic) return;
    setIsPackageModalOpen(true);
    try {
      const packages = await packageService.list(currentClinic.id);
      setAvailablePackages(packages);
    } catch (error) {
      console.error('Erro ao buscar pacotes:', error);
    }
  };

  const handleAssignPackage = async () => {
    if (!id || !selectedPackageId) return;
    setAssigning(true);
    try {
      await packageService.assignToPatient({
        patientId: id,
        packageId: selectedPackageId
      });
      await loadPatient();
      setIsPackageModalOpen(false);
      setSelectedPackageId('');
    } catch (error) {
      console.error('Erro ao atribuir pacote:', error);
      alert('Erro ao atribuir pacote. Tente novamente.');
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-black text-slate-900">Paciente não encontrado</h2>
        <button onClick={() => navigate('/patients')} className="mt-4 text-brand-500 font-bold hover:underline">
          Voltar para a lista
        </button>
      </div>
    );
  }

  const appointments = patient.appointments || [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => navigate('/patients')}
          className="p-3 bg-white border border-slate-100 rounded-2xl text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-sm"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">{patient.name}</h1>
            <span className="px-3 py-1 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-full border border-slate-900">
              Ativo
            </span>
          </div>
          <p className="text-slate-900 font-bold">Perfil Completo e Histórico</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Coluna Esquerda: Dados Principais */}
        <div className="space-y-8">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm">
            <div className="flex flex-col items-center mb-8">
              <div className="w-24 h-24 bg-indigo-50 text-indigo-500 rounded-full flex items-center justify-center text-4xl font-black shadow-inner border-2 border-white ring-4 ring-indigo-50 mb-4">
                {patient.name[0]}
              </div>
              <h2 className="text-xl font-black text-slate-900 text-center">{patient.name}</h2>
              <p className="text-sm font-black text-slate-900/40 text-center">Cadastrado em {format(new Date(patient.createdAt), "MMMM 'de' yyyy", { locale: ptBR })}</p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Telefone</p>
                  <p className="text-sm font-bold text-slate-900">{patient.phone || 'Não informado'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">E-mail</p>
                  <p className="text-sm font-bold text-slate-900">{patient.email || 'Não informado'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                  <CreditCard size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Documento (CPF)</p>
                  <p className="text-sm font-bold text-slate-900">{patient.cpf || 'Não informado'}</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                  <CalendarIcon size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nascimento</p>
                  <p className="text-sm font-bold text-slate-900">
                    {patient.birthDate ? format(new Date(patient.birthDate), 'dd/MM/yyyy') : 'Não informado'}
                  </p>
                </div>
              </div>
            </div>
            
            <button className="w-full mt-8 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-slate-800 transition-colors">
              Editar Perfil
            </button>
          </div>
        </div>

        {/* Coluna Direita: Tabs e Histórico */}
        <div className="lg:col-span-2 space-y-8">
          {/* Métricas Rápidas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-[2rem] border border-slate-100 p-6 flex flex-col gap-2">
               <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center">
                 <Activity size={20} />
               </div>
               <p className="text-2xl font-black text-slate-900">{appointments.length}</p>
               <p className="text-xs font-black text-slate-900/40 uppercase tracking-widest mt-auto">Total de Consultas</p>
            </div>
            <div className="bg-white rounded-[2rem] border border-slate-100 p-6 flex flex-col gap-2">
               <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                 <CheckCircle2 size={20} />
               </div>
               <p className="text-2xl font-black text-slate-900">
                 {appointments.filter((a: any) => a.status === 'COMPLETED').length}
               </p>
               <p className="text-xs font-black text-slate-900/40 uppercase tracking-widest mt-auto">Concluídas</p>
            </div>
            <div className="bg-white rounded-[2rem] border border-slate-100 p-6 flex flex-col gap-2">
               <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                 <XCircle size={20} />
               </div>
               <p className="text-2xl font-black text-slate-900">
                 {appointments.filter((a: any) => a.status === 'CANCELLED').length}
               </p>
               <p className="text-xs font-black text-slate-900/40 uppercase tracking-widest mt-auto">Faltas/Cancelados</p>
            </div>
          </div>

          {/* Pacotes Ativos */}
          {patient.patientPackages && patient.patientPackages.length > 0 && (
            <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-brand-50/20">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-brand-50 text-brand-500 flex items-center justify-center">
                    <Tag size={18} />
                  </div>
                  <h3 className="text-xl font-black text-slate-900">Pacotes Adquiridos</h3>
                </div>
                <button 
                  onClick={handleOpenPackageModal}
                  className="text-white font-black text-sm bg-slate-900 px-6 py-2.5 rounded-xl hover:bg-brand-600 transition-colors"
                >
                  Novo Pacote
                </button>
              </div>
              
              <div className="divide-y divide-slate-100 px-8">
                {patient.patientPackages.map((pp: any) => (
                  <div key={pp.id} className="py-6 flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-bold text-slate-900">{pp.package?.name}</p>
                        <p className="text-xs font-medium text-slate-500 flex items-center gap-1 mt-1">
                          Restam <span className="text-brand-600 font-bold">{pp.remainingSessions} sessões</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        pp.remainingSessions > 0 ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-900/40'
                      }`}>
                        {pp.remainingSessions > 0 ? 'Ativo' : 'Esgotado'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Histórico de Agendamentos */}
          <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900">Histórico de Agendamentos</h3>
              <button className="text-brand-500 font-bold text-sm hover:underline">Ver todos</button>
            </div>
            
            <div className="divide-y divide-slate-100 px-8">
              {appointments.length > 0 ? appointments.map((appointment: any) => (
                <div key={appointment.id} className="py-6 flex items-center justify-between group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-500 flex items-center justify-center">
                      <Clock size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{appointment.service?.name}</p>
                      <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
                        {format(new Date(appointment.date), "dd 'de' MMMM, HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                      appointment.status === 'COMPLETED' ? 'bg-slate-900 text-white' :
                      appointment.status === 'CANCELLED' ? 'bg-rose-500 text-white' :
                      'bg-slate-900 text-white'
                    }`}>
                      {appointment.status === 'COMPLETED' ? 'Concluída' : appointment.status === 'CANCELLED' ? 'Cancelada' : 'Agendada'}
                    </span>
                    <button className="text-slate-300 hover:text-brand-500 transition-colors">
                      <MoreVertical size={20} />
                    </button>
                  </div>
                </div>
              )) : (
                <div className="py-12 text-center text-slate-500 font-medium">
                  Nenhum agendamento encontrado para este paciente.
                </div>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* Modal de Atribuição de Pacote */}
      <AnimatePresence>
        {isPackageModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setIsPackageModalOpen(false)} 
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }} 
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col"
            >
              <div className="p-8 pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-500 flex items-center justify-center">
                    <Tag size={20} />
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Vender Pacote</h2>
                </div>
                <p className="text-slate-700 font-bold text-sm">Selecione um pacote para atribuir ao paciente.</p>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-900 uppercase tracking-widest px-1">Pacotes Disponíveis</label>
                  <select 
                    value={selectedPackageId} 
                    onChange={(e) => setSelectedPackageId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold outline-none focus:ring-2 focus:ring-brand-500/20"
                  >
                    <option value="">Selecione um pacote...</option>
                    {availablePackages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} - {pkg.sessionsCount} sessões (R$ {Number(pkg.price).toLocaleString('pt-BR')})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedPackageId && (
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <p className="text-emerald-700 text-xs font-bold leading-relaxed">
                      Ao confirmar, o paciente terá acesso às sessões e uma transação de entrada será registrada futuramente.
                    </p>
                  </div>
                )}
              </div>

              <div className="p-8 bg-slate-50 flex gap-4">
                <button 
                  onClick={() => setIsPackageModalOpen(false)}
                  className="flex-1 bg-white text-slate-600 font-bold py-4 rounded-2xl border border-slate-200 hover:bg-slate-100 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleAssignPackage}
                  disabled={assigning || !selectedPackageId}
                  className={cn(
                    "flex-1 text-white font-bold py-4 rounded-2xl transition-all shadow-lg",
                    assigning || !selectedPackageId ? "bg-slate-300 shadow-none cursor-not-allowed" : "bg-brand-500 shadow-brand-500/20 hover:bg-brand-600 active:scale-95"
                  )}
                >
                  {assigning ? "Atribuindo..." : "Confirmar Venda"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
