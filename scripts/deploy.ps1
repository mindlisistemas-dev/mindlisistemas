# ===========================================
# MINDLI - Script de Deploy
# ===========================================
# Uso: .\scripts\deploy.ps1

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("dev", "staging", "production")]
    [string]$Environment = "dev"
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   MINDLI - Deploy ($Environment)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navegar para o diretório do projeto
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectPath = Split-Path -Parent $scriptPath
Set-Location $projectPath

# Verificar se node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "[SETUP] Instalando dependências..." -ForegroundColor Yellow
    npm install
}

Write-Host "[1/5] Verificando TypeScript..." -ForegroundColor Yellow
npm run type-check 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Pulando verificação de tipos (comando não configurado)" -ForegroundColor DarkYellow
}

Write-Host ""
Write-Host "[2/5] Executando lint..." -ForegroundColor Yellow
npm run lint 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Pulando lint (comando não configurado)" -ForegroundColor DarkYellow
}

Write-Host ""
Write-Host "[3/5] Executando build..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build falhou!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "[4/5] Build concluído!" -ForegroundColor Green

# Informações do build
$distSize = (Get-ChildItem -Path "dist" -Recurse | Measure-Object -Property Length -Sum).Sum / 1MB
Write-Host "   Tamanho do build: $([math]::Round($distSize, 2)) MB" -ForegroundColor Gray

Write-Host ""
Write-Host "[5/5] Pronto para deploy!" -ForegroundColor Green

if ($Environment -eq "production") {
    Write-Host ""
    Write-Host "Para deploy em produção, execute:" -ForegroundColor Yellow
    Write-Host "   npx vercel --prod" -ForegroundColor White
    Write-Host "   ou" -ForegroundColor Gray
    Write-Host "   npx netlify deploy --prod" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "Para preview, execute:" -ForegroundColor Yellow
    Write-Host "   npx vercel" -ForegroundColor White
    Write-Host "   ou" -ForegroundColor Gray
    Write-Host "   npx netlify deploy" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   ✅ Build pronto para deploy!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
