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
        Schema::create('facturaselectronicas', function (Blueprint $table) {
            $table->integer('Id', true);
            $table->integer('VentaId')->nullable()->index('ventaid');
            $table->string('TipoComprobante', 10)->nullable();
            $table->string('Serie', 10)->nullable();
            $table->string('Numero', 10)->nullable();
            $table->enum('EstadoSunat', ['Pendiente', 'Aceptado', 'Rechazado'])->nullable()->default('Pendiente');
            $table->string('HashFirma', 50)->nullable();
            $table->string('MensajeSunat', 150)->nullable();
            $table->dateTime('FechaEnvio')->nullable()->useCurrent();
            $table->text('XmlSimulado')->nullable();
            $table->text('CdrSimulado')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('facturaselectronicas');
    }
};
