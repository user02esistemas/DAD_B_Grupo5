@extends('layouts.auth')

@section('content')
<div class="form-containerr">
    <div class="logo">
        <div class="logo-img">
            <img src="{{ asset('img/logo-principal.png') }}" alt="MeggaMusic">
        </div>
        <p>
            Bienvenido a Instrumentos MeggaMusic. Vive la experiencia del sonido con los mejores instrumentos musicales al mejor precio.
        </p>
        <p style="margin-top: 10px;">
            <a href="#" style="color: #ff5a00; text-decoration: none; font-weight: 600;">
                ¿Olvidaste tu contraseña?
            </a>
        </p>
        <div class="link" style="text-align: center; margin-top: 20px;">
            <a href="{{ route('home') }}"
                style="display: inline-flex; align-items: center; gap: 8px;
                background-color: #fe5611;
                color: #fff; text-decoration: none;
                padding: 10px 18px; border-radius: 8px;
                font-weight: 600; font-size: 16px;
                box-shadow: 0 4px 10px rgba(0,0,0,0.2);
                transition: all 0.3s ease;">
                <i class="fas fa-home"></i> Volver al Inicio
            </a>
        </div>
    </div>

    <div class="login-box">
        <form method="POST" action="{{ route('login.post') }}">
            @csrf
            <h2>Inicia Sesión</h2>

            @if(session('success'))
                <div class="alert-message" style="
                    background: #d4edda; color: #155724;
                    border: 1px solid #c3e6cb; border-radius: 8px;
                    padding: 12px 15px; margin-bottom: 20px;
                    text-align: center; font-size: 14px;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                    {{ session('success') }}
                </div>
            @endif

            @if(session('error'))
                <div class="alert-message" style="
                    background: #f8d7da; color: #721c24;
                    border: 1px solid #f5c6cb; border-radius: 8px;
                    padding: 12px 15px; margin-bottom: 20px;
                    text-align: center; font-size: 14px;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                    {!! session('error') !!}
                </div>
            @endif

            @if($errors->any())
                <div class="alert-message" style="
                    background: #f8d7da; color: #721c24;
                    border: 1px solid #f5c6cb; border-radius: 8px;
                    padding: 12px 15px; margin-bottom: 20px;
                    text-align: center; font-size: 14px;">
                    @foreach($errors->all() as $error)
                        <p>{{ $error }}</p>
                    @endforeach
                </div>
            @endif

            <div class="input-field">
                <input type="text" name="usuario" value="{{ old('usuario') }}" required>
                <label>Ingresa tu Usuario</label>
            </div>

            <div class="input-field password-field">
                <input type="password" name="password" id="password" required>
                <label>Ingresa tu Contraseña</label>
                <i class="fas fa-eye toggle-password" id="togglePassword"></i>
            </div>

            <button type="submit" name="btniniciar" class="btniniciar">
                Iniciar Sesión
            </button>
        </form>

        <div class="login">
            <p>O inicia sesión con</p>
            <div class="login-redes">
                <div class="redes"><a href="#" class="icon facebook"><i class="fab fa-facebook-f"></i></a></div>
                <div class="redes"><a href="#" class="icon google"><i class="fab fa-google"></i></a></div>
            </div>
        </div>
    </div>
</div>

<style>
.password-field { position: relative; }
.toggle-password {
    position: absolute; right: 10px; top: 50%;
    transform: translateY(-50%); cursor: pointer;
    color: #666; transition: color 0.3s ease;
}
.toggle-password:hover { color: #333; }
</style>

<script>
document.getElementById('togglePassword').addEventListener('click', function() {
    const passwordInput = document.getElementById('password');
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        this.classList.remove('fa-eye');
        this.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        this.classList.remove('fa-eye-slash');
        this.classList.add('fa-eye');
    }
});
</script>
@endsection
