@echo off
cd /d "%~dp0"
if not exist public\logo_uin.png if exist ..\logo_uin.png (
  copy /Y ..\logo_uin.png public\logo_uin.png >nul
)
if not exist node_modules (
  echo Menginstal dependensi React...
  call npm install
)
echo Menjalankan preview lokal React...
call npm run dev -- --open
