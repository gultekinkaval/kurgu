<#
.SYNOPSIS
  Videoyu esit parcalara bolup aralarina capraz gecis koyarak birlestirir.

  Bolme islemi dosyaya yazmadan, tek bir ffmpeg filtre zincirinde yapilir.
  Boylece ara dosya olusmaz ve goruntu yalnizca bir kez kodlanir.

.EXAMPLE
  .\gecisli_birlestir.ps1 -Girdi "yavas.mp4" -Cikti "gecisli.mp4"
  .\gecisli_birlestir.ps1 -Girdi "yavas.mp4" -Cikti "out.mp4" -ParcaSn 4 -GecisSn 0.4
#>
param(
    [Parameter(Mandatory = $true)][string]$Girdi,
    [Parameter(Mandatory = $true)][string]$Cikti,
    [double]$ParcaSn = 5.0,
    [double]$GecisSn = 0.5,
    [string]$GecisTuru = "fade",
    [int]$Kalite = 20
)

$ErrorActionPreference = "Stop"
if (-not (Test-Path -LiteralPath $Girdi)) { throw "Girdi bulunamadi: $Girdi" }

$sure = [double](ffprobe -v error -show_entries format=duration -of csv=p=0 $Girdi)
Write-Host ("Kaynak: {0:N2} sn" -f $sure)

# --- Parca sinirlarini hesapla ---
$sinirlar = @()
$t = 0.0
while ($t -lt $sure) {
    $bitis = [math]::Min($t + $ParcaSn, $sure)
    $sinirlar += , @($t, $bitis)
    $t = $bitis
}
# Gecisten kisa kalan son parca xfade'i bozar, at
while ($sinirlar.Count -gt 1 -and ($sinirlar[-1][1] - $sinirlar[-1][0]) -le $GecisSn) {
    Write-Host ("Son parca cok kisa ({0:N2} sn), atiliyor." -f ($sinirlar[-1][1] - $sinirlar[-1][0]))
    $sinirlar = $sinirlar[0..($sinirlar.Count - 2)]
}
$n = $sinirlar.Count
if ($n -lt 2) { throw "Gecis icin en az iki parca gerekli" }
Write-Host "$n parca, $GecisSn sn $GecisTuru gecisi"

# --- Filtre zincirini kur ---
$f = "[0:v]split=$n"
for ($i = 0; $i -lt $n; $i++) { $f += "[s$i]" }
$f += ";"

for ($i = 0; $i -lt $n; $i++) {
    $bas = [math]::Round($sinirlar[$i][0], 3)
    $bit = [math]::Round($sinirlar[$i][1], 3)
    $f += "[s$i]trim=start=${bas}:end=${bit},setpts=PTS-STARTPTS[c$i];"
}

$onceki = "[c0]"
$acc = $sinirlar[0][1] - $sinirlar[0][0]
for ($i = 1; $i -lt $n; $i++) {
    $offset = [math]::Round($acc - $GecisSn, 3)
    $etiket = if ($i -eq $n - 1) { "[v]" } else { "[x$i]" }
    $f += "$onceki[c$i]xfade=transition=${GecisTuru}:duration=${GecisSn}:offset=${offset}$etiket;"
    $onceki = $etiket
    $acc = $acc + ($sinirlar[$i][1] - $sinirlar[$i][0]) - $GecisSn
}
$f = $f.TrimEnd(";")

Write-Host ("Beklenen cikti suresi: {0:N2} sn" -f $acc)

& ffmpeg -y -v error -i $Girdi -filter_complex $f -map "[v]" -an `
    -c:v h264_nvenc -preset p4 -cq $Kalite -pix_fmt yuv420p $Cikti
if ($LASTEXITCODE -ne 0) { throw "Birlestirme basarisiz" }

$son = [double](ffprobe -v error -show_entries format=duration -of csv=p=0 $Cikti)
Write-Host ("Bitti: $Cikti  ({0:N2} sn)" -f $son)
