#!/bin/bash
# ============================================================
#  GridNote - Vercel Deployment Script
#  Deploys frontend (Vite/React) + backend (Express API)
# ============================================================

set -e  # Exit on any error

# ── Colors for output ────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo -e "${CYAN}"
echo "╔══════════════════════════════════════════════════╗"
echo "║       GridNote - Vercel Deployment Script        ║"
echo "╚══════════════════════════════════════════════════╝"
echo -e "${NC}"

# ── Step 1: Check if Vercel CLI is installed ─────────────────
echo -e "${YELLOW}[1/6] Checking Vercel CLI...${NC}"
if ! command -v vercel &> /dev/null; then
    echo -e "${RED}Vercel CLI not found. Installing globally...${NC}"
    npm install -g vercel
    echo -e "${GREEN}✓ Vercel CLI installed.${NC}"
else
    echo -e "${GREEN}✓ Vercel CLI is already installed.${NC}"
fi

# ── Step 2: Check if user is logged in ───────────────────────
echo ""
echo -e "${YELLOW}[2/6] Checking Vercel login status...${NC}"
if ! vercel whoami &> /dev/null; then
    echo -e "${RED}You are not logged in to Vercel.${NC}"
    echo -e "${CYAN}Running 'vercel login'...${NC}"
    vercel login
    echo -e "${GREEN}✓ Logged in successfully.${NC}"
else
    VERCEL_USER=$(vercel whoami 2>/dev/null)
    echo -e "${GREEN}✓ Logged in as: ${VERCEL_USER}${NC}"
fi

# ── Step 3: Install dependencies ────────────────────────────
echo ""
echo -e "${YELLOW}[3/6] Installing dependencies...${NC}"

echo -e "${CYAN}  → Installing frontend dependencies...${NC}"
npm install --prefix frontend
echo -e "${GREEN}  ✓ Frontend dependencies installed.${NC}"

echo -e "${CYAN}  → Installing API dependencies...${NC}"
# The api/ folder needs mysql2, cors, express
cd api
if [ ! -f "package.json" ]; then
    npm init -y > /dev/null 2>&1
    npm install express mysql2 cors
fi
cd ..
echo -e "${GREEN}  ✓ API dependencies installed.${NC}"

# ── Step 4: Test frontend build ──────────────────────────────
echo ""
echo -e "${YELLOW}[4/6] Testing frontend build...${NC}"
cd frontend
npm run build
cd ..
echo -e "${GREEN}✓ Frontend build successful.${NC}"

# ── Step 5: Prompt for environment variables ─────────────────
echo ""
echo -e "${YELLOW}[5/6] Setting up environment variables...${NC}"
echo -e "${CYAN}Your backend needs these environment variables in Vercel:${NC}"
echo ""
echo -e "  ${CYAN}DB_SERVER${NC}    - Your MySQL host (e.g., your-db.aivencloud.com)"
echo -e "  ${CYAN}DB_NAME${NC}      - Database name (e.g., CsNoteDB)"
echo -e "  ${CYAN}DB_USER${NC}      - Database username"
echo -e "  ${CYAN}DB_PASSWORD${NC}  - Database password"
echo ""
echo -e "${YELLOW}Would you like to set environment variables now? (y/n)${NC}"
read -r SET_ENV

if [ "$SET_ENV" = "y" ] || [ "$SET_ENV" = "Y" ]; then
    echo -e "${CYAN}Enter DB_SERVER (MySQL host):${NC}"
    read -r DB_SERVER_VAL
    echo -e "${CYAN}Enter DB_NAME:${NC}"
    read -r DB_NAME_VAL
    echo -e "${CYAN}Enter DB_USER:${NC}"
    read -r DB_USER_VAL
    echo -e "${CYAN}Enter DB_PASSWORD:${NC}"
    read -rs DB_PASSWORD_VAL
    echo ""

    ENV_ARGS=""
    ENV_ARGS="$ENV_ARGS -e DB_SERVER=$DB_SERVER_VAL"
    ENV_ARGS="$ENV_ARGS -e DB_NAME=$DB_NAME_VAL"
    ENV_ARGS="$ENV_ARGS -e DB_USER=$DB_USER_VAL"
    ENV_ARGS="$ENV_ARGS -e DB_PASSWORD=$DB_PASSWORD_VAL"

    echo -e "${GREEN}✓ Environment variables captured.${NC}"
