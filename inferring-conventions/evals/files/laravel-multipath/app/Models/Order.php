<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    public function getTotalLabelAttribute(): string
    {
        return number_format($this->total / 100, 2);
    }

    public function setNotesAttribute(?string $value): void
    {
        $this->attributes['notes'] = trim((string) $value);
    }
}
