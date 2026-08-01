<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Check if the column exists and is of type JSON
        if (Schema::hasColumn('uship_leads', 'images')) {
            // For MySQL
            DB::statement('ALTER TABLE uship_leads MODIFY images LONGTEXT NULL');

            // For PostgreSQL, use:
            // DB::statement('ALTER TABLE uship_leads ALTER COLUMN images TYPE TEXT');
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('uship_leads', 'images')) {
            // For MySQL
            DB::statement('ALTER TABLE uship_leads MODIFY images JSON NULL');

            // For PostgreSQL, use:
            // DB::statement('ALTER TABLE uship_leads ALTER COLUMN images TYPE JSON USING images::json');
        }
    }
};
