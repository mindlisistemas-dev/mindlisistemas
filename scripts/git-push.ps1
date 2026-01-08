# ===========================================
# MINDLI - Script de Git Push
# ===========================================
# Uso: .\scripts\git-push.ps1 "mensagem do commit"

param(
    [Parameter(Mandatory=$false)]
    [string]$Message = "update: alterações gerais"
)

$ErrorActionPreference = "Stop"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   MINDLI - Git Push" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Navegar para o diretório do projeto
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectPath = Split-Path -Parent $scriptPath
Set-Location $projectPath

Write-Host "[1/4] Verificando status..." -ForegroundColor Yellow
git status --short

Write-Host ""
Write-Host "[2/4] Adicionando arquivos..." -ForegroundColor Yellow
git add .

Write-Host ""
Write-Host "[3/4] Criando commit: $Message" -ForegroundColor Yellow
git commit -m "$Message"

Write-Host ""
Write-Host "[4/4] Enviando para GitHub..." -ForegroundColor Yellow
git push -u origin main

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   ✅ Push realizado com sucesso!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
