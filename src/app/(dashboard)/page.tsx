"use client";

import {
  Building2,
  CheckCircle,
  PauseCircle,
  Users,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  tenants,
  newTenantsByMonth,
  revenueByMonth,
  formatCurrency,
  formatNumber,
} from "@/lib/mock-data";

const activeTenants = tenants.filter((t) => t.status === "active");
const pausedTenants = tenants.filter(
  (t) => t.status === "paused" || t.status === "suspended"
);
const totalPatients = tenants.reduce((sum, t) => sum + t.patientCount, 0);
const topTenants = [...tenants]
  .sort((a, b) => b.patientCount - a.patientCount)
  .slice(0, 5);

const expiringTenants = tenants.filter((t) => {
  if (!t.expiresAt) return false;
  const diff =
    new Date(t.expiresAt).getTime() - new Date().getTime();
  const days = diff / (1000 * 60 * 60 * 24);
  return days > 0 && days < 60 && t.status === "active";
});

const lowUsageTenants = tenants.filter(
  (t) => t.status === "active" && t.complianceRate < 65
);

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tong tenant
            </CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenants.length}</div>
            <p className="text-xs text-muted-foreground">co so y te</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Dang hoat dong
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeTenants.length}</div>
            <p className="text-xs text-muted-foreground">tenant active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tam dung / Dinh chi
            </CardTitle>
            <PauseCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pausedTenants.length}</div>
            <p className="text-xs text-muted-foreground">tenant</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Tong benh nhan
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatNumber(totalPatients)}
            </div>
            <p className="text-xs text-muted-foreground">toan he thong</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tenant moi theo thang</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={newTenantsByMonth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#0D9488" radius={[4, 4, 0, 0]} name="Tenant moi" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Doanh thu theo thang</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={revenueByMonth}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis
                  fontSize={12}
                  tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
                />
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(value as number),
                    "Doanh thu",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0D9488"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top tenants + Alerts */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              Top 5 tenant theo benh nhan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Ten tenant</TableHead>
                  <TableHead className="text-right">Benh nhan</TableHead>
                  <TableHead className="text-right">Bac si</TableHead>
                  <TableHead>Goi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topTenants.map((t, i) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-medium">{i + 1}</TableCell>
                    <TableCell>{t.name}</TableCell>
                    <TableCell className="text-right">
                      {formatNumber(t.patientCount)}
                    </TableCell>
                    <TableCell className="text-right">{t.doctorCount}</TableCell>
                    <TableCell>
                      <Badge variant="secondary">{t.planName}</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              Canh bao
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {expiringTenants.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Sap het han</p>
                {expiringTenants.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between py-1"
                  >
                    <span className="text-sm truncate">{t.name}</span>
                    <Badge variant="outline" className="text-yellow-600 shrink-0">
                      {t.expiresAt}
                    </Badge>
                  </div>
                ))}
              </div>
            )}

            {lowUsageTenants.length > 0 && (
              <div>
                <p className="text-sm font-medium mb-2">Su dung thap</p>
                {lowUsageTenants.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between py-1"
                  >
                    <span className="text-sm truncate">{t.name}</span>
                    <Badge variant="outline" className="text-red-600 shrink-0">
                      {t.complianceRate}%
                    </Badge>
                  </div>
                ))}
              </div>
            )}

            {expiringTenants.length === 0 && lowUsageTenants.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Khong co canh bao nao
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
