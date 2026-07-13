<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class PublicController extends Controller
{
    private function spa()
    {
        return view('app');
    }

    public function home()      { return $this->spa(); }
    public function aboutUs()   { return $this->spa(); }
    public function complaintsBook() { return $this->spa(); }
    public function guitarras() { return $this->spa(); }
    public function ukeleles()  { return $this->spa(); }
    public function violines()  { return $this->spa(); }
    public function teclados()  { return $this->spa(); }
    public function baterias()  { return $this->spa(); }
    public function viento()    { return $this->spa(); }
    public function accesorios(){ return $this->spa(); }
    public function buscar()    { return $this->spa(); }
}
