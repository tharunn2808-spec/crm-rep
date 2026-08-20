import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Layers, 
  LayoutGrid, 
  Table as TableIcon, 
  Calendar, 
  Users, 
  DollarSign, 
  Edit3, 
  Share2, 
  X,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import api from '../services/api';

const MarketingVision = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    channel: 'linkedin',
    plannedBudget: 500000,
    allocatedBudget: 450000,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'Active',
    assignees: 'Growth Team',
  });

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const res = await api.get('/campaigns');
      setCampaigns(res.data);
    } catch (err) {
      console.error('Failed to load campaigns:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleOpenAdd = () => {
    setEditingCampaign(null);
    setFormData({
      name: '',
      channel: 'linkedin',
      plannedBudget: 500000,
      allocatedBudget: 450000,
      startDate: '2026-01-01',
      endDate: '2026-12-31',
      status: 'Active',
      assignees: 'Growth Team',
    });
    setShowModal(true);
  };

  const handleOpenEdit = (c) => {
    setEditingCampaign(c);
    setFormData({
      name: c.name,
      channel: c.channel,
      plannedBudget: c.plannedBudget,
      allocatedBudget: c.allocatedBudget,
      startDate: c.startDate || '2026-01-01',
      endDate: c.endDate || '2026-12-31',
      status: c.status,
      assignees: c.assignees || 'Team',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCampaign) {
        await api.put(`/campaigns/${editingCampaign.id}`, formData);
      } else {
        await api.post('/campaigns', formData);
      }
      setShowModal(false);
      fetchCampaigns();
    } catch (err) {
      console.error('Failed to save strategic objective:', err);
    }
  };

  const getStatusPill = (status) => {
    if (status === 'Active') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
          <CheckCircle className="w-3 h-3 text-emerald-600" />
          <span>Active</span>
        </span>
      );
    }
    if (status === 'Terminate') {
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
          <XCircle className="w-3 h-3 text-rose-600" />
          <span>Terminate</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200">
        <Clock className="w-3 h-3 text-sky-600" />
        <span>Yet To Start</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Strategic Objectives</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Multi-channel marketing initiatives, budgets, allocation, and active status tracking
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* View Toggle */}
          <div className="bg-slate-200/70 p-1 rounded-xl flex items-center space-x-1">
            <button
              onClick={() => setViewMode('cards')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'cards' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Cards</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table</span>
            </button>
          </div>

          {/* Add Objective Button */}
          <button
            onClick={handleOpenAdd}
            className="flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Strategic Objective</span>
          </button>
        </div>
      </div>

      {/* Cards View (Grid 3 per row) */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {campaigns.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between hover:shadow-md transition-shadow relative group"
            >
              <div>
                {/* Header Row */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600 shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">{c.name}</h3>
                      <div className="flex items-center space-x-1 text-[11px] text-slate-400 mt-0.5">
                        <Share2 className="w-3 h-3" />
                        <span className="capitalize">{c.channel.replace('_', ' ')} Channel</span>
                      </div>
                    </div>
                  </div>
                  {getStatusPill(c.status)}
                </div>

                {/* Financial Budgets */}
                <div className="bg-slate-50 rounded-xl p-3.5 my-4 border border-slate-100 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">Planned Budget</span>
                    <span className="font-bold text-slate-900">₹{c.plannedBudget?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-500 font-medium">Allocated Amount</span>
                    <span className="font-bold text-purple-700">₹{c.allocatedBudget?.toLocaleString()}</span>
                  </div>
                  {/* Progress bar */}
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-purple-600 h-full rounded-full"
                      style={{ width: `${Math.min(100, Math.round((c.allocatedBudget / (c.plannedBudget || 1)) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Details Meta */}
                <div className="space-y-2 text-xs text-slate-600">
                  <div className="flex items-center space-x-2">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    <span>Assignees: <strong>{c.assignees || 'Marketing Team'}</strong></span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{c.startDate || '2026-01-01'} to {c.endDate || '2026-12-31'}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-medium">
                  {c.leads?.length || 0} Leads Linked
                </span>
                <button
                  onClick={() => handleOpenEdit(c)}
                  className="flex items-center space-x-1 text-xs font-semibold text-purple-600 hover:text-purple-800 transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Objective</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4">Objective Name</th>
                <th className="p-4">Channel</th>
                <th className="p-4">Planned Budget</th>
                <th className="p-4">Allocated</th>
                <th className="p-4">Assignees</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {campaigns.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 font-bold text-slate-900 flex items-center space-x-2">
                    <Layers className="w-4 h-4 text-purple-600 shrink-0" />
                    <span>{c.name}</span>
                  </td>
                  <td className="p-4 capitalize">{c.channel.replace('_', ' ')}</td>
                  <td className="p-4">₹{c.plannedBudget?.toLocaleString()}</td>
                  <td className="p-4 font-bold text-purple-700">₹{c.allocatedBudget?.toLocaleString()}</td>
                  <td className="p-4">{c.assignees || 'Team'}</td>
                  <td className="p-4">{getStatusPill(c.status)}</td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleOpenEdit(c)}
                      className="text-purple-600 font-semibold hover:underline"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Strategic Objective Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-slate-900">
              {editingCampaign ? 'Edit Strategic Objective' : 'Add New Strategic Objective'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Objective Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Enterprise Expansion FY26"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Channel</label>
                  <select
                    value={formData.channel}
                    onChange={(e) => setFormData({ ...formData, channel: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20"
                  >
                    <option value="linkedin">LinkedIn</option>
                    <option value="meta">Meta / Facebook</option>
                    <option value="google_ads">Google Ads</option>
                    <option value="youtube">YouTube</option>
                    <option value="email">Email Campaign</option>
                    <option value="whatsapp">WhatsApp</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20"
                  >
                    <option value="Active">Active</option>
                    <option value="Terminate">Terminate</option>
                    <option value="Yet To Start">Yet To Start</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Planned Budget (₹)</label>
                  <input
                    type="number"
                    value={formData.plannedBudget}
                    onChange={(e) => setFormData({ ...formData, plannedBudget: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Allocated Budget (₹)</label>
                  <input
                    type="number"
                    value={formData.allocatedBudget}
                    onChange={(e) => setFormData({ ...formData, allocatedBudget: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Assignees</label>
                <input
                  type="text"
                  value={formData.assignees}
                  onChange={(e) => setFormData({ ...formData, assignees: e.target.value })}
                  placeholder="e.g. Alex Rivers, Sarah Jenkins"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-sm"
                >
                  Save Strategic Objective
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarketingVision;
