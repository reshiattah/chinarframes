$files = @('index.html','portfolio.html','pricing.html','contact.html','admin.html')
foreach ($f in $files) {
  [string]$c = Get-Content $f -Raw
  $c = $c -replace '<title>Chinar Frames .{0,200}?\</title\>', '<title>Chinar Frames | Web Design & Digital Agency Srinagar Kashmir</title>'
  Set-Content -Path $f -Value $c -Encoding UTF8
  Write-Host "Updated title in $f"
}
