$ErrorActionPreference="Stop"
Add-Type -AssemblyName System.Drawing
$directory=(Resolve-Path '../..').Path
$atlas=Get-Content -LiteralPath "$directory/geo.anno" -Raw -Encoding utf8 | ConvertFrom-Json -AsHashtable
$bm=New-Object System.Drawing.Bitmap(1600,990)
$region=New-Object System.Drawing.Rectangle(0,0,1600,955)
$locked=$bm.LockBits($region,[Drawing.Imaging.ImageLockMode]::WriteOnly,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
$rgb=[IO.File]::ReadAllBytes("$directory/geo.bin")
[Runtime.InteropServices.Marshal]::Copy($rgb,0,$locked.Scan0,$rgb.Length)
$bm.UnlockBits($locked)
$gfx=[Drawing.Graphics]::FromImage($bm)
$gfx.SmoothingMode='AntiAlias'
$gfx.TextRenderingHint='AntiAliasGridFit'
function Get-MapBrush([string]$code,[int]$alpha=255){
 [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb($alpha,[Drawing.ColorTranslator]::FromHtml($code)))
}
function Get-MapFont([single]$size) {
 [Drawing.Font]::new('Malgun Gothic',$size,[Drawing.FontStyle]::Bold,[Drawing.GraphicsUnit]::Pixel)
}
function Write-MapRect($b,[single]$x,[single]$y,[single]$w,[single]$h,[single]$d){
 $path=[Drawing.Drawing2D.GraphicsPath]::new()
 $path.AddArc($x,$y,$d,$d,180,90)
 $path.AddArc($x+$w-$d,$y,$d,$d,270,90)
 $path.AddArc($x+$w-$d,$y+$h-$d,$d,$d,0,90)
 $path.AddArc($x,$y+$h-$d,$d,$d,90,90)
 $path.CloseFigure()
 $gfx.FillPath($b,$path)
 $path.Dispose()
}
$white=Get-MapBrush '#ffffff' 244
$green=Get-MapBrush '#0a514c'
$ink=Get-MapBrush '#183237'
$shadow=Get-MapBrush '#133633' 60
$font=Get-MapFont 15
$land=Get-MapFont 16
$sm=Get-MapFont 12
foreach($a in $atlas.dots){
 $x=$a[0];$y=$a[1]
 $gfx.FillEllipse($white,[single]($x-2.95),[single]($y-2.95),5.9,5.9)
 $gfx.FillEllipse((Get-MapBrush $a[2]),[single]($x-1.95),[single]($y-1.95),3.9,3.9)
}
$filled=@([Drawing.RectangleF]::new(0,0,385,100))
foreach($rec in $atlas.records){
 [single]$u=$rec.u;[single]$v=$rec.v
 if($rec.color){$ft=$font;$pt=$v-48;$pad=22}else{$ft=$land;$pt=$v-15;$pad=7}
 $text=$rec.title
 $size=$gfx.MeasureString($text,$ft)
 $w=$size.Width+$pad
 $x=$u-$w/2
 $box=[Drawing.RectangleF]::new(($x-19),($pt-12),($w+38),56)
 if($x -lt 6 -or ($x+$w) -gt 1595 -or ($pt+38) -gt 945 -or $pt -lt 6){continue}
 $collided=$false
 foreach($other in $filled){if($other.IntersectsWith($box)){$collided=$true;break}}
 if($collided){continue}
 $filled+=$box
 if($rec.color){
  $col=Get-MapBrush $rec.color
  $gfx.DrawLine([Drawing.Pen]::new($white,2.5),$u,$v,$u,[single]($pt+29))
  $gfx.FillEllipse($white,[single]($u-5),[single]($v-5),10,10)
  $gfx.FillEllipse($col,[single]($u-3.5),[single]($v-3.5),7,7)
  Write-MapRect $shadow ($x-1) ($pt+2) ($w+2) 33 16
  Write-MapRect $white $x $pt $w 31 16
  $gfx.FillEllipse($col,[single]($x+7),[single]($pt+11.5),8,8)
  $gfx.DrawString($text,$ft,$ink,[single]($x+17),[single]($pt+4))
 }else{
  $xp=[single]($u-$size.Width/2)
  foreach($dx in -2,0,2){foreach($dy in -2,0,2){$gfx.DrawString($text,$ft,$white,[single]($xp+$dx),[single]($pt+4+$dy))}}
  $gfx.DrawString($text,$ft,$green,$xp,[single]($pt+4))
 }
}
Write-MapRect $shadow 23 26 342 75 28
Write-MapRect $green 23 22 342 75 28
$gfx.DrawString('미니 익산   /   영등동 무왕로 일대',(Get-MapFont 20),$white,40,33)
$gfx.DrawString('상가 2026. 09.   ·   일부 높이 추정   ·   GLO-30',(Get-MapFont 13),(Get-MapBrush '#b3e3cf'),42,65)
$gfx.FillRectangle($ink,0,955,1600,35)
$gfx.DrawString('상가  소상공인시장진흥공단       건물  국토교통부 GIS건물통합정보    도로  © OpenStreetMap contributors       표고  Copernicus DEM GLO-30', $sm,$white,17,964)
$gfx.DrawString('IKSAN     /     3D MAP', $sm,$white,1450,964)
$gfx.Dispose()
$bm.Save("$directory/Mini-Iksan-3D.png",[Drawing.Imaging.ImageFormat]::Png)
$bm.Dispose()


