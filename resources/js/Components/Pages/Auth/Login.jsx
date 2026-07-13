import { useState, useEffect } from 'react';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [flash, setFlash] = useState({ error: '', success: '', oldUsuario: '', errors: [] });

    useEffect(() => {
        const f = window.__FLASH__ || {};
        setFlash({
            error: f.error || '',
            success: f.success || '',
            oldUsuario: f.oldUsuario || '',
            errors: f.validationErrors || [],
        });
    }, []);

    const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
    const hasError  = flash.error || flash.errors.length > 0;

    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');

                .login-root { font-family: 'Poppins', sans-serif; }

                input:-webkit-autofill,
                input:-webkit-autofill:hover,
                input:-webkit-autofill:focus {
                    -webkit-box-shadow: 0 0 0 40px rgba(255,255,255,0.06) inset !important;
                    -webkit-text-fill-color: rgba(255,255,255,0.92) !important;
                    transition: background-color 5000s ease-in-out 0s;
                }

                .login-input:focus {
                    border-color: rgba(0,169,214,0.65);
                    background: rgba(255,255,255,0.10);
                    box-shadow: 0 0 0 3px rgba(0,169,214,0.12);
                }

                .login-btn {
                    background: linear-gradient(135deg, #00a9d6 0%, #007ea7 100%);
                    transition: all 0.25s ease;
                }
                .login-btn:hover {
                    background: linear-gradient(135deg, #12bde8 0%, #009ecf 100%);
                    box-shadow: 0 8px 24px rgba(0,169,214,0.38);
                    transform: translateY(-1px);
                }
                .login-btn:active { transform: translateY(0); }

                .left-panel-bg {
                    background: linear-gradient(155deg, rgba(0,55,90,0.92) 0%, rgba(0,28,50,0.97) 100%);
                }

                .deco-circle-1 {
                    position: absolute; top: -80px; left: -80px;
                    width: 260px; height: 260px; border-radius: 50%;
                    background: radial-gradient(circle, rgba(0,169,214,0.14) 0%, transparent 70%);
                }
                .deco-circle-2 {
                    position: absolute; bottom: -100px; right: -80px;
                    width: 300px; height: 300px; border-radius: 50%;
                    background: radial-gradient(circle, rgba(0,126,167,0.12) 0%, transparent 70%);
                }
                .deco-line {
                    width: 40px; height: 3px; border-radius: 99px;
                    background: linear-gradient(90deg, #00a9d6, #007ea7);
                    margin: 0 auto 16px;
                }
            `}</style>

            <div
                className="login-root relative min-h-screen flex items-center justify-center overflow-hidden"
                style={{
                    backgroundImage: 'url(/img/portada-login.png)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                {/* Capa oscura degradada */}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(0,0,0,0.75) 0%, rgba(0,10,20,0.65) 100%)' }} />

                {/* Contenedor principal único */}
                <div
                    className="relative z-10 w-full mx-4"
                    style={{
                        maxWidth: '820px',
                        backdropFilter: 'blur(24px)',
                        WebkitBackdropFilter: 'blur(24px)',
                        background: 'rgba(255,255,255,0.07)',
                        border: '1px solid rgba(255,255,255,0.12)',
                        borderRadius: '24px',
                        boxShadow: '0 40px 100px rgba(0,0,0,0.55), 0 0 0 1px rgba(255,255,255,0.04)',
                        overflow: 'hidden',
                        display: 'flex',
                        minHeight: '520px',
                    }}
                >
                    {/* ── Panel izquierdo — branding ── */}
                    <div className="left-panel-bg hidden md:flex flex-col items-center justify-center text-center p-10 relative" style={{ width: '42%', flexShrink: 0 }}>
                        <div className="deco-circle-1" />
                        <div className="deco-circle-2" />

                        <div className="relative z-10">
                            <img
                                src="/img/logo-principal.png"
                                alt="Megga Music"
                                style={{ width: '96px', marginBottom: '20px', filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.4))' }}
                            />
                            <h1 style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 700, letterSpacing: '0.5px', marginBottom: '8px' }}>
                                meggamusic
                            </h1>
                            <div className="deco-line" />
                            <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '0.82rem', lineHeight: '1.7', maxWidth: '190px' }}>
                                Tu destino para los mejores instrumentos musicales del Perú
                            </p>

                            <div
                                style={{
                                    marginTop: '32px',
                                    padding: '10px 16px',
                                    borderRadius: '12px',
                                    background: 'rgba(0,169,214,0.12)',
                                    border: '1px solid rgba(0,169,214,0.25)',
                                    fontSize: '0.72rem',
                                    color: 'rgba(255,255,255,0.45)',
                                    letterSpacing: '0.3px',
                                }}
                            >
                                <i className="fas fa-shield-alt" style={{ color: '#00a9d6', marginRight: '6px' }} />
                                Acceso seguro y protegido
                            </div>
                        </div>
                    </div>

                    {/* Divisor vertical */}
                    <div className="hidden md:block" style={{ width: '1px', background: 'rgba(255,255,255,0.08)', flexShrink: 0 }} />

                    {/* ── Panel derecho — formulario ── */}
                    <div className="flex-1 flex flex-col justify-center px-8 py-10 md:px-12">

                        {/* Logo en móvil */}
                        <div className="flex justify-center mb-7 md:hidden">
                            <img src="/img/logo-principal.png" alt="Megga Music" style={{ width: '72px' }} />
                        </div>

                        <h2 style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 700, marginBottom: '4px', lineHeight: 1.2 }}>
                            Bienvenido de vuelta
                        </h2>
                        <p style={{ color: 'rgba(255,255,255,0.42)', fontSize: '0.82rem', marginBottom: '28px' }}>
                            Ingresa tus credenciales para acceder al sistema
                        </p>

                        {/* Alerta éxito */}
                        {flash.success && (
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: '10px',
                                background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.30)',
                                borderRadius: '12px', padding: '12px 16px', marginBottom: '20px',
                                color: '#a7f3d0', fontSize: '0.82rem',
                            }}>
                                <i className="fas fa-check-circle" style={{ color: '#34d399', flexShrink: 0 }} />
                                <span>{flash.success}</span>
                            </div>
                        )}

                        {/* Alerta error */}
                        {hasError && (
                            <div style={{
                                display: 'flex', alignItems: 'flex-start', gap: '10px',
                                background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.28)',
                                borderRadius: '12px', padding: '12px 16px', marginBottom: '20px',
                                color: '#fca5a5', fontSize: '0.82rem',
                            }}>
                                <i className="fas fa-exclamation-circle" style={{ color: '#f87171', flexShrink: 0, marginTop: '2px' }} />
                                <div>
                                    {flash.error && <p dangerouslySetInnerHTML={{ __html: flash.error }} style={{ margin: 0 }} />}
                                    {flash.errors.map((e, i) => <p key={i} style={{ margin: 0 }}>{e}</p>)}
                                </div>
                            </div>
                        )}

                        <form method="POST" action="/login" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                            <input type="hidden" name="_token" value={csrfToken} />

                            {/* Campo usuario */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.68rem', fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                                    Usuario
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <i className="fas fa-user" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.28)', fontSize: '13px' }} />
                                    <input
                                        type="text"
                                        name="usuario"
                                        defaultValue={flash.oldUsuario}
                                        required
                                        placeholder="Tu nombre de usuario"
                                        className="login-input"
                                        style={{
                                            width: '100%', boxSizing: 'border-box',
                                            background: 'rgba(255,255,255,0.07)',
                                            border: '1px solid rgba(255,255,255,0.14)',
                                            borderRadius: '12px',
                                            padding: '12px 14px 12px 40px',
                                            color: 'rgba(255,255,255,0.92)',
                                            fontSize: '0.88rem',
                                            outline: 'none',
                                            transition: 'all 0.2s ease',
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Campo contraseña */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <label style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.68rem', fontWeight: 600, letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                                    Contraseña
                                </label>
                                <div style={{ position: 'relative' }}>
                                    <i className="fas fa-lock" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.28)', fontSize: '13px' }} />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        required
                                        placeholder="Tu contraseña"
                                        className="login-input"
                                        style={{
                                            width: '100%', boxSizing: 'border-box',
                                            background: 'rgba(255,255,255,0.07)',
                                            border: '1px solid rgba(255,255,255,0.14)',
                                            borderRadius: '12px',
                                            padding: '12px 44px 12px 40px',
                                            color: 'rgba(255,255,255,0.92)',
                                            fontSize: '0.88rem',
                                            outline: 'none',
                                            transition: 'all 0.2s ease',
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(p => !p)}
                                        style={{
                                            position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)',
                                            background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                                            color: 'rgba(255,255,255,0.32)', fontSize: '13px', transition: 'color 0.2s',
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.7)'}
                                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.32)'}
                                    >
                                        <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
                                    </button>
                                </div>
                            </div>

                            {/* ¿Olvidaste tu contraseña? */}
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '-8px' }}>
                                <a
                                    href="#"
                                    style={{ color: '#00a9d6', fontSize: '0.75rem', textDecoration: 'none', transition: 'color 0.2s' }}
                                    onMouseEnter={e => e.currentTarget.style.color = '#33c5f0'}
                                    onMouseLeave={e => e.currentTarget.style.color = '#00a9d6'}
                                >
                                    ¿Olvidaste tu contraseña?
                                </a>
                            </div>

                            {/* Botón iniciar sesión */}
                            <button
                                type="submit"
                                className="login-btn"
                                style={{
                                    width: '100%', padding: '13px',
                                    borderRadius: '12px', border: 'none',
                                    color: '#fff', fontWeight: 600,
                                    fontSize: '0.9rem', letterSpacing: '0.4px',
                                    cursor: 'pointer',
                                }}
                            >
                                Iniciar Sesión
                            </button>
                        </form>

                        {/* Volver al inicio */}
                        <div style={{ marginTop: '24px', textAlign: 'center' }}>
                            <a
                                href="/"
                                style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.75rem', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px', transition: 'color 0.2s' }}
                                onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.65)'}
                                onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}
                            >
                                <i className="fas fa-arrow-left" style={{ fontSize: '10px' }} />
                                Volver al inicio
                            </a>
                        </div>
                    </div>
                </div>

                {/* Footer mínimo */}
                <p style={{
                    position: 'absolute', bottom: '16px',
                    color: 'rgba(255,255,255,0.20)', fontSize: '0.7rem',
                    textAlign: 'center', width: '100%',
                }}>
                    © {new Date().getFullYear()} Megga Music — Todos los derechos reservados
                </p>
            </div>
        </>
    );
}
