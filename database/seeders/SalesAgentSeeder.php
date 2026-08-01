<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SalesAgentSeeder extends Seeder
{
    public function run(): void
    {

        // Also create an admin user
        User::updateOrCreate(
            ['email' => 'admin@nexroute.com'],
            [
                'name' => 'Admin User',
                'email' => 'admin@nexroute.com',
                'password' => Hash::make('admin123'),
                'role' => User::ROLE_ADMIN,
                'email_verified_at' => now(),
            ]
        );

        $this->command->info('Users seeded:');
        $this->command->info('  Admin       → admin@nexroute.com / admin123');
    }
}
