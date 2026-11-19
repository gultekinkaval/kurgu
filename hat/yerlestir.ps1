# Flow'dan inen son dosyayi hedef ada tasir.
#   yerlestir.ps1 f28        -> flow/<bolum>/f28.mp4
#   yerlestir.ps1 p27        -> gorsel/<bolum>/p27.png
#
# HAM INDIRME (1K / 720p)
#   Flow'un "2K" ve "1080p" secenekleri sunucuda buyutme isi baslatir
#   ve ilk seferinde ~20 sn bekletir. "1K" ve "720p" aninda iner.
#   Ham gelen dosya burada tuval olcusune buyutulur ve hafifce
#   keskinlestirilir (lanczos + unsharp). Olculdu: duz buyutmeye gore
#   gozle farkedilir sekilde toparliyor, gercek 2K'nin yerini tam
#   tutmuyor ama fark kapaniyor.
param(
    [Parameter(Mandatory=$true)][string]$Hedef,
    [string]$Bolum = "part01"
)

$base   = "C:\Users\MS" + [char]0x0130 + "\Desktop\kurgu"
$proje  = Join-Path $base "video\01_holzspalter"
$gorsel = Join-Path $proje "gorsel\$Bolum"
$flow   = Join-Path $proje "flow\$Bolum"

# Hem ham hem buyutulmus adlari yakala
if ($Hedef -like "f*") { $desen = @("*_1080p.mp4","*_720p.mp4") }
else                   { $desen = @("*_2K.jpg","*_1K.jpg") }

$dosya = $desen | ForEach-Object {
    Get-ChildItem "$env:USERPROFILE\Downloads" -File -Filter $_ -ErrorAction SilentlyContinue
    Get-ChildItem $base -File -Filter $_ -ErrorAction SilentlyContinue
} | Sort-Object LastWriteTime -Descending | Select-Object -First 1

if (-not $dosya) { Write-Output "inen dosya yok"; exit 1 }

New-Item -ItemType Directory -Force $gorsel, $flow | Out-Null

if ($Hedef -like "f*") {
    $cikti = Join-Path $flow "$Hedef.mp4"
    $en = (& ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 $dosya.FullName)
    if ([int]$en -lt 1900) {
        & ffmpeg -y -loglevel error -i $dosya.FullName `
            -vf "scale=1920:1080:flags=lanczos,unsharp=5:5:0.6:5:5:0.0" `
            -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p $cikti
        Remove-Item $dosya.FullName -Force
    } else {
        Move-Item $dosya.FullName $cikti -Force
    }
} else {
    $cikti = Join-Path $gorsel "$Hedef.png"
    $en = (& ffprobe -v error -select_streams v:0 -show_entries stream=width -of csv=p=0 $dosya.FullName)
    if ([int]$en -lt 2700) {
        & ffmpeg -y -loglevel error -i $dosya.FullName `
            -vf "scale=2752:1536:flags=lanczos,unsharp=5:5:0.9:5:5:0.0" $cikti
    } else {
        & ffmpeg -y -loglevel error -i $dosya.FullName $cikti
    }
    Remove-Item $dosya.FullName -Force
}
Write-Output "$($dosya.Name) -> $Hedef"
