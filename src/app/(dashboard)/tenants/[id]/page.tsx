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
  Plus,
  Edit,
  User,
  Globe,
  FileText,
  Hash,
  Bed,
  Stethoscope,
  StickyNote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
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
  tenants,
  plans,
  staffList as initialStaffList,
  formatCurrency,
  formatNumber,
} from "@/lib/mock-data";
import { TenantStatus, TenantStaff } from "@/types";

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

const roleLabel: Record<string, string> = {
  admin: "Quản trị",
  doctor: "Bác sĩ",
  ktv: "KTV",
};

export default function TenantDetailPage() {
  const params = useParams();
  const router = useRouter();
  const tenant = tenants.find((t) => t.id === params.id);

  const [staffListState, setStaffListState] = useState<TenantStaff[]>(initialStaffList);
  const tenantStaff = staffListState.filter((s) => s.tenantId === params.id);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(tenant?.name || "");
  const [editAddress, setEditAddress] = useState(tenant?.address || "");
  const [editPhone, setEditPhone] = useState(tenant?.phone || "");
  const [editEmail, setEditEmail] = useState(tenant?.email || "");
  const [editPlan, setEditPlan] = useState(tenant?.planId || "plan-1");
  const [editTaxCode, setEditTaxCode] = useState(tenant?.taxCode || "");
  const [editRepresentative, setEditRepresentative] = useState(tenant?.representative || "");
  const [editRepresentativePhone, setEditRepresentativePhone] = useState(tenant?.representativePhone || "");
  const [editRepresentativeEmail, setEditRepresentativeEmail] = useState(tenant?.representativeEmail || "");
  const [editWebsite, setEditWebsite] = useState(tenant?.website || "");
  const [editLicenseNumber, setEditLicenseNumber] = useState(tenant?.licenseNumber || "");
  const [editBedCount, setEditBedCount] = useState(String(tenant?.bedCount || ""));
  const [editNotes, setEditNotes] = useState(tenant?.notes || "");
  const [deleteOpen, setDeleteOpen] = useState(false);

  // Staff CRUD
  const [staffDialogOpen, setStaffDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<TenantStaff | null>(null);
  const [deleteStaffId, setDeleteStaffId] = useState<string | null>(null);
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffRole, setStaffRole] = useState<"admin" | "doctor" | "ktv">("doctor");
  const [staffStatus, setStaffStatus] = useState<"active" | "inactive">("active");

  const openAddStaff = () => {
    setEditingStaff(null);
    setStaffName("");
    setStaffEmail("");
    setStaffPhone("");
    setStaffRole("doctor");
    setStaffStatus("active");
    setStaffDialogOpen(true);
  };

  const openEditStaff = (s: TenantStaff) => {
    setEditingStaff(s);
    setStaffName(s.fullName);
    setStaffEmail(s.email);
    setStaffPhone(s.phone || "");
    setStaffRole(s.role);
    setStaffStatus(s.status);
    setStaffDialogOpen(true);
  };

  const handleSaveStaff = () => {
    if (editingStaff) {
      setStaffListState(
        staffListState.map((s) =>
          s.id === editingStaff.id
            ? { ...s, fullName: staffName, email: staffEmail, phone: staffPhone || undefined, role: staffRole, status: staffStatus }
            : s
        )
      );
    } else {
      const newStaff: TenantStaff = {
        id: `s-${Date.now()}`,
        tenantId: params.id as string,
        fullName: staffName,
        email: staffEmail,
        phone: staffPhone || undefined,
        role: staffRole,
        status: staffStatus,
        joinedAt: new Date().toISOString().split("T")[0],
      };
      setStaffListState([...staffListState, newStaff]);
    }
    setStaffDialogOpen(false);
  };

  const handleDeleteStaff = () => {
    if (deleteStaffId) {
      setStaffListState(staffListState.filter((s) => s.id !== deleteStaffId));
      setDeleteStaffId(null);
    }
  };

  if (!tenant) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <p className="text-muted-foreground">Không tìm thấy bệnh viện</p>
        <Button variant="outline" asChild>
          <Link href="/tenants">Quay lại</Link>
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
              Gói {tenant.planName}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() =>
              alert(
                tenant.status === "active"
                  ? "Đã tạm dừng bệnh viện"
                  : "Đã kích hoạt lại bệnh viện"
              )
            }
          >
            {tenant.status === "active" ? (
              <>
                <Pause className="mr-2 h-4 w-4" />
                Tạm dừng
              </>
            ) : (
              <>
                <Play className="mr-2 h-4 w-4" />
                Kích hoạt
              </>
            )}
          </Button>
          <Button variant="destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="mr-2 h-4 w-4" />
            Xóa
          </Button>
        </div>
      </div>

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Thông tin</TabsTrigger>
          <TabsTrigger value="staff">Nhân sự ({tenantStaff.length})</TabsTrigger>
        </TabsList>

        {/* Tab: Info */}
        <TabsContent value="info" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Thông tin cơ sở</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(!editing)}
              >
                {editing ? "Hủy" : "Chỉnh sửa"}
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {editing ? (
                <>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Tên cơ sở</Label>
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
                      <Label>Điện thoại</Label>
                      <Input
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Gói dịch vụ</Label>
                      <Select value={editPlan} onValueChange={setEditPlan}>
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
                    <div className="space-y-2">
                      <Label>Mã số thuế</Label>
                      <Input
                        value={editTaxCode}
                        onChange={(e) => setEditTaxCode(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Website</Label>
                      <Input
                        value={editWebsite}
                        onChange={(e) => setEditWebsite(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Số giấy phép</Label>
                      <Input
                        value={editLicenseNumber}
                        onChange={(e) => setEditLicenseNumber(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Số giường bệnh</Label>
                      <Input
                        type="number"
                        value={editBedCount}
                        onChange={(e) => setEditBedCount(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Địa chỉ</Label>
                    <Input
                      value={editAddress}
                      onChange={(e) => setEditAddress(e.target.value)}
                    />
                  </div>

                  <Separator />
                  <p className="text-sm font-medium">Người đại diện</p>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label>Họ tên</Label>
                      <Input
                        value={editRepresentative}
                        onChange={(e) => setEditRepresentative(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Điện thoại</Label>
                      <Input
                        value={editRepresentativePhone}
                        onChange={(e) => setEditRepresentativePhone(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email</Label>
                      <Input
                        value={editRepresentativeEmail}
                        onChange={(e) => setEditRepresentativeEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Ghi chú</Label>
                    <Textarea
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <Button onClick={() => setEditing(false)}>
                    <Save className="mr-2 h-4 w-4" />
                    Lưu thay đổi
                  </Button>
                </>
              ) : (
                <div className="space-y-6">
                  {/* Basic info */}
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="flex items-center gap-3">
                      <Building2 className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Tên cơ sở</p>
                        <p className="text-sm font-medium">{tenant.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Email</p>
                        <p className="text-sm font-medium">{tenant.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Điện thoại</p>
                        <p className="text-sm font-medium">{tenant.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Địa chỉ</p>
                        <p className="text-sm font-medium">{tenant.address}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Hash className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Mã số thuế</p>
                        <p className="text-sm font-medium">{tenant.taxCode || "—"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Globe className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Website</p>
                        <p className="text-sm font-medium">{tenant.website || "—"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Số giấy phép</p>
                        <p className="text-sm font-medium">{tenant.licenseNumber || "—"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Bed className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Số giường bệnh</p>
                        <p className="text-sm font-medium">{tenant.bedCount || "—"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Ngày tạo</p>
                        <p className="text-sm font-medium">{tenant.createdAt}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div>
                        <p className="text-xs text-muted-foreground">Hết hạn</p>
                        <p className="text-sm font-medium">
                          {tenant.expiresAt || "—"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Specialties */}
                  {tenant.specialties && tenant.specialties.length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Stethoscope className="h-4 w-4 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">Chuyên khoa</p>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {tenant.specialties.map((s) => (
                          <Badge key={s} variant="secondary">{s}</Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <Separator />

                  {/* Representative */}
                  <div>
                    <p className="text-sm font-medium mb-3">Người đại diện</p>
                    <div className="grid gap-4 md:grid-cols-3">
                      <div className="flex items-center gap-3">
                        <User className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div>
                          <p className="text-xs text-muted-foreground">Họ tên</p>
                          <p className="text-sm font-medium">{tenant.representative || "—"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div>
                          <p className="text-xs text-muted-foreground">Điện thoại</p>
                          <p className="text-sm font-medium">{tenant.representativePhone || "—"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
                        <div>
                          <p className="text-xs text-muted-foreground">Email</p>
                          <p className="text-sm font-medium">{tenant.representativeEmail || "—"}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Notes */}
                  {tenant.notes && (
                    <>
                      <Separator />
                      <div className="flex items-start gap-3">
                        <StickyNote className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground">Ghi chú</p>
                          <p className="text-sm">{tenant.notes}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick stats */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Bác sĩ</p>
                <p className="text-2xl font-bold">{tenant.doctorCount}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Bệnh nhân</p>
                <p className="text-2xl font-bold">
                  {formatNumber(tenant.patientCount)}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Tỷ lệ tuân thủ</p>
                <p className="text-2xl font-bold">{tenant.complianceRate}%</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-muted-foreground">Doanh thu/tháng</p>
                <p className="text-2xl font-bold">
                  {formatCurrency(tenant.monthlyRevenue)}
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab: Staff */}
        <TabsContent value="staff">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">
                Nhân sự ({tenantStaff.length})
              </CardTitle>
              <Button size="sm" onClick={openAddStaff}>
                <Plus className="mr-2 h-4 w-4" />
                Thêm nhân viên
              </Button>
            </CardHeader>
            <CardContent>
              {tenantStaff.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Họ tên</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Điện thoại</TableHead>
                      <TableHead>Vai trò</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead>Ngày tham gia</TableHead>
                      <TableHead className="w-20"></TableHead>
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
                            {s.status === "active" ? "Hoạt động" : "Nghỉ"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {s.joinedAt}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openEditStaff(s)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive"
                              onClick={() => setDeleteStaffId(s.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center py-8 text-muted-foreground">
                  Chưa có nhân sự nào
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Staff add/edit dialog */}
      <Dialog open={staffDialogOpen} onOpenChange={setStaffDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingStaff ? "Chỉnh sửa nhân viên" : "Thêm nhân viên mới"}
            </DialogTitle>
            <DialogDescription>
              Nhập thông tin nhân viên
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Họ tên</Label>
              <Input
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="VD: BS. Nguyễn Văn A"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Điện thoại</Label>
                <Input
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Vai trò</Label>
                <Select value={staffRole} onValueChange={(v) => setStaffRole(v as "admin" | "doctor" | "ktv")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Quản trị</SelectItem>
                    <SelectItem value="doctor">Bác sĩ</SelectItem>
                    <SelectItem value="ktv">KTV</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Trạng thái</Label>
                <Select value={staffStatus} onValueChange={(v) => setStaffStatus(v as "active" | "inactive")}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Hoạt động</SelectItem>
                    <SelectItem value="inactive">Nghỉ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStaffDialogOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleSaveStaff} disabled={!staffName || !staffEmail}>
              {editingStaff ? "Lưu" : "Thêm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete staff dialog */}
      <Dialog open={!!deleteStaffId} onOpenChange={() => setDeleteStaffId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa nhân viên</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa nhân viên này? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteStaffId(null)}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleDeleteStaff}>
              Xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete tenant dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa bệnh viện</DialogTitle>
            <DialogDescription>
              Bạn có chắc chắn muốn xóa &quot;{tenant.name}&quot;? Hành động này
              không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Hủy
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setDeleteOpen(false);
                router.push("/tenants");
              }}
            >
              Xóa
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
