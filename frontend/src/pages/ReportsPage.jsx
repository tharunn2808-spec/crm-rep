import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, 
  LineChart, Line, AreaChart, Area, PieChart as RePieChart, Pie, Cell, Legend 
} from 'recharts';
import { FileSpreadsheet, FileText, Calendar, Filter, Download, TrendingUp, Users, DollarSign, Award } from 'lucide-react';
import api from '../services/api';

const COLORS = ['#8b5cf6', '#14b8a6', '#3b82f6', '#f59e0b', '#ec4899'];

const ReportsPage = () => {
  const { reportType } = useParams(); // 'orders' | 'leads' | 'marketing-vision' | 'linked'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [channelFilter, setChannelFilter] = useState('ALL');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await api.get('/analytics/reports');
        setData(res.data);
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, [reportType]);

  const reportTitle = {
    orders: 'Order & Revenue Analytics Report',
    leads: 'Lead Volume & Channel Conversion Report',
    'marketing-vision': 'Marketing Initiative ROI & Budget Allocation Report',
    linked: 'Multi-Channel Linked Attribution Report',
  }[reportType || 'orders'] || 'Analytics Report';

  const handleExportCSV = () => {
    const type = reportType === 'orders' ? 'orders' : 'leads';
    window.open(`${import.meta.env.VITE_API_BASE_URL || '/api'}/export/${type}/csv`, '_blank');
  };

  const handleExportPDF = () => {
    const type = reportType === 'orders' ? 'orders' : 'leads';
    window.open(`${import.meta.env.VITE_API_BASE_URL || '/api'}/export/${type}/pdf`, '_blank');
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-500 font-semibold text-sm">
        Generating Recharts Analytics Visualization...
      </div>
    );
  }

  const { leadVolumeByChannel, conversionByChannel, campaignROI, salesVelocity, repLeaderboard, summary } = data || {};

  return (
    <div className="space-y-6">
      {/* Page Title & Export Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{reportTitle}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Interactive multi-channel CRM metrics & one-click server-side exports
          </p>
        </div>

        <div className="flex items-center space-x-3">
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
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Leads Ingestion</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{summary?.totalLeads}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Active Orders</span>
          <div className="text-2xl font-black text-indigo-600 mt-1">{summary?.totalOrders}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Overall Conversion Rate</span>
          <div className="text-2xl font-black text-emerald-600 mt-1">{summary?.conversionRate}</div>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-2xs">
          <span className="text-[11px] font-semibold text-slate-400 uppercase">Avg Deal Cycle</span>
          <div className="text-2xl font-black text-purple-600 mt-1">{summary?.avgDealCycle}</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Lead Volume & Qualified Leads by Channel */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Lead Ingestion Volume by Channel</h3>
            <span className="text-xs text-slate-400">LinkedIn, Meta, Google Ads</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leadVolumeByChannel}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="volume" fill="#8b5cf6" name="Total Ingested" radius={[6, 6, 0, 0]} />
                <Bar dataKey="qualified" fill="#14b8a6" name="Qualified Leads" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Monthly Sales Velocity Trend */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Sales Velocity Trend ($L/day)</h3>
            <span className="text-xs text-emerald-600 font-semibold">+14.8% Monthly Growth</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesVelocity}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="velocity" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.15} strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Campaign ROI & Revenue */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">Strategic Campaign ROI (%)</h3>
            <span className="text-xs text-slate-400">Allocated vs Generated</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignROI} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={140} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="roi" fill="#10b981" name="ROI %" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-1.5">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Sales Rep Performance Leaderboard</span>
            </h3>
            <span className="text-xs text-slate-400">Quarterly Closed Deals</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                <tr>
                  <th className="p-2.5">Rep Name</th>
                  <th className="p-2.5">Deals Won</th>
                  <th className="p-2.5">Total Revenue</th>
                  <th className="p-2.5">Win Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {repLeaderboard?.map((rep, idx) => (
                  <tr key={rep.name} className="hover:bg-slate-50">
                    <td className="p-2.5 font-bold text-slate-900 flex items-center space-x-2">
                      <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 text-[10px] flex items-center justify-center font-bold">
                        #{idx + 1}
                      </span>
                      <span>{rep.name}</span>
                    </td>
                    <td className="p-2.5">{rep.dealsWon} deals</td>
                    <td className="p-2.5 font-bold text-emerald-600">₹{(rep.totalValue / 100000).toFixed(2)}L</td>
                    <td className="p-2.5 font-semibold text-purple-700">{rep.winRate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
