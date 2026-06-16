# ============================================================
#  GridNote - Vercel Deployment Script (PowerShell)
#  Deploys frontend (Vite/React) + backend (Express API)
# ============================================================

$ErrorActionPreference = "Stop"

function Write-Color {
    param([string]$Text, [string]$Color = "White")
    Write-Host $Text -ForegroundColor $Color
}

Write-Host ""
Write-Color "╔══════════════════════════════════════════════════╗" "Cyan"
Write-Color "║       GridNote - Vercel Deployment Script        ║" "Cyan"
Write-Color "╚══════════════════════════════════════════════════╝" "Cyan"
Write-Host ""

# ── Step 1: Check if Vercel CLI is installed ─────────────────
Write-Color "[1/6] Checking Vercel CLI..." "Yellow"
$vercelInstalled = Get-Command vercel -ErrorAction SilentlyContinue
if (-not $vercelInstalled) {
    Write-Color "Vercel CLI not found. Installing globally..." "Red"
    npm install -g vercel
    Write-Color "✓ Vercel CLI installed." "Green"
} else {
    Write-Color "✓ Vercel CLI is already installed." "Green"
}

# ── Step 2: Check if user is logged in ───────────────────────
Write-Host ""
Write-Color "[2/6] Checking Vercel login status..." "Yellow"
$loginCheck = vercel whoami 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Color "You are not logged in to Vercel." "Red"
    Write-Color "Running 'vercel login'..." "Cyan"
    vercel login
    Write-Color "✓ Logged in successfully." "Green"
} else {
    Write-Color "✓ Logged in as: $loginCheck" "Green"
}

# ── Step 3: Install dependencies ────────────────────────────
Write-Host ""
Write-Color "[3/6] Installing dependencies..." "Yellow"

Write-Color "  → Installing frontend dependencies..." "Cyan"
npm install --prefix frontend
Write-Color "  ✓ Frontend dependencies installed." "Green"

Write-Color "  → Installing API dependencies..." "Cyan"
Push-Location api
if (-not (Test-Path "package.json")) {
    npm init -y | Out-Null
}
npm install express mysql2 cors 2>&1 | Out-Null
Pop-Location
Write-Color "  ✓ API dependencies installed." "Green"

# ── Step 4: Test frontend build ──────────────────────────────
Write-Host ""
Write-Color "[4/6] Testing frontend build..." "Yellow"
Push-Location frontend
npm run build
Pop-Location
Write-Color "✓ Frontend build successful." "Green"

# ── Step 5: Environment variables ────────────────────────────
Write-Host ""
Write-Color "[5/6] Setting up environment variables..." "Yellow"
Write-Color "Your backend needs these environment variables in Vercel:" "Cyan"
Write-Host ""
Write-Color "  DB_SERVER    - Your MySQL host (e.g., your-db.aivencloud.com)" "Cyan"
Write-Color "  DB_NAME      - Database name (e.g., CsNoteDB)" "Cyan"
Write-Color "  DB_USER      - Database username" "Cyan"
Write-Color "  DB_PASSWORD  - Database password" "Cyan"
Write-Host ""

$setEnv = Read-Host "Would you like to set environment variables now? (y/n)"

$envVars = @{}
if ($setEnv -eq "y" -or $setEnv -eq "Y") {
    $envVars["DB_SERVER"] = Read-Host "Enter DB_SERVER (MySQL host)"
    $envVars["DB_NAME"] = Read-Host "Enter DB_NAME"
    $envVars["DB_USER"] = Read-Host "Enter DB_USER"
    $envVars["DB_PASSWORD"] = Read-Host "Enter DB_PASSWORD" -AsSecureString
    # Convert SecureString to plain text for vercel env
    $BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($envVars["DB_PASSWORD"])
    $envVars["DB_PASSWORD"] = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)
    Write-Color "✓ Environment variables captured." "Green"
}

# ── Step 6: Deploy to Vercel ─────────────────────────────────
Write-Host ""
Write-Color "[6/6] Deploying to Vercel..." "Yellow"
Write-Host ""
Write-Color "Choose deployment type:" "Cyan"
Write-Color "  1) Preview deployment (staging)" "White"
Write-Color "  2) Production deployment" "White"
Write-Host ""
$deployChoice = Read-Host "Enter choice (1 or 2)"

if ($deployChoice -eq "2") {
    Write-Color "Deploying to PRODUCTION..." "Cyan"
    $deployUrl = vercel --prod --yes 2>&1 | Select-Object -Last 1
} else {
    Write-Color "Deploying preview..." "Cyan"
    $deployUrl = vercel --yes 2>&1 | Select-Object -Last 1
}

# Set environment variables if provided
if ($envVars.Count -gt 0 -and $envVars.ContainsKey("DB_SERVER")) {
    Write-Host ""
    Write-Color "Setting environment variables on Vercel..." "Cyan"

    foreach ($key in @("DB_SERVER", "DB_NAME", "DB_USER", "DB_PASSWORD")) {
        if ($envVars[$key]) {
            $envVars[$key] | vercel env add $key production --yes 2>&1 | Out-Null
        }
    }

    Write-Color "✓ Environment variables set." "Green"
    Write-Color "⚠ You may need to redeploy for env vars to take effect." "Yellow"
}

# ── Done! ────────────────────────────────────────────────────
Write-Host ""
Write-Color "╔══════════════════════════════════════════════════╗" "Green"
Write-Color "║          ✓ Deployment Complete!                  ║" "Green"
Write-Color "╚══════════════════════════════════════════════════╝" "Green"
Write-Host ""
Write-Color "Deployment URL: $deployUrl" "Cyan"
Write-Host ""
Write-Color "────────────────────────────────────────────────────" "Yellow"
Write-Color "IMPORTANT NEXT STEPS:" "Cyan"
Write-Host ""
Write-Color "  1. Set up a cloud MySQL database" "Cyan"
Write-Host "     (your local MySQL won't work on Vercel)"
Write-Host "     Recommended free options:"
Write-Color "       • PlanetScale  (planetscale.com)" "Green"
Write-Color "       • Aiven        (aiven.io - free tier)" "Green"
Write-Color "       • TiDB Cloud   (tidbcloud.com - free tier)" "Green"
Write-Color "       • Railway      (railway.app)" "Green"
Write-Host ""
Write-Color "  2. Update frontend VITE_API_URL:" "Cyan"
Write-Color "     VITE_API_URL=https://your-app.vercel.app/api" "Green"
Write-Host ""
Write-Color "  3. Set DB env vars in Vercel Dashboard:" "Cyan"
Write-Host "     → Project Settings → Environment Variables"
Write-Host ""
Write-Color "  4. Redeploy after setting env vars:" "Cyan"
Write-Color "     vercel --prod" "Green"
Write-Color "────────────────────────────────────────────────────" "Yellow"
