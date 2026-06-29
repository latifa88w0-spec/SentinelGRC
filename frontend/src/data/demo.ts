export const demoUser = {
  full_name: "Ahmed Al-Qahtani",
  email: "admin@sentinelgrc.com",
  memberships: [{ organization_id: 1, organization_name: "Google", role: "org_admin" }]
};

export const dashboard = {
  organizations: 1,
  projects: 3,
  assets: 24,
  findings: 18,
  compliance_percentage: 73.5,
  risk_score: 82,
  last_scan: "2026-06-25T15:15:00",
  severity_breakdown: { critical: 3, high: 5, medium: 7, low: 3 },
  compliance_by_framework: [
    { name: "ISO 27001", percentage: 82 },
    { name: "NIST CSF", percentage: 76 },
    { name: "CIS Controls", percentage: 68 },
    { name: "PCI DSS", percentage: 61 }
  ],
  recent_activity: [
    { actor: "Ahmed Al-Qahtani", action: "Created Asset", entity_type: "asset", created_at: "2026-06-25T15:15:00" },
    { actor: "System", action: "Completed Scan", entity_type: "scan", created_at: "2026-06-25T14:48:00" },
    { actor: "Mona Al-Harbi", action: "Uploaded Evidence", entity_type: "control", created_at: "2026-06-25T13:32:00" }
  ]
};

export const assets = [
  { id: 1, type: "Firewall", hostname: "riyadh-fw-01.google.local", ip_address: "10.10.1.1", operating_system: "PAN-OS", owner: "Network Team", environment: "Corporate", criticality: "critical", status: "active", last_scan_at: "2026-06-25T13:15:00" },
  { id: 2, type: "API", hostname: "api.production.example.com", ip_address: "34.117.20.10", operating_system: "Linux", owner: "Platform Team", environment: "Production", criticality: "critical", status: "active", last_scan_at: "2026-06-25T12:50:00" },
  { id: 3, type: "Database", hostname: "payments-db-01", ip_address: "10.40.2.15", operating_system: "PostgreSQL", owner: "Payments Squad", environment: "Production", criticality: "high", status: "active", last_scan_at: "2026-06-24T20:11:00" },
  { id: 4, type: "Application", hostname: "dev-portal-01", ip_address: "10.60.5.20", operating_system: "Ubuntu 22.04", owner: "Engineering", environment: "Development", criticality: "medium", status: "active", last_scan_at: "2026-06-23T09:20:00" }
];

export const findings = [
  { id: 1, asset_id: 1, severity: "high", title: "Remote administration exposed", status: "open", recommendation: "Restrict exposure through ACLs, VPN, and just-in-time privileged access." },
  { id: 2, asset_id: 2, severity: "medium", title: "Missing Content-Security-Policy", status: "in_progress", recommendation: "Add a strict CSP at the edge and validate application requirements." },
  { id: 3, asset_id: 3, severity: "critical", title: "Database subnet lacks quarterly scan evidence", status: "open", recommendation: "Run authenticated scan and upload PCI attestation evidence." },
  { id: 4, asset_id: 4, severity: "low", title: "Weak referrer policy", status: "accepted", recommendation: "Set Referrer-Policy to strict-origin-when-cross-origin." }
];

export const controls = [
  { code: "A.8.8", title: "Management of technical vulnerabilities", framework: "ISO 27001", status: "monitored", evidence: 6 },
  { code: "ID.AM", title: "Asset Management", framework: "NIST CSF", status: "monitored", evidence: 4 },
  { code: "CIS 7", title: "Continuous Vulnerability Management", framework: "CIS Controls", status: "partial", evidence: 2 },
  { code: "11.3", title: "External vulnerability scans", framework: "PCI DSS", status: "not_assessed", evidence: 0 }
];
