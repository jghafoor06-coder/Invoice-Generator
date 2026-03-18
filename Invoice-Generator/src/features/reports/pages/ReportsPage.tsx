import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { TrendingUp, DollarSign, FileText, ShoppingCart, Download } from "lucide-react";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";

const monthlyRevenueData = [
  { month: "Jan", revenue: 18500, expenses: 12400 },
  { month: "Feb", revenue: 22300, expenses: 14800 },
  { month: "Mar", revenue: 28100, expenses: 16200 },
  { month: "Apr", revenue: 24600, expenses: 15100 },
  { month: "May", revenue: 31200, expenses: 18500 },
  { month: "Jun", revenue: 29800, expenses: 17200 },
  { month: "Jul", revenue: 35400, expenses: 19800 },
  { month: "Aug", revenue: 33100, expenses: 18900 },
  { month: "Sep", revenue: 38200, expenses: 21100 },
  { month: "Oct", revenue: 36500, expenses: 20400 },
  { month: "Nov", revenue: 42000, expenses: 23500 },
  { month: "Dec", revenue: 45800, expenses: 25100 },
];

const invoiceStatusData = [
  { name: "Paid", value: 156, color: "#22c55e" },
  { name: "Pending", value: 42, color: "#f59e0b" },
  { name: "Overdue", value: 18, color: "#ef4444" },
  { name: "Draft", value: 24, color: "#94a3b8" },
];

const topCustomersData = [
  { name: "Tech Corp", amount: 45200 },
  { name: "Design Studio", amount: 32800 },
  { name: "Marketing Inc", amount: 28500 },
  { name: "Finance Ltd", amount: 24100 },
  { name: "Dev Agency", amount: 19800 },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Reports & Analytics</h1>
          <p className="text-surface-500 mt-1">
            Comprehensive business performance insights
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Total Revenue",
            value: "$385,500",
            change: "+18.2%",
            icon: <DollarSign className="h-5 w-5" />,
            bg: "bg-accent-500",
          },
          {
            label: "Total Invoices",
            value: "240",
            change: "+12.4%",
            icon: <FileText className="h-5 w-5" />,
            bg: "bg-primary-500",
          },
          {
            label: "Total Orders",
            value: "189",
            change: "+8.7%",
            icon: <ShoppingCart className="h-5 w-5" />,
            bg: "bg-purple-500",
          },
          {
            label: "Growth Rate",
            value: "23.5%",
            change: "+5.1%",
            icon: <TrendingUp className="h-5 w-5" />,
            bg: "bg-warning-500",
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <div className="flex items-center gap-4">
              <div className={`h-12 w-12 rounded-xl ${stat.bg} flex items-center justify-center text-white`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-sm text-surface-500">{stat.label}</p>
                <p className="text-xl font-bold text-surface-900">{stat.value}</p>
                <p className="text-xs text-accent-600 font-medium">{stat.change}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Revenue vs Expenses */}
      <Card>
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-surface-900">Revenue vs Expenses</h3>
          <p className="text-sm text-surface-500">12-month financial overview</p>
        </div>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={monthlyRevenueData}>
            <defs>
              <linearGradient id="revenueArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expensesArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="month" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
              }}
              formatter={(value: any) => [`$${Number(value).toLocaleString()}`, ""]}
            />
            <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fill="url(#revenueArea)" name="Revenue" />
            <Area type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} fill="url(#expensesArea)" name="Expenses" />
            <Legend />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invoice Status */}
        <Card>
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-surface-900">Invoice Breakdown</h3>
            <p className="text-sm text-surface-500">By payment status</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={invoiceStatusData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={105}
                paddingAngle={4}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                {invoiceStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </Card>

        {/* Top Customers */}
        <Card>
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-surface-900">Top Customers</h3>
            <p className="text-sm text-surface-500">By revenue contribution</p>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topCustomersData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v / 1000}k`} />
              <YAxis type="category" dataKey="name" fontSize={12} tickLine={false} axisLine={false} width={100} />
              <Tooltip
                formatter={(value: any) => [`$${Number(value).toLocaleString()}`, "Revenue"]}
                contentStyle={{
                  borderRadius: "12px",
                  border: "1px solid #e2e8f0",
                }}
              />
              <Bar dataKey="amount" fill="url(#topCustomerGradient)" radius={[0, 6, 6, 0]} barSize={20} />
              <defs>
                <linearGradient id="topCustomerGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#6d28d9" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}
