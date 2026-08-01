<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            // ✅ Add missing columns
            $table->string('phone')->nullable()->after('email');
            $table->text('address')->nullable()->after('phone');
            $table->string('city')->nullable()->after('address');
            $table->string('state', 2)->nullable()->after('city');
            $table->string('zip', 20)->nullable()->after('state');
            $table->string('profile_photo')->nullable()->after('status');
            $table->timestamp('last_login_at')->nullable()->after('profile_photo');
            $table->json('preferences')->nullable()->after('last_login_at');
            $table->foreignId('created_by')->nullable()->after('preferences')->constrained('users')->onDelete('set null');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'phone',
                'address',
                'city',
                'state',
                'zip',
                'profile_photo',
                'last_login_at',
                'preferences',
                'created_by',
            ]);
        });
    }
};
