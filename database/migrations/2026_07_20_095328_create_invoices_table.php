<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table) {

            $table->id();

            // Invoice Number
            $table->string('invoice_no')->unique();

            // Relations
            $table->foreignId('booking_id')
                ->constrained('bookings')
                ->cascadeOnDelete();

            $table->foreignId('customer_id')
                ->constrained('customers')
                ->cascadeOnDelete();

            // Amounts
            $table->decimal('amount', 10, 2);
            $table->decimal('tax', 10, 2)->default(0);
            $table->decimal('discount', 10, 2)->default(0);
            $table->decimal('total_amount', 10, 2);

            // Dates
            $table->date('invoice_date');
            $table->date('due_date')->nullable();

            // Payment
            $table->enum('payment_method', [
                'Zelle',
                'Venmo',
                'Stripe',
                'ACH',
                'Cash',
                'Check',
                'Wire Transfer',
                'Other',
            ]);

            // Optional Stripe Payment Link
            $table->text('payment_link')->nullable();

            // Status
            $table->enum('status', [
                'Draft',
                'Sent',
                'Pending',
                'Partially Paid',
                'Paid',
                'Cancelled',
            ])->default('Draft');

            // Notes
            $table->text('notes')->nullable();

            // User who created invoice
            $table->foreignId('created_by')
                ->constrained('users')
                ->cascadeOnDelete();

            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('invoices');
    }
};
