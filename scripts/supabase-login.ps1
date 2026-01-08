# ===========================================
# MINDLI - Supabase CLI Login
# ===========================================
# Uso: .\scripts\supabase-login.ps1

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   MINDLI - Supabase CLI Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se Supabase CLI está instalado
$supabaseInstalled = Get-Command supabase -ErrorAction SilentlyContinue

if (-not $supabaseInstalled) {
    Write-Host "[SETUP] Supabase CLI não encontrado. Instalando..." -ForegroundColor Yellow
    Write-Host ""
    
    # Tentar instalar via npm
    Write-Host "Tentando instalar via npm..." -ForegroundColor Gray
    npm install -g supabase
    
    if ($LASTEXITCODE -ne 0) {
        Write-Host ""
        Write-Host "❌ Falha na instalação via npm" -ForegroundColor Red
        Write-Host ""
        Write-Host "Tente instalar manualmente:" -ForegroundColor Yellow
        Write-Host "   Windows (Scoop): scoop install supabase" -ForegroundColor White
        Write-Host "   Windows (Chocolatey): choco install supabase" -ForegroundColor White
        Write-Host "   Ou baixe de: https://github.com/supabase/cli/releases" -ForegroundColor White
        exit 1
    }
}

Write-Host "[INFO] Supabase CLI encontrado!" -ForegroundColor Green
supabase --version
Write-Host ""

Write-Host "[LOGIN] Iniciando login interativo..." -ForegroundColor Yellow
Write-Host "   Isso abrirá seu navegador para autenticação" -ForegroundColor Gray
Write-Host ""

supabase login

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "   ✅ Login realizado com sucesso!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Agora você pode usar comandos como:" -ForegroundColor Yellow
    Write-Host "   supabase projects list" -ForegroundColor White
    Write-Host "   supabase db push" -ForegroundColor White
    Write-Host "   supabase functions deploy" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "❌ Falha no login" -ForegroundColor Red
}
