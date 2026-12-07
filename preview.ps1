# Francis Garage Doors - tiny local preview server (Windows PowerShell, no dependencies)
# Usage:  powershell -ExecutionPolicy Bypass -File .\preview.ps1
#         powershell -ExecutionPolicy Bypass -File .\preview.ps1 -Port 8080 -NoBrowser
#
# Serves this folder at http://localhost:4173/ with directory indexes, so /nashville/
# behaves the same way it will on Netlify, Cloudflare Pages, or Apache.

param(
  [int]$Port = 4173,
  [switch]$NoBrowser
)

$ErrorActionPreference = "Stop"
$root = (Resolve-Path $PSScriptRoot).Path
$rootPrefix = $root.TrimEnd("\") + "\"
$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Loopback, $Port)

try {
  $listener.Start()
} catch {
  Write-Host "Could not start the preview server on port $Port." -ForegroundColor Red
  Write-Host "Try a different port:  .\preview.ps1 -Port 8080"
  exit 1
}

$url = "http://localhost:$Port/"
Write-Host ""
Write-Host "  Francis Garage Doors - local preview" -ForegroundColor Yellow
Write-Host "  $url" -ForegroundColor Cyan
Write-Host "  Serving $root"
Write-Host "  Press Ctrl+C to stop."
Write-Host ""

if (-not $NoBrowser) {
  try { Start-Process $url } catch { }
}

function Get-ContentType([string]$Path) {
  switch ([System.IO.Path]::GetExtension($Path).ToLowerInvariant()) {
    ".html"  { return "text/html; charset=utf-8" }
    ".htm"   { return "text/html; charset=utf-8" }
    ".css"   { return "text/css; charset=utf-8" }
    ".js"    { return "text/javascript; charset=utf-8" }
    ".json"  { return "application/json; charset=utf-8" }
    ".xml"   { return "application/xml; charset=utf-8" }
    ".txt"   { return "text/plain; charset=utf-8" }
    ".svg"   { return "image/svg+xml" }
    ".png"   { return "image/png" }
    ".jpg"   { return "image/jpeg" }
    ".jpeg"  { return "image/jpeg" }
    ".webp"  { return "image/webp" }
    ".ico"   { return "image/x-icon" }
    ".woff"  { return "font/woff" }
    ".woff2" { return "font/woff2" }
    default  { return "application/octet-stream" }
  }
}

function Send-Response {
  param(
    [System.IO.Stream]$Stream,
    [int]$Status,
    [string]$StatusText,
    [string]$ContentType,
    [byte[]]$Body,
    [hashtable]$Headers,
    [bool]$IncludeBody = $true
  )

  $head = "HTTP/1.1 $Status $StatusText`r`n"
  $head += "Content-Type: $ContentType`r`n"
  $head += "Content-Length: $($Body.Length)`r`n"
  $head += "Connection: close`r`n"
  $head += "Cache-Control: no-store`r`n"
  $head += "X-Content-Type-Options: nosniff`r`n"

  if ($Headers) {
    foreach ($key in $Headers.Keys) {
      $head += "$key`: $($Headers[$key])`r`n"
    }
  }
  $head += "`r`n"

  $headBytes = [System.Text.Encoding]::ASCII.GetBytes($head)
  $Stream.Write($headBytes, 0, $headBytes.Length)
  if ($IncludeBody -and $Body.Length -gt 0) {
    $Stream.Write($Body, 0, $Body.Length)
  }
  $Stream.Flush()
}

$notFoundPath = Join-Path $root "404.html"
$notFoundBody = $null
if (Test-Path -LiteralPath $notFoundPath) {
  $notFoundBody = [System.IO.File]::ReadAllBytes($notFoundPath)
}

while ($true) {
  $client = $null
  try {
    $client = $listener.AcceptTcpClient()
    $client.ReceiveTimeout = 5000
    $stream = $client.GetStream()
    $reader = New-Object System.IO.StreamReader($stream, [System.Text.Encoding]::ASCII, $false, 1024, $true)

    $requestLine = $reader.ReadLine()
    if ([string]::IsNullOrWhiteSpace($requestLine)) {
      $client.Close()
      continue
    }

    # Read and discard headers (we only need the request line for static GET/HEAD).
    while ($true) {
      $line = $reader.ReadLine()
      if ([string]::IsNullOrEmpty($line)) { break }
    }

    $parts = $requestLine -split " "
    $method = $parts[0].ToUpperInvariant()
    $target = $parts[1]
    $path = $target.Split("?")[0]
    $path = [System.Uri]::UnescapeDataString($path)

    $includeBody = $true
    if ($method -eq "HEAD") {
      $includeBody = $false
    } elseif ($method -ne "GET") {
      $body = [System.Text.Encoding]::UTF8.GetBytes("Method not allowed")
      Send-Response -Stream $stream -Status 405 -StatusText "Method Not Allowed" -ContentType "text/plain; charset=utf-8" -Body $body -Headers @{ "Allow" = "GET, HEAD" }
      $client.Close()
      continue
    }

    if ($path.Contains("..")) {
      $body = [System.Text.Encoding]::UTF8.GetBytes("Bad request")
      Send-Response -Stream $stream -Status 400 -StatusText "Bad Request" -ContentType "text/plain; charset=utf-8" -Body $body
      $client.Close()
      continue
    }

    if ($path -eq "/" -or $path -eq "") {
      $path = "/index.html"
    }

    $relative = $path.TrimStart("/")
    $candidate = [System.IO.Path]::GetFullPath((Join-Path $root $relative))

    $insideRoot = $candidate.StartsWith($rootPrefix, [System.StringComparison]::OrdinalIgnoreCase)
    if (-not $insideRoot) {
      $body = [System.Text.Encoding]::UTF8.GetBytes("Forbidden")
      Send-Response -Stream $stream -Status 403 -StatusText "Forbidden" -ContentType "text/plain; charset=utf-8" -Body $body
      $client.Close()
      continue
    }

    # A directory requested without a trailing slash gets a canonical redirect.
    if ((Test-Path -LiteralPath $candidate -PathType Container) -and -not $path.EndsWith("/")) {
      $location = $path + "/"
      $empty = [byte[]]@()
      Send-Response -Stream $stream -Status 301 -StatusText "Moved Permanently" -ContentType "text/html; charset=utf-8" -Body $empty -Headers @{ "Location" = $location }
      $client.Close()
      continue
    }

    # Directory with trailing slash serves its index.html.
    if ((Test-Path -LiteralPath $candidate -PathType Container) -and $path.EndsWith("/")) {
      $candidate = Join-Path $candidate "index.html"
    }

    if (Test-Path -LiteralPath $candidate -PathType Leaf) {
      $bytes = [System.IO.File]::ReadAllBytes($candidate)
      $type = Get-ContentType $candidate
      Send-Response -Stream $stream -Status 200 -StatusText "OK" -ContentType $type -Body $bytes -IncludeBody $includeBody
    } else {
      $body = $notFoundBody
      if (-not $body) {
        $body = [System.Text.Encoding]::UTF8.GetBytes("404 - page not found")
      }
      Send-Response -Stream $stream -Status 404 -StatusText "Not Found" -ContentType "text/html; charset=utf-8" -Body $body -IncludeBody $includeBody
    }

    $client.Close()
  } catch {
    if ($client) { try { $client.Close() } catch { } }
    Write-Host "Request failed: $($_.Exception.Message)" -ForegroundColor DarkYellow
  }
}
