// migration file
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration

{
    public function up(): void
{
    if (!Schema::hasColumn('carriers', 'operating_states')) {
        Schema::table('carriers', function (Blueprint $table) {
            $table->json('operating_states')->nullable()->after('trailer_types');
        });
    }
}

public function down(): void
{
    if (Schema::hasColumn('carriers', 'operating_states')) {
        Schema::table('carriers', function (Blueprint $table) {
            $table->dropColumn('operating_states');
        });
    }
}

};
