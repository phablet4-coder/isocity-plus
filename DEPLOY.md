# Putting IsoCity Plus on a VPS

This gets the game running at your own web address with HTTPS. Each player gets their own city, saved in their own browser. There's no multiplayer and no database, so the server stays simple.

## What you need

- A VPS running Ubuntu 24.04. 2 GB of RAM is comfortable. With 1 GB, add swap (below) or the build may run out of memory.
- About 5 GB of free disk.
- A domain name, with an `A` record pointing at your server's IP address.

In the steps below, swap `game.example.com` for your domain.

## 1. Lock the door

Log in as a normal user with `sudo`, not root. Then open only SSH and web traffic.

```bash
sudo ufw allow OpenSSH
```

```bash
sudo ufw allow 80,443/tcp
```

```bash
sudo ufw enable
```

## 2. Add swap (only if you have under 2 GB of RAM)

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
```

```bash
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 3. Install Node, Git and Caddy

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
```

```bash
sudo apt install -y nodejs git caddy
```

## 4. Get the game and build it

The game runs as its own user, so a problem in the app can't reach the rest of the server.

```bash
sudo useradd --system --create-home --shell /usr/sbin/nologin isocity
```

```bash
sudo -u isocity git clone https://github.com/phablet4-coder/isocity-plus.git /home/isocity/app
```

```bash
cd /home/isocity/app && sudo -u isocity npm ci
```

`SITE_URL` makes link previews point at your address.

```bash
sudo -u isocity env SITE_URL=https://game.example.com npm run build
```

## 5. Keep it running

```bash
sudo tee /etc/systemd/system/isocity.service > /dev/null <<'EOF'
[Unit]
Description=IsoCity
After=network.target

[Service]
User=isocity
WorkingDirectory=/home/isocity/app
Environment=NODE_ENV=production
ExecStart=/usr/bin/npx next start -H 127.0.0.1 -p 3000
Restart=always

[Install]
WantedBy=multi-user.target
EOF
```

```bash
sudo systemctl daemon-reload && sudo systemctl enable --now isocity
```

## 6. Turn on HTTPS

Caddy gets and renews the certificate for you.

```bash
sudo tee /etc/caddy/Caddyfile > /dev/null <<'EOF'
game.example.com {
    encode zstd gzip
    header Strict-Transport-Security "max-age=31536000"
    reverse_proxy 127.0.0.1:3000
}
EOF
```

```bash
sudo systemctl reload caddy
```

Open `https://game.example.com` and start a city.

## Updating later

```bash
cd /home/isocity/app && sudo -u isocity git pull && sudo -u isocity npm ci && sudo -u isocity env SITE_URL=https://game.example.com npm run build && sudo systemctl restart isocity
```

The game is offline or half updated for a few minutes while this runs.

## If something's wrong

- Game logs: `sudo journalctl -u isocity -n 50`
- Certificate and proxy logs: `sudo journalctl -u caddy -n 50`
- No certificate? Check that your domain points at the server and ports 80 and 443 are open, including in your host's own firewall.

## Good to know

- Keep the server patched: `sudo apt update && sudo apt upgrade`.
- The game art is big. Watch your host's bandwidth allowance if it gets popular. A CDN in front helps.
- Saves live in each player's browser. Clearing browser data deletes their city. Settings has an export option for backups.
