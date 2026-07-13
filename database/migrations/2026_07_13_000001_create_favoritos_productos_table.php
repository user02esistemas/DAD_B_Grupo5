<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('favoritos_productos', function (Blueprint $table) {
            $table->id('FavoritoId');
            $table->string('ClienteEmail', 150);
            $table->integer('ProductoId');
            $table->timestamp('CreatedAt')->useCurrent();
            $table->unique(['ClienteEmail', 'ProductoId'], 'uq_favorito_cliente_producto');
            $table->index('ClienteEmail', 'idx_favoritos_cliente');
            $table->foreign('ProductoId', 'fk_favoritos_producto')
                ->references('ProductoId')->on('productos')->cascadeOnDelete();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('favoritos_productos');
    }
};