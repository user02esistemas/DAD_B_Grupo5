<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Boleta {{ $pedido->CodigoPedido }}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #1a1a1a; padding: 16mm; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #051B34; padding-bottom: 8mm; margin-bottom: 8mm; }
        .brand h1 { font-size: 20px; color: #051B34; letter-spacing: 1px; }
        .brand p { font-size: 10px; color: #666; margin-top: 2mm; }
        .doc-info { text-align: right; }
        .doc-info h2 { font-size: 15px; color: #009FE3; }
        .doc-info p { font-size: 10px; color: #555; margin-top: 1mm; }
        .section-title { font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; color: #888; margin-bottom: 2mm; }
        .datos { display: flex; justify-content: space-between; margin-bottom: 8mm; }
        .datos div { font-size: 11px; line-height: 5mm; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 8mm; }
        thead th { background: #f3f7fa; font-size: 10px; text-transform: uppercase; color: #555; padding: 3mm; text-align: left; border-bottom: 1px solid #ddd; }
        tbody td { font-size: 11px; padding: 3mm; border-bottom: 1px solid #eee; }
        .num { text-align: right; }
        .totales { width: 60mm; margin-left: auto; }
        .totales div { display: flex; justify-content: space-between; font-size: 11px; padding: 1.5mm 0; }
        .totales .total { font-size: 14px; font-weight: bold; color: #051B34; border-top: 2px solid #051B34; margin-top: 2mm; padding-top: 3mm; }
        .footer { margin-top: 15mm; text-align: center; font-size: 10px; color: #999; }
    </style>
</head>
<body>
    <div class="header">
        <div class="brand">
            <h1>MEGGAMUSIC</h1>
            <p>Instrumentos musicales y accesorios<br>WhatsApp / Web: meggamusic.dpdns.org</p>
        </div>
        <div class="doc-info">
            <h2>Boleta de venta</h2>
            <p><strong>{{ $pedido->CodigoPedido }}</strong></p>
            <p>{{ \Carbon\Carbon::parse($pedido->Fecha)->format('d/m/Y H:i') }}</p>
        </div>
    </div>

    <div class="datos">
        <div>
            <p class="section-title">Cliente</p>
            <div><strong>{{ $pedido->NombreCliente }}</strong></div>
            <div>{{ $pedido->EmailCliente }}</div>
            <div>{{ $pedido->TelefonoCliente }}</div>
        </div>
        <div>
            <p class="section-title">Entrega</p>
            <div>{{ $pedido->TipoEntrega }}</div>
            @if($pedido->DireccionEnvio)
                <div>{{ $pedido->DireccionEnvio }}</div>
            @endif
            <div>Pago: {{ $pedido->MetodoPago }}</div>
            <div>Estado: {{ $pedido->Estado }}</div>
        </div>
    </div>

    <table>
        <thead>
            <tr>
                <th>Producto</th>
                <th class="num">Cantidad</th>
                <th class="num">Precio unit.</th>
                <th class="num">Subtotal</th>
            </tr>
        </thead>
        <tbody>
            @foreach($detalles as $item)
                <tr>
                    <td>{{ $item->ProductoNombre }}</td>
                    <td class="num">{{ $item->Cantidad }}</td>
                    <td class="num">S/ {{ number_format($item->PrecioUnitario, 2) }}</td>
                    <td class="num">S/ {{ number_format($item->Cantidad * $item->PrecioUnitario, 2) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="totales">
        <div><span>Subtotal</span><span>S/ {{ number_format($pedido->Subtotal, 2) }}</span></div>
        <div><span>Envio</span><span>S/ {{ number_format($pedido->CostoEnvio, 2) }}</span></div>
        <div class="total"><span>Total</span><span>S/ {{ number_format($pedido->MontoTotal, 2) }}</span></div>
    </div>

    <div class="footer">
        Gracias por tu compra en MeggaMusic. Este documento es un comprobante informativo de tu pedido web.
    </div>
</body>
</html>
