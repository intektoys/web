$ErrorActionPreference = 'Stop'
$destination = 'H:\My Drive\Web\IA\intektoys-ghp'
if (-not (Test-Path -LiteralPath $destination)) {
    New-Item -ItemType Directory -Path $destination | Out-Null
}
$resolvedDestination = (Resolve-Path -LiteralPath $destination).Path
if ($resolvedDestination.TrimEnd('\') -ne $destination) {
    throw 'La carpeta de destino no coincide con la solicitada.'
}
$existingFiles = @(Get-ChildItem -LiteralPath $destination -Force | Where-Object { $_.Name -ne 'desktop.ini' })
if ($existingFiles.Count -gt 0) {
    throw 'La carpeta de destino contiene archivos. Revisarlos antes de copiar para evitar sobrescrituras.'
}
Get-ChildItem -LiteralPath $PSScriptRoot -Force | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination $destination -Recurse -Force
}
Get-ChildItem -LiteralPath $PSScriptRoot -File -Recurse -Force | ForEach-Object {
    $relativePath = $_.FullName.Substring($PSScriptRoot.Length).TrimStart('\')
    $targetFile = Join-Path $destination $relativePath
    if ((Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash -ne (Get-FileHash -LiteralPath $targetFile -Algorithm SHA256).Hash) {
        throw "La verificacion fallo: $relativePath"
    }
}
Write-Host "Copia completada y verificada en $destination"
