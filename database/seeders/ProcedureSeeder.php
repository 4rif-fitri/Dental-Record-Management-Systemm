<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ProcedureSeeder extends Seeder
{
    public function run(): void
    {
        $procedures = [

            // =====================================
            // PENCEGAHAN
            // =====================================

            [
                '1205',
                'Penskaleran dan Penggilapan Gigi',
                'Membuang plak dan karang gigi melalui penskaleran dan penggilapan.',
                'Pencegahan',
                150.00,
            ],

            [
                '1161',
                'Pengedap Fisur',
                'Sapuan bahan pengedap pada alur gigi untuk mencegah kerosakan gigi.',
                'Pencegahan',
                100.00,
            ],

            [
                '1304',
                'Sapuan Fluorida Topikal - Kedua-dua Rahang',
                'Sapuan fluorida pada rahang atas dan rahang bawah untuk menguatkan enamel gigi.',
                'Pencegahan',
                100.00,
            ],

            // =====================================
            // RESTORATIF
            // =====================================

            [
                '1242',
                'Tampalan Gigi Susu',
                'Rawatan tampalan pada gigi susu yang mengalami kerosakan.',
                'Restoratif',
                100.00,
            ],

            [
                '1243',
                'Tampalan Gigi Kekal - Satu Permukaan',
                'Rawatan tampalan pada satu permukaan gigi kekal.',
                'Restoratif',
                150.00,
            ],

            [
                '1245',
                'Tampalan Sementara',
                'Rawatan tampalan sementara untuk melindungi gigi yang mengalami kerosakan.',
                'Restoratif',
                80.00,
            ],

            // =====================================
            // ENDODONTIK
            // =====================================

            [
                '1247',
                'Rawatan Salur Akar - Gigi Hadapan',
                'Rawatan membuang tisu pulpa yang terjejas dan membersihkan salur akar gigi hadapan.',
                'Endodontik',
                600.00,
            ],

            // =====================================
            // PEMBEDAHAN
            // =====================================

            [
                '1305',
                'Cabutan Gigi Kekal',
                'Prosedur mencabut gigi kekal daripada soket gigi.',
                'Pembedahan',
                150.00,
            ],

            [
                '1308',
                'Cabutan Gigi Susu',
                'Prosedur mencabut gigi susu daripada soket gigi.',
                'Pembedahan',
                80.00,
            ],

        ];

        // =====================================
        // TETAPAN WARNA MENGIKUT KATEGORI
        // =====================================

        $colors = [

            'Diagnostik' => [
                'color' => 'Biru',
                'color_code' => '#3B82F6',
            ],

            'Pencegahan' => [
                'color' => 'Hijau',
                'color_code' => '#22C55E',
            ],

            'Restoratif' => [
                'color' => 'Oren',
                'color_code' => '#F97316',
            ],

            'Endodontik' => [
                'color' => 'Ungu',
                'color_code' => '#A855F7',
            ],

            'Pembedahan' => [
                'color' => 'Merah',
                'color_code' => '#EF4444',
            ],

        ];

        foreach ($procedures as $item) {

            $procedureType = $item[3];

            $color = $colors[$procedureType];

            DB::table('procedure')->updateOrInsert(
                [
                    'procedure_code' => $item[0],
                ],
                [
                    'procedure_name' => $item[1],
                    'procedure_description' => $item[2],
                    'procedure_type' => $procedureType,
                    'color' => $color['color'],
                    'color_code' => $color['color_code'],
                    'fee' => $item[4],
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }
    }
}
