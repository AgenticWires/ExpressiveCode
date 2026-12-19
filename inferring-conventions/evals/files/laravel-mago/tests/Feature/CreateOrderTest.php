<?php

use App\Actions\CreateOrder;

it('runs CreateOrder', function () {
    expect(app(CreateOrder::class)->handle([]))->not->toBeNull();
});
