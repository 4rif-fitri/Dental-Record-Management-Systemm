<?php

namespace App\Helpers;

class ToothNameHelper
{
    public static function getToothDetails($toothNumber)
    {
        $toothNumber = (int) $toothNumber;

        $quadrant = intdiv($toothNumber, 10);
        $position = $toothNumber % 10;

        $quadrants = [
            1 => [
                'jaw' => 'Upper',
                'side' => 'Right',
                'quadrant' => 'Upper Right',
            ],
            2 => [
                'jaw' => 'Upper',
                'side' => 'Left',
                'quadrant' => 'Upper Left',
            ],
            3 => [
                'jaw' => 'Lower',
                'side' => 'Left',
                'quadrant' => 'Lower Left',
            ],
            4 => [
                'jaw' => 'Lower',
                'side' => 'Right',
                'quadrant' => 'Lower Right',
            ],
        ];

        $positions = [
            1 => 'Central Incisor',
            2 => 'Lateral Incisor',
            3 => 'Canine',
            4 => 'First Premolar',
            5 => 'Second Premolar',
            6 => 'First Molar',
            7 => 'Second Molar',
            8 => 'Third Molar',
        ];

        if (!isset($quadrants[$quadrant]) || !isset($positions[$position])) {
            return null;
        }

        $details = $quadrants[$quadrant];

        return [
            'tooth_number' => $toothNumber,
            'tooth_name' => $details['jaw'] . ' ' .
                $details['side'] . ' ' .
                $positions[$position],
            'jaw' => $details['jaw'],
            'quadrant' => $details['quadrant'],
        ];
    }
}
