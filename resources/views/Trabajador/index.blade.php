@extends('layouts.admin')

@section('title', 'Trabajadores – Comenares')

@push('styles')
    <link rel="stylesheet" href="{{ asset('css/trabajadores.css') }}">
@endpush

@section('content')
<header class="topbar">
    <button class="sidebar-toggle" onclick="toggleSidebar()"><i class="bi bi-list"></i></button>
    <div class="welcome-text">
        <i class="bi bi-person-badge user-icon"></i>
        <h2>Trabajadores</h2>
    </div>
    <div class="user">
        @if(session('nombre_completo'))
            <span><strong>{{ session('nombre_completo') }}</strong> ({{ session('roles') }})</span>
        @endif
        <div class="reloj" id="reloj"></div>
    </div>
</header>

<main class="main">
    <div class="trabajadores-header">
        <div class="buscar">
            <i class="bi bi-search"></i>
            <input type="text" id="searchInput" placeholder="Buscar trabajador" value="{{ $search }}">
        </div>
        <button type="button" class="btn-nuevo" id="btnAbrirModal">
            <i class="bi bi-plus-circle"></i> Nuevo Trabajador
        </button>
    </div>

    <div class="tabla-wrapper">
        <table class="tabla-trabajadores">
            <thead>
                <tr>
                    <th>Nombre Completo</th>
                    <th>Cargo</th>
                    <th>Fecha Inicio</th>
                    <th>Salario</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                @forelse($trabajadores as $t)
                    <tr>
                        <td>{{ $t->Nombre }} {{ $t->Apellido }}</td>
                        <td>{{ $t->NombreCargo ?? 'Sin Cargo' }}</td>
                        <td>{{ $t->FechaInicio ?? 'N/A' }}</td>
                        <td>S/ {{ number_format($t->Salario ?? 0, 2) }}</td>
                        <td>
                            <span class="estado-badge {{ is_null($t->DeletedAt) ? 'activo' : 'inactivo' }}">
                                {{ is_null($t->DeletedAt) ? 'Activo' : 'Inactivo' }}
                            </span>
                        </td>
                        <td class="acciones">
                            @if(is_null($t->DeletedAt))
                                <button class="btn-accion btn-editar"
                                    data-id="{{ $t->TrabajadorId }}"
                                    data-nombre="{{ $t->Nombre }}"
                                    data-apellido="{{ $t->Apellido }}"
                                    data-telefono="{{ $t->Telefono }}"
                                    data-cargo="{{ $t->CargoId }}"
                                    data-fecha="{{ $t->FechaInicio }}"
                                    data-salario="{{ $t->Salario }}"
                                    title="Editar">
                                    <i class="bi bi-pencil-square"></i>
                                </button>
                                <button class="btn-accion btn-borrar" data-id="{{ $t->TrabajadorId }}" title="Desactivar">
                                    <i class="bi bi-slash-circle"></i>
                                </button>
                            @else
                                <button class="btn-accion btn-activar" data-id="{{ $t->TrabajadorId }}" title="Activar">
                                    <i class="bi bi-check-circle"></i> Activar
                                </button>
                            @endif
                        </td>
                    </tr>
                @empty
                    <tr><td colspan="6" style="text-align:center;padding:2rem;color:#888">No hay trabajadores registrados</td></tr>
                @endforelse
            </tbody>
        </table>
    </div>
</main>

