<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $venta->TipoComprobanteNombre }} {{ $venta->Serie }}-{{ $venta->Numero }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        html, body {
            height: 100%;
            background: #f5f5f5;
        }
        
        body {
            font-family: 'Segoe UI', 'Arial', sans-serif;
            padding: 20px;
        }

        .document {
            width: 210mm;
            height: 297mm;
            background: white;
            margin: 0 auto 20px;
            padding: 20mm;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
            position: relative;
        }

        .header {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 30mm;
            margin-bottom: 20mm;
            border-bottom: 2px solid #333;
            padding-bottom: 15mm;
        }

        .company-info h1 {
            font-size: 28px;
            font-weight: bold;
            color: #1a1a1a;
            margin-bottom: 5mm;
            letter-spacing: 1px;
        }

        .company-info p {
            font-size: 11px;
            line-height: 5mm;
            color: #555;
        }

        .document-type {
            text-align: right;
        }

        .document-type .type-name {
            font-size: 18px;
            font-weight: bold;
            color: #d32f2f;
            text-transform: uppercase;
            margin-bottom: 5mm;
        }

        .document-type .serie-numero {
            font-size: 24px;
            font-weight: bold;
            color: #333;
            font-family: 'Courier New', monospace;
            letter-spacing: 2px;
        }

        .serie-numero-detail {
            font-size: 10px;
            color: #888;
            margin-top: 2mm;
        }

        .client-info {
            margin-bottom: 15mm;
            padding: 8mm;
            background: #f9f9f9;
            border-left: 4px solid #2196F3;
        }

        .client-info .label {
            font-size: 10px;
            font-weight: bold;
            color: #555;
            text-transform: uppercase;
            margin-bottom: 2mm;
        }

        .client-info .value {
            font-size: 12px;
            color: #333;
            margin-bottom: 4mm;
        }

        .metadata {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15mm;
            margin-bottom: 15mm;
            font-size: 11px;
        }

        .metadata-item .label {
            font-weight: bold;
            color: #555;
            margin-bottom: 1mm;
        }

        .metadata-item .value {
            color: #333;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15mm;
            font-size: 11px;
        }

        thead {
            background: #f0f0f0;
            border-top: 2px solid #333;
            border-bottom: 2px solid #333;
        }

        th {
            padding: 5mm;
            text-align: left;
            font-weight: bold;
            color: #333;
        }

        td {
            padding: 4mm 5mm;
            border-bottom: 1px solid #e0e0e0;
        }

        .item-desc {
            font-weight: 500;
        }

        .text-right {
            text-align: right;
        }

        .totals-section {
            margin-top: 15mm;
            display: flex;
            justify-content: flex-end;
            margin-bottom: 15mm;
        }

        .totals {
            width: 120mm;
            border-top: 2px solid #333;
            padding-top: 5mm;
        }

        .total-row {
            display: flex;
            justify-content: space-between;
            padding: 3mm 5mm;
            font-size: 11px;
            border-bottom: 1px solid #e0e0e0;
        }

        .total-row.grand-total {
            background: #f0f0f0;
            font-weight: bold;
            font-size: 13px;
            border-top: 2px solid #333;
            border-bottom: 2px solid #333;
            padding: 5mm;
        }

        .footer {
            margin-top: 20mm;
            padding-top: 10mm;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 10px;
            color: #666;
            line-height: 5mm;
        }

        .payment-method {
            margin-top: 10mm;
            padding: 8mm;
            background: #e8f5e9;
            border-left: 4px solid #4caf50;
            font-size: 11px;
        }

        .payment-method .label {
            font-weight: bold;
            color: #2e7d32;
        }

        .status-badge {
            display: inline-block;
            padding: 3mm 8mm;
            background: #fff3e0;
            border: 1px solid #ff9800;
            border-radius: 3px;
            font-weight: bold;
            font-size: 10px;
            color: #e65100;
            margin-top: 5mm;
        }

        .status-badge.accepted {
            background: #e8f5e9;
            border-color: #4caf50;
            color: #2e7d32;
        }

        @media print {
            html, body {
                background: white;
                padding: 0;
                margin: 0;
                height: auto;
            }
            .document {
                width: 210mm;
                height: 297mm;
                margin: 0;
                box-shadow: none;
                page-break-after: always;
            }
            .no-print {
                display: none !important;
            }
        }

        .print-area {
            display: none;
        }

        .print-button {
            display: block;
            margin: 0 auto 20px;
            padding: 12px 30px;
            background: #333;
            color: white;
            border: none;
            border-radius: 4px;
            font-size: 14px;
            font-weight: bold;
            cursor: pointer;
        }

        .print-button:hover {
            background: #555;
        }
    </style>
</head>
<body>
    <div class="no-print" style="text-align: center; margin-bottom: 10px;">
        <button class="print-button" onclick="window.print()">🖨️ Imprimir Comprobante</button>
    </div>

    <div class="document">
        <div class="header">
            <div class="company-info">
                <h1>COMENARES</h1>
                <p>🎵 Tienda de Instrumentos Musicales</p>
                <p style="margin-top: 5mm;">RUC: 20123456789</p>
                <p>Jr. Ejemplo 123 - Lima, Perú</p>
                <p>Teléfono: +51 (01) 2345-6789</p>
            </div>
            <div class="document-type">
                <div class="type-name">{{ $venta->TipoComprobanteNombre }}</div>
                <div class="serie-numero">{{ $venta->Serie }}-{{ $venta->Numero }}</div>
                <div class="serie-numero-detail">Comprobante Electrónico</div>
            </div>
        </div>

        <div class="client-info">
            <div class="label">Cliente:</div>
            <div class="value">{{ $venta->Cliente ?? 'No especificado' }}</div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20mm;">
                <div>
                    <div class="label">Fecha de Emisión:</div>
                    <div class="value">{{ $venta->Fecha ? \Carbon\Carbon::parse($venta->Fecha)->format('d/m/Y H:i') : 'N/D' }}</div>
                </div>
                <div>
                    <div class="label">Método de Pago:</div>
                    <div class="value">{{ $venta->MetodoPago ?? 'No especificado' }}</div>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20mm; margin-top: 4mm;">
                <div>
                    <div class="label">Vendedor:</div>
                    <div class="value">{{ $venta->Vendedor ?: ($venta->UsuarioVendedor ?? 'No especificado') }}</div>
                </div>
                @if($venta->NumeroOperacion)
                    <div>
                        <div class="label">N.° de operación:</div>
                        <div class="value">{{ $venta->NumeroOperacion }}</div>
                    </div>
                @endif
            </div>
        </div>

        <table>
            <thead>
                <tr>
                    <th style="width: 50%;">Descripción</th>
                    <th style="width: 15%; text-align: right;">Cantidad</th>
                    <th style="width: 18%; text-align: right;">P. Unitario</th>
                    <th style="width: 17%; text-align: right;">Subtotal</th>
                </tr>
            </thead>
            <tbody>
                @forelse($items as $item)
                    <tr>
                        <td><span class="item-desc">{{ $item->Producto }}</span></td>
                        <td class="text-right">{{ $item->Cantidad }}</td>
                        <td class="text-right">S/ {{ number_format($item->PrecioUnitario, 2) }}</td>
                        <td class="text-right">S/ {{ number_format($item->SubtotalCalculado ?? $item->Subtotal ?? ($item->PrecioUnitario * $item->Cantidad), 2) }}</td>
                    </tr>
                @empty
                    <tr>
                        <td colspan="4" style="text-align: center; padding: 10mm;">Sin items</td>
                    </tr>
                @endforelse
            </tbody>
        </table>

        <div class="totals-section">
            <div class="totals">
                <div class="total-row">
                    <span>Subtotal:</span>
                    <span>S/ {{ number_format($venta->Subtotal ?? 0, 2) }}</span>
                </div>
                <div class="total-row">
                    <span>IGV (18%):</span>
                    <span>S/ {{ number_format($venta->Igv ?? 0, 2) }}</span>
                </div>
                <div class="total-row grand-total">
                    <span>TOTAL A PAGAR:</span>
                    <span>S/ {{ number_format($venta->MontoTotal ?? 0, 2) }}</span>
                </div>
            </div>
        </div>

        <div class="payment-method">
            <span class="label">Método de Pago:</span> {{ $venta->MetodoPago ?? 'No especificado' }}
        </div>

        <div class="status-badge {{ $venta->EstadoSunat === 'Aceptado' ? 'accepted' : '' }}">
            Estado SUNAT: {{ $venta->EstadoSunat }}
        </div>

        <div class="footer">
            <p style="margin-top: 10mm; font-weight: bold;">¡Gracias por su compra!</p>
            <p>{{ now()->format('d/m/Y H:i:s') }}</p>
            <p style="margin-top: 5mm; font-size: 9px; color: #999;">
                Este es un comprobante de venta electrónico. No requiere firma.
            </p>
        </div>
    </div>
</body>
</html>
