<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->enum('order_source', ['uship', 'cold_outreach'])
                  ->nullable()
                  ->after('dispatch_status')
                  ->comment('Source of the order: UShip lead or Cold outreach');
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn('order_source');
        });
    }
};