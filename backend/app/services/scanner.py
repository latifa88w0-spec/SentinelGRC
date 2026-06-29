import json
import socket
import ssl
from datetime import datetime
from urllib.parse import urlparse

import dns.resolver
import requests
from requests.exceptions import SSLError
from sqlalchemy.orm import Session

from app.models import Asset, Finding, Scan, Severity
from app.services.audit import notify

COMMON_PORTS = [21, 22, 25, 53, 80, 110, 143, 443, 445, 3389, 5432, 6379, 8080, 8443]
SECURITY_HEADERS = [
    "content-security-policy",
    "strict-transport-security",
    "x-frame-options",
    "x-content-type-options",
    "referrer-policy",
]


def _host(asset: Asset) -> str:
    return asset.ip_address or asset.hostname


def scan_ports(host: str, timeout: float = 0.3) -> list[int]:
    open_ports: list[int] = []
    for port in COMMON_PORTS:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            sock.settimeout(timeout)
            if sock.connect_ex((host, port)) == 0:
                open_ports.append(port)
    return open_ports


def scan_http_headers(hostname: str) -> dict:
    url = hostname if hostname.startswith(("http://", "https://")) else f"https://{hostname}"
    try:
        response = requests.get(url, timeout=4)
        headers = {k.lower(): v for k, v in response.headers.items()}
        missing = [header for header in SECURITY_HEADERS if header not in headers]
        return {"url": url, "status_code": response.status_code, "missing_security_headers": missing}
    except SSLError as exc:
        return {"url": url, "tls_error": str(exc), "missing_security_headers": SECURITY_HEADERS}
    except Exception as exc:
        return {"url": url, "error": str(exc)}


def analyze_ssl(hostname: str) -> dict:
    parsed = urlparse(hostname if "://" in hostname else f"https://{hostname}")
    host = parsed.hostname or hostname
    try:
        context = ssl.create_default_context()
        with socket.create_connection((host, 443), timeout=4) as sock:
            with context.wrap_socket(sock, server_hostname=host) as secure:
                cert = secure.getpeercert()
        return {"issuer": cert.get("issuer"), "expires": cert.get("notAfter"), "subject": cert.get("subject")}
    except Exception as exc:
        return {"error": str(exc)}


def analyze_dns(hostname: str) -> dict:
    host = urlparse(hostname if "://" in hostname else f"https://{hostname}").hostname or hostname
    records: dict[str, list[str] | str] = {}
    for record_type in ["A", "AAAA", "MX", "TXT"]:
        try:
            records[record_type] = [str(item) for item in dns.resolver.resolve(host, record_type)]
        except Exception as exc:
            records[record_type] = str(exc)
    return records


def run_asset_scan(db: Session, asset: Asset) -> Scan:
    scan = Scan(asset_id=asset.id, status="running")
    db.add(scan)
    db.flush()

    host = _host(asset)
    results = {
        "ports": scan_ports(host),
        "http": scan_http_headers(asset.hostname),
        "ssl": analyze_ssl(asset.hostname),
        "dns": analyze_dns(asset.hostname),
    }
    generated: list[Finding] = []

    if 3389 in results["ports"] or 445 in results["ports"]:
        generated.append(Finding(asset_id=asset.id, severity=Severity.high, title="Sensitive administrative port exposed", description="An administrative network service is reachable from the scanner perspective.", recommendation="Restrict access with network ACLs, VPN, just-in-time access, and monitoring."))
    missing_headers = results["http"].get("missing_security_headers", [])
    if missing_headers:
        generated.append(Finding(asset_id=asset.id, severity=Severity.medium, title="Missing HTTP security headers", description=f"Missing headers: {', '.join(missing_headers)}.", recommendation="Enable CSP, HSTS, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy at the edge or application layer."))
    if "error" in results["ssl"]:
        generated.append(Finding(asset_id=asset.id, severity=Severity.medium, title="SSL analysis failed", description=results["ssl"]["error"], recommendation="Validate TLS certificate chain, supported protocols, and public endpoint configuration."))

    for finding in generated:
        db.add(finding)

    asset.last_scan_at = datetime.utcnow()
    scan.status = "completed"
    scan.completed_at = datetime.utcnow()
    scan.raw_results = json.dumps(results, default=str)
    scan.summary = f"Completed with {len(generated)} new findings and {len(results['ports'])} open ports."
    notify(db, asset.project.organization_id, "Scan completed", scan.summary, "success")
    if generated:
        notify(db, asset.project.organization_id, "New security findings", f"{len(generated)} findings were created for {asset.hostname}.", "warning")
    return scan
