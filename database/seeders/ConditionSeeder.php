<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ConditionSeeder extends Seeder
{
    public function run(): void
    {
        $conditions = [

            ['0', 'Gigi Sihat', 'bg-teal-300', '#5eead4'],

            ['1', 'Karies Gigi', 'bg-red-300', '#fca5a5'],

            ['2', 'Kehilangan Gigi Akibat Karies', 'bg-gray-400', '#9ca3af'],

            ['3', 'Gigi Ditampal Akibat Karies', 'bg-blue-300', '#93c5fd'],

            ['4', 'Gigi Perlu Dicabut Akibat Karies', 'bg-orange-300', '#fdba74'],

            ['5', 'Gigi Terimpak', 'bg-purple-300', '#d8b4fe'],

            ['6', 'Gigi Belum Tumbuh', 'bg-indigo-300', '#a5b4fc'],

            ['2a', 'Kehilangan Gigi Atas Sebab Lain', 'bg-gray-400', '#9ca3af'],

            ['3a', 'Gigi Ditampal Atas Sebab Lain', 'bg-sky-300', '#7dd3fc'],

            ['4a', 'Gigi Perlu Dicabut Atas Sebab Lain', 'bg-orange-300', '#fdba74'],

            ['C', 'Gigi Bersarung Korona', 'bg-violet-300', '#c4b5fd'],

            ['P', 'Gigi Pontik (Gigi Gantian Jambatan)', 'bg-violet-400', '#a78bfa'],

            ['SN', 'Gigi Berlebihan', 'bg-pink-300', '#f9a8d4'],

            ['SM', 'Alat Pengekalan Ruang Gigi', 'bg-cyan-300', '#67e8f9'],

            ['L', 'Gigi Longgar', 'bg-amber-300', '#fcd34d'],

            ['TSL', 'Kehilangan Struktur Permukaan Gigi', 'bg-lime-300', '#bef264'],

            ['EDD', 'Kecacatan Enamel / Dentin (MIH)', 'bg-orange-200', '#fed7aa'],

        ];

        foreach ($conditions as $item) {

            DB::table('condition')->updateOrInsert(
                [
                    'condition_code' => $item[0],
                ],
                [
                    'condition_name' => $item[1],
                    'color' => $item[2],
                    'color_code' => $item[3],
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }
    }
}
