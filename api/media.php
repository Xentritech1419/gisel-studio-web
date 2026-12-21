<?php
declare(strict_types=1);

$filename = basename((string)($_GET['f'] ?? ''));
if ($filename === '' || !preg_match('/^[a-zA-Z0-9._-]+$/', $filename)) { http_response_code(404); exit; }
$root = dirname(__DIR__) . '/runtime';
$file = $root . '/uploads/' . $filename;
if (!is_file($file)) { http_response_code(404); exit; }
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file) ?: 'application/octet-stream';
if (!in_array($mime, ['image/jpeg','image/png','image/webp'], true)) { http_response_code(403); exit; }

// A fixed set of widths prevents unbounded variant generation. Existing URLs
// without w keep serving the original, including admin previews.
$width = filter_var($_GET['w'] ?? '', FILTER_VALIDATE_INT);
if (in_array($width, [160,320,480,768,1200], true) && function_exists('imagewebp')) {
    $dir = $root . '/image-cache';
    $key = hash('sha256', $filename . '|' . filesize($file) . '|' . filemtime($file) . '|w' . $width . '|v1');
    $variant = $dir . '/' . $key . '.webp';
    if (!is_file($variant)) {
        $info = @getimagesize($file);
        // Limit decompression work, taking the actual PHP memory budget into account.
        $limit = trim((string)ini_get('memory_limit'));
        $unit = strtolower(substr($limit,-1));
        $multiplier = ['k'=>1024,'m'=>1048576,'g'=>1073741824][$unit] ?? 1;
        $budget = (int)$limit > 0 ? (int)$limit * $multiplier - memory_get_usage(true) : PHP_INT_MAX;
        $pixels = $info ? $info[0] * $info[1] : 0;
        if ($info && $pixels > 0 && $pixels <= 16000000 && $pixels * 9 + 16 * 1048576 < $budget) {
            $read = ['image/jpeg'=>'imagecreatefromjpeg','image/png'=>'imagecreatefrompng','image/webp'=>'imagecreatefromwebp'][$mime];
            if (function_exists($read) && (is_dir($dir) || @mkdir($dir,0755,true))) {
                $source = @$read($file);
                if ($source !== false) {
                    // Respect phone photo rotation when EXIF support is installed.
                    if ($mime === 'image/jpeg' && function_exists('exif_read_data')) {
                        $exif = @exif_read_data($file);
                        $orientation = (int)($exif['Orientation'] ?? 1);
                        if (in_array($orientation,[2,4,5,7],true)) {
                            imageflip($source, $orientation === 4 ? IMG_FLIP_VERTICAL : IMG_FLIP_HORIZONTAL);
                        }
                        $angle = [3=>180,5=>90,6=>-90,7=>-90,8=>90][$orientation] ?? 0;
                        if ($angle) {
                            $rotated = @imagerotate($source,$angle,0);
                            if ($rotated !== false) { imagedestroy($source); $source = $rotated; }
                        }
                    }
                    $sw = imagesx($source); $sh = imagesy($source);
                    $scale = min(1, $width / $sw, ($width * 2) / $sh);
                    if ($scale < 1 || $mime !== 'image/webp') {
                        $tw = max(1, (int)round($sw * $scale));
                        $th = max(1, (int)round($sh * $scale));
                        $target = @imagecreatetruecolor($tw, $th);
                        if ($target !== false) {
                            imagealphablending($target,false);
                            imagesavealpha($target,true);
                            imagecopyresampled($target,$source,0,0,0,0,$tw,$th,$sw,$sh);
                            $tmp = @tempnam($dir,'img-');
                            if ($tmp !== false) {
                                if (@imagewebp($target,$tmp,82) && filesize($tmp) > 0) {
                                    @rename($tmp,$variant);
                                }
                                if (is_file($tmp)) @unlink($tmp);
                            }
                            imagedestroy($target);
                        }
                    }
                    imagedestroy($source);
                }
            }
        }
    }
    if (is_file($variant) && filesize($variant) > 0 && filesize($variant) < filesize($file)) {
        $file = $variant;
        $mime = 'image/webp';
    }
}

header('Content-Type: ' . $mime);
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=31536000, immutable');
header('Content-Length: ' . filesize($file));
readfile($file);
