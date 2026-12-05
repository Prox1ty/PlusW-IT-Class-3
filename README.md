# PlusW-IT-Class-3 — Developer Portfolio on AWS EC2 + Nginx

A responsive single-page developer portfolio for **Muaaz Tariq**, built with static HTML, CSS and JavaScript and served by Nginx on an AWS EC2 Ubuntu instance. It was built as a lab exercise in deploying static websites to EC2.

LinkedIn post: https://lnkd.in/p/dkCGvHcZ

![Portfolio hero section](docs/screenshots/hero-light.png)

## Features

- **Single-page layout** with Home, About, Projects and Contact sections and smooth-scroll navigation
- **Responsive design** with a collapsible mobile menu
- **Light and dark themes** that follow the OS setting and remember the visitor's choice
- **Scroll interactions:** reveal animations, active-link highlighting and a procedurally generated SVG tree that grows as you scroll
- **Contact form** with client-side validation (sending is simulated)

### Showcased projects

| Project | Description | Stack |
| --- | --- | --- |
| **ComplAI** | AI compliance assistant that compares draft bank policies against regulatory text and produces a cited gap report | Python, FastAPI, React, TypeScript, Docker |
| **Real-time Messaging App** | Chat app with JWT cookie auth, rooms and live delivery over WebSockets | TypeScript, React, Express, MongoDB, Socket.IO |
| **Kiroku** | Chrome/Edge extension for word lookups with one-click Anki flashcard export | JavaScript, IndexedDB, Manifest V3 |
| **Tourify** | Tour discovery SPA with search, filters and saved favourites | React, Tailwind CSS, React Router, Framer Motion |

### Skills

MongoDB · Express · React · Node.js · TypeScript · C++ · Linux · Docker

### Screenshots

| Light | Dark |
| --- | --- |
| ![Projects, light theme](docs/screenshots/projects.png) | ![Projects, dark theme](docs/screenshots/projects-dark.png) |
| ![About section](docs/screenshots/about.png) | ![Hero, dark theme](docs/screenshots/hero-dark.png) |

<p>
  <img src="docs/screenshots/mobile-hero.png" alt="Mobile view" width="260" />
  &nbsp;
  <img src="docs/screenshots/mobile-menu.png" alt="Mobile menu open" width="260" />
</p>

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript (no frameworks or build step) |
| Web server | Nginx |
| Hosting | AWS EC2, Ubuntu, HTTP on port 80 |

## Project structure

```
PlusW-IT-Class-3/
├── index.html              # Page markup
├── css/
│   └── style.css           # Styles, theme variables, responsive rules
├── js/
│   └── script.js           # Navigation, theme toggle, animations, form validation
├── deploy/
│   └── portfolio.conf      # Custom Nginx server block
└── docs/
    └── screenshots/        # README images
```

## Local development

No dependencies or build step are needed. Open `index.html` directly in a browser, or serve the folder with any static server:

```bash
git clone https://github.com/Prox1ty/PlusW-IT-Class-3.git
cd PlusW-IT-Class-3

# Option 1: Python
python3 -m http.server 8000

# Option 2: Node
npx serve .
```

Then visit http://localhost:8000 (or the port `serve` prints).

## Deployment: AWS EC2 + Nginx

### Architecture

```
Browser ──HTTP :80──▶ EC2 (Ubuntu) ──▶ Nginx ──▶ /var/www/html (static files)
```

- **EC2 instance:** Ubuntu, with a security group allowing inbound HTTP on port 80 (and SSH on port 22 for administration)
- **Web root:** `/var/www/html`
- **Nginx config:** [`deploy/portfolio.conf`](deploy/portfolio.conf), symlinked into `/etc/nginx/sites-enabled/`

### Nginx configuration

[`deploy/portfolio.conf`](deploy/portfolio.conf) sets up the following:

- **Gzip compression** for `text/plain`, `text/css`, `application/javascript`, `application/json` and `image/svg+xml` responses of 1 KB or more
- **30-day browser caching** for static assets (`css`, `js`, images, `ico`, `svg`, `woff`/`woff2`), using `expires 30d` and `Cache-Control: public, no-transform`
- **Fallback routing** with `try_files $uri $uri/ /index.html`, so unknown paths serve the main page

### Step-by-step

**1. Launch the instance.** Create an Ubuntu EC2 instance. In its security group, allow inbound **HTTP (80)** and **SSH (22)**.

**2. Connect over SSH:**

```bash
ssh -i /path/to/key.pem ubuntu@<EC2_PUBLIC_IP>
```

**3. Install Nginx and Git:**

```bash
sudo apt update
sudo apt install -y nginx git
```

**4. Clone the repository:**

```bash
cd ~
git clone https://github.com/Prox1ty/PlusW-IT-Class-3.git
```

**5. Deploy the site files to the web root:**

```bash
sudo rm -rf /var/www/html/*
sudo cp -r ~/PlusW-IT-Class-3/index.html ~/PlusW-IT-Class-3/css ~/PlusW-IT-Class-3/js /var/www/html/
sudo chown -R www-data:www-data /var/www/html
```

**6. Enable the custom server block.** Symlink the config and disable the default site:

```bash
sudo ln -s ~/PlusW-IT-Class-3/deploy/portfolio.conf /etc/nginx/sites-enabled/portfolio.conf
sudo rm -f /etc/nginx/sites-enabled/default
```

> Update `server_name` in `deploy/portfolio.conf` to your instance's public IP or domain before reloading.

**7. Test and reload Nginx:**

```bash
sudo nginx -t
sudo systemctl reload nginx
```

**8. Verify the deployment:**

```bash
curl -I http://<EC2_PUBLIC_IP>/
```

A `200 OK` response means the site is live. Open `http://<EC2_PUBLIC_IP>/` in a browser to view it.

### Redeploying changes

```bash
cd ~/PlusW-IT-Class-3 && git pull
sudo cp -r index.html css js /var/www/html/
sudo nginx -t && sudo systemctl reload nginx
```
