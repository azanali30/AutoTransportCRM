<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_auction_details', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained('bookings')->cascadeOnDelete();

            $table->string('auction_name')->nullable();
            $table->string('buyer_name')->nullable();
            $table->string('buyer_number')->nullable();
            $table->string('stock_number')->nullable();
            $table->string('gate_pass_number')->nullable();
            $table->string('gate_pin')->nullable();
            $table->string('pickup_slip_number')->nullable();

            // File paths
            $table->string('gate_pass_file')->nullable();
            $table->string('pickup_slip_file')->nullable();

            $table->text('additional_info')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_auction_details');
    }
};
