'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Paperclip, 
  Smile, 
  MoreHorizontal, 
  X, 
  ChevronDown, 
  Home, 
  Flag, 
  Mail, 
  Settings, 
  Zap, 
  BarChart2,
  Lock,
  Activity,
  Database,
  Users,
  ShieldAlert,
  LogOut,
  Terminal,
  TrendingUp,
  Search,
  ShoppingCart,
  Calendar,
  AlertTriangle,
  CheckCircle,
  XCircle,
  HelpCircle,
  Eye
} from 'lucide-react';

type Order = {
  id: string;
  customerId: string;
  productName: string;
  amount: number;
  isDelivered: boolean;
  deliveryDate: string;
  isDigital: boolean;
  isClearance: boolean;
  status: string;
  createdAt: string;
};

type Customer = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  orders: Order[];
};

type OrdersCount = {
  total: number;
  completed: number;
  refunded: number;
  denied: number;
};

type Stats = {
  totalLogs: number;
  uniqueSessions: number;
  ordersCount: OrdersCount;
};

type AgentLog = {
  id: string;
  sessionId: string;
  action: string;
  details: string;
  createdAt: string;
};

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  
  // core stats & database state
  const [logs, setLogs] = useState<AgentLog[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  
  // crm view filters & routing
  const [activeTab, setActiveTab] = useState<'metrics' | 'customers'>('metrics');
  const [customerSearch, setCustomerSearch] = useState('');
  const [crmFilter, setCrmFilter] = useState('all');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  
  // custom selector menu dropdown toggles
  const [isCrmDropdownOpen, setIsCrmDropdownOpen] = useState(false);
  const [isSessionDropdownOpen, setIsSessionDropdownOpen] = useState(false);
  
  // stats inspection panel drawer state
  const [inspectedMetric, setInspectedMetric] = useState<'none' | 'refund-rate' | 'decision-breakdown'>('none');
  const [breakdownTab, setBreakdownTab] = useState<'approved' | 'denied' | 'fulfilled'>('approved');
  
  // live stream filter states
  const [selectedSessionId, setSelectedSessionId] = useState<string>('all');
  const [filterQuery, setFilterQuery] = useState('');
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // grab session tokens if already authed
  useEffect(() => {
    const auth = localStorage.getItem('solis_admin_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  // poll stats and log entries every 2s (quick poll is simpler than setup websockets here)
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchLogs = async () => {
      try {
        const token = localStorage.getItem('solis_admin_token');
        const res = await fetch('/api/logs', {
          headers: {
            'Authorization': token || '',
          }
        });
        if (res.ok) {
          const data = await res.json();
          setLogs(data.logs);
          setStats(data.stats);
          setCustomers(data.customers || []);
        }
      } catch (err) {
        console.error("Error fetching telemetry:", err);
      }
    };

    fetchLogs();
    const interval = setInterval(fetchLogs, 2000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // scroll logs container down when new entry drops
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs, selectedSessionId]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'admin@solis.com' && password === 'admin123') {
      localStorage.setItem('solis_admin_auth', 'true');
      localStorage.setItem('solis_admin_token', 'Bearer solis-admin-secret-2026');
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid admin email or password.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('solis_admin_auth');
    localStorage.removeItem('solis_admin_token');
    setIsAuthenticated(false);
    setEmail('');
    setPassword('');
  };

  const getActionBadgeColor = (action: string) => {
    switch (action) {
      case 'processRefundDecision':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'getCustomerOrders':
        return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'getOrderDetails':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  // extract distinct session tokens for selection filters
  const getUniqueSessions = () => {
    const sessionIds = new Set<string>();
    logs.forEach(log => {
      if (log.sessionId) sessionIds.add(log.sessionId);
    });
    return Array.from(sessionIds);
  };

  // filter down telemetry logs based on stream query & session ID
  const filteredLogs = logs.filter(log => {
    const matchesSession = selectedSessionId === 'all' || log.sessionId === selectedSessionId;
    const matchesSearch = log.action.toLowerCase().includes(filterQuery.toLowerCase()) ||
                          log.details.toLowerCase().includes(filterQuery.toLowerCase());
    return matchesSession && matchesSearch;
  });

  const getRefundRate = () => {
    if (!stats || stats.ordersCount.total === 0) return '0.0';
    return ((stats.ordersCount.refunded / stats.ordersCount.total) * 100).toFixed(1);
  };

  // duplicate rule checking strictly for crm details presentation lists
  const checkEligibility = (order: Order) => {
    if (!order.isDelivered) {
      return { eligible: false, reason: 'Item is not delivered yet.' };
    }
    if (order.isDigital) {
      return { eligible: false, reason: 'Digital products are strictly non-refundable.' };
    }
    if (order.isClearance) {
      return { eligible: false, reason: 'Clearance items are strictly non-refundable.' };
    }
    const daysSinceDelivery = Math.floor(
      (Date.now() - new Date(order.deliveryDate).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceDelivery > 30) {
      return { eligible: false, reason: `Delivered ${daysSinceDelivery} days ago (exceeds 30-day policy limit).` };
    }
    if (order.status === 'REFUNDED') {
      return { eligible: false, reason: 'Order has already been refunded.' };
    }
    if (order.status === 'DENIED') {
      return { eligible: false, reason: 'Refund for this order was already denied.' };
    }
    return { eligible: true, reason: `Delivered ${daysSinceDelivery} days ago. Meets all policy guidelines.` };
  };

  // redirect/render lock gate if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="flex h-screen bg-[#FAF8F5] items-center justify-center p-4 font-sans selection:bg-red-500/20">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden p-8 space-y-6 transform hover:scale-[1.01] transition-all duration-300">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-[#FFF0EB] text-[#F0441C] rounded-2xl flex items-center justify-center mx-auto shadow-sm">
              <Lock size={28} />
            </div>
            <h2 className="text-2xl font-bold text-gray-800">Solis Observability Studio</h2>
            <p className="text-sm text-gray-400 font-semibold tracking-wide uppercase">Admin Access Required</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Admin Email</label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 bg-[#F7F7F7] border border-gray-200 rounded-2xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:border-[#F0441C] transition-all"
                placeholder="admin@solis.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Password</label>
              <input
                type="password"
                required
                className="w-full px-4 py-3 bg-[#F7F7F7] border border-gray-200 rounded-2xl text-sm text-gray-800 placeholder-gray-400 outline-none focus:border-[#F0441C] transition-all"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {loginError && (
              <div className="text-xs font-bold text-rose-500 bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-center gap-2">
                <ShieldAlert size={14} className="shrink-0" /> {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[#F0441C] text-white py-3 rounded-2xl hover:bg-[#D83612] font-semibold text-sm transition-all shadow-md shadow-orange-500/10 cursor-pointer flex items-center justify-center gap-2"
            >
              Sign In to Studio
            </button>
          </form>

          <div className="text-center text-[10px] text-gray-400 font-bold uppercase tracking-wider select-none">
            Authorized Personnel Only
          </div>
        </div>
      </div>
    );
  }

  // core dashboard layout structure
  return (
    <div className="flex h-screen bg-[#FAF8F5] items-center justify-center p-4 font-sans overflow-y-auto">
      <div className="w-full max-w-6xl bg-white rounded-3xl shadow-xl flex flex-col md:flex-row h-auto md:h-[90vh] border border-gray-100 overflow-hidden my-4">
        
        {/* Left Panel: Observability Metrics / Customer Database */}
        <div className="flex flex-col md:flex-row flex-1 bg-[#FAF8F5] overflow-y-auto md:overflow-hidden">
          {/* Left Icon Sidebar */}
          <div className="w-16 bg-[#FFFFFF] border-r border-[#EFEFEF] flex flex-col items-center py-6 justify-between select-none">
            <div className="flex flex-col gap-6 items-center">
              <div 
                className={`p-2 rounded-lg cursor-pointer transition-all ${activeTab === 'metrics' ? 'text-[#F0441C] bg-[#FFF0EB] shadow-sm' : 'text-gray-400 hover:bg-gray-50'}`}
                onClick={() => setActiveTab('metrics')}
                title="System Statistics"
              >
                <BarChart2 size={20} />
              </div>
              <div 
                className={`p-2 rounded-lg cursor-pointer transition-all ${activeTab === 'customers' ? 'text-[#F0441C] bg-[#FFF0EB] shadow-sm' : 'text-gray-400 hover:bg-gray-50'}`}
                onClick={() => setActiveTab('customers')}
                title="Customer CRM Profiles"
              >
                <Users size={20} />
              </div>
              <div 
                className="text-gray-400 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors" 
                onClick={handleLogout} 
                title="Logout"
              >
                <LogOut size={20} />
              </div>
            </div>
            <div className="text-gray-400 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors">
              <Settings size={20} />
            </div>
          </div>

          {/* Main Statistics / CRM Visualizer Area */}
          <div className="flex-1 p-8 overflow-y-auto flex flex-col justify-between select-none">
            <div>
              {/* Telemetry Header */}
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                  {activeTab === 'metrics' ? 'Observability Mode' : 'CRM Directory'}
                </span>
                <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider animate-pulse">
                  <Activity size={10} className="inline mr-1" /> Telemetry Live
                </div>
              </div>

              {activeTab === 'metrics' ? (
                // stats panel for the dashboard
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-800">Solis Observability Studio</h2>
                  <p className="text-sm font-semibold text-gray-500">Real-time metrics calculated from database logs:</p>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Session Card */}
                    <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-gray-100 shadow-sm hover:border-gray-200 transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Active Chat Conversations</span>
                        <Users size={16} className="text-blue-500" />
                      </div>
                      <h3 className="text-2xl font-extrabold text-gray-800">{stats ? stats.uniqueSessions : 0}</h3>
                      <p className="text-[10px] text-gray-500 font-medium mt-1">Sessions tracked via agent logs</p>
                    </div>

                    {/* Operations Card */}
                    <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-gray-100 shadow-sm hover:border-gray-200 transition-all">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Agent Tool Operations</span>
                        <Database size={16} className="text-amber-500" />
                      </div>
                      <h3 className="text-2xl font-extrabold text-gray-800">{stats ? stats.totalLogs : 0}</h3>
                      <p className="text-[10px] text-gray-500 font-medium mt-1">Prisma & Gemini tool executions logged</p>
                    </div>

                    {/* Refund Rate Card */}
                    <div 
                      onClick={() => setInspectedMetric(inspectedMetric === 'refund-rate' ? 'none' : 'refund-rate')}
                      className={`p-5 rounded-2xl border shadow-sm transition-all cursor-pointer select-none active:scale-[0.98] ${
                        inspectedMetric === 'refund-rate' ? 'bg-white border-[#F0441C] ring-2 ring-[#FFF0EB]' : 'bg-[#FFFFFF] border-gray-100 hover:border-gray-300'
                      }`}
                      title="Click to view detailed refund formula and list of transactions"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Business Refund Rate</span>
                        <TrendingUp size={16} className="text-emerald-500" />
                      </div>
                      <h3 className="text-2xl font-extrabold text-gray-800">{getRefundRate()}%</h3>
                      <p className="text-[10px] text-gray-500 font-medium mt-1">{stats?.ordersCount.refunded || 0} approved refunds (Click to Inspect)</p>
                    </div>

                    {/* Decision Ratios Card */}
                    <div 
                      onClick={() => setInspectedMetric(inspectedMetric === 'decision-breakdown' ? 'none' : 'decision-breakdown')}
                      className={`p-5 rounded-2xl border shadow-sm transition-all cursor-pointer select-none active:scale-[0.98] ${
                        inspectedMetric === 'decision-breakdown' ? 'bg-white border-[#F0441C] ring-2 ring-[#FFF0EB]' : 'bg-[#FFFFFF] border-gray-100 hover:border-gray-300'
                      }`}
                      title="Click to inspect Approved, Denied, and Fulfilled ledgers"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Refund Decision Breakdown</span>
                        <Bot size={16} className="text-rose-500" />
                      </div>
                      <div className="space-y-1 mt-2 text-[10px] font-semibold text-gray-600">
                        <div className="flex items-center gap-1.5 text-emerald-600">
                          <span className="w-2 h-2 rounded-full bg-emerald-500" />
                          <span>{stats?.ordersCount.refunded || 0} APPROVED</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-rose-500">
                          <span className="w-2 h-2 rounded-full bg-rose-500" />
                          <span>{stats?.ordersCount.denied || 0} DENIED</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-blue-500">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          <span>{stats?.ordersCount.completed || 0} DELIVERED</span>
                        </div>
                      </div>
                      <p className="text-[8px] text-gray-400 font-bold uppercase tracking-wider mt-2.5">Click to inspect breakdown</p>
                    </div>
                  </div>

                  {/* Expanded Inspected Metric Drawer */}
                  {(() => {
                    if (inspectedMetric === 'none') return null;
                    const allOrders = customers.flatMap(c => c.orders.map(o => ({ ...o, customerName: c.name, customerEmail: c.email })));
                    return (
                      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-md animate-in fade-in slide-in-from-top-2 duration-150 mt-6 text-left">
                        <div className="flex justify-between items-center mb-4 border-b border-gray-50 pb-3">
                          <div>
                            <h3 className="text-sm font-bold text-gray-800">
                              {inspectedMetric === 'refund-rate' ? 'Business Refund Rate Observability' : 'Refund Decision Breakdown Analysis'}
                            </h3>
                            <p className="text-[10px] text-gray-400 font-semibold mt-0.5">
                              {inspectedMetric === 'refund-rate' 
                                ? 'Detailed listing of all orders processed for refund approval' 
                                : 'Segmented ledger tracking approved, denied, and fulfilled statuses'}
                            </p>
                          </div>
                          <button 
                            type="button"
                            onClick={() => setInspectedMetric('none')}
                            className="text-gray-400 hover:text-gray-600 transition-colors px-2 py-1 hover:bg-gray-50 rounded-lg cursor-pointer text-[9px] font-bold uppercase tracking-wider border border-gray-100"
                          >
                            Close Detail
                          </button>
                        </div>

                        {inspectedMetric === 'refund-rate' ? (
                          <div className="space-y-4">
                            {/* Formula Explanation Callout */}
                            <div className="bg-[#FFF0EB] border border-[#FFE8E0] p-3 rounded-xl text-[10px] text-gray-700 leading-relaxed font-sans">
                              <span className="font-bold text-[#F0441C]">Calculated Formula:</span>
                              <code className="bg-white px-1.5 py-0.5 rounded font-mono text-[9px] mx-1 border border-gray-100">
                                Refund Rate = (Refunded: {allOrders.filter(o => o.status === 'REFUNDED').length}) / (Total Sales: {allOrders.filter(o => o.status === 'REFUNDED' || o.status === 'DENIED' || o.isDelivered).length}) = {getRefundRate()}%
                              </code>
                            </div>

                            <div className="max-h-56 overflow-y-auto scrollbar-thin border border-gray-50 rounded-xl">
                              <table className="w-full text-left border-collapse text-[10px]">
                                <thead className="sticky top-0 bg-white shadow-[0_1px_0_rgba(0,0,0,0.02)] z-10">
                                  <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                                    <th className="py-2.5 px-3">Customer</th>
                                    <th className="py-2.5 px-3">Product</th>
                                    <th className="py-2.5 px-3">Date</th>
                                    <th className="py-2.5 px-3 text-right">Amount</th>
                                    <th className="py-2.5 px-3 text-center">Status</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 bg-white">
                                  {allOrders.filter(o => o.status === 'REFUNDED').map(o => (
                                    <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                                      <td className="py-2.5 px-3">
                                        <div className="font-bold text-gray-700">{o.customerName}</div>
                                        <div className="text-[8px] text-gray-400 font-medium">{o.customerEmail}</div>
                                      </td>
                                      <td className="py-2.5 px-3 font-medium text-gray-600">{o.productName}</td>
                                      <td className="py-2.5 px-3 text-gray-400 font-medium">{new Date(o.deliveryDate).toLocaleDateString()}</td>
                                      <td className="py-2.5 px-3 text-right font-extrabold text-[#F0441C]">₹{o.amount.toFixed(2)}</td>
                                      <td className="py-2.5 px-3 text-center">
                                        <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full font-bold text-[8px] border border-emerald-100">
                                          REFUNDED
                                        </span>
                                      </td>
                                    </tr>
                                  ))}
                                  {allOrders.filter(o => o.status === 'REFUNDED').length === 0 && (
                                    <tr>
                                      <td colSpan={5} className="py-8 text-center text-gray-400 font-medium">
                                        No refunded orders recorded in database yet.
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-4">
                            {/* Inner Tabs for breakdown */}
                            <div className="flex gap-1.5 bg-gray-50 p-1 rounded-xl self-start max-w-fit">
                              {(['approved', 'denied', 'fulfilled'] as const).map(tab => (
                                <button
                                  key={tab}
                                  type="button"
                                  onClick={() => setBreakdownTab(tab)}
                                  className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                    breakdownTab === tab 
                                      ? 'bg-white text-gray-800 shadow-sm border border-gray-100' 
                                      : 'text-gray-400 hover:text-gray-600'
                                  }`}
                                >
                                  {tab === 'approved' ? `Approved (${allOrders.filter(o => o.status === 'REFUNDED').length})` :
                                   tab === 'denied' ? `Denied (${allOrders.filter(o => o.status === 'DENIED').length})` :
                                   `Delivered (${allOrders.filter(o => o.status === 'COMPLETED' && o.isDelivered).length})`}
                                </button>
                              ))}
                            </div>

                            <div className="max-h-56 overflow-y-auto scrollbar-thin border border-gray-50 rounded-xl">
                              <table className="w-full text-left border-collapse text-[10px]">
                                <thead className="sticky top-0 bg-white shadow-[0_1px_0_rgba(0,0,0,0.02)] z-10">
                                  <tr className="border-b border-gray-100 text-gray-400 font-bold uppercase tracking-wider">
                                    <th className="py-2.5 px-3">Customer</th>
                                    <th className="py-2.5 px-3">Product</th>
                                    <th className="py-2.5 px-3">Date</th>
                                    <th className="py-2.5 px-3 text-right">Amount</th>
                                    <th className="py-2.5 px-3 text-center">State</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 bg-white">
                                  {allOrders
                                    .filter(o => {
                                      if (breakdownTab === 'approved') return o.status === 'REFUNDED';
                                      if (breakdownTab === 'denied') return o.status === 'DENIED';
                                      return o.status === 'COMPLETED' && o.isDelivered;
                                    })
                                    .map(o => (
                                      <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="py-2.5 px-3">
                                          <div className="font-bold text-gray-700">{o.customerName}</div>
                                          <div className="text-[8px] text-gray-400 font-medium">{o.customerEmail}</div>
                                        </td>
                                        <td className="py-2.5 px-3 font-medium text-gray-600">{o.productName}</td>
                                        <td className="py-2.5 px-3 text-gray-400 font-medium">{new Date(o.deliveryDate).toLocaleDateString()}</td>
                                        <td className="py-2.5 px-3 text-right font-extrabold text-[#F0441C]">₹{o.amount.toFixed(2)}</td>
                                        <td className="py-2.5 px-3 text-center">
                                          <span className={`px-2 py-0.5 rounded-full font-bold text-[8px] border ${
                                            o.status === 'REFUNDED' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                            o.status === 'DENIED' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                                            'bg-blue-50 text-blue-600 border-blue-100'
                                          }`}>
                                            {o.status === 'COMPLETED' ? 'DELIVERED' : o.status}
                                          </span>
                                        </td>
                                      </tr>
                                    ))}
                                  {allOrders.filter(o => {
                                    if (breakdownTab === 'approved') return o.status === 'REFUNDED';
                                    if (breakdownTab === 'denied') return o.status === 'DENIED';
                                    return o.status === 'COMPLETED' && o.isDelivered;
                                  }).length === 0 && (
                                    <tr>
                                      <td colSpan={5} className="py-8 text-center text-gray-400 font-medium">
                                        No transactions match this selection category.
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* Filter Module */}
                  <div className="mt-8">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block mb-3">Filter Stream Logs</span>
                    <input
                      type="text"
                      className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs text-gray-700 placeholder-gray-400 outline-none focus:border-[#F0441C] transition-all shadow-sm"
                      placeholder="Filter by action name or message content..."
                      value={filterQuery}
                      onChange={(e) => setFilterQuery(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                // customer list views
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-gray-800">Solis Customer Profiles</h2>
                  
                  {/* Search & Filter Controls */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1 relative flex items-center bg-white border border-gray-200 rounded-xl px-3 py-1.5 focus-within:border-[#F0441C] transition-all shadow-sm">
                      <Search size={16} className="text-gray-400 mr-2" />
                      <input
                        type="text"
                        className="flex-1 text-xs text-gray-700 placeholder-gray-400 bg-transparent border-none outline-none focus:ring-0 focus:outline-none"
                        placeholder="Search name or email..."
                        value={customerSearch}
                        onChange={(e) => setCustomerSearch(e.target.value)}
                      />
                    </div>
                    
                    <div className="relative select-none">
                      <button 
                        type="button"
                        onClick={() => setIsCrmDropdownOpen(!isCrmDropdownOpen)}
                        className="flex items-center justify-between gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50 cursor-pointer min-w-[160px]"
                      >
                        <span>{
                          crmFilter === 'all' ? 'All Policy Statuses' :
                          crmFilter === 'eligible' ? 'Eligible Orders' :
                          crmFilter === 'ineligible' ? 'Ineligible Orders' :
                          crmFilter === 'clearance' ? 'Clearance Items' :
                          crmFilter === 'digital' ? 'Digital Products' :
                          crmFilter === 'delivered' ? 'Delivered Only' : 'Undelivered Only'
                        }</span>
                        <ChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ${isCrmDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isCrmDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setIsCrmDropdownOpen(false)} />
                          <div className="absolute right-0 mt-1.5 w-48 bg-white border border-gray-100 rounded-xl shadow-lg py-1.5 z-20 text-xs text-gray-700 animate-in fade-in slide-in-from-top-1 duration-100">
                            {[
                              { value: 'all', label: 'All Policy Statuses' },
                              { value: 'eligible', label: 'Eligible Orders' },
                              { value: 'ineligible', label: 'Ineligible Orders' },
                              { value: 'clearance', label: 'Clearance Items' },
                              { value: 'digital', label: 'Digital Products' },
                              { value: 'delivered', label: 'Delivered Only' },
                              { value: 'undelivered', label: 'Undelivered Only' },
                            ].map(opt => (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setCrmFilter(opt.value);
                                  setIsCrmDropdownOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors cursor-pointer font-medium ${crmFilter === opt.value ? 'text-[#F0441C] bg-[#FFF0EB]/50' : ''}`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row gap-6 md:h-[48vh]">
                    {/* Left: Customer List */}
                    <div className="w-full md:w-1/2 max-h-[30vh] md:max-h-full overflow-y-auto space-y-2 pr-2 border-r border-gray-100 scrollbar-thin">
                      {customers
                        .filter(c => {
                          const matchesText = c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
                                              c.email.toLowerCase().includes(customerSearch.toLowerCase());
                          if (!matchesText) return false;
                          if (crmFilter === 'all') return true;
                          return c.orders.some(o => {
                            const eligibility = checkEligibility(o);
                            if (crmFilter === 'eligible') return eligibility.eligible;
                            if (crmFilter === 'ineligible') return !eligibility.eligible;
                            if (crmFilter === 'clearance') return o.isClearance;
                            if (crmFilter === 'digital') return o.isDigital;
                            if (crmFilter === 'delivered') return o.isDelivered;
                            if (crmFilter === 'undelivered') return !o.isDelivered;
                            return true;
                          });
                        })
                        .map(c => (
                          <div 
                            key={c.id} 
                            onClick={() => setSelectedCustomerId(c.id)}
                            className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                              selectedCustomerId === c.id 
                                ? 'bg-white border-[#F0441C] shadow-sm' 
                                : 'bg-white/50 border-gray-100 hover:border-gray-200'
                            }`}
                          >
                            <div className="text-xs font-bold text-gray-800">{c.name}</div>
                            <div className="text-[10px] text-gray-400 mt-0.5">{c.email}</div>
                          </div>
                        ))}
                    </div>

                    {/* Right: Selected Customer Details */}
                    <div className="w-full md:w-1/2 max-h-[40vh] md:max-h-full overflow-y-auto pl-2 space-y-4">
                      {selectedCustomerId ? (
                        (() => {
                          const customer = customers.find(c => c.id === selectedCustomerId);
                          if (!customer) return null;
                          return (
                            <div className="space-y-4 text-left">
                              <div>
                                <h3 className="text-sm font-bold text-gray-800">{customer.name}</h3>
                                <p className="text-[10px] text-gray-400 font-semibold">{customer.email}</p>
                              </div>

                              <div className="space-y-2">
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Customer Orders ({customer.orders.length})</span>
                                {customer.orders.length === 0 ? (
                                  <p className="text-xs text-gray-400">No orders recorded for this customer.</p>
                                ) : (
                                  customer.orders.map(o => {
                                    const eligibility = checkEligibility(o);
                                    return (
                                      <div key={o.id} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm text-xs space-y-1.5">
                                        <div className="flex justify-between items-start gap-4">
                                          <span className="font-bold text-gray-700 flex items-center gap-1 flex-1 break-words max-w-[75%]">
                                            <ShoppingCart size={12} className="text-[#F0441C] shrink-0" />
                                            {o.productName}
                                          </span>
                                          <span className="font-extrabold text-[#F0441C] shrink-0">₹{o.amount.toFixed(2)}</span>
                                        </div>

                                        <div className="flex flex-wrap gap-1 text-[8px] font-bold">
                                          <span className="bg-gray-50 border border-gray-100 px-1.5 py-0.5 rounded text-gray-500">
                                            ID: {o.id.substring(0, 10)}...
                                          </span>
                                          {o.isDigital && (
                                            <span className="bg-purple-50 text-purple-600 border border-purple-100 px-1.5 py-0.5 rounded">DIGITAL</span>
                                          )}
                                          {o.isClearance && (
                                            <span className="bg-amber-50 text-amber-600 border border-amber-100 px-1.5 py-0.5 rounded">CLEARANCE</span>
                                          )}
                                        </div>

                                        <div className="flex justify-between items-center text-[9px] text-gray-400 pt-1 border-t border-gray-50">
                                          <span className="flex items-center gap-0.5"><Calendar size={10} /> {new Date(o.deliveryDate).toLocaleDateString()}</span>
                                          <span className={`font-bold px-2 py-0.5 rounded-full ${
                                            o.status === 'REFUNDED' ? 'bg-emerald-50 text-emerald-600' :
                                            o.status === 'DENIED' ? 'bg-rose-50 text-rose-600' :
                                            o.isDelivered ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                                          }`}>
                                            {o.status === 'COMPLETED' ? (o.isDelivered ? 'DELIVERED' : 'UNDELIVERED') : o.status}
                                          </span>
                                        </div>

                                        {/* Policy Evaluation Notice */}
                                        <div className={`p-2 rounded-lg text-[9px] font-medium leading-normal flex items-start gap-1 ${
                                          eligibility.eligible 
                                            ? 'bg-emerald-50/50 text-emerald-700 border border-emerald-100/50' 
                                            : 'bg-rose-50/50 text-rose-700 border border-rose-100/50'
                                        }`}>
                                          <AlertTriangle size={10} className="shrink-0 mt-0.5" />
                                          <div>{eligibility.reason}</div>
                                        </div>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 py-12">
                          <Eye size={24} className="text-gray-300 mb-2" />
                          <p className="text-xs font-bold">Select a customer profile</p>
                          <p className="text-[10px] text-gray-400 leading-normal max-w-[200px] mt-1">Click a customer on the left to inspect their CRM profile and order policy details.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>

            <div className="text-[10px] text-gray-400 font-bold mt-6 uppercase tracking-wider">
              Double-pane observability dashboard
            </div>
          </div>
        </div>

        {/* Right Panel: Observability Log Stream (Looks like customer chat widget) */}
        <div className="w-full md:w-[420px] bg-white border-t md:border-t-0 md:border-l border-gray-100 flex flex-col h-[500px] md:h-full rounded-b-3xl md:rounded-b-none md:rounded-r-3xl">
          {/* Header */}
          <div className="relative border-t-4 border-[#F0441C] px-6 py-4 bg-white flex justify-between items-center shadow-[0_1px_2px_rgba(0,0,0,0.02)] select-none">
            <div className="flex items-center gap-3">
              {/* Logo Symbol */}
              <div className="w-12 h-12 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 32 32" className="w-12 h-12">
                  <defs>
                    <linearGradient id="solis-grad-inline-admin" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#FF6B4A" />
                      <stop offset="100%" stopColor="#F0441C" />
                    </linearGradient>
                  </defs>
                  <circle cx="16" cy="16" r="14" fill="url(#solis-grad-inline-admin)" />
                  <path d="M11.5 11.5 C11.5 9, 20.5 9, 20.5 12.5 C20.5 15.5, 11.5 15, 11.5 19 C11.5 22.5, 20.5 22.5, 20.5 20" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-gray-800 text-sm leading-tight">Solis Stream</span>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Telemetry Monitor</span>
              </div>
            </div>
          </div>

          {/* Custom Session Selector */}
          <div className="px-6 py-3 border-b border-gray-50 flex gap-2 items-center bg-gray-50/50 relative select-none">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Session:</span>
            <div className="flex-1 relative">
              <button
                type="button"
                onClick={() => setIsSessionDropdownOpen(!isSessionDropdownOpen)}
                className="w-full flex items-center justify-between bg-white border border-gray-200 rounded-lg text-[10px] px-2.5 py-1.5 outline-none text-gray-600 font-semibold shadow-sm hover:bg-gray-50 cursor-pointer"
              >
                <span>{selectedSessionId === 'all' ? 'All Active Sessions' : `${selectedSessionId.substring(0, 15)}...`}</span>
                <ChevronDown size={12} className={`text-gray-400 transition-transform duration-200 ${isSessionDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isSessionDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setIsSessionDropdownOpen(false)} />
                  <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-100 rounded-lg shadow-lg py-1.5 z-20 text-[10px] text-gray-600 max-h-40 overflow-y-auto scrollbar-thin">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSessionId('all');
                        setIsSessionDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 hover:bg-gray-50 transition-colors cursor-pointer font-semibold ${selectedSessionId === 'all' ? 'text-[#F0441C] bg-[#FFF0EB]/50' : ''}`}
                    >
                      All Active Sessions
                    </button>
                    {getUniqueSessions().map(id => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          setSelectedSessionId(id);
                          setIsSessionDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-1.5 hover:bg-gray-50 transition-colors cursor-pointer font-semibold ${selectedSessionId === id ? 'text-[#F0441C] bg-[#FFF0EB]/50' : ''}`}
                      >
                        {id.substring(0, 15)}...
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Log Messages History */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4 bg-white flex flex-col scroll-smooth">
            {filteredLogs.length === 0 ? (
              <div className="text-center text-gray-400 my-auto px-4 space-y-2 select-none">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-[#F0441C]">
                  <Terminal size={24} />
                </div>
                <p className="text-sm font-bold text-gray-600 font-sans">No Logs in Stream</p>
                <p className="text-xs text-gray-400 leading-relaxed">No telemetry events match your active filters or session query.</p>
              </div>
            ) : (
              filteredLogs.slice().reverse().map((log) => (
                <div key={log.id} className="flex items-start gap-2.5 justify-start">
                  {/* Bot Avatar Icon representing Solis Agent */}
                  <div className="w-8 h-8 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center text-xs font-extrabold shadow-sm shrink-0 select-none">
                    L
                  </div>

                  <div className="flex flex-col max-w-[80%] items-start">
                    <div className="bg-[#F5F5F3] text-gray-800 p-4 rounded-2xl rounded-tl-sm shadow-[0_1px_2px_rgba(0,0,0,0.03)] w-full">
                      {/* Action Header */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-2">
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border ${getActionBadgeColor(log.action)}`}>
                          {log.action}
                        </span>
                        <span className="text-[8px] text-gray-400 font-bold bg-white border border-gray-100 px-1.5 py-0.5 rounded">
                          {new Date(log.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      
                      {/* Log details */}
                      <div className="text-xs font-mono text-gray-700 leading-relaxed break-words">
                        {log.details}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Branded Footer */}
          <div className="p-5 bg-white border-t border-gray-100 flex flex-col gap-3">
            <div className="relative flex items-center bg-[#F7F7F7] border border-gray-200/80 rounded-2xl px-4 py-3 select-none text-xs text-gray-400 font-medium font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F0441C] mr-2 block animate-pulse" />
              Observing Solis Agent in real-time...
            </div>
            
            <div className="text-center text-[10px] text-gray-400 font-bold tracking-wide flex justify-center items-center gap-1 select-none uppercase">
              we run on <span className="text-[#F0441C] font-extrabold">solis</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}