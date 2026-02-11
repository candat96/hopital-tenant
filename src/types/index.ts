export type TenantStatus = "active" | "paused" | "suspended";

export interface Tenant {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  logoUrl?: string;
  status: TenantStatus;
  planId: string;
  planName: string;
  doctorCount: number;
  patientCount: number;
  sessionCount: number;
  complianceRate: number;
  monthlyRevenue: number;
  createdAt: string;
  pausedAt?: string;
  expiresAt?: string;
  // Thông tin bổ sung
  taxCode?: string;
  representative?: string;
  representativePhone?: string;
  representativeEmail?: string;
  website?: string;
  specialties?: string[];
  bedCount?: number;
  licenseNumber?: string;
  notes?: string;
}

export interface TenantPlan {
  id: string;
  name: string;
  maxDoctors: number;
  maxPatients: number;
  priceMonthly: number;
  features: string[];
}

export interface TenantStaff {
  id: string;
  tenantId: string;
  fullName: string;
  email: string;
  phone?: string;
  role: "admin" | "doctor" | "ktv";
  status: "active" | "inactive";
  joinedAt: string;
}

export interface TenantActivityLog {
  id: string;
  tenantId: string;
  action: string;
  description: string;
  performedBy: string;
  createdAt: string;
}

export interface TenantMonthlyStats {
  month: string;
  patientCount: number;
  sessionCount: number;
  complianceRate: number;
  revenue: number;
}
