import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Clock, 
  DollarSign, 
  Tag,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useClinic } from '../contexts/ClinicContext';
import { servicesService, packageService } from '../services/api';

export default function Services() {
  const { currentClinic } = useClinic();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'SERVICES' | 'PACKAGES'>('SERVICES');
  const [services, setServices] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<any>(null);

  // Form states
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('60');
  const [category, setCategory] = useState('');

  const fetchData = useCallback(async () => {
    if (!currentClinic) return;
    setLoading(true);
    try {
      if (activeTab === 'SERVICES') {
        const data = await servicesService.list(currentClinic.id);
        setServices(data);
      } else {
        const data = await packageService.list(currentClinic.id);
        setPackages(data);
      }
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
    } finally {
      setLoading(false);
    }
  }, [currentClinic, activeTab]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const categories = ['Todos', ...Array.from(new Set(services.map(s => s.category).filter(Boolean)))];

  const filteredServices = services.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'Todos' || s.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredPackages = packages.filter(p => {
    return p.name.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const handleOpenModal = (service?: any) => {
    if (service) {
      setSelectedService(service);
      setName(service.name);
      setDescription(service.description || '');
      setPrice(service.price.toString());
      setDuration(service.durationMinutes.toString());
      setCategory(service.category || '');
    } else {
      setSelectedService(null);
      setName('');
      setDescription('');
      setPrice('');
      setDuration('60');
      setCategory('');
    }
    setIsModalOpen(true);
  };

  const handleSave = async () => {
    if (!currentClinic || !name || !price || !duration) {
      alert('Preencha os campos obrigatórios: Nome, Preço e Duração.');
      return;
    }

    const parsedPrice = parseFloat(price);
    const parsedDuration = parseInt(duration);

    if (isNaN(parsedPrice) || parsedPrice < 0) {
      alert('Preço inválido.');
      return;
    }

    if (isNaN(parsedDuration) || parsedDuration <= 0) {
      alert('Duração inválida.');
      return;
    }

    const payload = {
      name,
      description: description || undefined,
      price: parsedPrice,
      durationMinutes: parsedDuration,
      category: category || undefined,
      clinicId: currentClinic.id,
    };

    try {
      if (selectedService) {
        await servicesService.update(selectedService.id, payload);
      } else {
        await servicesService.create(payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      console.error('Erro ao salvar serviço:', error);
      alert(error.response?.data?.message || 'Erro ao salvar o serviço. Verifique os dados.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente excluir este serviço?')) return;
    try {
      await servicesService.delete(id);
      fetchData();
    } catch (error) {
      console.error('Erro ao excluir serviço:', error);
    }
  };

  return (
    <div className="space-y-8 text-slate-900">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Serviços</h1>
          <p className="text-slate-900 font-bold">Gerencie seu catálogo de procedimentos e preços.</p>
        </div>
        <button 
          onClick={() => activeTab === 'SERVICES' ? handleOpenModal() : null}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-slate-900/10 hover:bg-brand-600 transition-all active:scale-95"
        >
          <Plus size={18} />
          {activeTab === 'SERVICES' ? 'Novo Serviço' : 'Novo Pacote'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200">
        <button 
          onClick={() => setActiveTab('SERVICES')}
          className={cn(
            "pb-4 font-black transition-colors relative",
            activeTab === 'SERVICES' ? "text-slate-900" : "text-slate-400 hover:text-slate-900"
          )}
        >
          Serviços Avulsos
          {activeTab === 'SERVICES' && (
             <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-slate-900 rounded-t-full" />
          )}
        </button>
        <button 
          onClick={() => setActiveTab('PACKAGES')}
          className={cn(
            "pb-4 font-black transition-colors relative cursor-pointer",
            activeTab === 'PACKAGES' ? "text-slate-900" : "text-slate-400 hover:text-slate-900"
          )}
        >
          Pacotes de Sessões
          {activeTab === 'PACKAGES' && (
             <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-slate-900 rounded-t-full" />
          )}
        </button>
      </div>

      {/* Filters & Search */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="md:col-span-2 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Pesquisar serviço..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-2xl pl-12 pr-4 py-3.5 text-slate-900 font-bold focus:ring-4 focus:ring-brand-500/5 outline-none shadow-sm transition-all"
          />
        </div>
        <div className="md:col-span-2 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-6 py-3 rounded-2xl font-bold text-sm whitespace-nowrap transition-all border",
                selectedCategory === cat 
                  ? "bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20" 
                  : "bg-white text-slate-900 border-slate-900 hover:bg-slate-50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid: Serviços Avulsos */}
      {activeTab === 'SERVICES' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm animate-pulse h-48" />
              ))
            ) : filteredServices.map((service) => (
              <motion.div
                key={service.id}
                layoutId={`serv-${service.id}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.05)] transition-all group flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-brand-50 text-brand-500 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-brand-100">
                      {service.category || 'Geral'}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleOpenModal(service)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-brand-500 cursor-pointer"><Edit2 size={16} /></button>
                      <button onClick={() => handleDelete(service.id)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 hover:text-rose-500 cursor-pointer"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-1">{service.name}</h3>
                  <p className="text-sm text-slate-900/60 font-bold line-clamp-2">{service.description || 'Sem descrição.'}</p>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-slate-900">
                      <Clock size={16} className="text-slate-400" />
                      <span className="text-xs font-black">{service.durationMinutes} min</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Preço</p>
                    <p className="text-lg font-black text-slate-900">
                      R$ {Number(service.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {!loading && filteredServices.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-[3rem] border border-dashed border-slate-200">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                <Sparkles size={32} className="text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Nenhum serviço encontrado</h3>
              <p className="text-sm text-slate-500 max-w-xs">Adicione novos serviços ou ajuste sua busca.</p>
            </div>
          )}
        </>
      )}

      {/* Grid: Pacotes de Sessões */}
      {activeTab === 'PACKAGES' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm animate-pulse h-48" />
              ))
            ) : filteredPackages.map((pkg) => (
              <motion.div
                key={pkg.id}
                layoutId={`pkg-${pkg.id}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-brand-50/30 p-6 rounded-[2.5rem] border border-brand-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.05)] transition-all group flex flex-col justify-between relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10 text-brand-500">
                  <Tag size={80} />
                </div>
                <div className="relative z-10">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-white text-brand-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-brand-100 shadow-sm">
                      Pacote Especial
                    </div>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-1">{pkg.name}</h3>
                  <p className="text-sm text-slate-900/60 font-bold line-clamp-2">{pkg.description || 'Sem descrição.'}</p>
                </div>

                <div className="mt-6 pt-6 border-t border-brand-100 flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-4 bg-white px-4 py-2 rounded-2xl shadow-sm border border-brand-50">
                    <div className="flex items-center gap-2 text-slate-700">
                      <span className="font-black text-brand-500">{pkg.sessionsCount}</span>
                      <span className="text-xs font-bold uppercase tracking-widest">Sessões</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Total</p>
                    <p className="text-lg font-black text-slate-900">
                      R$ {Number(pkg.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {!loading && filteredPackages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-center bg-white rounded-[3rem] border border-dashed border-slate-200">
              <div className="w-20 h-20 bg-brand-50 rounded-full flex items-center justify-center mb-4">
                <Tag size={32} className="text-brand-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Nenhum pacote criado</h3>
              <p className="text-sm text-slate-500 max-w-xs">Ofereça pacotes de sessões para fidelizar seus clientes.</p>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative z-10 overflow-hidden flex flex-col">
               <div className="p-8 pb-4 flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">{selectedService ? 'Editar Serviço' : 'Novo Serviço'}</h2>
                    <p className="text-slate-700 font-bold text-sm">Configure os detalhes do procedimento.</p>
                  </div>
                  <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 cursor-pointer"><X size={20} /></button>
               </div>
               
               <div className="p-8 space-y-5 overflow-y-auto max-h-[70vh]">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nome do Serviço</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex: Limpeza de Pele" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none focus:ring-4 focus:ring-brand-500/5 transition-all" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Preço (R$)</label>
                      <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0,00" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Duração (min)</label>
                      <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="60" className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Categoria</label>
                    <input type="text" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Ex: Facial, Corporal..." className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Descrição (Opcional)</label>
                    <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Breve descrição do procedimento..." className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 font-bold text-slate-900 outline-none resize-none" />
                  </div>
               </div>

               <div className="p-8 bg-slate-50 flex gap-4">
                  <button onClick={() => setIsModalOpen(false)} className="flex-1 bg-white border border-slate-200 text-slate-500 font-bold py-4 rounded-2xl hover:bg-slate-100 transition-all cursor-pointer">Cancelar</button>
                  <button onClick={handleSave} className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all shadow-lg active:scale-95 cursor-pointer">Salvar Serviço</button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
