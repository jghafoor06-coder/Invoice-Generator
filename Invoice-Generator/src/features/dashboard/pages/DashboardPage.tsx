import { useEffect, useState } from "react";
import { statsApi } from "../../../api/StatsApi";
import {
  Users,
  ShoppingCart,
  FileText,
  DollarSign,
  TrendingUp,
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import Card from "../../../components/ui/Card";
import { useRole } from "../../../hooks/useRole";

const revenueData = [
  { month: "Current", revenue: 0 },
];

const ordersData = [
  { month: "Current", orders: 0 },
];

interface StatCardProps {
  title: string;
  value: string | number;
  change: string;
  isPositive: boolean;
  icon: React.ReactNode;
  iconColor: string;
}

function StatCard({ title, value, change, isPositive, icon, iconColor }: StatCardProps) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-surface-500">{title}</p>
          <p className="text-2xl font-bold text-surface-900 mt-1">{value}</p>
          <div className="flex items-center gap-1 mt-2">
            {isPositive ? (
              <ArrowUpRight className="h-4 w-4 text-accent-500" />
            ) : (
              <ArrowDownRight className="h-4 w-4 text-danger-500" />
            )}
            <span
              className={`text-sm font-medium ${
                isPositive ? "text-accent-600" : "text-danger-600"
              }`}
            >
              {change}
            </span>
            <span className="text-sm text-surface-400">vs last month</span>
          </div>
        </div>
        <div className={`h-11 w-11 rounded-xl flex items-center justify-center ${iconColor}`}>
          {icon}
        </div>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { isAdmin } = useRole();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const statsData = await statsApi.getStats();
        setData(statsData);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-accent-500" />
        <p className="text-surface-500 font-medium">Loading Dashboard Data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <AlertCircle className="h-10 w-10 text-danger-500" />
        <p className="text-danger-600 font-medium">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-accent-500 text-white rounded-lg hover:bg-accent-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const { stats: s, invoiceStatus: statusData = [] } = data || {};

  const adminStats = [
    {
      title: "Total Revenue",
      value: `$${(s?.totalRevenue || 0).toLocaleString()}`,
      change: "Real-time",
      isPositive: true,
      icon: <DollarSign className="h-5 w-5 text-white" />,
      iconColor: "bg-gradient-to-br from-accent-400 to-accent-600",
    },
    {
      title: "Total Vendors",
      value: (s?.totalVendors || 0).toString(),
      change: "Live",
      isPositive: true,
      icon: <Users className="h-5 w-5 text-white" />,
      iconColor: "bg-gradient-to-br from-primary-400 to-primary-600",
    },
    {
      title: "Purchase Orders",
      value: (s?.totalPOs || 0).toString(),
      change: "Syncing",
      isPositive: true,
      icon: <ShoppingCart className="h-5 w-5 text-white" />,
      iconColor: "bg-gradient-to-br from-purple-400 to-purple-600",
    },
    {
      title: "Pending Invoices",
      value: (s?.pendingInvoices || 0).toString(),
      change: "Action Required",
      isPositive: (s?.pendingInvoices || 0) === 0,
      icon: <AlertCircle className="h-5 w-5 text-white" />,
      iconColor: "bg-gradient-to-br from-warning-400 to-warning-500",
    },
  ];

  const userStats = [
    {
      title: "My Orders",
      value: (s?.totalPOs || 0).toString(),
      change: "Total",
      isPositive: true,
      icon: <ShoppingCart className="h-5 w-5 text-white" />,
      iconColor: "bg-gradient-to-br from-primary-400 to-primary-600",
    },
    {
      title: "My Invoices",
      value: (s?.totalInvoices || 0).toString(),
      change: "Total",
      isPositive: true,
      icon: <FileText className="h-5 w-5 text-white" />,
      iconColor: "bg-gradient-to-br from-accent-400 to-accent-600",
    },
    {
      title: "Total Spent",
      value: `$${(s?.totalRevenue || 0).toLocaleString()}`, // Using total revenue as placeholder for user-specific spent
      change: "Calculated",
      isPositive: true,
      icon: <DollarSign className="h-5 w-5 text-white" />,
      iconColor: "bg-gradient-to-br from-purple-400 to-purple-600",
    },
    {
      title: "Pending",
      value: (s?.pendingInvoices || 0).toString(),
      change: "Invoices",
      isPositive: false,
      icon: <AlertCircle className="h-5 w-5 text-white" />,
      iconColor: "bg-gradient-to-br from-warning-400 to-warning-500",
    },
  ];

  const stats = isAdmin ? adminStats : userStats;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-surface-900">
          {isAdmin ? "Admin Dashboard" : "My Dashboard"}
        </h1>
        <p className="text-surface-500 mt-1">
          {isAdmin
            ? "Overview of your business performance"
            : "Overview of your account activity"}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Charts - Admin only */}
      {isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <Card>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-surface-900">Revenue</h3>
                <p className="text-sm text-surface-500">Monthly revenue overview</p>
              </div>
              <div className="flex items-center gap-1.5 text-accent-600 bg-accent-50 px-3 py-1.5 rounded-lg">
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm font-medium">+12.5%</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
                <Tooltip
                  formatter={(value: any) => [`$${Number(value).toLocaleString()}`, "Revenue"]}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  }}
                />
                <Bar dataKey="revenue" fill="url(#revenueGradient)" radius={[6, 6, 0, 0]} />
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#2563eb" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </Card>

          {/* Orders Trend */}
          <Card>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-surface-900">Orders Trend</h3>
                <p className="text-sm text-surface-500">Monthly order volume</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={ordersData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="orders"
                  stroke="#8b5cf6"
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#8b5cf6" }}
                  activeDot={{ r: 6, fill: "#8b5cf6" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Invoice Status Pie Chart */}
          <Card>
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-surface-900">Invoice Status</h3>
              <p className="text-sm text-surface-500">Breakdown by status</p>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={110}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex justify-center gap-4 -mt-2">
              {statusData.map((item: any) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <div
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-surface-500">{item.name}</span>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent Activity */}
          <Card>
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-surface-900">Recent Activity</h3>
              <p className="text-sm text-surface-500">Latest system events</p>
            </div>
            <div className="space-y-4">
              {[
                { text: "Invoice #INV-024 marked as paid", time: "2 min ago", color: "bg-accent-500" },
                { text: "New purchase order #PO-089 created", time: "15 min ago", color: "bg-primary-500" },
                { text: "User john@example.com registered", time: "1 hour ago", color: "bg-purple-500" },
                { text: "Invoice #INV-023 sent to customer", time: "2 hours ago", color: "bg-warning-500" },
                { text: "Purchase order #PO-088 delivered", time: "5 hours ago", color: "bg-accent-500" },
              ].map((activity, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`h-2 w-2 rounded-full mt-2 ${activity.color}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-surface-700">{activity.text}</p>
                    <p className="text-xs text-surface-400 mt-0.5">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* User Dashboard - simplified */}
      {!isAdmin && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-surface-900">Recent Orders</h3>
              <p className="text-sm text-surface-500">Your latest purchase orders</p>
            </div>
            <div className="space-y-3">
              {[
                { id: "PO-012", status: "Delivered", amount: "$1,250" },
                { id: "PO-011", status: "Shipped", amount: "$890" },
                { id: "PO-010", status: "Pending", amount: "$2,100" },
              ].map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-surface-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-surface-800">{order.id}</p>
                    <p className="text-xs text-surface-500">{order.status}</p>
                  </div>
                  <p className="text-sm font-semibold text-surface-900">{order.amount}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card>
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-surface-900">Recent Invoices</h3>
              <p className="text-sm text-surface-500">Your latest invoices</p>
            </div>
            <div className="space-y-3">
              {[
                { id: "INV-008", status: "Paid", amount: "$1,250" },
                { id: "INV-007", status: "Sent", amount: "$890" },
                { id: "INV-006", status: "Overdue", amount: "$450" },
              ].map((inv) => (
                <div key={inv.id} className="flex items-center justify-between p-3 bg-surface-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-surface-800">{inv.id}</p>
                    <p className="text-xs text-surface-500">{inv.status}</p>
                  </div>
                  <p className="text-sm font-semibold text-surface-900">{inv.amount}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
