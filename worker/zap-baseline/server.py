import hmac
import ipaddress
import json
import os
import re
import socket
import subprocess
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOKEN = os.environ.get("VIGILA_ZAP_WORKER_TOKEN", "")
ALLOWED = {x.strip().lower() for x in os.environ.get("VIGILA_ALLOWED_DOMAINS", "").split(",") if x.strip()}
MAX_BODY = 4096

# Fail closed until deployment supplies network-level egress controls that
# block private/reserved IPs and restrict redirects to approved hosts.
def egress_policy_ready():
    return os.environ.get("VIGILA_ZAP_EGRESS_POLICY", "") == "allowlisted-hosts-only"

def validate_domain(value):
    host = str(value or "").strip().lower().rstrip(".")
    if not re.fullmatch(r"(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}", host):
        raise ValueError("Invalid public hostname")
    if host not in ALLOWED:
        raise PermissionError("Domain is not allowlisted")
    answers = socket.getaddrinfo(host, 443, type=socket.SOCK_STREAM)
    if not answers:
        raise ValueError("Domain does not resolve")
    for answer in answers:
        ip = ipaddress.ip_address(answer[4][0])
        if not ip.is_global:
            raise PermissionError("Domain resolves to a non-public address")
    return host

class Handler(BaseHTTPRequestHandler):
    def respond(self, status, payload):
        data = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json")
        self.send_header("content-length", str(len(data)))
        self.send_header("cache-control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        if self.path == "/health":
            return self.respond(200, {"ok": True, "scanner": "owasp-zap-baseline"})
        return self.respond(404, {"error": "not_found"})

    def do_POST(self):
        if self.path != "/scan":
            return self.respond(404, {"error": "not_found"})
        supplied = self.headers.get("authorization", "").removeprefix("Bearer ").strip()
        if not TOKEN or not hmac.compare_digest(supplied, TOKEN):
            return self.respond(401, {"error": "unauthorized"})
        if not egress_policy_ready():
            return self.respond(503, {"error": "scan_worker_disabled_until_egress_isolation_is_configured"})

        try:
            length = int(self.headers.get("content-length", "0"))
            if length <= 0 or length > MAX_BODY:
                return self.respond(413, {"error": "invalid_body_size"})
            body = json.loads(self.rfile.read(length))
            if body.get("profile") != "baseline":
                return self.respond(400, {"error": "only_passive_baseline_supported"})
            host = validate_domain(body.get("domain"))
            target = "https://" + host + "/"
            with tempfile.TemporaryDirectory(prefix="vigila-zap-") as workdir:
                report = os.path.join(workdir, "report.json")
                command = ["zap-baseline.py", "-t", target, "-m", "1", "-T", "3", "-J", report, "-I", "-s"]
                completed = subprocess.run(command, cwd=workdir, capture_output=True, text=True, timeout=240, check=False)
                report_data = {}
                if os.path.exists(report):
                    with open(report, "r", encoding="utf-8") as handle:
                        report_data = json.load(handle)
                # Never return raw stdout/stderr; they may contain URLs or user data.
                return self.respond(200, {
                    "ok": completed.returncode in (0, 1, 2),
                    "scanner": "OWASP ZAP Baseline",
                    "profile": "passive",
                    "domain": host,
                    "exitCode": completed.returncode,
                    "report": report_data,
                })
        except PermissionError as exc:
            return self.respond(403, {"error": str(exc)})
        except ValueError as exc:
            return self.respond(400, {"error": str(exc)})
        except subprocess.TimeoutExpired:
            return self.respond(504, {"error": "scan_timeout"})
        except Exception:
            return self.respond(500, {"error": "scanner_error"})

    def log_message(self, fmt, *args):
        return

def main():
    if not TOKEN:
        raise SystemExit("VIGILA_ZAP_WORKER_TOKEN is required")
    if not ALLOWED:
        raise SystemExit("VIGILA_ALLOWED_DOMAINS must contain verified hostnames")
    ThreadingHTTPServer(("0.0.0.0", int(os.environ.get("PORT", "8080"))), Handler).serve_forever()

if __name__ == "__main__":
    main()
