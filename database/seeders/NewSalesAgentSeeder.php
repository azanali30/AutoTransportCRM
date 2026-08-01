<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

// Rename this class to something unique
class NewSalesAgentSeeder extends Seeder
{
    public function run(): void
    {
        // Create a Sales Agent user
        User::updateOrCreate(
            ['email' => 'sales@example.com'],
            [
                'name' => 'Sales Agent',
                'email' => 'sales@example.com',
                'password' => Hash::make('password'),
                'role' => User::ROLE_SALES_AGENT,
                'email_verified_at' => now(),
            ]
        );

        $this->command->info('Sales Agent user created successfully!');
    }
}
