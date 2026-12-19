<?php

namespace App\Actions;

use App\Models\User;

final readonly class InviteUser
{
    public function handle(array $data): User
    {
        return User::create($data);
    }
}
