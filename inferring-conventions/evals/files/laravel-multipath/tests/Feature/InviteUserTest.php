<?php

use App\Actions\InviteUser;

it('runs InviteUser', function () {
    expect(app(InviteUser::class)->handle([]))->not->toBeNull();
});
