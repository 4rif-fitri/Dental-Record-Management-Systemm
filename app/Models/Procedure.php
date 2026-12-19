<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Procedure extends Model
{
    protected $table = 'procedure';

    protected $fillable = [
        'procedure_code',
        'procedure_name',
        'procedure_description',
        'procedure_type',
        'color',
        'color_code',
        'fee',
        'condition_id',
    ];

    public function findings()
    {
        return $this->hasMany(ToothFinding::class, 'procedure_id');
    }

    public function condition()
    {
        return $this->belongsTo(Condition::class, 'condition_id');
    }
}
