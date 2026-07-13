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
        Schema::create('pago_trabajadores', function (Blueprint $table) {
            $table->integer('PagoId', true);
            $table->integer('TrabajadorId')->index('trabajadorid');
            $table->string('Mes', 20);
            $table->integer('Anio');
            $table->decimal('Salario', 10);
            $table->decimal('Bonificacion', 10)->nullable()->default(0);
            $table->decimal('Descuento', 10)->nullable()->default(0);
            $table->decimal('TotalPagado', 10);
            $table->enum('Estado', ['Pendiente', 'Pagado'])->nullable()->default('Pendiente');
            $table->dateTime('FechaPago')->nullable();
            $table->text('Observacion')->nullable();
            $table->dateTime('CreatedAt')->nullable()->useCurrent();
            $table->dateTime('UpdatedAt')->useCurrentOnUpdate()->nullable()->useCurrent();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pago_trabajadores');
    }
};
