<?php

namespace App\Actions;

use App\Models\User;

class InviteUser
{
    public function handle(array $data): User
    {
        return User::create($data);
    }
}
