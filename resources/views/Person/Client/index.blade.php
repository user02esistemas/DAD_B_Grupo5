@extends('layouts.admin')

@section('title', 'Clientes – Comenares')

@push('styles')
    <link rel="stylesheet" href="{{ asset('css/clientes_new.css') }}">
    <link rel="stylesheet" href="{{ asset('css/cliente_modal.css') }}">
    <link rel="stylesheet" href="{{ asset('css/dashboard.css') }}">
@endpush

@section('content')
<header class="topbar">
    <button class="sidebar-toggle" onclick="toggleSidebar()"><i class="bi bi-list"></i></button>
    <div class="welcome-text">
        <i class="bi bi-person-circle user-icon"></i>
        <h2>Clientes</h2>
    </div>
    <div class="user">
            <div class="notificacion-container">
                <div class="notificacion-bell" onclick="toggleNotificaciones()">
                    <i class="bi bi-bell"></i>
                    <span class="notificacion-badge" id="notifBadge" style="display:none;">0</span>
                </div>
                <div class="notificacion-dropdown" id="notifDropdown">
                    <div class="notificacion-header">
                        <i class="bi bi-bell-fill"></i> Notificaciones
                    </div>
                    <div class="notificacion-body" id="notifBody">
                        <p class="notificacion-empty">Cargando...</p>
                    </div>
                </div>
            </div>

            @if(session('nombre_completo'))
                <span><strong>{{ session('nombre_completo') }}</strong> ({{ session('roles') }})</span>
            @else
                <strong>Invitado</strong>
            @endif
        </div>

        <div class="reloj" id="reloj"></div>
</header>

<main class="main">
    <div class="clientes-header">
        <div class="buscar">
            <i class="bi bi-search"></i>
            <input type="text" id="searchInput" placeholder="Buscar cliente" value="{{ $search }}">
        </div>
        <button type="button" class="btn-agregar" id="btnAbrirModal">
            <i class="bi bi-plus-lg"></i> Agregar cliente
        </button>
    </div>

    <table class="tabla-clientes">
        <thead>
            <tr>
                <th>Nombre</th>
                <th>Documento</th>
                <th>Correo electrónico</th>
                <th>Teléfono</th>
                <th>Estado</th>
                <th>Acciones</th>
            </tr>
        </thead>
        <tbody>
            @forelse($clientes as $c)
                <tr>
                    <td>{{ $c->Nombre }} {{ $c->Apellido }}</td>
                    <td>DNI {{ $c->NumeroDocumento }}</td>
                    <td>{{ $c->Email }}</td>
                    <td>{{ $c->Telefono }}</td>
                    <td>
                        <span class="estado {{ $c->Estado === 'Activo' ? 'activo' : 'inactivo' }}">
                            {{ $c->Estado }}
                        </span>
                    </td>
                    <td class="acciones">
                        @if($c->Estado === 'Activo')
                            <button class="btn-accion btn-editar"
                                data-id="{{ $c->ClienteId }}"
                                data-nombre="{{ $c->Nombre }}"
                                data-apellido="{{ $c->Apellido }}"
                                data-email="{{ $c->Email }}"
                                data-telefono="{{ $c->Telefono }}"
                                data-direccion="{{ $c->Direccion }}"
                                data-documento="{{ $c->NumeroDocumento }}"
                                data-nacimiento="{{ $c->FechaNacimiento }}"
                                title="Editar">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            <button class="btn-accion btn-inactivar" data-id="{{ $c->ClienteId }}" title="Inactivar">
                                <i class="bi bi-lock-fill"></i>
                            </button>
                        @else
                            <button class="btn-accion btn-activar" data-id="{{ $c->ClienteId }}" title="Activar">
                                <i class="bi bi-unlock-fill"></i>
                            </button>
                        @endif
                    </td>
                </tr>
            @empty
                <tr><td colspan="6" style="text-align:center;padding:2rem;color:#888">No hay clientes registrados</td></tr>
            @endforelse
        </tbody>
    </table>

    <div class="paginacion">
        <div class="paginacion-info">Página {{ $page }} de {{ $totalPages }}</div>
        <div class="paginacion-controles">
            @if($page > 1)
                <a href="{{ route('clientes.index', ['page' => $page - 1, 'search' => $search]) }}" class="btn-pagina prev">
                    <i class="bi bi-chevron-left"></i> Anterior
                </a>
            @endif
            @if($page < $totalPages)
                <a href="{{ route('clientes.index', ['page' => $page + 1, 'search' => $search]) }}" class="btn-pagina next">
                    Siguiente <i class="bi bi-chevron-right"></i>
                </a>
            @endif
        </div>
    </div>
