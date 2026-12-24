# Run locally, never in the published browser. Input is not a command-line argument.
[CmdletBinding()]
param([ValidateSet('roads','addresses','buildings','parcels','emd','rivers','park_zoning','all')][string]$Layer='roads', [switch]$SaveSummary)
$ErrorActionPreference='Stop'
$entered = [string]::IsNullOrWhiteSpace($env:VWORLD_API_KEY)
try {
    if ($entered) {
        $protectedKey=Read-Host -Prompt 'VWORLD_API_KEY' -AsSecureString
        try { $env:VWORLD_API_KEY = [Net.NetworkCredential]::new('', $protectedKey).Password }
        finally { $protectedKey.Dispose() }
    }
    $options = @('--layer', $Layer)
    if ($SaveSummary) { $options += '--save-summary' }
    python -X utf8 (Join-Path $PSScriptRoot 'vworld_probe.py') @options
    if ($LASTEXITCODE -ne 0) {throw 'VWorld check incomplete. See the status above.'}
} finally {
    if ($entered) {Remove-Item -LiteralPath Env:VWORLD_API_KEY -ErrorAction SilentlyContinue}
}
