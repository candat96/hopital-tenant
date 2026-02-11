"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Pause,
  Play,
  Trash2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  plans,
  staffList,
  activityLogs,
  formatCurrency,
  formatNumber,
} from "@/lib/mock-data";
import { TenantStatus } from "@/types";

const statusLabel: Record<TenantStatus, string> = {
  active: "Hoat dong",
  paused: "Tam dung",
  suspended: "Dinh chi",
};

const statusVariant: Record<TenantStatus, "default" | "secondary" | "destructive"> = {
  active: "default",
  paused: "secondary",
  suspended: "destructive",
};

const roleLabel: Record<string, string> = {
  admin: "Admin",
  doctor: "Bac si",
  ktv: "KTV",
};

// Mock stats per tenant
const tenantStats = [
  { month: "08/2025", patientCount: 180, sessionCount: 1200, complianceRate: 78 },
  { month: "09/2025", patientCount: 210, sessionCount: 1400, complianceRate: 80 },
  { month: "10/2025", patientCount: 240, sessionCount: 1600, complianceRate: 79 },
  { month: "11/2025", patientCount: 260, sessionCount: 1700, complianceRate: 82 },
  { month: "12/2025", patientCount: 280, sessionCount: 1850, complianceRate: 81 },
  { month: "01/2026", patientCount: 300, sessionCount: 1950, complianceRate: 83 },
];

const weeklySessionData = [
  { week: "T2", sessions: 280 },
  { week: "T3", sessions: 310 },
  { week: "T4", sessions: 295 },
  { week: "T5", sessions: 330 },
  { week: "T6", sessions: 340 },
  { week: "T7", sessions: 150 },
  { week: "CN", sessions: 80 },
];

export default function TenantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tenant = tenants.find((t) => t.id === params.id);
  const tenantStaff = staffList.filter((s) => s.tenantId === params.id);
  const tenantLogs = activityLogs
    .filter((l) => l.tenantId === params.id)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(tenant?.name || "");
  const [editAddress, setEditAddress] = useState(tenant?.address || "");
  const [editPhone, setEditPhone] = useState(tenant?.phone || "");
  const [editEmail, setEditEmail] = useState(tenant?.email || "");
  const [editPlan, setEditPlan] = useState(tenant?.planId || "plan-1");
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!tenant) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">Khong tim thay tenant</p>
        <Button variant="outline" asChild>
          <Link href="/tenants">Quay lai</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/tenants">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{tenant.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant={statusVariant[tenant.status]}>
              {statusLabel[tenant.status]}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Goi {tenant.planName}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              alert(
                tenant.status === "active"
                  ? "Da tam dung tenant"
                  : "Da kich hoat lai tenant"
              )
            }
          >
            {tenant.status === "active" ? (
              <>
                <Pause className="mr-2 h-4 w-4" />
                Tam dung
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Kich hoat
              </>
            )}
          </Button>
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Xoa
          </Button>
        </div>
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Thong tin</TabsTrigger>
          <TabsTrigger value="stats">Thong ke</TabsTrigger>
          <TabsTrigger value="staff">Nhan su</TabsTrigger>
          <TabsTrigger value="history">Lich su</TabsTrigger>
        </TabsList>

        {/* Tab: Info */}
        <TabsContent value="info" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Thong tin co so</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(!editing)}
              >
                {editing ? "Huy" : "Chinh sua"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {editing ? (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Ten co so</Label>
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Dien thoai</Label>
                      <Input
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Goi dich vu</Label>
                      <Select value={editPlan} onValueChange={setEditPlan}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {plans.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.name} - {formatCurrency(p.priceMonthly)}/thang
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Dia chi</Label>
                    <Input
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                    />
                  </div>
                  <Button onClick={() => setEditing(false)}>
                    <Save className="mr-2 h-4 w-4" />
                    Luu thay doi
                  </Button>
                </>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Ten co so</p>
                      <p className="text-sm font-medium">{tenant.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="text-sm font-medium">{tenant.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Dien thoai</p>
                      <p className="text-sm font-medium">{tenant.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Dia chi</p>
                      <p className="text-sm font-medium">{tenant.address}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Ngay tao</p>
                      <p className="text-sm font-medium">{tenant.createdAt}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-xs text-muted-foreground">Het han</p>
                      <p className="text-sm font-medium">
                        {tenant.expiresAt || "—"}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick stats */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Bac si</p>
                <p className="text-2xl font-bold">{tenant.doctorCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Benh nhan</p>
                <p className="text-2xl font-bold">
                  {formatNumber(tenant.patientCount)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Compliance</p>
                <p className="text-2xl font-bold">{tenant.complianceRate}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Doanh thu/thang</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(tenant.monthlyRevenue)}
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab: Stats */}
        <TabsContent value="stats" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Benh nhan theo thang
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={tenantStats}>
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
                <CardTitle className="text-base">Compliance Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={tenantStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" fontSize={12} />
                    <YAxis fontSize={12} domain={[0, 100]} />
                    <Tooltip />
                    <Bar
                      dataKey="complianceRate"
                      fill="#0D9488"
                      radius={[4, 4, 0, 0]}
                      name="Compliance %"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">So buoi tap theo tuan</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={weeklySessionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar
                    dataKey="sessions"
                    fill="#0891B2"
                    radius={[4, 4, 0, 0]}
                    name="Buoi tap"
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: Staff */}
        <TabsContent value="staff">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Nhan su ({tenantStaff.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {tenantStaff.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ho ten</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Dien thoai</TableHead>
                      <TableHead>Vai tro</TableHead>
                      <TableHead>Trang thai</TableHead>
                      <TableHead>Ngay tham gia</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tenantStaff.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell className="font-medium">
                          {s.fullName}
                        </TableCell>
                        <TableCell>{s.email}</TableCell>
                        <TableCell>{s.phone || "—"}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">
                            {roleLabel[s.role]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              s.status === "active" ? "default" : "secondary"
                            }
                          >
                            {s.status === "active" ? "Hoat dong" : "Nghi"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {s.joinedAt}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center py-8 text-muted-foreground">
                  Chua co nhan su nao
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab: History */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Lich su hoat dong</CardTitle>
            </CardHeader>
            <CardContent>
              {tenantLogs.length > 0 ? (
                <div className="space-y-0">
                  {tenantLogs.map((log, index) => (
                    <div key={log.id} className="flex gap-4 pb-6 last:pb-0">
                      <div className="flex flex-col items-center">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                          {index + 1}
                        </div>
                        {index < tenantLogs.length - 1 && (
                          <div className="w-px flex-1 bg-border mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium">{log.action}</p>
                          <span className="text-xs text-muted-foreground">
                            {new Date(log.createdAt).toLocaleDateString("vi-VN")}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">
                          {log.description}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Boi: {log.performedBy}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center py-8 text-muted-foreground">
                  Chua co hoat dong nao
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Delete dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xac nhan xoa tenant</DialogTitle>
            <DialogDescription>
              Ban co chac chan muon xoa &quot;{tenant.name}&quot;? Hanh dong nay
              khong the hoan tac.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Huy
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setDeleteOpen(false);
                router.push("/tenants");
              }}
            >
              Xoa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
