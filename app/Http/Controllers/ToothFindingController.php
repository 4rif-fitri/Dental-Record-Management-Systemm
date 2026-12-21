<?php

namespace App\Http\Controllers;

use App\Helpers\ApiResponse;
use App\Models\ToothFinding;
use App\Models\ToothSurface;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use App\Models\User;
use Throwable;

class ToothFindingController extends Controller
{
    public function getAllToothFinding(){
        $toothFinding = ToothFinding::all();

        return ApiResponse::success(200, $toothFinding)->toJsonResponse();
    }

    public function getFindingById($id){
        $toothFinding = ToothFinding::where('id', $id)->first();

        return ApiResponse::success(200, $toothFinding)->toJsonResponse();
    }

    public function updateFindingStatus(Request $request, $id){

        $validated = $request->validate([
            'status' => 'required'
        ]);

        $findind = ToothFinding::where('id', $id)->first();
        $findind->status = $request->status;
        $findind->save();

        return ApiResponse::success(200, $findind)->toJsonResponse();
    }

    public function getDentalReport($id)
    {
        try {

            // =====================================
            // 1. GET PATIENT
            // =====================================

            $patient = User::where('id', $id)
                ->where('role', 'Patient')
                ->first();

            if (!$patient) {
                return response()->json([
                    'status' => 404,
                    'message' => 'Patient not found',
                    'data' => null,
                ], 404);
            }

            // =====================================
            // 2. GET ALL TOOTH FINDINGS
            // =====================================

            $findings = ToothFinding::with([
                'tooth',
                'condition',
                'procedure',
                'procedure.condition',
                'surfaces.surface',
                'surfaces.surfaceCondition',
            ])
                ->where('patient_id', $id)
                ->orderBy('created_at', 'asc')
                ->get();

            // =====================================
            // 3. GET CLINICAL CONDITIONS
            // =====================================

            $conditions = $findings->filter(function ($finding) {

                // Manually recorded condition
                if (
                    $finding->type === 'Condition' &&
                    $finding->condition !== null
                ) {
                    return true;
                }

                // Condition automatically linked through treatment
                if (
                    $finding->type === 'Treatment' &&
                    $finding->procedure?->condition !== null
                ) {
                    return true;
                }

                return false;

            })->values();

            // =====================================
            // 4. GET TREATMENTS
            // =====================================

            $treatments = $findings
                ->where('type', 'Treatment')
                ->values();

            // =====================================
            // 5. RESPONSE
            // =====================================

            return response()->json([
                'status' => 200,
                'message' => 'Dental report retrieved successfully',

                'data' => [
                    'patient' => $patient,

                    // All original findings
                    'findings' => $findings,

                    // Condition + Treatment's Procedure Condition
                    'conditions' => $conditions,

                    // Treatment records only
                    'treatments' => $treatments,
                ],

            ], 200);

        } catch (\Exception $e) {

            return response()->json([
                'status' => 500,
                'message' => 'Failed to retrieve dental report',
                'error' => $e->getMessage(),
            ], 500);

        }
    }

    public function getFindingByPatientId($id)
    {
        $toothFinding = ToothFinding::where('patient_id', $id)
            ->with([
                'tooth',
                'condition',
                'procedure',
                'surfaces.surface',
                'surfaces.surfaceCondition',
                'procedure.condition'
            ])
            ->get();

        return ApiResponse::success("asd", $toothFinding)->toJsonResponse();
    }



    public function createFinding(Request $request)
    {
        try {

            $request->validate([
                'patient_id' => 'required|exists:users,id',
                'tooth_id' => 'required',

                'selectedSurfaceIds' => 'required|array|min:1',

                'selectedSurfaceIds.*.surface_id' =>
                    'required|integer|exists:surfaces,id',

                'finding_description' => 'nullable|string',
            ]);

            $toothFinding = DB::transaction(function () use ($request) {

                // Create Tooth Finding
                $finding = new ToothFinding();

                $finding->patient_id = $request->patient_id;
                $finding->tooth_id = $request->tooth_id;
                $finding->condition_id = $request->condition_id;
                $finding->procedure_id = $request->procedure_id;
                $finding->finding_description = $request->finding_description ?? "";
                $finding->status = $request->status ?? "";
                $finding->type = $request->type;

                $finding->save();

                // Save selected surfaces
                foreach ($request->selectedSurfaceIds as $surface) {

                    ToothSurface::create([
                        'tooth_findings_id' => $finding->id,
                        'surface_id' => $surface['surface_id'],
                    ]);

                }

                return $finding;
            });

            return ApiResponse::success($toothFinding)
                ->toJsonResponse();

        } catch (ValidationException $error) {

            return response()->json([
                'status' => 422,
                'message' => 'Validation Error',
                'errors' => $error->errors()
            ], 422);

        } catch (Throwable $error) {

            \Log::error('Create Finding Error: ' . $error->getMessage());

            return response()->json([
                'status' => 500,
                'message' => 'Failed to create finding',
                'error' => $error->getMessage()
            ], 500);
        }
    }





    public function updateFinding(Request $request, $id)
    {
        try {

            $toothFinding = ToothFinding::findOrFail($id);

            $rules = [

                'finding_description' => 'nullable|string',

                'selectedSurfaceIds' => 'required|array|min:1',

                'selectedSurfaceIds.*.surface_id' =>
                    'required|integer|exists:surfaces,id',

            ];

            // Validation based on record type
            if ($toothFinding->type === 'Condition') {

                $rules['condition_id'] = 'required|exists:condition,id';

            } elseif ($toothFinding->type === 'Treatment') {

                $rules['procedure_id'] = 'required|exists:procedure,id';

            }

            $validate = $request->validate($rules);

            DB::transaction(function () use ($validate, $toothFinding) {

                $updateData = [

                    'finding_description' =>
                        $validate['finding_description'] ?? '',

                ];

                if ($toothFinding->type === 'Condition') {

                    $updateData['condition_id'] =
                        $validate['condition_id'];

                } elseif ($toothFinding->type === 'Treatment') {

                    $updateData['procedure_id'] =
                        $validate['procedure_id'];

                }

                $toothFinding->update($updateData);

                // Delete previous surfaces
                ToothSurface::where(
                    'tooth_findings_id',
                    $toothFinding->id
                )->delete();

                // Insert updated surfaces
                foreach ($validate['selectedSurfaceIds'] as $surface) {

                    ToothSurface::create([

                        'tooth_findings_id' => $toothFinding->id,

                        'surface_id' => $surface['surface_id'],

                    ]);

                }

            });

            $toothFinding = ToothFinding::with([
                'tooth',
                'condition',
                'procedure',
                'surfaces.surface',
            ])->findOrFail($id);

            return ApiResponse::success(
                'Finding updated successfully',
                $toothFinding
            )->toJsonResponse();

        } catch (\Exception $e) {

            return ApiResponse::error(
                $e->getMessage()
            )->toJsonResponse();

        }
    }



    public function deleteFinding($id)
    {
        $finding = ToothFinding::findOrFail($id);

        DB::transaction(function () use ($finding) {

            ToothSurface::where(
                'tooth_findings_id',
                $finding->id
            )->delete();

            $finding->delete();

        });

        return ApiResponse::success(
            "Finding deleted successfully",
            null
        )->toJsonResponse();
    }
}
