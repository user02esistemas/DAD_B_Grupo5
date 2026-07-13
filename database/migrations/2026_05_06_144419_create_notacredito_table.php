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
        Schema::create('notacredito', function (Blueprint $table) {
            $table->integer('NotaCreditoId', true);
            $table->integer('VentaId')->nullable()->index('ventaid');
            $table->integer('CompraId')->nullable()->index('idx_compraid');
            $table->string('Serie', 10);
            $table->string('Numero', 10);
            $table->string('MotivoCodigo', 5);
            $table->string('MotivoDescripcion');
            $table->text('Referencia')->nullable();
            $table->dateTime('FechaEmision')->useCurrent();
            $table->date('Fecha')->nullable();
            $table->decimal('MontoTotal', 10);
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('notacredito');
    }
};
