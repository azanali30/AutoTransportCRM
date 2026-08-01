<?php

namespace App\Http\Controllers\Uship;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class UshipDashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('uship/dashboard', [
            'stats' => [
                'totalLeads' => 0,
                'newLeads' => 0,
                'assignedLeads' => 0,
                'bookedLeads' => 0,
            ],
            'recentLeads' => [],
        ]);
    }
}
