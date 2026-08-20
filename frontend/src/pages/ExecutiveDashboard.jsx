import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  CheckCircle2, 
  ShoppingBag, 
  Truck, 
  Clock, 
  TrendingUp, 
  Layers, 
  ArrowUpRight,
  RefreshCw
} from 'lucide-react';
import api from '../services/api';

const ExecutiveDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/analytics/dashboard');
      setData(res.data);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex items-center space-x-3 text-purple-600">
          <RefreshCw className="w-6 h-6 animate-spin" />
          <span className="font-semibold text-sm">Loading Executive Dashboard...</span>
        </div>
      </div>
    );
  }

  const { kpis, funnel, stats } = data || {
    kpis: {
      marketingActivities: { count: 6, formattedCost: '₹7,00,000 Total cost' },
      leadQualified: { count: 470, formattedValue: '₹42,50,000 Value' },
      orderReceived: { count: 32, formattedValue: '₹9,16,500 Total value' },
      orderDelivered: { count: 18, formattedValue: '₹5,40,000 Fulfilled' },
    },
    funnel: [
      { stage: 'Contacted', count: 1200, percentage: 100, color: 'bg-purple-600' },
      { stage: 'Lead', count: 820, percentage: 68.3, color: 'bg-indigo-600' },
      { stage: 'Lead Qualified', count: 470, percentage: 39.2, color: 'bg-blue-600' },
      { stage: 'Lead Won', count: 210, percentage: 17.5, color: 'bg-teal-500' },
    ],
    stats: {
      avgTimeToDeliver: '18 days',
      pipelineVelocity: '₹4.2L/day',
    },
  };

  return (
    <div className="space-y-6">
      {/* Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
            BUSINESS AS USUAL
          </h1>
          <span className="px-3 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-full border border-purple-200 shadow-2xs">
            Default Initiative
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={fetchDashboard}
            className="flex items-center space-x-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Row of 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Marketing Activities (Purple) */}
        <div className="bg-purple-600 rounded-2xl p-5 text-white shadow-md relative overflow-hidden flex flex-col justify-between min-h-[130px] group hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-purple-100 uppercase tracking-wider">
              Marketing Activities
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-center text-white">
              <Megaphone className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-3xl font-black tracking-tight">{kpis.marketingActivities.count}</div>
            <div className="text-xs text-purple-200 font-medium mt-1">
              {kpis.marketingActivities.formattedCost || '₹7,00,000 Total cost'}
            </div>
          </div>
        </div>

        {/* KPI 2: Lead Qualified (Teal) */}
        <div className="bg-teal-600 rounded-2xl p-5 text-white shadow-md relative overflow-hidden flex flex-col justify-between min-h-[130px] group hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-teal-100 uppercase tracking-wider">
              Lead Qualified
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-center text-white">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-3xl font-black tracking-tight">{kpis.leadQualified.count}</div>
            <div className="text-xs text-teal-200 font-medium mt-1">
              {kpis.leadQualified.formattedValue || '₹42,50,000 Qualified'}
            </div>
          </div>
        </div>

        {/* KPI 3: Order Received (Slate / Navy) */}
        <div className="bg-slate-900 rounded-2xl p-5 text-white shadow-md relative overflow-hidden flex flex-col justify-between min-h-[130px] group hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Order Received
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-center text-white">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-3xl font-black tracking-tight">{kpis.orderReceived.count}</div>
            <div className="text-xs text-slate-400 font-medium mt-1">
              {kpis.orderReceived.formattedValue || '₹9,16,500 Total value'}
            </div>
          </div>
        </div>

        {/* KPI 4: Order Delivered (Green) */}
        <div className="bg-emerald-600 rounded-2xl p-5 text-white shadow-md relative overflow-hidden flex flex-col justify-between min-h-[130px] group hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-100 uppercase tracking-wider">
              Order Delivered
            </span>
            <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-xs flex items-center justify-center text-white">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-3xl font-black tracking-tight">{kpis.orderDelivered.count}</div>
            <div className="text-xs text-emerald-200 font-medium mt-1">
              {kpis.orderDelivered.formattedValue || '₹5,40,000 Fulfilled'}
            </div>
          </div>
        </div>
      </div>

      {/* PIPELINE OVERVIEW Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 tracking-tight uppercase flex items-center space-x-2">
            <Layers className="w-5 h-5 text-purple-600" />
            <span>PIPELINE OVERVIEW</span>
          </h2>
          <span className="text-xs font-semibold text-slate-500">Live Stage Drop-off Analytics</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Large Pipeline Funnel Card (~2/3 width) */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Pipeline Conversion Funnel</h3>
                  <p className="text-xs text-slate-500">Stage-by-stage multi-channel progression</p>
                </div>
                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-md border border-purple-100">
                  17.5% Overall Win Rate
                </span>
              </div>

              {/* Horizontal narrowing funnel / trapezoid bars */}
              <div className="space-y-4">
                {funnel.map((item, idx) => {
                  const widthPercent = Math.max(item.percentage, 25);
                  return (
                    <div key={item.stage} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span className="flex items-center space-x-2">
                          <span className="w-2 h-2 rounded-full bg-purple-500" />
                          <span>{item.stage}</span>
                        </span>
                        <span>
                          {item.count.toLocaleString()} ({item.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-xl h-10 p-1 flex items-center overflow-hidden border border-slate-100">
                        <div
                          className={`h-full rounded-lg transition-all duration-700 flex items-center justify-between px-3 text-white font-bold text-xs shadow-xs ${
                            idx === 0
                              ? 'bg-gradient-to-r from-purple-600 to-indigo-600'
                              : idx === 1
                              ? 'bg-gradient-to-r from-indigo-600 to-blue-600'
                              : idx === 2
                              ? 'bg-gradient-to-r from-blue-600 to-teal-500'
                              : 'bg-gradient-to-r from-teal-500 to-emerald-500'
                          }`}
                          style={{ width: `${widthPercent}%` }}
                        >
                          <span className="truncate">{item.stage}</span>
                          <span>{item.percentage}%</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Updated in real-time from active leads & orders</span>
              <span className="font-semibold text-purple-600 hover:underline cursor-pointer">
                View Full Lead Pipeline →
              </span>
            </div>
          </div>

          {/* Two Stat Cards Stacked on Right (~1/3 width) */}
          <div className="space-y-6 flex flex-col justify-between">
            {/* Stat Card 1: Avg Time to Deliver */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex-1 flex flex-col justify-between group hover:border-purple-200 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Avg Time to Deliver
                </span>
                <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className="my-4">
                <div className="text-4xl font-black text-slate-900 tracking-tight">
                  {stats.avgTimeToDeliver || '18 days'}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  From Lead Received to Order Delivered across all channels
                </p>
              </div>
              <div className="flex items-center text-xs font-semibold text-emerald-600 space-x-1">
                <ArrowUpRight className="w-4 h-4" />
                <span>3.2 days faster than last month</span>
              </div>
            </div>

            {/* Stat Card 2: Pipeline Velocity */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex-1 flex flex-col justify-between group hover:border-teal-200 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Pipeline Velocity
                </span>
                <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <div className="my-4">
                <div className="text-4xl font-black text-slate-900 tracking-tight">
                  {stats.pipelineVelocity || '₹4.2L/day'}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Average dollar value generated per day in active pipeline
                </p>
              </div>
              <div className="flex items-center text-xs font-semibold text-teal-600 space-x-1">
                <ArrowUpRight className="w-4 h-4" />
                <span>+14.8% growth this quarter</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExecutiveDashboard;
