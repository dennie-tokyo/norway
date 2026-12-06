<?php

return [
    // Local development uses the hosted photos; production uses the same origin.
    'base_url' => env('IMAGE_BASE_URL', env('APP_ENV', 'production') === 'local'
        ? 'https://dennie.tokyo/trip_img/norway'
        : '/trip_img/norway'),
];
