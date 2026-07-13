<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $cotizacion->codigo }} - MeggaMusic</title>
    <style>
        * { box-sizing: border-box; }
        body { margin: 0; padding: 32px; font-family: Arial, sans-serif; color: #0f172a; background: #f1f5f9; }
        .sheet { max-width: 900px; margin: auto; background: #fff; border-radius: 18px; padding: 36px; box-shadow: 0 10px 35px rgba(15,23,42,.10); }
        .header { display: flex; justify-content: space-between; gap: 24px; border-bottom: 3px solid #38bdf8; padding-bottom: 22px; }
        .brand { color: #0284c7; font-size: 28px; font-weight: 800; }
        .muted { color: #64748b; font-size: 13px; }
        .title { text-align: right; }
        .title h1 { margin: 0; color: #0284c7; font-size: 26px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin: 24px 0; }
        .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; }
        .label { display: block; color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: .08em; margin-bottom: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 18px; }
        th { background: #f0f9ff; color: #0369a1; font-size: 12px; text-align: left; padding: 12px; }
        td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
        .right { text-align: right; }
        .totals { width: 330px; margin: 24px 0 0 auto; }
        .total-row { display: flex; justify-content: space-between; padding: 7px 0; color: #475569; }
        .grand { border-top: 2px solid #38bdf8; margin-top: 5px; padding-top: 12px; color: #0284c7; font-size: 20px; font-weight: 800; }
        .note { margin-top: 24px; padding: 16px; border-left: 4px solid #38bdf8; background: #f0f9ff; color: #334155; font-size: 13px; }
        .actions { text-align: center; margin: 24px 0 0; }
        .actions button { border: 0; border-radius: 10px; padding: 10px 18px; background: #0284c7; color: white; font-weight: 700; cursor: pointer; }
        @media print { body { background: #fff; padding: 0; } .sheet { box-shadow: none; max-width: none; } .actions { display: none; } }
        @media (max-width: 650px) { body { padding: 10px; } .sheet { padding: 20px; } .grid { grid-template-columns: 1fr; } .header { flex-direction: column; } .title { text-align: left; } }
    </style>
</head>
<body>
    <main class="sheet">
        <header class="header">
            <div>
                <div class="brand">MeggaMusic</div>
                <div class="muted">Instrumentos musicales y audio profesional</div>
            </div>
            <div class="title">
                <h1>COTIZACIÓN</h1>
                <strong>{{ $cotizacion->codigo }}</strong>
                <div class="muted">Estado: {{ $cotizacion->estado }}</div>
            </div>
        </header>

        <section class="grid">
            <div class="card">
                <span class="label">Cliente</span>
                <strong>{{ $cotizacion->Cliente }}</strong><br>
                <span class="muted">DNI: {{ $cotizacion->NumeroDocumento }}</span><br>
                <span class="muted">{{ $cotizacion->Telefono }} | {{ $cotizacion->Email }}</span>
            </div>
            <div class="card">
                <span class="label">Datos de cotización</span>
                <strong>Fecha:</strong> {{ \Carbon\Carbon::parse($cotizacion->fecha)->format('d/m/Y') }}<br>
                <strong>Vencimiento:</strong> {{ \Carbon\Carbon::parse($cotizacion->fecha_vencimiento)->format('d/m/Y') }}<br>
                <strong>Asesor:</strong> {{ $cotizacion->Vendedor ?: $cotizacion->Usuario }}
            </div>
        </section>

        <table>
            <thead><tr><th>Producto</th><th class="right">Cantidad</th><th class="right">P. Unitario</th><th class="right">Desc.</th><th class="right">Subtotal</th></tr></thead>
            <tbody>
                @foreach($items as $item)
                    <tr>
                        <td><strong>{{ $item->Nombre }}</strong><br><span class="muted">{{ $item->Marca }}</span></td>
                        <td class="right">{{ $item->Cantidad }}</td>
                        <td class="right">S/ {{ number_format($item->PrecioUnitario, 2) }}</td>
                        <td class="right">{{ number_format($item->DescuentoPct, 2) }}%</td>
                        <td class="right"><strong>S/ {{ number_format($item->Subtotal, 2) }}</strong></td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <section class="totals">
            <div class="total-row"><span>Base imponible</span><strong>S/ {{ number_format($cotizacion->subtotal, 2) }}</strong></div>
            <div class="total-row"><span>IGV incluido (18%)</span><strong>S/ {{ number_format($cotizacion->igv, 2) }}</strong></div>
            <div class="total-row grand"><span>Total</span><span>S/ {{ number_format($cotizacion->total, 2) }}</span></div>
        </section>

        @if($cotizacion->observacion)
            <div class="note"><strong>Observación:</strong> {{ $cotizacion->observacion }}</div>
        @endif

        
    </main>
</body>
</html>
