import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { 
  Plus, 
  Search, 
  FileSpreadsheet, 
  FileText, 
  Clock, 
  User, 
  CheckCircle2, 
  LayoutGrid, 
  List, 
  History as HistoryIcon,
  X,
  Filter,
  DollarSign,
  Tag
} from 'lucide-react';
import api from '../services/api';

const OrderPipeline = () => {
  const [orders, setOrders] = useState([]);
  const [stages, setStages] = useState(['Order Received', 'Order In Progress', 'Order Completed', 'Delivered']);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('kanban'); // 'kanban' | 'tracker' | 'history'
  
  // Filters
  const [search, setSearch] = useState('');
  const [minValue, setMinValue] = useState('');
  const [minBalance, setMinBalance] = useState('');
  const [fyFilter, setFyFilter] = useState('FY26');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Order Form
  const [formData, setFormData] = useState({
    title: '',
    customerName: '',
    value: 45000,
    paidAmount: 20000,
    currentStage: 'Order Received',
    sourceChannel: 'LinkedIn',
  });

  const fetchOrdersAndStages = async () => {
    try {
      setLoading(true);
      let query = `/orders?search=${search}`;
      if (minValue) query += `&minValue=${minValue}`;
      if (minBalance) query += `&minBalance=${minBalance}`;

      const [ordersRes, stagesRes] = await Promise.all([
        api.get(query),
        api.get('/stages?pipelineType=order'),
      ]);
      setOrders(ordersRes.data);
      if (stagesRes.data && stagesRes.data.length > 0) {
        setStages(stagesRes.data.map((s) => s.name));
      }
    } catch (err) {
      console.error('Failed to load orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrdersAndStages();
  }, [search, minValue, minBalance]);

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    const newStage = destination.droppableId;
    const isConverted = (newStage === 'Delivered' || newStage === 'Order Completed');

    // Optimistic UI Update
    setOrders((prev) =>
      prev.map((o) => (o.id === draggableId ? { ...o, currentStage: newStage, isConverted } : o))
    );

    try {
      await api.put(`/orders/${draggableId}/stage`, { currentStage: newStage });
    } catch (err) {
      console.error('Failed to persist order stage drop:', err);
      fetchOrdersAndStages();
    }
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      await api.post('/orders', formData);
      setShowAddModal(false);
      fetchOrdersAndStages();
    } catch (err) {
      console.error('Failed to create order:', err);
    }
  };

  const totalOrderValue = orders.reduce((acc, o) => acc + o.value, 0);

  const handleExportCSV = () => {
    window.open(`${import.meta.env.VITE_API_BASE_URL || '/api'}/export/orders/csv`, '_blank');
  };
  const handleExportPDF = () => {
    window.open(`${import.meta.env.VITE_API_BASE_URL || '/api'}/export/orders/pdf`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Order Pipeline</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {orders.length} active orders · ${totalOrderValue.toLocaleString()} total order value
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Export Actions */}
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

          {/* View Toggle */}
          <div className="bg-slate-200/70 p-1 rounded-xl flex items-center space-x-1">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('tracker')}
              className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'tracker' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>Order Tracker</span>
            </button>
            <button
              onClick={() => setViewMode('history')}
              className={`flex items-center space-x-1 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                viewMode === 'history' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <HistoryIcon className="w-3.5 h-3.5" />
              <span>History</span>
            </button>
          </div>

          {/* Add Order Button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Order</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 items-center text-xs">
        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search order ID or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20"
          />
        </div>

        {/* Summary FY */}
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-500">Summary FY:</span>
          <select
            value={fyFilter}
            onChange={(e) => setFyFilter(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg font-semibold text-slate-700"
          >
            <option value="FY26">FY 2026</option>
            <option value="FY25">FY 2025</option>
            <option value="ALL">All Fiscal Years</option>
          </select>
        </div>

        {/* Value >= filter */}
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-500">Value ≥</span>
          <input
            type="number"
            placeholder="$0"
            value={minValue}
            onChange={(e) => setMinValue(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
          />
        </div>

        {/* Balance >= filter */}
        <div className="flex items-center space-x-2">
          <span className="font-semibold text-slate-500">Balance ≥</span>
          <input
            type="number"
            placeholder="$0"
            value={minBalance}
            onChange={(e) => setMinBalance(e.target.value)}
            className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg"
          />
        </div>
      </div>

      {/* Main Kanban Board View */}
      {viewMode === 'kanban' && (
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
            {stages.map((stageName) => {
              const stageOrders = orders.filter((o) => o.currentStage === stageName);
              const totalStageValue = stageOrders.reduce((acc, o) => acc + o.value, 0);

              return (
                <div
                  key={stageName}
                  className="bg-slate-100/80 rounded-2xl p-4 border border-slate-200/80 flex flex-col max-h-[calc(100vh-250px)]"
                >
                  {/* Stage Header */}
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60 shrink-0">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">{stageName}</span>
                      <span className="px-2 py-0.5 bg-slate-200 text-slate-700 text-[11px] font-bold rounded-full">
                        {stageOrders.length}
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-indigo-700">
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
                          snapshot.isDraggingOver ? 'bg-indigo-50/50 ring-2 ring-indigo-300 ring-dashed' : ''
                        }`}
                      >
                        {stageOrders.map((order, index) => (
                          <Draggable key={order.id} draggableId={order.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-white rounded-xl p-4 border border-slate-200 shadow-xs hover:shadow-md transition-all border-l-4 border-l-purple-600 ${
                                  snapshot.isDragging ? 'shadow-2xl scale-105 rotate-1 ring-2 ring-indigo-500' : ''
                                }`}
                              >
                                {/* Card Header: ID & Channel Tag */}
                                <div className="flex items-center justify-between mb-2">
                                  <span className="text-[10px] font-mono font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded">
                                    {order.orderCode}
                                  </span>
                                  {order.isConverted && (
                                    <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-full flex items-center space-x-1">
                                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                      <span>Converted</span>
                                    </span>
                                  )}
                                </div>

                                {/* Order Title & Customer */}
                                <h4 className="font-extrabold text-slate-900 text-sm leading-snug mb-1">
                                  {order.title}
                                </h4>
                                <div className="text-xs text-slate-600 mb-3 flex items-center space-x-1">
                                  <span className="font-semibold text-slate-800">{order.customerName}</span>
                                  <span className="text-slate-400">• {order.sourceChannel}</span>
                                </div>

                                {/* Financial Amounts Side-by-Side */}
                                <div className="bg-slate-50 rounded-lg p-2.5 mb-3 border border-slate-100 grid grid-cols-2 gap-2 text-xs">
                                  <div>
                                    <span className="text-[10px] text-slate-400 font-medium block">Total Value</span>
                                    <span className="font-black text-slate-900">${order.value?.toLocaleString()}</span>
                                  </div>
                                  <div>
                                    <span className="text-[10px] text-slate-400 font-medium block">Paid Amount</span>
                                    <span className="font-bold text-emerald-600">${order.paidAmount?.toLocaleString()}</span>
                                  </div>
                                </div>

                                {/* Card Footer */}
                                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                                  <span className="flex items-center space-x-1 text-[11px]">
                                    <User className="w-3 h-3 text-slate-400" />
                                    <span>{order.assignedRep}</span>
                                  </span>
                                  <span className="text-[10px] font-semibold text-slate-400">
                                    Bal: ${(order.value - order.paidAmount).toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>

                  {/* Stage Running Total Footer */}
                  <div className="mt-3 pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-600 font-bold shrink-0">
                    <span>Stage Value:</span>
                    <span className="text-indigo-700">${totalStageValue.toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </DragDropContext>
      )}

      {/* Order Tracker List View */}
      {viewMode === 'tracker' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4">Order Code</th>
                <th className="p-4">Order Title & Customer</th>
                <th className="p-4">Stage</th>
                <th className="p-4">Total Value</th>
                <th className="p-4">Paid Amount</th>
                <th className="p-4">Balance Due</th>
                <th className="p-4">Channel</th>
                <th className="p-4">Assigned Rep</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="p-4 font-mono font-bold text-indigo-700">{o.orderCode}</td>
                  <td className="p-4">
                    <div className="font-bold text-slate-900">{o.title}</div>
                    <div className="text-[11px] text-slate-500">{o.customerName}</div>
                  </td>
                  <td className="p-4 font-semibold text-slate-800">{o.currentStage}</td>
                  <td className="p-4 font-black text-slate-900">${o.value?.toLocaleString()}</td>
                  <td className="p-4 font-bold text-emerald-600">${o.paidAmount?.toLocaleString()}</td>
                  <td className="p-4 font-bold text-rose-600">${(o.value - o.paidAmount).toLocaleString()}</td>
                  <td className="p-4">{o.sourceChannel}</td>
                  <td className="p-4">{o.assignedRep}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* History View */}
      {viewMode === 'history' && (
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-sm">Fulfilled & Completed Orders Log</h3>
          <div className="divide-y divide-slate-100">
            {orders.filter(o => o.isConverted || o.currentStage === 'Delivered').map((o) => (
              <div key={o.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-bold text-indigo-700 mr-2">{o.orderCode}</span>
                  <span className="font-bold text-slate-900">{o.title}</span>
                  <span className="text-slate-400 ml-2">({o.customerName})</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="font-bold text-emerald-600">${o.value?.toLocaleString()} Paid</span>
                  <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full font-bold">
                    Delivered
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add Order Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5 relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-slate-900">Add New Active Order</h2>
            <form onSubmit={handleCreateOrder} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Order Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Enterprise Software License Q3"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-purple-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Customer / Organization Name</label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder="e.g. Vanguard Health Systems"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Value ($)</label>
                  <input
                    type="number"
                    value={formData.value}
                    onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Paid Amount ($)</label>
                  <input
                    type="number"
                    value={formData.paidAmount}
                    onChange={(e) => setFormData({ ...formData, paidAmount: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                    <option value="Direct">Direct Sales</option>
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
                  Create Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderPipeline;
