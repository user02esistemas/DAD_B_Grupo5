<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Schema;

class AddUrlColumnsToCompras extends Command
{
    protected $signature = 'db:add-urls-compras';
    protected $description = 'Añade columnas UrlPdf y UrlXml a tabla compras si no existen';

    public function handle()
    {
        if (!Schema::hasColumn('compras', 'UrlPdf')) {
            Schema::table('compras', function ($table) {
                $table->text('UrlPdf')->nullable()->after('EstadoSunat');
            });
            $this->info('✓ Columna UrlPdf añadida');
        } else {
            $this->line('ℹ UrlPdf ya existe');
        }

        if (!Schema::hasColumn('compras', 'UrlXml')) {
            Schema::table('compras', function ($table) {
                $table->text('UrlXml')->nullable()->after('UrlPdf');
            });
            $this->info('✓ Columna UrlXml añadida');
        } else {
            $this->line('ℹ UrlXml ya existe');
        }

        $this->info('✓ Tabla compras actualizada correctamente');
    }
}