</main>

{{-- Modal --}}
<div id="modalCliente" class="modal" style="display:none">
    <div class="modal-contenido">
        <div class="modal-header">
            <h2 id="modalClienteTitulo">Registrar nuevo cliente</h2>
            <span class="cerrar" id="btnCerrarModal">&times;</span>
        </div>
        <div class="modal-body">
            <form id="formCliente" class="form-client">
                @csrf
                <div class="form-grid">
                    <div class="form-row">
                        <div>
                            <label>Tipo de Documento:</label>
                            <select name="tipo_documento" id="tipo_documento" required>
                                <option value="DNI">DNI</option>
                            </select>
                        </div>
                        <div>
                            <label>Número de Documento:</label>
                            <input type="text" name="numero_documento" id="numero_documento" pattern="[0-9]{8}" maxlength="8" required>
                            <small id="dniError" style="font-size:0.78rem;margin-top:4px;display:block;min-height:16px;"></small>
                        </div>
                    </div>
                    <div class="form-row">
                        <div>
                            <label>Nombre:</label>
                            <input type="text" name="nombre" id="nombre" required>
                        </div>
                        <div>
                            <label>Apellido:</label>
                            <input type="text" name="apellido" id="apellido" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div>
                            <label>Correo electrónico:</label>
                            <input type="email" name="email" id="email" required>
                        </div>
                        <div>
                            <label>Teléfono:</label>
                            <input type="text" name="telefono" id="telefono" maxlength="9" required>
                        </div>
                    </div>
                    <div class="form-row">
                        <div>
                            <label>Dirección:</label>
                            <input type="text" name="direccion" id="direccion" required>
                        </div>
                        <div>
                            <label>Fecha de nacimiento:</label>
                            <input type="date" name="fecha_nacimiento" id="fecha_nacimiento" required>
                        </div>
                    </div>
                </div>
                <div class="form-buttons">
                    <button type="submit" class="btn-guardar" id="btnGuardar">Guardar</button>
                    <button type="button" class="btn-cancelar" id="btnCancelarModal">Cancelar</button>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<script>
