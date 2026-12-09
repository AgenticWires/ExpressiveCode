<?php

namespace App\Http\Controllers;

use App\Actions\CreateOrder;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function store(Request $request, CreateOrder $action)
    {
        return response()->json($action->handle($request->validate(['total' => 'required|integer'])), 201);
    }
}
