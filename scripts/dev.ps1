# ===========================================
# MINDLI - Iniciar Desenvolvimento
# ===========================================
# Uso: .\scripts\dev.ps1

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   MINDLI - Ambiente de Desenvolvimento" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navegar para o diretório do projeto
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectPath = Split-Path -Parent $scriptPath
Set-Location $projectPath

# Verificar .env.local
if (-not (Test-Path ".env.local")) {
    Write-Host "❌ Arquivo .env.local não encontrado!" -ForegroundColor Red
    Write-Host "   Copie .env.example para .env.local e configure as variáveis" -ForegroundColor Yellow
    exit 1
}

# Verificar se node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "[SETUP] Instalando dependências..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

Write-Host "[START] Iniciando servidor de desenvolvimento..." -ForegroundColor Green
Write-Host ""
Write-Host "   URL Local: http://localhost:5173" -ForegroundColor White
Write-Host "   Pressione Ctrl+C para parar" -ForegroundColor Gray
Write-Host ""

npm run dev