{{-- Modal --}}
<div class="modal" id="modalNuevoTrabajador" style="display:none">
    <div class="modal-content">
        <div class="modal-header">
            <h5 id="modalTitle">Nuevo Trabajador</h5>
            <button type="button" class="close" id="btnCerrarModal">&times;</button>
        </div>
        <div class="modal-body">
            <form id="formTrabajador">
                @csrf
                <div class="form-row">
                    <div class="col">
                        <label class="form-label">DNI *</label>
                        <input type="text" class="form-control" id="numeroDocumento" name="numeroDocumento"
                               maxlength="8" pattern="[0-9]{8}" required placeholder="8 dígitos">
                        <small id="dniError" class="form-text"></small>
                    </div>
                    <div class="col">
                        <label class="form-label">Nombre *</label>
                        <input type="text" class="form-control" id="nombre" name="nombre" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="col">
                        <label class="form-label">Apellido *</label>
                        <input type="text" class="form-control" id="apellido" name="apellido" required>
                    </div>
                    <div class="col">
                        <label class="form-label">Teléfono *</label>
                        <input type="text" class="form-control" id="telefono" name="telefono"
                               maxlength="9" pattern="[0-9]{9}" required placeholder="9 dígitos">
                    </div>
                </div>
                <div class="form-row">
                    <div class="col">
                        <label class="form-label">Cargo *</label>
                        <select class="form-control" id="cargoId" name="cargoId" required>
                            <option value="">-- Seleccione --</option>
                            @foreach($cargos as $cargo)
                                <option value="{{ $cargo->CargoId }}">{{ $cargo->Nombre }}</option>
                            @endforeach
                        </select>
                    </div>
                    <div class="col">
                        <label class="form-label">Fecha Inicio *</label>
                        <input type="date" class="form-control" id="fechaInicio" name="fechaInicio"
                               value="{{ date('Y-m-d') }}" required>
                    </div>
                </div>
                <div class="form-row">
                    <div class="col">
                        <label class="form-label">Salario (S/) *</label>
                        <input type="number" class="form-control" id="salario" name="salario"
                               step="0.01" min="0" required>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="submit" class="btn-guardar" id="btnGuardar">
                        <i class="bi bi-check-circle"></i> Guardar Trabajador
                    </button>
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
    const inputDni      = document.getElementById('numeroDocumento');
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

        fetch(`/api/check-dni?dni=${dni}&tipo=trabajador`)
            .then(r => r.json())
            .then(check => {
                if (check.duplicado) {
                    setDniError(`⚠ DNI duplicado — ${check.nombre} ya está registrado.`);
                    return;
                }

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

// Modal abrir/cerrar
const modal = document.getElementById('modalNuevoTrabajador');
const form  = document.getElementById('formTrabajador');

document.getElementById('btnAbrirModal').onclick = () => {
    editId = null;
    document.getElementById('modalTitle').textContent = 'Nuevo Trabajador';
    document.getElementById('btnGuardar').innerHTML   = '<i class="bi bi-check-circle"></i> Guardar Trabajador';
    document.getElementById('numeroDocumento').disabled = false;
    form.reset();
    document.getElementById('fechaInicio').value = new Date().toISOString().split('T')[0];
    modal.style.display = 'flex';
};
document.getElementById('btnCerrarModal').onclick = () => modal.style.display = 'none';

// Editar
document.querySelectorAll('.btn-editar').forEach(btn => {
    btn.onclick = () => {
        editId = btn.dataset.id;
        document.getElementById('modalTitle').textContent       = 'Editar Trabajador';
        document.getElementById('btnGuardar').innerHTML         = '<i class="bi bi-save"></i> Guardar Cambios';
        document.getElementById('numeroDocumento').disabled     = true;
        document.getElementById('nombre').value                 = btn.dataset.nombre;
        document.getElementById('apellido').value               = btn.dataset.apellido;
        document.getElementById('telefono').value               = btn.dataset.telefono;
        document.getElementById('cargoId').value                = btn.dataset.cargo;
        document.getElementById('fechaInicio').value            = btn.dataset.fecha;
        document.getElementById('salario').value                = btn.dataset.salario;
        modal.style.display = 'flex';
    };
});

// Submit
form.onsubmit = async e => {
    e.preventDefault();
    const data   = Object.fromEntries(new FormData(form));
    const url    = editId ? `/admin/trabajadores/${editId}` : '{{ route("trabajadores.store") }}';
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

// Desactivar
document.querySelectorAll('.btn-borrar').forEach(btn => {
    btn.onclick = () => {
        Swal.fire({ title: '¿Desactivar trabajador?', icon: 'warning', showCancelButton: true,
            confirmButtonColor: '#d33', confirmButtonText: 'Sí, desactivar', cancelButtonText: 'Cancelar' })
        .then(r => {
            if (!r.isConfirmed) return;
            fetch(`/admin/trabajadores/${btn.dataset.id}`, { method: 'DELETE', headers })
            .then(r => r.json()).then(d => { if (d.success) location.reload(); });
        });
    };
});

// Activar
document.querySelectorAll('.btn-activar').forEach(btn => {
    btn.onclick = () => {
        Swal.fire({ title: '¿Activar trabajador?', icon: 'question', showCancelButton: true,
            confirmButtonColor: '#28a745', confirmButtonText: 'Sí, activar', cancelButtonText: 'Cancelar' })
        .then(r => {
            if (!r.isConfirmed) return;
            fetch(`/admin/trabajadores/${btn.dataset.id}/restore`, { method: 'PATCH', headers })
            .then(r => r.json()).then(d => { if (d.success) location.reload(); });
        });
    };
});

// Búsqueda en tiempo real
document.getElementById('searchInput').addEventListener('input', function () {
    const q = this.value.toLowerCase();
    document.querySelectorAll('.tabla-trabajadores tbody tr').forEach(row => {
        row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
});

// Solo números en teléfono
document.getElementById('telefono').addEventListener('input', e => {
    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 9);
});
</script>
@endpush
