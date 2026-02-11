"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  MoreHorizontal,
  Eye,
  Pause,
  Play,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { tenants as initialTenants, plans, formatCurrency } from "@/lib/mock-data";
import { Tenant, TenantStatus } from "@/types";

const statusLabel: Record<TenantStatus, string> = {
  active: "Hoạt động",
  paused: "Tạm dừng",
  suspended: "Đình chỉ",
};

const statusVariant: Record<TenantStatus, "default" | "secondary" | "destructive"> = {
  active: "default",
  paused: "secondary",
  suspended: "destructive",
};

export default function TenantsPage() {
  const [tenantList, setTenantList] = useState<Tenant[]>(initialTenants);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // New tenant form
  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPlanId, setNewPlanId] = useState("plan-1");

  const filtered = tenantList.filter((t) => {
    const matchSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.address.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === "all" || t.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAdd = () => {
    const plan = plans.find((p) => p.id === newPlanId)!;
    const newTenant: Tenant = {
      id: `t-${Date.now()}`,
      name: newName,
      address: newAddress,
      phone: newPhone,
      email: newEmail,
      status: "active",
      planId: newPlanId,
      planName: plan.name,
      doctorCount: 0,
      patientCount: 0,
      sessionCount: 0,
      complianceRate: 0,
      monthlyRevenue: plan.priceMonthly,
      createdAt: new Date().toISOString().split("T")[0],
      expiresAt: new Date(
        Date.now() + 365 * 24 * 60 * 60 * 1000
      )
        .toISOString()
        .split("T")[0],
    };
    setTenantList([newTenant, ...tenantList]);
    setAddOpen(false);
    setNewName("");
    setNewAddress("");
    setNewPhone("");
    setNewEmail("");
    setNewPlanId("plan-1");
  };

  const handleToggleStatus = (id: string) => {
    setTenantList(
      tenantList.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === "active" ? "paused" : "active",
              pausedAt:
                t.status === "active"
                  ? new Date().toISOString().split("T")[0]
                  : undefined,
            }
          : t
      )
    );
  };

  const handleDelete = () => {
    if (deleteId) {
      setTenantList(tenantList.filter((t) => t.id !== deleteId));
      setDeleteId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Quản lý bệnh viện</h1>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Thêm bệnh viện
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Thêm bệnh viện mới</DialogTitle>
              <DialogDescription>
                Nhập thông tin cơ sở y tế mới
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Tên cơ sở</Label>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="VD: Bệnh viện PHCN..."
                />
              </div>
              <div className="space-y-2">
                <Label>Địa chỉ</Label>
                <Textarea
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="Nhập địa chỉ..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Điện thoại</Label>
                  <Input
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="028-xxxx-xxxx"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="admin@..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Gói dịch vụ</Label>
                <Select value={newPlanId} onValueChange={setNewPlanId}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {plans.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.name} - {formatCurrency(p.priceMonthly)}/tháng
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddOpen(false)}>
                Hủy
              </Button>
              <Button onClick={handleAdd} disabled={!newName || !newEmail}>
                Thêm
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm bệnh viện..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="active">Hoạt động</SelectItem>
            <SelectItem value="paused">Tạm dừng</SelectItem>
            <SelectItem value="suspended">Đình chỉ</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Tên cơ sở</TableHead>
              <TableHead className="hidden md:table-cell">Địa chỉ</TableHead>
              <TableHead className="text-right">Bác sĩ</TableHead>
              <TableHead className="text-right">Bệnh nhân</TableHead>
              <TableHead>Gói</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead className="hidden md:table-cell">Ngày tạo</TableHead>
              <TableHead className="w-10"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium max-w-[200px] truncate">
                  {t.name}
                </TableCell>
                <TableCell className="hidden md:table-cell max-w-[200px] truncate text-muted-foreground">
                  {t.address}
                </TableCell>
                <TableCell className="text-right">{t.doctorCount}</TableCell>
                <TableCell className="text-right">{t.patientCount}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{t.planName}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant[t.status]}>
                    {statusLabel[t.status]}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell text-muted-foreground">
                  {t.createdAt}
                </TableCell>
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={`/tenants/${t.id}`}>
                          <Eye className="mr-2 h-4 w-4" />
                          Xem chi tiết
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => handleToggleStatus(t.id)}
                      >
                        {t.status === "active" ? (
                          <>
                            <Pause className="mr-2 h-4 w-4" />
                            Tạm dừng
                          </>
                        ) : (
                          <>
                            <Play className="mr-2 h-4 w-4" />
                            Kích hoạt lại
                          </>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => setDeleteId(t.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Xóa
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  Không tìm thấy bệnh viện nào
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Delete confirmation */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa bệnh viện</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa bệnh viện này? Hành động này không thể hoàn
              tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteId(null)}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
