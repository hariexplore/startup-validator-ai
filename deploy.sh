#!/bin/bash
# ================================================================
# Startup Validator AI – One-Shot Server Deployment
# URL: https://n8n.srv1622413.hstgr.cloud/startup/
# Run on server: bash /opt/startupvalidator/deploy.sh
# ================================================================
set -e

APP_DIR="/opt/startupvalidator"
DOMAIN="n8n.srv1622413.hstgr.cloud"
CONTAINER="startupvalidator"
IMAGE="startupvalidator:latest"

echo "=================================================="
echo " Startup Validator AI Deployment"
echo " URL: https://${DOMAIN}/startup/"
echo "=================================================="
echo ""
echo " SCOPE: writes to $APP_DIR only"
echo " NEVER TOUCHES: n8n, meetingmind, vuln_mgmt,"
echo "                dealdetective, careerpilot,"
echo "                Traefik config, other services"
echo ""

# ── Safety: record existing service states ────────────────────
echo "[ safety ] Checking existing services..."
for svc in n8n-n8n-1 n8n-traefik-1 meetingmind dealdetective careerpilot; do
    ST=$(docker inspect -f '{{.State.Status}}' "$svc" 2>/dev/null || echo "not_found")
    echo "  $svc : $ST"
done
echo ""

# ── 1. Ensure .env exists ─────────────────────────────────────
echo "[1/5] Checking .env..."
if [ ! -f "$APP_DIR/.env" ]; then
    echo "  ERROR: $APP_DIR/.env not found."
    echo "  Create it before running this script:"
    echo ""
    echo "    cp $APP_DIR/.env.example $APP_DIR/.env"
    echo "    nano $APP_DIR/.env   # set OPENAI_API_KEY"
    echo ""
    exit 1
fi

if grep -q "sk-your-openai\|sk-\.\.\.\|^OPENAI_API_KEY=$" "$APP_DIR/.env" 2>/dev/null; then
    echo "  WARNING: OPENAI_API_KEY looks like a placeholder."
    echo "  The app will start but AI analysis will fail."
fi
echo "  .env OK."

# ── 2. Ensure data/logs dirs exist ────────────────────────────
echo "[2/5] Creating runtime directories..."
mkdir -p "$APP_DIR/data" "$APP_DIR/logs"
echo "  Done."

# ── 3. Build Docker image ─────────────────────────────────────
echo "[3/5] Building Docker image (first build ~5 mins)..."
cd "$APP_DIR"
docker build -t "$IMAGE" . --no-cache
echo "  Image built."

# ── 4. Replace container ──────────────────────────────────────
echo "[4/5] Replacing container..."
docker rm -f "$CONTAINER" 2>/dev/null || true

docker run -d \
  --name "$CONTAINER" \
  --restart unless-stopped \
  --network n8n_default \
  -v "$APP_DIR/data:/app/data" \
  -v "$APP_DIR/logs:/app/logs" \
  --env-file "$APP_DIR/.env" \
  -l "traefik.enable=true" \
  -l "traefik.http.routers.startupvalidator.rule=Host(\`${DOMAIN}\`) && PathPrefix(\`/startup\`)" \
  -l "traefik.http.routers.startupvalidator.entrypoints=websecure" \
  -l "traefik.http.routers.startupvalidator.tls=true" \
  -l "traefik.http.routers.startupvalidator.tls.certresolver=mytlschallenge" \
  -l "traefik.http.routers.startupvalidator.middlewares=sv-strip" \
  -l "traefik.http.middlewares.sv-strip.stripprefix.prefixes=/startup" \
  -l "traefik.http.services.startupvalidator.loadbalancer.server.port=8000" \
  "$IMAGE"

echo "  Container started."

# ── 5. Verify ─────────────────────────────────────────────────
echo "[5/5] Verifying (waiting 20s for startup)..."
sleep 20

STATUS=$(docker inspect -f '{{.State.Status}}' "$CONTAINER" 2>/dev/null || echo "unknown")
echo "  Container status  : $STATUS"

HEALTH=$(docker exec "$CONTAINER" curl -sf http://localhost:8000/api/health 2>/dev/null || echo "FAIL")
echo "  Internal health   : $HEALTH"

HTTPS=$(curl -sk -o /dev/null -w "%{http_code}" "https://${DOMAIN}/startup/" 2>/dev/null || echo "000")
echo "  HTTPS /startup/   : HTTP $HTTPS"

echo ""
echo "=================================================="
echo " Deployment complete!"
echo ""
echo " Startup Validator : https://${DOMAIN}/startup/"
echo " API Docs          : https://${DOMAIN}/startup/api/docs"
echo " Health            : https://${DOMAIN}/startup/api/health"
echo ""
echo " Logs     : docker logs startupvalidator -f"
echo " Restart  : docker restart startupvalidator"
echo " Stop     : docker rm -f startupvalidator"
echo "=================================================="
echo ""
echo " All services — final status:"
echo "──────────────────────────────────────────────────"
for svc in n8n-n8n-1 n8n-traefik-1 meetingmind dealdetective careerpilot startupvalidator; do
    ST=$(docker inspect -f '{{.State.Status}}' "$svc" 2>/dev/null || echo "not_found")
    echo "  $svc : $ST"
done
echo ""
DOMAIN="n8n.srv1622413.hstgr.cloud"
for path in "/" "/vuln/" "/meeting/" "/deals/" "/career/" "/startup/"; do
    HTTP=$(curl -sk -o /dev/null -w "%{http_code}" "https://${DOMAIN}${path}" 2>/dev/null || echo "000")
    echo "  https://${DOMAIN}${path} -> HTTP $HTTP"
done
echo "=================================================="
