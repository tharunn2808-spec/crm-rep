import React, { useState, useEffect } from 'react';
import { Sliders, Plus, Trash2, ArrowUp, ArrowDown, Save, Building2, GraduationCap, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const FlowConfig = () => {
  const { user, updateOrgType } = useAuth();
  const [orgMode, setOrgMode] = useState(user?.orgType || 'business');
  const [pipelineType, setPipelineType] = useState('lead'); // 'lead' | 'order'
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newStageName, setNewStageName] = useState('');
  const [message, setMessage] = useState('');

  const fetchStages = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/stages?pipelineType=${pipelineType}&orgType=${orgMode}`);
      if (res.data && res.data.length > 0) {
        setStages(res.data.map(s => s.name));
      } else {
        const defaults = orgMode === 'education'
          ? (pipelineType === 'lead' ? ['Inquiry', 'Application', 'Counseling', 'Enrolled'] : ['Application Submitted', 'Document Verified', 'Fee Paid', 'Enrolled'])
          : (pipelineType === 'lead' ? ['Lead Received', 'Lead Qualification', 'Lead Evaluation', 'Lead Closed'] : ['Order Received', 'Order In Progress', 'Order Completed', 'Delivered']);
        setStages(defaults);
      }
    } catch (err) {
      console.error('Failed to load stages:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStages();
  }, [pipelineType, orgMode]);

  const handleModeSwitch = async (mode) => {
    try {
      setOrgMode(mode);
      await api.put('/orgs/mode', { type: mode });
      updateOrgType(mode);
      setMessage(`Organization mode updated to ${mode.toUpperCase()} mode!`);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Failed to update org mode:', err);
    }
  };

  const handleAddStage = () => {
    if (!newStageName.trim()) return;
    setStages([...stages, newStageName.trim()]);
    setNewStageName('');
  };

  const handleRemoveStage = (idx) => {
    if (stages.length <= 2) {
      alert('A pipeline must have at least 2 stages.');
      return;
    }
    setStages(stages.filter((_, i) => i !== idx));
  };

  const handleMove = (idx, direction) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= stages.length) return;
    const updated = [...stages];
    const temp = updated[idx];
    updated[idx] = updated[targetIdx];
    updated[targetIdx] = temp;
    setStages(updated);
  };

  const handleSaveStages = async () => {
    try {
      setSaving(true);
      await api.post('/stages', {
        pipelineType,
        stages,
        orgType: orgMode,
      });
      setMessage('Pipeline stage configuration saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('Failed to save stages:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Flow Configuration</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Customize CRM operational modes (Business vs Education) and define custom pipeline stage sequences
        </p>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-xl flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Mode Selector Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Organization Operational Mode
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Business Mode Box */}
          <div
            onClick={() => handleModeSwitch('business')}
            className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-start space-x-4 ${
              orgMode === 'business'
                ? 'border-purple-600 bg-purple-50/40 shadow-sm'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-slate-900 text-sm">Business CRM Mode</h3>
                {orgMode === 'business' && (
                  <span className="px-2 py-0.5 bg-purple-600 text-white text-[10px] font-bold rounded-full">ACTIVE</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Standard B2B / B2C sales pipeline: Prospect → Qualification → Evaluation → Closed Deal & Orders.
              </p>
            </div>
          </div>

          {/* Education Mode Box */}
          <div
            onClick={() => handleModeSwitch('education')}
            className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-start space-x-4 ${
              orgMode === 'education'
                ? 'border-indigo-600 bg-indigo-50/40 shadow-sm'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-slate-900 text-sm">Education Admission Mode</h3>
                {orgMode === 'education' && (
                  <span className="px-2 py-0.5 bg-indigo-600 text-white text-[10px] font-bold rounded-full">ACTIVE</span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">
                University / Institution admissions: Inquiry → Application → Counseling → Fee Paid & Enrolled.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stage Sequence Manager */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Pipeline Stage Builder ({orgMode.toUpperCase()} MODE)
            </h2>
            <p className="text-xs text-slate-500">Add, rename, or reorder column stages for Kanban boards</p>
          </div>

          <div className="bg-slate-100 p-1 rounded-xl flex items-center space-x-1">
            <button
              onClick={() => setPipelineType('lead')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                pipelineType === 'lead' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Lead Pipeline Stages
            </button>
            <button
              onClick={() => setPipelineType('order')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                pipelineType === 'order' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Order Pipeline Stages
            </button>
          </div>
        </div>

        {/* Stage List */}
        <div className="space-y-2.5">
          {stages.map((stage, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
            >
              <div className="flex items-center space-x-3">
                <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-[10px]">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={stage}
                  onChange={(e) => {
                    const updated = [...stages];
                    updated[idx] = e.target.value;
                    setStages(updated);
                  }}
                  className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div className="flex items-center space-x-1">
                <button
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === stages.length - 1}
                  className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleRemoveStage(idx)}
                  className="p-1 text-rose-500 hover:text-rose-700 ml-2"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Add Stage Input */}
        <div className="flex items-center space-x-2 pt-2">
          <input
            type="text"
            placeholder="New stage name..."
            value={newStageName}
            onChange={(e) => setNewStageName(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-200 rounded-xl text-xs"
          />
          <button
            onClick={handleAddStage}
            className="flex items-center space-x-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stage</span>
          </button>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={handleSaveStages}
            disabled={saving}
            className="flex items-center space-x-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs rounded-xl shadow-md transition-all"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving Changes...' : 'Save Pipeline Configuration'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlowConfig;
