"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  tenants,
  monthlyStats,
  revenueByMonth,
  formatCurrency,
  formatNumber,
} from "@/lib/mock-data";

export default function ReportsPage() {
  const [period, setPeriod] = useState("30");

  const sortedTenants = [...tenants].sort(
    (a, b) => b.patientCount - a.patientCount
  );

  const handleExport = () => {
    const headers = [
      "Ten co so",
      "Benh nhan",
      "Buoi tap",
      "Compliance (%)",
      "Doanh thu",
      "Trang thai",
    ];
    const rows = sortedTenants.map((t) => [
      t.name,
      t.patientCount,
      t.sessionCount,
      t.complianceRate,
      t.monthlyRevenue,
      t.status,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bao-cao-tenant-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Bao cao tong hop</h1>
        <div className="flex gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 ngay</SelectItem>
              <SelectItem value="30">30 ngay</SelectItem>
              <SelectItem value="90">90 ngay</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Xuat CSV
          </Button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Tang truong benh nhan toan he thong
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="patientCount"
                  stroke="#0D9488"
                  strokeWidth={2}
                  name="Benh nhan"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Doanh thu theo thang</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={revenueByMonth}>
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
                <Bar
                  dataKey="revenue"
                  fill="#0D9488"
                  radius={[4, 4, 0, 0]}
                  name="Doanh thu"
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Comparison table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">So sanh tenant</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ten co so</TableHead>
                <TableHead className="text-right">Benh nhan</TableHead>
                <TableHead className="text-right">Buoi tap</TableHead>
                <TableHead className="text-right">Compliance</TableHead>
                <TableHead className="text-right">Doanh thu/thang</TableHead>
                <TableHead>Goi</TableHead>
                <TableHead>Trang thai</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedTenants.map((t) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium max-w-[200px] truncate">
                    {t.name}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatNumber(t.patientCount)}
                  </TableCell>
                  <TableCell className="text-right">
                    {formatNumber(t.sessionCount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={
                        t.complianceRate >= 80
                          ? "text-green-600"
                          : t.complianceRate >= 60
                            ? "text-yellow-600"
                            : "text-red-600"
                      }
                    >
                      {t.complianceRate}%
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(t.monthlyRevenue)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{t.planName}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        t.status === "active"
                          ? "default"
                          : t.status === "paused"
                            ? "secondary"
                            : "destructive"
                      }
                    >
                      {t.status === "active"
                        ? "Hoat dong"
                        : t.status === "paused"
                          ? "Tam dung"
                          : "Dinh chi"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
