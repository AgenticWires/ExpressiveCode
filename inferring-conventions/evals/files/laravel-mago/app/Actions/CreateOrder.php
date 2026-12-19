<?php

namespace App\Actions;

use App\Models\Order;

final readonly class CreateOrder
{
    public function handle(array $data): Order
    {
        return Order::create($data);
    }
}
