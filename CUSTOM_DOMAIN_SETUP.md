# Custom Domain Connection Guide for CampusConnect

Follow these steps to connect and launch CampusConnect on your custom domain (e.g., `events.yourcampus.edu` or `campusconnect.edu`).

---

## 1. DNS Record Configuration

Log in to your DNS provider (Cloudflare, Namecheap, GoDaddy, AWS Route 53, or university domain registrar) and add the following records:

### For Subdomain (Recommended, e.g. `events.yourcampus.edu`):
| Record Type | Name / Host | Target / Value | TTL |
| :--- | :--- | :--- | :--- |
| **CNAME** | `events` | `your-server-hostname.com` (or Vercel / Cloud server target) | Auto / 3600 |

### For Apex / Root Domain (e.g. `yourcampusconnect.edu`):
| Record Type | Name / Host | Value | TTL |
| :--- | :--- | :--- | :--- |
| **A** | `@` | `YOUR_SERVER_STATIC_IP` | Auto / 3600 |
| **CNAME** | `www` | `yourcampusconnect.edu` | Auto / 3600 |

---

## 2. Environment Configuration

In your production environment variables (`.env`), configure your primary domain:

```env
DOMAIN=events.yourcampus.edu
APP_URL=https://events.yourcampus.edu
NODE_ENV=production
PORT=5000
```

---

## 3. Reverse Proxy & SSL (Nginx / HTTPS)

If deploying to a VPS/Cloud server (Ubuntu, Debian, AWS EC2), configure Nginx with automated SSL via Let's Encrypt Certbot:

```nginx
server {
    server_name events.yourcampus.edu;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Issue SSL certificate:
```bash
sudo certbot --nginx -d events.yourcampus.edu
```

---

## 4. Verification Checklist Before Launch

- [x] Custom domain DNS propagation confirmed via `nslookup events.yourcampus.edu`
- [x] HTTPS SSL certificate active with strict transport security
- [x] Favicon verified in browser tab (`/favicon.svg`)
- [x] No purple gradients or vibe-product artifacts
- [x] No pill-shaped buttons
- [x] No fake reviews or fake metrics
- [x] Privacy Policy active at `/privacy`
- [x] Terms & Conditions active at `/terms`
- [x] No "Made with AI" labels
