"use client";

import { useState } from "react";
import { Plus, Edit, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Textarea } from "@/components/ui/textarea";
import { plans as initialPlans, formatCurrency } from "@/lib/mock-data";
import { TenantPlan } from "@/types";

export default function SettingsPage() {
  const [planList, setPlanList] = useState<TenantPlan[]>(initialPlans);
  const [editingPlan, setEditingPlan] = useState<TenantPlan | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form
  const [formName, setFormName] = useState("");
  const [formMaxDoctors, setFormMaxDoctors] = useState("");
  const [formMaxPatients, setFormMaxPatients] = useState("");
  const [formPrice, setFormPrice] = useState("");
  const [formFeatures, setFormFeatures] = useState("");

  // Notification settings
  const [notifyExpiring, setNotifyExpiring] = useState(true);
  const [notifyLowUsage, setNotifyLowUsage] = useState(true);
  const [notifyNewTenant, setNotifyNewTenant] = useState(true);
  const [notifyPayment, setNotifyPayment] = useState(false);

  const openEdit = (plan: TenantPlan) => {
    setEditingPlan(plan);
    setFormName(plan.name);
    setFormMaxDoctors(String(plan.maxDoctors));
    setFormMaxPatients(String(plan.maxPatients));
    setFormPrice(String(plan.priceMonthly));
    setFormFeatures(plan.features.join("\n"));
  };

  const openAdd = () => {
    setEditingPlan(null);
    setFormName("");
    setFormMaxDoctors("");
    setFormMaxPatients("");
    setFormPrice("");
    setFormFeatures("");
    setAddOpen(true);
  };

  const handleSave = () => {
    const plan: TenantPlan = {
      id: editingPlan?.id || `plan-${Date.now()}`,
      name: formName,
      maxDoctors: Number(formMaxDoctors),
      maxPatients: Number(formMaxPatients),
      priceMonthly: Number(formPrice),
      features: formFeatures.split("\n").filter(Boolean),
    };
    if (editingPlan) {
      setPlanList(planList.map((p) => (p.id === plan.id ? plan : p)));
    } else {
      setPlanList([...planList, plan]);
    }
    setEditingPlan(null);
    setAddOpen(false);
  };

  const handleDelete = () => {
    if (deleteId) {
      setPlanList(planList.filter((p) => p.id !== deleteId));
      setDeleteId(null);
    }
  };

  const isFormOpen = addOpen || !!editingPlan;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Cài đặt hệ thống</h1>

      {/* Plans */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Gói dịch vụ</CardTitle>
          <Button size="sm" onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" />
            Thêm gói
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Tên gói</TableHead>
                <TableHead className="text-right">Tối đa bác sĩ</TableHead>
                <TableHead className="text-right">Tối đa bệnh nhân</TableHead>
                <TableHead className="text-right">Giá/tháng</TableHead>
                <TableHead>Tính năng</TableHead>
                <TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {planList.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="text-right">{p.maxDoctors}</TableCell>
                  <TableCell className="text-right">{p.maxPatients}</TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(p.priceMonthly)}
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {p.features.slice(0, 3).map((f) => (
                        <Badge key={f} variant="secondary" className="text-xs">
                          {f}
                        </Badge>
                      ))}
                      {p.features.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{p.features.length - 3}
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(p)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => setDeleteId(p.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cấu hình thông báo</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Checkbox
              id="notify-expiring"
              checked={notifyExpiring}
              onCheckedChange={(v) => setNotifyExpiring(v as boolean)}
            />
            <Label htmlFor="notify-expiring" className="font-normal">
              Thông báo khi bệnh viện sắp hết hạn (trước 30 ngày)
            </Label>
          </div>
          <div className="flex items-center gap-3">
            <Checkbox
              id="notify-low"
              checked={notifyLowUsage}
              onCheckedChange={(v) => setNotifyLowUsage(v as boolean)}
            />
            <Label htmlFor="notify-low" className="font-normal">
              Thông báo khi bệnh viện có tỉ lệ sử dụng thấp (&lt;50%)
            </Label>
          </div>
          <div className="flex items-center gap-3">
            <Checkbox
              id="notify-new"
              checked={notifyNewTenant}
              onCheckedChange={(v) => setNotifyNewTenant(v as boolean)}
            />
            <Label htmlFor="notify-new" className="font-normal">
              Thông báo khi có bệnh viện đăng ký mới
            </Label>
          </div>
          <div className="flex items-center gap-3">
            <Checkbox
              id="notify-payment"
              checked={notifyPayment}
              onCheckedChange={(v) => setNotifyPayment(v as boolean)}
            />
            <Label htmlFor="notify-payment" className="font-normal">
              Thông báo khi có thanh toán mới
            </Label>
          </div>
          <Button size="sm">
            <Save className="mr-2 h-4 w-4" />
            Lưu cấu hình
          </Button>
        </CardContent>
      </Card>

      {/* System info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Thông tin hệ thống</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-muted-foreground">Phiên bản</p>
              <p className="font-medium">Hopita Quản trị v1.0.0</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Môi trường</p>
              <p className="font-medium">Sản xuất</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Máy chủ</p>
              <p className="font-medium">Next.js 16 + Vercel</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Cơ sở dữ liệu</p>
              <p className="font-medium">PostgreSQL 16</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Plan add/edit dialog */}
      <Dialog
        open={isFormOpen}
        onOpenChange={() => {
          setAddOpen(false);
          setEditingPlan(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingPlan ? "Chỉnh sửa gói" : "Thêm gói mới"}
            </DialogTitle>
            <DialogDescription>
              Nhập thông tin gói dịch vụ
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tên gói</Label>
              <Input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="VD: Cao cấp"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Tối đa bác sĩ</Label>
                <Input
                  type="number"
                  value={formMaxDoctors}
                  onChange={(e) => setFormMaxDoctors(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Tối đa bệnh nhân</Label>
                <Input
                  type="number"
                  value={formMaxPatients}
                  onChange={(e) => setFormMaxPatients(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Giá/tháng (VND)</Label>
              <Input
                type="number"
                value={formPrice}
                onChange={(e) => setFormPrice(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Tính năng (mỗi dòng 1 tính năng)</Label>
              <Textarea
                value={formFeatures}
                onChange={(e) => setFormFeatures(e.target.value)}
                rows={4}
                placeholder="Quản lý bệnh nhân&#10;Báo cáo chi tiết"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setAddOpen(false);
                setEditingPlan(null);
              }}
            >
              Hủy
            </Button>
            <Button onClick={handleSave} disabled={!formName}>
              {editingPlan ? "Lưu" : "Thêm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete dialog */}
      <Dialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa gói</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa gói này?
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
