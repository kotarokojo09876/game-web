@echo off
setlocal
echo ============================================================
echo   EDU RACING CHAMPIONSHIP - LOCAL SETUP ^& LAUNCHER
echo ============================================================

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js tidak ditemukan. Silakan instal Node.js LTS ^>= 20.
  pause
  exit /b 1
)

if not exist ".env" (
  echo [INFO] Membuat file .env dari .env.example...
  copy ".env.example" ".env" >nul
  echo [PENTING] Harap periksa konfigurasi di file .env sesuai database Anda.
)

if not exist "node_modules" (
  echo [INFO] Menginstal dependensi project...
  call npm install
  if errorlevel 1 (
    echo [ERROR] Gagal menginstal dependensi.
    pause
    exit /b 1
  )
)

echo [INFO] Menjalankan aplikasi (Frontend + Backend)...
call npm run dev
endlocal
