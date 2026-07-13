<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Ticket {{ $venta->Serie }}-{{ $venta->Numero }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'Courier New', monospace;
            background: white;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: flex-start;
            min-height: 100vh;
        }

        .ticket {
            width: 80mm;
            padding: 10mm;
            box-shadow: 0 0 0 0 transparent;
            margin: 8mm 0;
        }

        .header {
            text-align: center;
            border-bottom: 2px dashed #333;
            padding-bottom: 8mm;
            margin-bottom: 8mm;
        }

        .header h1 {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 2mm;
            letter-spacing: 1px;
        }

        .header p {
            font-size: 10px;
            margin: 1mm 0;
            color: #333;
        }

        .header .divider {
            height: 1px;
            background: #333;
            margin: 4mm 0;
        }

        .receipt-info {
            font-size: 10px;
            margin-bottom: 8mm;
            border-bottom: 1px dashed #333;
            padding-bottom: 8mm;
        }

        .receipt-info .row {
            display: flex;
            justify-content: space-between;
            margin: 1.5mm 0;
            word-break: break-word;
        }

        .receipt-info .label {
            font-weight: bold;
            min-width: 45%;
        }

        .receipt-info .value {
            text-align: right;
            flex: 1;
        }

        .items {
            font-size: 9px;
            margin-bottom: 8mm;
            border-bottom: 1px dashed #333;
            padding-bottom: 8mm;
        }

        .item-header {
            display: flex;
            justify-content: space-between;
            font-weight: bold;
            margin-bottom: 2mm;
            padding-bottom: 1mm;
            border-bottom: 1px solid #333;
            font-size: 8px;
        }

        .item-row {
            display: grid;
            grid-template-columns: 1fr auto auto;
            gap: 3mm;
            margin: 2mm 0;
            align-items: start;
        }

        .item-desc {
            word-break: break-word;
        }

        .item-qty {
            text-align: center;
            width: 12mm;
        }

        .item-price {
            text-align: right;
            width: 16mm;
            font-weight: bold;
        }

        .totales {
            font-size: 10px;
            margin-bottom: 8mm;
            padding-bottom: 8mm;
            border-bottom: 2px solid #333;
        }

        .total-row {
            display: flex;
            justify-content: space-between;
            margin: 2mm 0;
        }

        .total-row.grand {
            font-weight: bold;
            font-size: 12px;
            border-top: 2px solid #333;
            padding-top: 2mm;
            margin-top: 2mm;
        }

        .footer {
            text-align: center;
            font-size: 9px;
            color: #333;
            margin-top: 6mm;
        }

        .footer p {
            margin: 1mm 0;
        }

        .status-badge {
            display: inline-block;
            padding: 1mm 3mm;
            margin-top: 2mm;
            font-weight: bold;
            font-size: 9px;
            border: 1px solid #333;
        }

        .status-pending {
            background: #fff9e6;
        }

        .status-accepted {
            background: #e6ffe6;
        }

        @media print {
            body {
                background: white;
                margin: 0;
                padding: 0;
                display: block;
            }
            .no-print {
                display: none !important;
            }
            .ticket {
                width: 80mm;
                margin: 0 auto;
            }
        }

        .print-button {
            display: block;
            margin: 10mm auto;
            padding: 6mm 15mm;
            background: #333;
            color: white;
            border: none;
            border-radius: 3mm;
            font-size: 12px;
            cursor: pointer;
            font-weight: bold;
        }

        .print-button:hover {
            background: #555;
        }
    </style>
</head>
<body>
    <div class="no-print" style="text-align: center; margin-bottom: 10mm;">
        <button class="print-button" onclick="window.print()">🖨️ Imprimir Ticket</button>
    </div>

    <div class="ticket">
        <div class="header">
            <h1>COMENARES</h1>
            <p>🎵 Tienda de Instrumentos Musicales 🎵</p>
            <div class="divider"></div>
            <p>RUC: 20123456789</p>
            <p>Jr. Ejemplo 123, Lima, Perú</p>
            <p>Tel: +51 (01) 2345-6789</p>
        </div>

        <div class="receipt-info">
            <div class="row">
                <span class="label">Comprobante:</span>
                <span class="value">{{ $venta->TipoComprobanteNombre }}</span>
            </div>
            <div class="row">
                <span class="label">Serie - Número:</span>
                <span class="value">{{ $venta->Serie }}-{{ $venta->Numero }}</span>
            </div>
            <div class="row">
                <span class="label">Fecha:</span>
                <span class="value">{{ $venta->Fecha ? \Carbon\Carbon::parse($venta->Fecha)->format('d/m/Y H:i') : 'N/D' }}</span>
            </div>
            @if($venta->Cliente)
            <div class="row">
                <span class="label">Cliente:</span>
                <span class="value">{{ substr($venta->Cliente, 0, 25) }}</span>
            </div>
            @endif
            <div class="row">
                <span class="label">Vendedor:</span>
                <span class="value">{{ $venta->Vendedor ?: ($venta->UsuarioVendedor ?? 'N/D') }}</span>
            </div>
        </div>

        <div class="items">
            <div class="item-header">
                <span>Descripción</span>
                <span>Cant.</span>
                <span>Monto</span>
            </div>
            @foreach($items as $item)
                <div class="item-row">
                    <div class="item-desc"><strong>{{ substr($item->Producto, 0, 28) }}</strong></div>
                    <div class="item-qty">{{ $item->Cantidad }}</div>
                    <div class="item-price">S/ {{ number_format($item->SubtotalCalculado ?? $item->Subtotal ?? ($item->PrecioUnitario * $item->Cantidad), 2) }}</div>
                </div>
                <div style="font-size: 8px; color: #666; margin-bottom: 2mm;">
                    P.U.: S/ {{ number_format($item->PrecioUnitario, 2) }}
                </div>
            @endforeach
        </div>

        <div class="totales">
            <div class="total-row">
                <span>Subtotal:</span>
                <span>S/ {{ number_format($venta->Subtotal, 2) }}</span>
            </div>
            <div class="total-row">
                <span>IGV (18%):</span>
                <span>S/ {{ number_format($venta->Igv, 2) }}</span>
            </div>
            <div class="total-row grand">
                <span>⬛ TOTAL ⬛</span>
                <span>S/ {{ number_format($venta->MontoTotal, 2) }}</span>
            </div>
        </div>

        <div class="footer">
            <p><strong>Método de Pago:</strong> {{ $venta->MetodoPago }}</p>
            @if($venta->NumeroOperacion)
                <p><strong>N.° operación:</strong> {{ $venta->NumeroOperacion }}</p>
            @endif
            
            <div class="status-badge {{ $venta->EstadoSunat === 'Aceptado' ? 'status-accepted' : 'status-pending' }}">
                SUNAT: {{ $venta->EstadoSunat }}
            </div>

            <p style="margin-top: 4mm; font-size: 8px; color: #999;">
                Comprobante de Venta Electrónico
            </p>
            <p style="margin: 2mm 0; font-weight: bold;">¡Gracias por su compra!</p>
            <p style="font-size: 8px;">{{ now()->format('d/m/Y H:i:s') }}</p>
        </div>
    </div>
</body>
</html>