const CSRF    = document.querySelector('meta[name="csrf-token"]').getAttribute('content');
const headers = { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': CSRF };
let   editId  = null;

// Reloj
(function tick() {
    const el = document.getElementById('reloj');
    if (el) {
        const now = new Date();
        el.textContent = now.toLocaleTimeString('es-PE');
        el.dataset.date = now.toLocaleDateString('es-PE', { weekday:'short', day:'2-digit', month:'short' });
    }
    setTimeout(tick, 1000);
})();

// ── Auto-fill + check duplicado DNI ────────────────────────────
(function () {
    const inputDni      = document.getElementById('numero_documento');
    const inputNombre   = document.getElementById('nombre');
    const inputApellido = document.getElementById('apellido');
    const dniError      = document.getElementById('dniError');

    function setDniError(msg) {
        inputDni.style.borderColor = '#ef4444';
        dniError.style.color = '#ef4444';
        dniError.style.fontWeight = '600';
        dniError.textContent = msg;
        inputNombre.value = '';
        inputApellido.value = '';
    }

    function clearDniError() {
        inputDni.style.borderColor = '';
        dniError.textContent = '';
    }

    function setDniOk(msg) {
        inputDni.style.borderColor = '#22c55e';
        dniError.style.color = '#16a34a';
        dniError.style.fontWeight = '500';
        dniError.textContent = msg;
    }

    inputDni.addEventListener('input', function () {
        const dni = this.value.replace(/\D/g, '').slice(0, 8);
        this.value = dni;
        clearDniError();

        if (dni.length < 8) {
            inputNombre.value = '';
            inputApellido.value = '';
            return;
        }

        // 1. Verificar duplicado en BD
        fetch(`/api/check-dni?dni=${dni}`)
            .then(r => r.json())
            .then(check => {
                if (check.duplicado) {
                    setDniError(`⚠ DNI duplicado — ${check.nombre} ya está registrado.`);
                    return;
                }

                // 2. Si no es duplicado, buscar datos en APISPERU
                inputNombre.placeholder   = 'Buscando...';
                inputApellido.placeholder = 'Buscando...';

                fetch(`/api/consulta-dni?dni=${dni}`)
                    .then(r => r.json())
                    .then(data => {
                        if (data && data.nombres) {
                            inputNombre.value   = data.nombres;
                            inputApellido.value = [data.apellidoPaterno, data.apellidoMaterno].filter(Boolean).join(' ');
                            inputNombre.placeholder   = 'Nombre';
                            inputApellido.placeholder = 'Apellido';
                            setDniOk('✓ DNI verificado');
                        } else {
                            inputNombre.placeholder   = 'Ingrese manualmente';
                            inputApellido.placeholder = 'Ingrese manualmente';
                            clearDniError();
                        }
                    })
                    .catch(() => {
                        inputNombre.placeholder   = 'Ingrese manualmente';
                        inputApellido.placeholder = 'Ingrese manualmente';
                    });
            })
            .catch(() => clearDniError());
    });
})();

// Modal
const modal = document.getElementById('modalCliente');
const form  = document.getElementById('formCliente');

document.getElementById('btnAbrirModal').onclick = () => {
    editId = null;
    document.getElementById('modalClienteTitulo').textContent = 'Registrar nuevo cliente';
    form.reset();
    modal.style.display = 'flex';
};
document.getElementById('btnCerrarModal').onclick  = () => modal.style.display = 'none';
document.getElementById('btnCancelarModal').onclick = () => modal.style.display = 'none';

// Editar
document.querySelectorAll('.btn-editar').forEach(btn => {
    btn.onclick = () => {
        editId = btn.dataset.id;
        document.getElementById('modalClienteTitulo').textContent = 'Editar cliente';
        document.getElementById('nombre').value           = btn.dataset.nombre;
        document.getElementById('apellido').value         = btn.dataset.apellido;
        document.getElementById('email').value            = btn.dataset.email;
        document.getElementById('telefono').value         = btn.dataset.telefono;
        document.getElementById('direccion').value        = btn.dataset.direccion;
        document.getElementById('numero_documento').value = btn.dataset.documento;
        document.getElementById('fecha_nacimiento').value = btn.dataset.nacimiento;
        modal.style.display = 'flex';
    };
});

// Submit (crear o editar)
form.onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const url  = editId ? `/admin/clientes/${editId}` : '{{ route("clientes.store") }}';
    const method = editId ? 'PUT' : 'POST';

    try {
        const res  = await fetch(url, { method, headers, body: JSON.stringify(data) });
        const json = await res.json();
        if (json.success) {
            modal.style.display = 'none';
            Swal.fire({ icon: 'success', title: '¡Éxito!', text: json.message, timer: 1800, showConfirmButton: false, toast: true, position: 'top-end' })
            .then(() => location.reload());
        } else {
            Swal.fire({ icon: 'error', title: 'Error', text: json.message || 'Ocurrió un error' });
        }
    } catch { Swal.fire({ icon: 'error', title: 'Error de conexión' }); }
};

// Inactivar / Activar
function toggleEstado(id, accion) {
    const cfg = accion === 'inactivar'
        ? { title: '¿Inactivar cliente?', icon: 'warning', confirmButtonColor: '#d33', confirmButtonText: 'Sí, inactivar' }
        : { title: '¿Activar cliente?', icon: 'question', confirmButtonColor: '#28a745', confirmButtonText: 'Sí, activar' };

    Swal.fire({ ...cfg, showCancelButton: true, cancelButtonText: 'Cancelar' }).then(r => {
        if (!r.isConfirmed) return;
        fetch(`/admin/clientes/${id}/estado`, { method: 'PATCH', headers })
        .then(r => r.json()).then(d => {
            if (d.success) location.reload();
            else Swal.fire({ icon: 'error', title: 'Error al cambiar estado' });
        });
    });
}

document.querySelectorAll('.btn-inactivar').forEach(btn => btn.onclick = () => toggleEstado(btn.dataset.id, 'inactivar'));
document.querySelectorAll('.btn-activar').forEach(btn => btn.onclick   = () => toggleEstado(btn.dataset.id, 'activar'));

// Búsqueda en tiempo real
document.getElementById('searchInput').addEventListener('input', function () {
    const q = this.value.toLowerCase();
    document.querySelectorAll('.tabla-clientes tbody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
});
</script>
@endpush
