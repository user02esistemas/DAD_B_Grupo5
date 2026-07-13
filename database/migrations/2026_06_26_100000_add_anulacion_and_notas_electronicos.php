<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Columnas de anulación en comprobantes_electronicos
        if (Schema::hasTable('comprobantes_electronicos')) {
            Schema::table('comprobantes_electronicos', function (Blueprint $table) {
                if (!Schema::hasColumn('comprobantes_electronicos', 'EstadoAnulacion')) {
                    $table->string('EstadoAnulacion', 30)->nullable()->after('Estado');
                }
                if (!Schema::hasColumn('comprobantes_electronicos', 'MotivoAnulacion')) {
                    $table->string('MotivoAnulacion', 200)->nullable()->after('EstadoAnulacion');
                }
            });
        }

        // Tabla para Notas de Crédito y Débito electrónicas
        Schema::create('notas_comprobantes_electronicos', function (Blueprint $table) {
            $table->id('NotaId');
            $table->unsignedBigInteger('ComprobanteElectronicoId')->index();
            $table->enum('TipoNota', ['credito', 'debito']);
            $table->string('Serie',   10);
            $table->string('Numero',  10);
            $table->string('MotivoCodigo',      5);
            $table->string('MotivoDescripcion', 200);
            $table->json('DetalleJson')->nullable();         // items: [{descripcion,cantidad,precio_unitario}]
            $table->string('TipoDocRef',  5)->nullable();   // tipo_doc del comprobante original
            $table->string('SerieRef',    10)->nullable();  // serie del comprobante original
            $table->string('NumeroRef',   10)->nullable();  // número del comprobante original
            $table->decimal('Subtotal', 12, 2)->default(0);
            $table->decimal('Igv',      12, 2)->default(0);
            $table->decimal('Total',    12, 2);
            $table->string('Estado',    30)->default('Pendiente');
            $table->string('UrlPdf',   500)->nullable();
            $table->string('UrlXml',   500)->nullable();
            $table->json('RespuestaJson')->nullable();
            $table->string('Ambiente', 20)->default('sandbox');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notas_comprobantes_electronicos');

        if (Schema::hasTable('comprobantes_electronicos')) {
            Schema::table('comprobantes_electronicos', function (Blueprint $table) {
                $table->dropColumnIfExists('EstadoAnulacion');
                $table->dropColumnIfExists('MotivoAnulacion');
            });
        }
    }
};
