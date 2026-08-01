<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('booking_vehicles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('booking_id')->constrained('bookings')->cascadeOnDelete();

            // Vehicle identity
            $table->string('brand');
            $table->string('model');
            $table->year('make_year');
            $table->string('vin')->nullable();
            $table->string('licence_number')->nullable();
            $table->string('color')->nullable();

            // Condition
            $table->enum('brakes', ['Working', 'Not Working'])->default('Working');
            $table->enum('running_condition', ['Runs & Drives', 'Runs Only', 'Inoperable'])->default('Runs & Drives');
            $table->enum('rolls', ['Yes', 'No'])->default('Yes');
            $table->enum('powered_by', ['Gas', 'Diesel', 'Electric', 'Hybrid'])->default('Gas');

            $table->text('additional_info')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('booking_vehicles');
    }
};
