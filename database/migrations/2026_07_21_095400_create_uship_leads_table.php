<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('uship_leads', function (Blueprint $table) {
            $table->id();

            // Assignment
            $table->foreignId('assigned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('sales_agent_id')->nullable()->constrained('users')->nullOnDelete();

            $table->string('status')->default('New');
            $table->string('uship_listing_id')->nullable();

            // Pickup & Delivery
            $table->string('pickup_city');
            $table->string('pickup_state');
            $table->string('delivery_city');
            $table->string('delivery_state');

            $table->date('pickup_from')->nullable();
            $table->date('pickup_to')->nullable();

            $table->decimal('lowest_offer', 10, 2)->nullable();

            $table->string('service_type')->nullable();
            $table->string('category')->nullable();

            // Vehicle
            $table->year('year')->nullable();
            $table->string('make')->nullable();
            $table->string('model')->nullable();

            $table->string('vin')->nullable();
            $table->string('stock')->nullable();

            $table->decimal('length', 10, 2)->nullable();
            $table->decimal('width', 10, 2)->nullable();
            $table->decimal('height', 10, 2)->nullable();

            $table->decimal('ground_clearance', 10, 2)->nullable();
            $table->decimal('wheel_base', 10, 2)->nullable();
            $table->decimal('curb_weight', 10, 2)->nullable();

            $table->boolean('vehicle_runs')->default(false);
            $table->boolean('modified')->default(false);
            $table->boolean('sidecar')->default(false);
            $table->boolean('trike')->default(false);
            $table->boolean('on_trailer')->default(false);

            // Customer
            $table->string('customer_name');
            $table->string('customer_phone');
            $table->string('customer_email')->nullable();

            // Dealer
            $table->string('dealership_name')->nullable();
            $table->text('dealership_address')->nullable();
            $table->string('dealership_phone')->nullable();

            // Images
            $table->longText('images')->nullable();

            // Notes
            $table->text('notes')->nullable();

            $table->timestamps();
            $table->softDeletes();

            $table->index('status');
            $table->index('category');
            $table->index('sales_agent_id');
            $table->index('pickup_state');
            $table->index('delivery_state');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('uship_leads');
    }
};
