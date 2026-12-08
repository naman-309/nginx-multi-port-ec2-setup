# Multi-App Reverse Proxy Hosting on a Single EC2 Instance

This project demonstrates how to host multiple independent full-stack Node.js applications on a single Ubuntu EC2 instance (using a single Public IP address) by routing subdomain traffic through **Nginx** as a reverse proxy and keeping processes alive in the background with **`nohup`**.

---

## Architecture Overview

All incoming HTTP traffic (Port `80`) hits **Nginx**, which inspects the incoming domain name (`Host` header) and forwards the request to the appropriate local Node.js port:

* `http://app1.65.1.130.156.sslip.io` $\rightarrow$ **Nginx (Port 80)** $\rightarrow$ `http://127.0.0.1:3001` (URL Shortener)
* `http://app2.65.1.130.156.sslip.io` $\rightarrow$ **Nginx (Port 80)** $\rightarrow$ `http://127.0.0.1:3002` (Quick Notes)
* `http://status.65.1.130.156.sslip.io` $\rightarrow$ **Nginx (Port 80)** $\rightarrow$ `http://127.0.0.1:3003` (Server Health Dashboard)
* `http://65.1.130.156` (Direct IP / Unknown Subdomain) $\rightarrow$ **Nginx Default Fallback** (`404` message)

*(Note: `sslip.io` provides free wildcard DNS resolution that automatically maps subdomains containing an IP address back to that IP without purchasing a custom domain).*

---

## Directory Structure

```text
~/
├── app1/
│   ├── index.js        # URL Shortener (Port 3001)
│   └── app1.log        # Background execution logs
├── app2/
│   ├── index.js        # Quick Notes App (Port 3002)
│   ├── notes.json      # Local JSON storage for notes
│   └── app2.log        # Background execution logs
└── app3/
    ├── index.js        # Server Health Dashboard (Port 3003)
    └── app3.log        # Background execution logs

/etc/nginx/
├── sites-available/
│   ├── default         # Catch-all fallback for direct IP requests
│   └── multi-apps      # Domain-to-port reverse proxy routing rules
└── sites-enabled/
    ├── default         # Symlink to sites-available/default
    └── multi-apps      # Symlink to sites-available/multi-apps