import React, { useState } from 'react';
import { Zap, X, CheckCircle, Flame, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../../services/api';

const LeadSimulatorModal = ({ isOpen, onClose, onLeadCreated }) => {
  const [channel, setChannel] = useState('LinkedIn');
  const [companyName, setCompanyName] = useState('Apex Cloud Innovations');
  const [contactName, setContactName] = useState('Jennifer Lawrence');
  const [email, setEmail] = useState('jlawrence@apexcloud.com');
  const [phone, setPhone] = useState('+1 (555) 345-6789');
  const [estimatedValue, setEstimatedValue] = useState(55000);
  const [priority, setPriority] = useState('hot');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const presets = [
    { channel: 'LinkedIn', company: 'Quantum Robotics Inc', contact: 'Elon Vance', val: 75000, prio: 'hot' },
    { channel: 'Meta', company: 'Nova Retail Group', contact: 'Sarah Miller', val: 32000, prio: 'warm' },
    { channel: 'Google Ads', company: 'Starlight BioTech', contact: 'David Kim', val: 95000, prio: 'hot' },
  ];

  const handleApplyPreset = (p) => {
    setChannel(p.channel);
    setCompanyName(p.company);
    setContactName(p.contact);
    setEmail(`${p.contact.toLowerCase().replace(' ', '.')}@${p.company.toLowerCase().replace(/[^a-z]/g, '')}.com`);
    setEstimatedValue(p.val);
    setPriority(p.prio);
  };

  const handleSimulate = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await api.post('/webhooks/simulate', {
        channel,
        companyName,
        contactName,
        email,
        phone,
        estimatedValue,
        priority,
      });

      setSuccessMsg(`✅ Webhook Payload Ingested! Simulated ${channel} Lead Created: ${res.data.lead?.leadCode}`);
      if (onLeadCreated) onLeadCreated();

      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 2000);
    } catch (err) {
      console.error('Failed to simulate lead payload:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-2 text-purple-600">
          <Zap className="w-6 h-6 fill-current text-amber-400" />
          <h2 className="text-lg font-bold text-slate-900">Multi-Channel Lead Webhook Simulator</h2>
        </div>

        <p className="text-xs text-slate-500">
          Simulate real-time incoming webhook JSON payloads from ad channels (Meta, LinkedIn, Google Ads) without requiring live ad platform API keys.
        </p>

        {/* Quick Presets */}
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
            Quick Sample Presets:
          </span>
          <div className="flex flex-wrap gap-2">
            {presets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyPreset(p)}
                className="px-2.5 py-1 bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 text-xs font-semibold rounded-lg border border-slate-200"
              >
                + {p.channel}: {p.company}
              </button>
            ))}
          </div>
        </div>

        {successMsg ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        ) : (
          <form onSubmit={handleSimulate} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ad Platform Channel</label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20"
                >
                  <option value="LinkedIn">LinkedIn Lead Gen Forms</option>
                  <option value="Meta">Meta / Facebook Lead Ads</option>
                  <option value="Google Ads">Google Ads Webhook</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Lead Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                >
                  <option value="hot">HOT (High Intent)</option>
                  <option value="warm">WARM (Medium Intent)</option>
                  <option value="cold">COLD (Low Intent)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Company / Organization</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Contact Name</label>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Estimated Deal Value ($)</label>
              <input
                type="number"
                value={estimatedValue}
                onChange={(e) => setEstimatedValue(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center space-x-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-sm"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4 fill-current text-yellow-300" />}
                <span>Fire Webhook Payload</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default LeadSimulatorModal;
