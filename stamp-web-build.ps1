$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
# Hash actual client code and HTML with previous version markers removed.
$html = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'index.html'))
$clean = $html -replace 'data-build="[a-f0-9]+"','data-build="0000000000000000"' -replace '(src="(?:roster|game|mobile|updates)\.js)\?v=[a-f0-9]+"','$1"'
$sha = [Security.Cryptography.SHA256]::Create()
try { $bytes = [Text.Encoding]::UTF8.GetBytes($clean + ((@('roster.js','game.js','mobile.js','updates.js') | ForEach-Object { (Get-FileHash $_ -Algorithm SHA256).Hash }) -join '')); $version = ([BitConverter]::ToString($sha.ComputeHash($bytes))).Replace('-','').Substring(0,16).ToLowerInvariant() } finally { $sha.Dispose() }
$html = $clean.Replace('data-build="0000000000000000"',('data-build="'+$version+'"'))
$html = [regex]::Replace($html,'src="(roster|game|mobile|updates)\.js"', {param($m) 'src="'+$m.Groups[1].Value+'.js?v='+$version+'"'})
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'index.html'),$html)
[IO.File]::WriteAllText((Join-Path $PSScriptRoot 'version.json'),('{"build":"'+$version+'"}'))
Write-Host "Web build: $version"
