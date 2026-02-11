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
      "Tên cơ sở",
      "Bệnh nhân",
      "Buổi tập",
      "Tỷ lệ tuân thủ (%)",
      "Doanh thu",
      "Trạng thái",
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
    a.download = `bao-cao-benh-vien-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Báo cáo tổng hợp</h1>
        <div className="flex gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 ngày</SelectItem>
              <SelectItem value="30">30 ngày</SelectItem>
              <SelectItem value="90">90 ngày</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Xuất CSV
          </Button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Tăng trưởng bệnh nhân toàn hệ thống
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
                  name="Bệnh nhân"
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Doanh thu theo tháng</CardTitle>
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
          <CardTitle className="text-base">So sánh bệnh viện</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên cơ sở</TableHead>
                <TableHead className="text-right">Bệnh nhân</TableHead>
                <TableHead className="text-right">Buổi tập</TableHead>
                <TableHead className="text-right">Tỷ lệ tuân thủ</TableHead>
                <TableHead className="text-right">Doanh thu/tháng</TableHead>
                <TableHead>Gói</TableHead>
                <TableHead>Trạng thái</TableHead>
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
                        ? "Hoạt động"
                        : t.status === "paused"
                          ? "Tạm dừng"
                          : "Đình chỉ"}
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