fi

# ── Step 6: Deploy to Vercel ─────────────────────────────────
echo ""
echo -e "${YELLOW}[6/6] Deploying to Vercel...${NC}"
echo ""
echo -e "${CYAN}Choose deployment type:${NC}"
echo -e "  ${GREEN}1)${NC} Preview deployment (staging)"
echo -e "  ${GREEN}2)${NC} Production deployment"
echo ""
echo -e "${YELLOW}Enter choice (1 or 2):${NC}"
read -r DEPLOY_CHOICE

if [ "$DEPLOY_CHOICE" = "2" ]; then
    echo -e "${CYAN}Deploying to PRODUCTION...${NC}"
    DEPLOY_CMD="vercel --prod --yes"
else
    echo -e "${CYAN}Deploying preview...${NC}"
    DEPLOY_CMD="vercel --yes"
fi

# Run the deployment
echo ""
DEPLOY_URL=$($DEPLOY_CMD 2>&1 | tail -1)

# Set environment variables if they were provided
if [ -n "$ENV_ARGS" ]; then
    echo ""
    echo -e "${CYAN}Setting environment variables on Vercel...${NC}"

    # Extract project name from vercel
    if [ -n "$DB_SERVER_VAL" ]; then
        echo "$DB_SERVER_VAL" | vercel env add DB_SERVER production --yes 2>/dev/null || true
    fi
    if [ -n "$DB_NAME_VAL" ]; then
        echo "$DB_NAME_VAL" | vercel env add DB_NAME production --yes 2>/dev/null || true
    fi
    if [ -n "$DB_USER_VAL" ]; then
        echo "$DB_USER_VAL" | vercel env add DB_USER production --yes 2>/dev/null || true
    fi
    if [ -n "$DB_PASSWORD_VAL" ]; then
        echo "$DB_PASSWORD_VAL" | vercel env add DB_PASSWORD production --yes 2>/dev/null || true
    fi

    echo -e "${GREEN}✓ Environment variables set.${NC}"
    echo -e "${YELLOW}⚠ You may need to redeploy for env vars to take effect.${NC}"
fi

# ── Done! ────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}"
echo "╔══════════════════════════════════════════════════╗"
echo "║          ✓ Deployment Complete!                  ║"
echo "╚══════════════════════════════════════════════════╝"
echo -e "${NC}"
echo -e "${CYAN}Deployment URL: ${GREEN}${DEPLOY_URL}${NC}"
echo ""
echo -e "${YELLOW}────────────────────────────────────────────────────${NC}"
echo -e "${CYAN}IMPORTANT NEXT STEPS:${NC}"
echo ""
echo -e "  1. ${CYAN}Set up a cloud MySQL database${NC} (your local MySQL"
echo -e "     won't be accessible from Vercel)."
echo -e "     Recommended free options:"
echo -e "       • ${GREEN}PlanetScale${NC}  (planetscale.com)"
echo -e "       • ${GREEN}Aiven${NC}        (aiven.io - free tier)"
echo -e "       • ${GREEN}TiDB Cloud${NC}   (tidbcloud.com - free tier)"
echo -e "       • ${GREEN}Railway${NC}      (railway.app)"
echo ""
echo -e "  2. ${CYAN}Update your frontend .env${NC} to point to the"
echo -e "     Vercel deployment URL:"
echo -e "       ${GREEN}VITE_API_URL=https://your-app.vercel.app/api${NC}"
echo ""
echo -e "  3. ${CYAN}Set the DB env vars in Vercel Dashboard${NC}:"
echo -e "     → Project Settings → Environment Variables"
echo ""
echo -e "  4. ${CYAN}Redeploy${NC} after setting env vars:"
echo -e "       ${GREEN}vercel --prod${NC}"
echo -e "${YELLOW}────────────────────────────────────────────────────${NC}"
