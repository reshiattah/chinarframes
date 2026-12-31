# Update favicon links and structured data logo across all HTML files
$files = @('index.html', 'admin.html', 'contact.html', 'portfolio.html', 'pricing.html')
$originalIconLine = '  <link rel="icon" type="image/svg+xml" href="/favicon.svg">'
$newIconLines = @(
  '  <link rel="icon" type="image/svg+xml" href="/logo.svg">',
  '  <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
  '  <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png">',
  '  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
  '  <link rel="icon" href="/favicon.ico">'
)

foreach ($file in $files) {
  Write-Host "Processing $file"
  $content = Get-Content $file -Raw
  
  # Replace the favicon link line (handles both with and without closing slash)
  $oldPattern = '  <link rel="icon" type="image/svg+xml" href="/favicon.svg" ?\/?>'
  $newBlock = $newIconLines -join "`n"
  $updated = [regex]::Replace($content, $oldPattern, { param($m) $newBlock })
  if ($updated -ne $content) {
    Write-Host "  Updated favicon link"
    $content = $updated
  }
  
  # Replace all remaining /favicon.svg references with /logo.svg
  $content = $content.Replace('/favicon.svg', '/logo.svg')
  
  # Write back
  Set-Content -Path $file -Value $content -NoNewline
}
Write-Host "Done"
