<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /* ── Helper: evita error si el índice ya existe ── */
    private function hasIndex(string $table, string $name): bool
    {
        return count(DB::select("SHOW INDEX FROM `{$table}` WHERE Key_name = ?", [$name])) > 0;
    }

    public function up(): void
    {
        /*
         * comprobantes_electronicos
         * Solo tenía PRIMARY KEY → full scan en cada listado/búsqueda.
         * Los filtros de Estado y TipoComprobante son igualdad exacta → btree ideal.
         */
        Schema::table('comprobantes_electronicos', function (Blueprint $t) {
            if (!$this->hasIndex('comprobantes_electronicos', 'idx_ce_estado'))
                $t->index('Estado', 'idx_ce_estado');

            if (!$this->hasIndex('comprobantes_electronicos', 'idx_ce_tipo'))
                $t->index('TipoComprobante', 'idx_ce_tipo');

            // Compuesto cubre el caso más frecuente: filter por tipo Y estado simultáneo
            if (!$this->hasIndex('comprobantes_electronicos', 'idx_ce_tipo_estado'))
                $t->index(['TipoComprobante', 'Estado'], 'idx_ce_tipo_estado');

            // Búsqueda por serie+número (lookup exacto desde ventas)
            if (!$this->hasIndex('comprobantes_electronicos', 'idx_ce_serie_num'))
                $t->index(['Serie', 'Numero'], 'idx_ce_serie_num');

            // Ordenamiento DESC por fecha de creación
            if (!$this->hasIndex('comprobantes_electronicos', 'idx_ce_created'))
                $t->index('CreatedAt', 'idx_ce_created');
        });

        /*
         * productos
         * Cada consulta del catálogo filtra Estado=1 (activo).
         * El compuesto (Estado, CategoriaId) cubre el filtro más común: activos por categoría.
         * DeletedAt: todas las queries de soft-delete lo usan implícitamente.
         */
        Schema::table('productos', function (Blueprint $t) {
            if (!$this->hasIndex('productos', 'idx_prod_estado'))
                $t->index('Estado', 'idx_prod_estado');

            if (!$this->hasIndex('productos', 'idx_prod_estado_cat'))
                $t->index(['Estado', 'CategoriaId'], 'idx_prod_estado_cat');

            if (!$this->hasIndex('productos', 'idx_prod_deleted'))
                $t->index('DeletedAt', 'idx_prod_deleted');
        });

        /*
         * personas
         * Cada lookup de DNI/RUC busca por NumeroDocumento.
         * Sin índice → full scan en validaciones de comprobante, checkout y registro.
         * El compuesto (TipoDocumento, NumeroDocumento) es virtualmente único.
         */
        Schema::table('personas', function (Blueprint $t) {
            if (!$this->hasIndex('personas', 'idx_per_numdoc'))
                $t->index('NumeroDocumento', 'idx_per_numdoc');

            if (!$this->hasIndex('personas', 'idx_per_tipo_numdoc'))
                $t->index(['TipoDocumento', 'NumeroDocumento'], 'idx_per_tipo_numdoc');

            if (!$this->hasIndex('personas', 'idx_per_deleted'))
                $t->index('DeletedAt', 'idx_per_deleted');
        });

        /*
         * ventas
         * Ya tiene índices en FK (ClienteId, TrabajadorId, etc.).
         * Faltan: EstadoSunat para filtros de SUNAT, Fecha para reportes, DeletedAt.
         */
        Schema::table('ventas', function (Blueprint $t) {
            if (!$this->hasIndex('ventas', 'idx_ven_estado_sunat'))
                $t->index('EstadoSunat', 'idx_ven_estado_sunat');

            if (!$this->hasIndex('ventas', 'idx_ven_fecha'))
                $t->index('Fecha', 'idx_ven_fecha');

            if (!$this->hasIndex('ventas', 'idx_ven_deleted'))
                $t->index('DeletedAt', 'idx_ven_deleted');
        });

        /*
         * compras
         * Mismo patrón que ventas.
         */
        Schema::table('compras', function (Blueprint $t) {
            if (!$this->hasIndex('compras', 'idx_com_estado_sunat'))
                $t->index('EstadoSunat', 'idx_com_estado_sunat');

            if (!$this->hasIndex('compras', 'idx_com_fecha'))
                $t->index('Fecha', 'idx_com_fecha');

            if (!$this->hasIndex('compras', 'idx_com_deleted'))
                $t->index('DeletedAt', 'idx_com_deleted');
        });
    }

    public function down(): void
    {
        $map = [
            'comprobantes_electronicos' => [
                'idx_ce_estado', 'idx_ce_tipo', 'idx_ce_tipo_estado',
                'idx_ce_serie_num', 'idx_ce_created',
            ],
            'productos' => ['idx_prod_estado', 'idx_prod_estado_cat', 'idx_prod_deleted'],
            'personas'  => ['idx_per_numdoc', 'idx_per_tipo_numdoc', 'idx_per_deleted'],
            'ventas'    => ['idx_ven_estado_sunat', 'idx_ven_fecha', 'idx_ven_deleted'],
            'compras'   => ['idx_com_estado_sunat', 'idx_com_fecha', 'idx_com_deleted'],
        ];

        foreach ($map as $table => $indexes) {
            Schema::table($table, function (Blueprint $t) use ($table, $indexes) {
                foreach ($indexes as $idx) {
                    if ($this->hasIndex($table, $idx)) {
                        $t->dropIndex($idx);
                    }
                }
            });
        }
    }
};
