export type Membership = {
  organization_id: number;
  organization_name: string;
  role: string;
};

export type CurrentUser = {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  memberships: Membership[];
};

export type Project = {
  id: number;
  organization_id: number;
  name: string;
  description?: string | null;
  environment: string;
  created_at: string;
};

export type Asset = {
  id: number;
  project_id: number;
  type: string;
  ip_address?: string | null;
  hostname: string;
  operating_system?: string | null;
  owner?: string | null;
  environment: string;
  criticality: string;
  status: string;
  last_scan_at?: string | null;
};

export type Finding = {
  id: number;
  asset_id: number;
  control_id?: number | null;
  assigned_user_id?: number | null;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  recommendation: string;
  status: "open" | "in_progress" | "accepted" | "remediated";
  created_at: string;
};

export type Framework = {
  id: number;
  organization_id: number;
  name: string;
  version?: string | null;
  description?: string | null;
};

export type Control = {
  id: number;
  framework_id: number;
  code: string;
  title: string;
  description?: string | null;
  status: string;
};

export type Scan = {
  id: number;
  asset_id: number;
  status: string;
  started_at: string;
  completed_at?: string | null;
  summary?: string | null;
};

export type DashboardData = {
  organizations: number;
  projects: number;
  assets: number;
  findings: number;
  compliance_percentage: number;
  risk_score: number;
  last_scan?: string | null;
  recent_activity: Array<{ actor: string; action: string; entity_type: string; created_at: string }>;
  severity_breakdown: Record<string, number>;
  compliance_by_framework: Array<{ name: string; percentage: number }>;
};

export type Member = {
  id: number;
  email: string;
  full_name: string;
  is_active: boolean;
  role: string;
  organization_id: number;
};
