import { useGetStats } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { useLocation } from "wouter";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import wurthShield from "@assets/IMG-20260614-WA0010_1781577801184.jpg";

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  "in-progress": "En proceso",
  completed: "Completado",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "#d97706",
  "in-progress": "#dc2626",
  completed: "#16a34a",
};

const STATUS_ICONS: Record<string, string> = {
  pending: "⏳",
  "in-progress": "🔧",
  completed: "✅",
};

function StatCard({
  label,
  value,
  icon,
  gradient,
  subtitle,
}: {
  label: string;
  value: number | string;
  icon: string;
  gradient: string;
  subtitle?: string;
}) {
  return (
    <div className={`rounded-3xl p-6 text-white shadow-lg ${gradient} relative overflow-hidden`}>
      <div className="absolute -right-4 -top-4 text-7xl opacity-15 select-none">{icon}</div>
      <div className="relative">
        <p className="text-sm font-semibold uppercase tracking-wider opacity-80 mb-1">{label}</p>
        <p className="text-5xl font-extrabold">{value}</p>
        {subtitle && <p className="text-xs opacity-70 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { data: stats, isLoading } = useGetStats();

  const pieData = stats
    ? [
        { name: "Pendientes", value: stats.pendingKits, color: "#d97706" },
        { name: "En proceso", value: stats.inProgressKits, color: "#dc2626" },
        { name: "Completados", value: stats.completedKits, color: "#16a34a" },
      ].filter((d) => d.value > 0)
    : [];

  const barData = stats
    ? [
        { name: "Pendientes", cantidad: stats.pendingKits, fill: "#d97706" },
        { name: "En proceso", cantidad: stats.inProgressKits, fill: "#dc2626" },
        { name: "Completados", cantidad: stats.completedKits, fill: "#16a34a" },
      ]
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-red-50/30 to-gray-50">
      <header className="bg-gradient-to-r from-red-700 to-red-600 text-white shadow-lg sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img
              src={wurthShield}
              alt="Würth México"
              className="h-10 w-10 object-contain rounded-lg"
            />
            <div className="h-8 w-px bg-white/30" />
            <div>
              <h1 className="text-lg font-bold text-white leading-tight">Kit Maker</h1>
              <p className="text-xs text-red-200">Panel de control — Würth México</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-white">{user?.username}</p>
              <p className="text-xs text-red-200 capitalize">{user?.role}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-white font-bold text-sm">
              {user?.username?.[0]?.toUpperCase() ?? "U"}
            </div>
            <button
              onClick={() => setLocation("/")}
              className="text-xs bg-white/15 hover:bg-white/25 text-white font-semibold px-3 py-1.5 rounded-lg transition border border-white/20"
            >
              Ir a Kits
            </button>
            <button
              onClick={logout}
              className="text-xs bg-black/20 hover:bg-black/30 text-white font-semibold px-3 py-1.5 rounded-lg transition border border-white/10"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {isLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="text-center">
              <div className="text-5xl mb-4 animate-bounce">📊</div>
              <p className="text-gray-500 font-medium">Cargando estadísticas…</p>
            </div>
          </div>
        ) : (
          <>
            <section>
              <h2 className="text-xl font-bold text-gray-800 mb-4">Resumen general</h2>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard label="Total kits" value={stats?.totalKits ?? 0} icon="📦" gradient="bg-gradient-to-br from-gray-800 to-black" />
                <StatCard label="Pendientes" value={stats?.pendingKits ?? 0} icon="⏳" gradient="bg-gradient-to-br from-amber-500 to-amber-700" />
                <StatCard label="En proceso" value={stats?.inProgressKits ?? 0} icon="🔧" gradient="bg-gradient-to-br from-red-600 to-red-800" />
                <StatCard label="Completados" value={stats?.completedKits ?? 0} icon="✅" gradient="bg-gradient-to-br from-green-600 to-green-800" />
                <StatCard label="Usuarios" value={stats?.totalUsers ?? 0} icon="👥" gradient="bg-gradient-to-br from-red-700 to-gray-900" subtitle="Registrados" />
              </div>
            </section>

            <section className="grid lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-base font-bold text-gray-800 mb-6">Kits por estado</h3>
                {stats && stats.totalKits > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={barData} barSize={48}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} formatter={(v: any) => [v, "Kits"]} />
                      <Bar dataKey="cantidad" radius={[8, 8, 0, 0]}>
                        {barData.map((entry, index) => (
                          <Cell key={index} fill={entry.fill} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">No hay kits todavía</div>
                )}
              </div>

              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-base font-bold text-gray-800 mb-6">Distribución de estados</h3>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value">
                        {pieData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} formatter={(v: any, name: any) => [v, name]} />
                      <Legend iconType="circle" iconSize={10} formatter={(value) => <span className="text-xs text-gray-600">{value}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[220px] flex items-center justify-center text-gray-400 text-sm">No hay datos suficientes</div>
                )}
              </div>
            </section>

            <section>
              <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-base font-bold text-gray-800">Actividad reciente</h3>
                  <button onClick={() => setLocation("/")} className="text-xs text-red-600 hover:text-red-700 font-semibold">Ver todos →</button>
                </div>
                {stats?.recentActivity && stats.recentActivity.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentActivity.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 p-3 rounded-2xl hover:bg-gray-50 transition cursor-pointer"
                        onClick={() => setLocation(`/kit/${item.id}/assemble`)}
                      >
                        <div className="h-10 w-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0" style={{ backgroundColor: STATUS_COLORS[item.status] + "20" }}>
                          {STATUS_ICONS[item.status] ?? "📦"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-800 truncate">{item.name}</p>
                          <p className="text-xs text-gray-400">
                            {new Date(item.updatedAt).toLocaleDateString("es-MX", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                        <span className="text-xs font-semibold px-3 py-1 rounded-full flex-shrink-0" style={{ backgroundColor: STATUS_COLORS[item.status] + "20", color: STATUS_COLORS[item.status] }}>
                          {STATUS_LABELS[item.status] ?? item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-400 text-sm">No hay actividad reciente</div>
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
