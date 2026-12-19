<?php

namespace App\Http\Controllers;

use App\Actions\CreateOrder;
use Illuminate\Http\Request;

class OrderController
{
    public function store(Request $request, CreateOrder $action)
    {
        return $action->handle($request->validate(['sku' => 'required']));
    }
}
