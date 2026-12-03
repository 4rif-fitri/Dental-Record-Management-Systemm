<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('users')->insert([
            [
                'student_staff_id' => 'DNT001',
                'ic_passport' => '010101-01-1234',
                'name' => 'Dr. Ahmad',
                'gender' => 'Male',
                'phone_number' => '0123456789',
                'role' => 'dentist',
                'email' => 'recruiter@example.com',
                'password' => Hash::make('password'),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'student_staff_id' => 'DNT002',
                'ic_passport' => '020202-02-1234',
                'name' => 'Dr. Siti',
                'gender' => 'Female',
                'phone_number' => '0134567890',
                'role' => 'clinicStaff',
                'email' => 'siti@gmail.com',
                'password' => Hash::make('password'),
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'student_staff_id' => 'P001',
                'ic_passport' => '030303-03-1234',
                'name' => 'Lorem',
                'gender' => 'Male',
                'phone_number' => '0145678901',
                'role' => 'patient',
                'email' => 'dopymonster@gmail.com',
                'password' => Hash::make('password'),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }
}
