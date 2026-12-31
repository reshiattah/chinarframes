# Add full favicon icon set to all HTML files
$files = @('index.html', 'admin.html', 'contact.html', 'portfolio.html', 'pricing.html')
$iconLinks = @(
  '<link rel="icon" type="image/svg+xml" href="/logo.svg">',
  '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
  '<link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">',
  '<link rel="icon" href="/favicon.ico">'
)

foreach ($file in $files) {
  Write-Host "Processing $file"
  $content = Get-Content $file -Raw
  
  # Find where to insert (after the existing favicon line)
  $pattern = '  <link rel="icon" type="image/svg+xml" href="/logo.svg" ?\/?>'
  $content = [regex]::Replace($content, $pattern, {
    param($matches)
    $newLines = $iconLinks -join "`n  "
    return $newLines + "`n"
  })
  
  # Write back
  Set-Content -Path $file -Value $content -NoNewline
}
Write-Host "Done adding full icon set"