<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;

class UploadedImage
{
    /**
     * Accept only real raster images. Extension alone is not enough:
     * a renamed script can still be stored and later executed.
     */
    public static function isSafe(UploadedFile $file): bool
    {
        $ext = strtolower($file->getClientOriginalExtension() ?: '');
        if (! in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'], true)) {
            return false;
        }

        $path = $file->getRealPath();
        if ($path === false) {
            return false;
        }

        $info = @getimagesize($path);
        if ($info === false) {
            return false;
        }

        $mime = $info['mime'] ?? '';

        return in_array($mime, ['image/jpeg', 'image/png', 'image/gif', 'image/webp'], true);
    }
}
