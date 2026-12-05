<?php

namespace Tests\Feature;

use Tests\TestCase;

class DeviceTest extends TestCase
{
    public function test_mobile_user_agent_selects_mobile_views(): void
    {
        $this->withHeader('User-Agent', 'Mozilla/5.0 (iPhone)')
            ->get('/')
            ->assertOk()
            ->assertViewIs('smart.main');

        $this->get('/oslo')
            ->assertOk()
            ->assertViewIs('detail.smart.main');
    }

    public function test_missing_user_agent_uses_desktop_view(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertViewIs('main');
    }
}
