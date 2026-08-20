import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
  Plus, 
  Filter, 
  Search, 
  FileSpreadsheet, 
  FileText, 
  Clock, 
  User, 
  Flame, 
  Snowflake, 
  AlertCircle,
  X,
  Building,
  Mail,
  Phone,
  DollarSign
} from 'lucide-react';
import api from '../services/api';

const LeadPipeline = ({ onOpenSimulator }) => {
  const [leads, setLeads] = useState([]);
  const [stages, setStages] = useState(['Lead Received', 'Lead Qualification', 'Lead Evaluation', 'Lead Closed']);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Lead Form State
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    value: 35000,
    sourceChannel: 'LinkedIn',
    priority: 'hot',
    currentStage: 'Lead Received',
  });

  const fetchLeadsAndStages = async () => {
    try {
      setLoading(true);
      const [leadsRes, stagesRes] = await Promise.all([
        api.get(`/leads?search=${search}&priority=${filterPriority}`),
        api.get('/stages?pipelineType=lead'),
      ]);
      setLeads(leadsRes.data);
      if (stagesRes.data && stagesRes.data.length > 0) {
        setStages(stagesRes.data.map((s) => s.name));
      }
    } catch (err) {
      console.error('Failed to load leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeadsAndStages();
  }, [search, filterPriority]);

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStage = destination.droppableId;

    // Optimistic UI Update
    setLeads((prev) =>
      prev.map((l) => (l.id === draggableId ? { ...l, currentStage: newStage } : l))
    );

    try {
      await api.put(`/leads/${draggableId}/stage`, { currentStage: newStage });
    } catch (err) {
      console.error('Failed to persist lead stage drop:', err);
      fetchLeadsAndStages(); // Rollback on error
    }
  };

  const handleCreateLead = async (e) => {
    e.preventDefault();
    try {
      await api.post('/leads', formData);
      setShowAddModal(false);
      fetchLeadsAndStages();
    } catch (err) {
      console.error('Failed to create lead:', err);
    }
  };

  const getPriorityBorder = (p) => {
    if (p === 'hot') return 'border-l-4 border-l-rose-500';
    if (p === 'cold') return 'border-l-4 border-l-sky-500';
    return 'border-l-4 border-l-amber-500';
  };

  const getPriorityPill = (p) => {
    if (p === 'hot') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-100 text-rose-800 flex items-center space-x-1">
          <Flame className="w-3 h-3 text-rose-600 fill-current" />
          <span>HOT</span>
        </span>
      );
    }
    if (p === 'cold') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-sky-100 text-sky-800 flex items-center space-x-1">
          <Snowflake className="w-3 h-3 text-sky-600" />
          <span>COLD</span>
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 flex items-center space-x-1">
        <AlertCircle className="w-3 h-3 text-amber-600" />
        <span>WARM</span>
      </span>
    );
  };

  // CSV/PDF Exports
  const handleExportCSV = () => {
    window.open(`${import.meta.env.VITE_API_BASE_URL || '/api'}/export/leads/csv`, '_blank');
  };
  const handleExportPDF = () => {
    window.open(`${import.meta.env.VITE_API_BASE_URL || '/api'}/export/leads/pdf`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Filters Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Lead Pipeline</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {leads.length} active multi-channel leads · Drag and drop to advance stage
          </p>
        </div>

        {/* Filter Chips & Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Export Buttons */}
          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold rounded-xl transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-xs font-semibold rounded-xl transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>

          {/* Preset Filter Chips */}
          <button
            onClick={() => setFilterPriority(filterPriority === 'hot' ? '' : 'hot')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
              filterPriority === 'hot'
                ? 'bg-rose-600 text-white border-rose-600'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Hot Leads Only
          </button>

          {/* Add Lead Button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Container */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
          {stages.map((stageName) => {
            const stageLeads = leads.filter((l) => l.currentStage === stageName);
            const totalStageValue = stageLeads.reduce((acc, l) => acc + l.value, 0);

            return (
              <div
                key={stageName}
                className="bg-slate-100/80 rounded-2xl p-4 border border-slate-200/80 flex flex-col max-h-[calc(100vh-210px)]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 shrink-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">{stageName}</span>
                    <span className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[11px] font-bold rounded-full">
                      {stageLeads.length}
                    </span>
                  </div>
                  <span className="text-[11px] font-bold text-purple-700">
                    ${totalStageValue.toLocaleString()}
                  </span>
                </div>

                {/* Droppable Column Area */}
                <Droppable droppableId={stageName}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 overflow-y-auto space-y-3.5 pr-1 custom-scrollbar min-h-[350px] transition-colors rounded-xl p-1 ${
                        snapshot.isDraggingOver ? 'bg-purple-50/50 ring-2 ring-purple-300 ring-dashed' : ''
                      }`}
                    >
                      {stageLeads.map((lead, index) => (
                        <Draggable key={lead.id} draggableId={lead.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:shadow-md transition-all ${getPriorityBorder(
                                lead.priority
                              )} ${snapshot.isDragging ? 'shadow-2xl scale-105 rotate-1 ring-2 ring-purple-500' : ''}`}
                            >
                              {/* Card Header: ID & Age & Priority */}
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-2">
                                  <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                    {lead.leadCode}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-semibold flex items-center space-x-0.5">
                                    <Clock className="w-3 h-3" />
                                    <span>{lead.ageDays || 2}d</span>
                                  </span>
                                </div>
                                {getPriorityPill(lead.priority)}
                              </div>

                              {/* Lead Title / Company */}
                              <h4 className="font-extrabold text-slate-900 text-sm leading-snug mb-1">
                                {lead.name}
                              </h4>

                              {/* Contact Person */}
                              <div className="text-xs text-slate-600 flex items-center space-x-1.5 mb-3">
                                <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                <span className="font-medium truncate">{lead.contactPerson}</span>
                              </div>

                              {/* Value & Rep */}
                              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                                <div className="font-black text-slate-900 text-sm">
                                  ${lead.value?.toLocaleString()}
                                </div>
                                <div className="flex items-center space-x-1">
                                  <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md font-semibold">
                                    {lead.sourceChannel}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

                {/* Column Footer: Running Total */}
                <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600 font-bold shrink-0">
                  <span>Total Stage Value:</span>
                  <span className="text-purple-700">${totalStageValue.toLocaleString()}</span>
                </div>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-slate-900">Add New Lead</h2>
            <form onSubmit={handleCreateLead} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company / Lead Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Acme Cloud Corp"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Contact Person</label>
                  <input
                    type="text"
                    required
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="e.g. John Doe"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="johndoe@acme.com"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Estimated Value ($)</label>
                  <input
                    type="number"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Source Channel</label>
                  <select
                    value={formData.sourceChannel}
                    onChange={(e) => setFormData({ ...formData, sourceChannel: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="LinkedIn">LinkedIn</option>
                    <option value="Meta">Meta / Facebook</option>
                    <option value="Google Ads">Google Ads</option>
                    <option value="Website">Website Direct</option>
                    <option value="Email">Email Outreach</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    <option value="hot">HOT (High Priority)</option>
                    <option value="warm">WARM (Medium)</option>
                    <option value="cold">COLD (Low)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Initial Stage</label>
                  <select
                    value={formData.currentStage}
                    onChange={(e) => setFormData({ ...formData, currentStage: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  >
                    {stages.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white font-semibold rounded-lg shadow-sm"
                >
                  Create Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadPipeline;
