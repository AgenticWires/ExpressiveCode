<?php

namespace App\Actions;

use App\Models\Product;

class PublishProduct
{
    public function handle(array $data): Product
    {
        return Product::create($data);
    }
}
