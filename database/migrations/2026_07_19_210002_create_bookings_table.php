<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->string('reference')->unique(); // NR-2024-001

            // Relations
            $table->foreignId('customer_id')->constrained('customers')->cascadeOnDelete();
            $table->foreignId('booked_by')->constrained('users')->cascadeOnDelete();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();

            // Financial
            $table->string('payment_mode');          // Cash, Credit Card, Bank Transfer, Zelle …
            $table->string('truck_type');             // Open Carrier, Enclosed, Flatbed, Driveaway
            $table->decimal('sales_amount', 10, 2)->default(0);
            $table->decimal('dispatcher_amount', 10, 2)->default(0);
            $table->decimal('driver_amount', 10, 2)->default(0);

            // Status
            $table->enum('request_status', ['Pending', 'Approved', 'Rejected', 'Completed'])->default('Pending');
            $table->enum('deal_status', ['Open', 'Won', 'Lost', 'On Hold'])->default('Open');

            // Auction flag
            $table->boolean('is_auction')->default(false);

            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
