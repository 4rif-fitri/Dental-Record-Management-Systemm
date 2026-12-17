<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Helpers\ToothNameHelper;

class Tooth extends Model
{
    protected $table = 'tooth';

    protected $fillable = [
        'tooth_number',
        'tooth_name',
        'tooth_type',
        'jaw',
        'quadrant',
    ];

    protected $appends = [
        'full_tooth_name',
    ];

    public function getFullToothNameAttribute()
    {
        $details = ToothNameHelper::getToothDetails(
            $this->tooth_number
        );

        return $details['tooth_name'] ?? $this->tooth_name;
    }

    public function findings()
    {
        return $this->hasMany(ToothFinding::class, 'tooth_id');
    }
}
