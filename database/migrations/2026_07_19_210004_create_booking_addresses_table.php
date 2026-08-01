<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_addresses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained('bookings')->cascadeOnDelete();
            $table->enum('type', ['pickup', 'delivery']);

            // Contact
            $table->string('contact_name');
            $table->string('email')->nullable();
            $table->string('phone_primary');
            $table->string('phone_secondary')->nullable();

            // Location
            $table->string('zip_code')->nullable();
            $table->string('state')->nullable();
            $table->string('city')->nullable();
            $table->string('location')->nullable();   // Terminal / Door-to-door label
            $table->text('address')->nullable();
            $table->text('additional_info')->nullable();

            // Schedule
            $table->dateTime('scheduled_at')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_addresses');
    }
};
