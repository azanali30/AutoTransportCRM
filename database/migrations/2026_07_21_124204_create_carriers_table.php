<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('carriers', function (Blueprint $table) {
            $table->id();
            $table->string('company_name');
            $table->string('mc_number')->unique();
            $table->string('dot_number')->unique()->nullable();
            $table->string('contact_person');
            $table->string('phone');
            $table->string('email');
            $table->text('address')->nullable();
            $table->string('city');
            $table->string('state');
            $table->string('zip')->nullable();
            $table->string('country')->default('USA');
            $table->json('trailer_types'); // ['open', 'enclosed', 'tow_away']
            $table->date('insurance_expiry')->nullable();
            $table->json('operating_states')->nullable();
            $table->string('current_location')->nullable();
            $table->string('current_route')->nullable();
            $table->integer('available_capacity')->default(0);
            $table->decimal('rating', 2, 1)->default(0);
            $table->string('status')->default('active'); // active, inactive, suspended
            $table->text('internal_notes')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
            $table->softDeletes();

            // Indexes
            $table->index('mc_number');
            $table->index('dot_number');
            $table->index('status');
            $table->index('state');
            $table->index('city');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('carriers');
    }
};
