<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contactos', function (Blueprint $table) {
            $table->id();
            $table->string('nombre', 120);
            $table->string('email', 160);
            $table->string('telefono', 20)->nullable();
            $table->string('asunto', 200);
            $table->text('mensaje');
            $table->enum('estado', ['nuevo', 'leido', 'respondido'])->default('nuevo');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contactos');
    }
};
