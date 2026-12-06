<?php

namespace App\Common;

class Image
{
    public static function url(string $path): string
    {
        return rtrim(config('images.base_url'), '/').'/'.ltrim($path, '/');
    }
}
