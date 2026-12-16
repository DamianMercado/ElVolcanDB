#!/usr/bin/env bash
# =============================================================================
# El Volcán — Instalador para Oracle Cloud Always Free (Ubuntu 22.04/24.04 ARM64)
# -----------------------------------------------------------------------------
# Uso en la VM de OCI (conectado por SSH como usuario ubuntu):
#   curl -fsSL https://raw.githubusercontent.com/DamianMercado/ElVolcanDB/main/backend/scripts/oci-ubuntu-setup.sh | sudo bash
#
# Qué configura automáticamente:
#   1. Zona horaria America/Santiago
#   2. SWAP de 2 GB como respaldo para compilación Maven paralela
#   3. Docker Engine + Docker Compose v2 (ARM64 nativo) + Git
#   4. Reglas iptables de OCI Ubuntu para abrir puertos 80, 443 y 8080
#   5. Clon del repositorio en /home/ubuntu/ElVolcanDB y carpeta backend/wallet/
# =============================================================================

set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

REPO_URL="${ELVOLCAN_REPO_URL:-https://github.com/DamianMercado/ElVolcanDB.git}"
BRANCH="${ELVOLCAN_BRANCH:-main}"
TARGET_USER="${SUDO_USER:-ubuntu}"
if ! id "${TARGET_USER}" >/dev/null 2>&1; then
  TARGET_USER="root"
fi
TARGET_HOME="$(eval echo "~${TARGET_USER}")"
REPO_DIR="${ELVOLCAN_REPO_DIR:-${TARGET_HOME}/ElVolcanDB}"

echo ">>> [1/5] Configurando zona horaria America/Santiago e instalando utilidades..."
apt-get update -y
apt-get install -y tzdata curl git ca-certificates iptables-persistent
timedatectl set-timezone America/Santiago || ln -sf /usr/share/zoneinfo/America/Santiago /etc/localtime
echo "America/Santiago" > /etc/timezone

echo ">>> [2/5] Configurando SWAP de 2 GB de respaldo..."
if ! swapon --show | grep -q "/swapfile"; then
  if [[ ! -f /swapfile ]]; then
    fallocate -l 2G /swapfile || dd if=/dev/zero of=/swapfile bs=1M count=2048
    chmod 600 /swapfile
    mkswap /swapfile
  fi
  swapon /swapfile
  grep -q "^/swapfile " /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo ">>> [3/5] Instalando Docker + Docker Compose v2..."
apt-get install -y docker.io docker-compose-v2
systemctl enable --now docker
if [[ "${TARGET_USER}" != "root" ]]; then
  usermod -aG docker "${TARGET_USER}" || true
fi

echo ">>> [4/5] Abriendo puertos 80, 443 y 8080 en iptables de OCI Ubuntu..."
for PORT in 80 443 8080; do
  if ! iptables -C INPUT -p tcp --dport "${PORT}" -m state --state NEW -j ACCEPT 2>/dev/null; then
    iptables -I INPUT 6 -m state --state NEW -p tcp --dport "${PORT}" -j ACCEPT 2>/dev/null \
      || iptables -I INPUT 1 -m state --state NEW -p tcp --dport "${PORT}" -j ACCEPT
  fi
done
netfilter-persistent save || true

echo ">>> [5/5] Clonando repositorio en ${REPO_DIR}..."
if [[ ! -d "${REPO_DIR}/.git" ]]; then
  git clone --branch "${BRANCH}" "${REPO_URL}" "${REPO_DIR}"
fi
mkdir -p "${REPO_DIR}/backend/wallet"
chmod 700 "${REPO_DIR}/backend/wallet"
if [[ "${TARGET_USER}" != "root" ]]; then
  chown -R "${TARGET_USER}:${TARGET_USER}" "${REPO_DIR}"
fi

echo ""
echo "==================================================================="
echo " VM Oracle Cloud lista para desplegar El Volcán"
echo " Repositorio: ${REPO_DIR}"
echo ""
echo " Siguientes pasos desde tu PC (PowerShell):"
echo "   1. Sube backend/.env y backend/wallet/ por scp:"
echo "      scp -i <llave.key> backend\\.env ubuntu@<IP_OCI>:${REPO_DIR}/backend/.env"
echo "      scp -i <llave.key> -r backend\\wallet\\* ubuntu@<IP_OCI>:${REPO_DIR}/backend/wallet/"
echo "   2. En la VM OCI, edita PUBLIC_API_DOMAIN y CORS_ALLOWED_ORIGINS en backend/.env"
echo "   3. Levanta el backend con HTTPS automático:"
echo "      cd ${REPO_DIR}/backend && docker compose --profile https up -d --build"
echo "==================================================================="
