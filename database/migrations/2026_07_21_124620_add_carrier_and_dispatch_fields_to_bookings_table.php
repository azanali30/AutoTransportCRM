<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->foreignId('carrier_id')->nullable()->constrained('carriers')->nullOnDelete();
            $table->string('dispatch_status')->default('waiting_for_dispatch');
            $table->date('dispatch_date')->nullable();
            $table->date('estimated_pickup')->nullable();
            $table->date('estimated_delivery')->nullable();
            $table->decimal('carrier_rate', 10, 2)->nullable();
            $table->decimal('broker_fee', 10, 2)->nullable();
            $table->text('dispatcher_notes')->nullable();
            $table->foreignId('dispatched_by')->nullable()->constrained('users')->nullOnDelete();

            // Indexes
            $table->index('dispatch_status');
            $table->index('carrier_id');
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropForeign(['carrier_id']);
            $table->dropForeign(['dispatched_by']);
            $table->dropColumn([
                'carrier_id',
                'dispatch_status',
                'dispatch_date',
                'estimated_pickup',
                'estimated_delivery',
                'carrier_rate',
                'broker_fee',
                'dispatcher_notes',
                'dispatched_by',
            ]);
        });
    }
};
