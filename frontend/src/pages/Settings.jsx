import React, { useState } from 'react';
import { Settings as SettingsIcon, User, Building, Shield, Webhook, Zap, Copy, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Settings = ({ onOpenSimulator }) => {
  const { user } = useAuth();
  const [copied, setCopied] = useState('');

  const baseUrl = window.location.origin;

  const webhooks = [
    { name: 'Meta / Facebook Lead Ads', url: `${baseUrl}/api/webhooks/meta`, method: 'POST' },
    { name: 'LinkedIn Lead Gen Forms', url: `${baseUrl}/api/webhooks/linkedin`, method: 'POST' },
    { name: 'Google Ads Webhooks', url: `${baseUrl}/api/webhooks/google-ads`, method: 'POST' },
  ];

  const handleCopy = (url, name) => {
    navigator.clipboard.writeText(url);
    setCopied(name);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Settings & Integrations</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Organization setup, multi-tenant preferences, and webhook integration endpoints
        </p>
      </div>

      {/* User Profile Card */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <img
            src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
            alt="Profile"
            className="w-14 h-14 rounded-full object-cover ring-4 ring-purple-500/20"
          />
          <div>
            <h2 className="text-base font-bold text-slate-900">{user?.name || 'Alex Rivers'}</h2>
            <p className="text-xs text-slate-500">{user?.email || 'admin@omnilead.com'}</p>
            <div className="mt-2 flex items-center space-x-2">
              <span className="px-2.5 py-0.5 bg-purple-100 text-purple-700 font-extrabold text-[10px] uppercase rounded-full">
                {user?.role || 'Admin'}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {user?.orgName || 'Acme Enterprise Solutions'} ({user?.orgType?.toUpperCase() || 'BUSINESS'} Mode)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Webhook Integration Endpoints */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-purple-600">
            <Webhook className="w-5 h-5" />
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Multi-Channel Webhook Ingestion Endpoints
            </h2>
          </div>
          <button
            onClick={onOpenSimulator}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-xs"
          >
            <Zap className="w-3.5 h-3.5 fill-current text-yellow-300" />
            <span>Open Lead Simulator</span>
          </button>
        </div>

        <p className="text-xs text-slate-500">
          Configure these public REST webhook endpoints inside Meta Business Manager, LinkedIn Campaign Manager, or Google Ads Webhook settings.
        </p>

        <div className="space-y-3">
          {webhooks.map((wh) => (
            <div key={wh.name} className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-slate-800">{wh.name}</span>
                <span className="px-2 py-0.5 bg-slate-200 text-slate-700 font-mono text-[10px] font-bold rounded">
                  {wh.method}
                </span>
              </div>
              <div className="flex items-center justify-between bg-white border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-mono text-slate-600">
                <span className="truncate">{wh.url}</span>
                <button
                  onClick={() => handleCopy(wh.url, wh.name)}
                  className="ml-3 text-purple-600 hover:text-purple-800 font-sans font-semibold text-[11px] flex items-center space-x-1 shrink-0"
                >
                  {copied === wh.name ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied === wh.name ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Settings;
