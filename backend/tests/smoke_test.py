from pathlib import Path
import sys

from fastapi.testclient import TestClient

sys.path.append(str(Path(__file__).resolve().parents[1]))

from app.main import app


client = TestClient(app)


def main() -> None:
    login = client.post(
        "/api/auth/login",
        json={"email": "admin@sentinelgrc.com", "password": "Sentinel@12345"},
    )
    assert login.status_code == 200, login.text
    headers = {}

    checks = [
        ("health", client.get("/health")),
        ("me", client.get("/api/auth/me", headers=headers)),
        ("dashboard", client.get("/api/dashboard?organization_id=1", headers=headers)),
        ("assets", client.get("/api/assets?organization_id=1", headers=headers)),
        ("findings", client.get("/api/findings?organization_id=1", headers=headers)),
        ("controls", client.get("/api/compliance/controls?organization_id=1", headers=headers)),
        ("members", client.get("/api/organizations/1/members", headers=headers)),
        ("ai", client.post("/api/ai/assistant", headers=headers, json={"organization_id": 1, "mode": "remediation", "prompt": "Create remediation plan"})),
        ("pdf_report", client.post("/api/reports/pdf?organization_id=1", headers=headers)),
        ("excel_report", client.post("/api/reports/excel?organization_id=1", headers=headers)),
    ]

    for name, response in checks:
        assert response.status_code == 200, f"{name}: {response.status_code} {response.text[:300]}"
        print(f"PASS {name}")

    finding = client.patch(
        "/api/findings/1",
        headers=headers,
        json={"status": "in_progress", "assigned_user_id": 1, "control_id": 5},
    )
    assert finding.status_code == 200, finding.text
    print("PASS finding_update")

    control = client.patch(
        "/api/compliance/controls/1",
        headers=headers,
        json={"status": "compliant"},
    )
    assert control.status_code == 200, control.text
    print("PASS control_update")


if __name__ == "__main__":
    main()
