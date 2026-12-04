#!/bin/bash
# instala o servidor do SimasBall numa máquina Ubuntu 24.04 da Oracle (roda sozinho na criação da máquina)
set -x
export DEBIAN_FRONTEND=noninteractive
apt-get update -y && apt-get install -y git curl nodejs npm iptables-persistent
# libera as portas 80 e 443 no firewall do Ubuntu (a imagem da Oracle vem fechada)
iptables -I INPUT 5 -p tcp --dport 80 -j ACCEPT; iptables -I INPUT 5 -p tcp --dport 443 -j ACCEPT; netfilter-persistent save
# baixa só o que precisa do repo
rm -rf /opt/simas; git clone --depth 1 --filter=blob:none --no-checkout https://github.com/luksmadethis/simas /opt/simas
cd /opt/simas && git sparse-checkout init --no-cone && git sparse-checkout set '/servidor-simasball/' '/public/jogos/simasball/index.html' && git checkout main
cd /opt/simas/servidor-simasball && node gerar.mjs && (cd node && npm install --omit=dev)
# caddy (https automático)
ARQ=$(dpkg --print-architecture); curl -fsSL "https://caddyserver.com/api/download?os=linux&arch=$ARQ" -o /usr/local/bin/caddy && chmod +x /usr/local/bin/caddy
IP=$(curl -fsS https://api.ipify.org); HOST="${IP//./-}.sslip.io"; echo "$HOST" > /opt/simas-host
mkdir -p /etc/caddy; printf '%s {\n  reverse_proxy 127.0.0.1:8787\n}\n' "$HOST" > /etc/caddy/Caddyfile
cat > /etc/systemd/system/simasball.service <<'S'
[Unit]
Description=SimasBall servidor
After=network.target
[Service]
WorkingDirectory=/opt/simas/servidor-simasball/node
ExecStart=/usr/bin/node servidor.mjs
Restart=always
[Install]
WantedBy=multi-user.target
S
cat > /etc/systemd/system/caddy.service <<'S'
[Unit]
Description=Caddy
After=network-online.target
[Service]
ExecStart=/usr/local/bin/caddy run --config /etc/caddy/Caddyfile
Restart=always
Environment=HOME=/root
[Install]
WantedBy=multi-user.target
S
# atualiza sozinho: a cada 2 min olha o GitHub; se mudou, regera e reinicia (só se não tiver ninguém jogando)
cat > /usr/local/bin/simasball-atualiza <<'S'
#!/bin/bash
cd /opt/simas || exit 0
git fetch -q --depth 1 origin main || exit 0
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && exit 0
NINGUEM=$(curl -fsS http://127.0.0.1:8787/ | grep -c '"salas":\[\]')
[ "$NINGUEM" = "1" ] || exit 0
git reset -q --hard origin/main && cd servidor-simasball && node gerar.mjs && (cd node && npm install --omit=dev -q) && systemctl restart simasball
S
chmod +x /usr/local/bin/simasball-atualiza
cat > /etc/systemd/system/simasball-atualiza.service <<'S'
[Service]
Type=oneshot
ExecStart=/usr/local/bin/simasball-atualiza
S
cat > /etc/systemd/system/simasball-atualiza.timer <<'S'
[Timer]
OnBootSec=2min
OnUnitActiveSec=2min
[Install]
WantedBy=timers.target
S
systemctl daemon-reload
systemctl enable --now simasball caddy simasball-atualiza.timer
echo "PRONTO: https://$HOST"
