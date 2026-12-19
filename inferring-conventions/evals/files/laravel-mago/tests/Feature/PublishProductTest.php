<?php

use App\Actions\PublishProduct;

it('runs PublishProduct', function () {
    expect(app(PublishProduct::class)->handle([]))->not->toBeNull();
});
