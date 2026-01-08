# ===========================================
# MINDLI - Supabase Link Project
# ===========================================
# Uso: .\scripts\supabase-link.ps1

$ErrorActionPreference = "Stop"

# Configurações do projeto
$PROJECT_REF = "ghrkrfupuzhxxxegzzoi"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   MINDLI - Link Supabase Project" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navegar para o diretório do projeto
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectPath = Split-Path -Parent $scriptPath
Set-Location $projectPath

Write-Host "[1/3] Verificando login..." -ForegroundColor Yellow
$loginStatus = supabase projects list 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Você precisa fazer login primeiro!" -ForegroundColor Red
    Write-Host "   Execute: .\scripts\supabase-login.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host "[2/3] Inicializando Supabase no projeto..." -ForegroundColor Yellow
if (-not (Test-Path "supabase/config.toml")) {
    supabase init
}

Write-Host ""
Write-Host "[3/3] Linkando ao projeto remoto..." -ForegroundColor Yellow
Write-Host "   Project Ref: $PROJECT_REF" -ForegroundColor Gray
supabase link --project-ref $PROJECT_REF

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "   ✅ Projeto linkado com sucesso!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Comandos disponíveis:" -ForegroundColor Yellow
    Write-Host "   supabase db pull    - Baixar schema do banco" -ForegroundColor White
    Write-Host "   supabase db push    - Enviar migrations" -ForegroundColor White
    Write-Host "   supabase db diff    - Ver diferenças" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "❌ Falha ao linkar projeto" -ForegroundColor Red
}
