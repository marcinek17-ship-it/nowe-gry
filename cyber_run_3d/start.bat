@echo off
title CYBER-RUN 3D - Lokalny Serwer
cd /d "%~dp0"
echo ====================================================
echo   CYBER-RUN 3D - Uruchamianie lokalnego serwera...
echo   Nie zamykaj tego okna podczas grania!
echo ====================================================
echo.

where python >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8080/index.html
  python -m http.server 8080
  exit /b
)

where py >nul 2>nul
if %errorlevel%==0 (
  start "" http://localhost:8080/index.html
  py -m http.server 8080
  exit /b
)

echo Uruchamiam wbudowany serwer PowerShell (port 8080)...
start "" http://localhost:8080/index.html
powershell -NoProfile -ExecutionPolicy Bypass -Command "$l = New-Object System.Net.HttpListener; $l.Prefixes.Add('http://localhost:8080/'); $l.Start(); $root = (Get-Location).Path; $mime = @{'.html'='text/html; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.css'='text/css; charset=utf-8';'.png'='image/png';'.jpg'='image/jpeg';'.glb'='model/gltf-binary';'.json'='application/json'}; while ($l.IsListening) { $c = $l.GetContext(); $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/')); if ($p -eq '') { $p = 'index.html' }; $fp = Join-Path $root ($p -replace '/','\'); if (Test-Path $fp -PathType Leaf) { $ext = [IO.Path]::GetExtension($fp).ToLower(); $c.Response.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }; $b = [IO.File]::ReadAllBytes($fp); $c.Response.ContentLength64 = $b.Length; $c.Response.OutputStream.Write($b, 0, $b.Length) } else { $c.Response.StatusCode = 404 }; $c.Response.Close() }"
