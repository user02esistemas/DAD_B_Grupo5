<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>Nota de Crédito Compra <?= $nc['Serie'] ?>-<?= $nc['Numero'] ?></title>
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="css/notaCredito.css">
</head>
<body>

<!-- Botones de acción (no se imprimen) -->
<div class="action-buttons no-print">
    <button class="btn-action imprimir" onclick="window.print()">
        <i class="bi bi-printer-fill"></i> Imprimir
    </button>

    <button class="btn-action cerrar" onclick="window.close()">
        <i class="bi bi-x-circle-fill"></i> Cerrar
    </button>
</div>


<!-- Header con logo y RUC -->
<div class="header">
    <div class="company-info">
        <div class="company-logo">
            <!-- Aquí puedes poner tu logo -->
            <img src="img/logo-principal.png" alt="Logo" style="max-height: 60px;" onerror="this.style.display='none'">
        </div>
        <div class="company-name"><?= $nc['EmpresaNombre'] ?></div>
        <div class="company-address">
            <?= $nc['EmpresaDireccion'] ?><br>
            FECHA DE EMISIÓN: <?= date('Y-m-d', strtotime($nc['FechaEmision'])) ?>
        </div>
    </div>
    
    <div class="ruc-box">
        <div class="ruc-title">R.U.C. <?= $nc['EmpresaRuc'] ?></div>
        <div class="doc-title">NOTA DE CRÉDITO DE COMPRA</div>
        <div class="doc-number"><?= $nc['Serie'] ?> N° <?= $nc['Numero'] ?></div>
    </div>
</div>

<!-- Documento que modifica -->
<div class="modifica-section">
    <h3>DOCUMENTO:</h3>
    <div class="info-grid">
        <div class="info-row">
            <strong>R.U.C. PROVEEDOR:</strong>
            <span><?= $nc['ProveedorRuc'] ?></span>
        </div>
        <div class="info-row">
            <strong>COMPROBANTE DE COMPRA:</strong>
            <span><?= $nc['SerieOrigen'] ?>-<?= $nc['NumeroOrigen'] ?></span>
        </div>
    </div>
    <div class="info-row" style="margin-top: 8px;">
        <strong>PROVEEDOR:</strong>
        <span><?= strtoupper($nc['ProveedorNombre']) ?></span>
    </div>
    <div class="info-row" style="margin-top: 8px;">
        <strong>DIRECCIÓN:</strong>
        <span><?= strtoupper($nc['ProveedorDireccion'] ?? 'NO ESPECIFICADO') ?></span>
    </div>
    <div class="info-row" style="margin-top: 8px;">
        <strong>MOTIVO O SUSTENTO:</strong>
        <span><?= strtoupper($nc['MotivoDescripcion']) ?></span>
    </div>
    <?php if (!empty($nc['Referencia'])): ?>
    <div class="info-row" style="margin-top: 8px;">
        <strong>OBSERVACIONES:</strong>
        <span><?= strtoupper($nc['Referencia']) ?></span>
    </div>
    <?php endif; ?>
</div>

<!-- Tabla de productos -->
<table>
    <thead>
        <tr>
            <th style="width: 60px;">Ítem</th>
            <th style="width: 100px;">Código</th>
            <th style="width: 80px;">Cantidad</th>
            <th>Descripción</th>
            <th style="width: 100px;">Precio Unitario</th>
            <th style="width: 100px;">Valor Unitario</th>
            <th style="width: 100px;">Valor Total</th>
        </tr>
    </thead>
    <tbody>
        <?php if (!empty($nc['Detalle'])): ?>
            <?php foreach ($nc['Detalle'] as $index => $item): ?>
                <?php
                    $valorUnitario = $item['PrecioUnitario'] / 1.18; // Sin IGV
                    $valorTotal = $item['Subtotal'] / 1.18; // Sin IGV
                ?>
                <tr>
                    <td class="center"><?= $index + 1 ?></td>
                    <td class="center"><?= $item['ProductoCodigo'] ?></td>
                    <td class="center"><?= number_format($item['Cantidad'], 3) ?></td>
                    <td><?= strtoupper($item['ProductoNombre']) ?></td>
                    <td class="right"><?= number_format($item['PrecioUnitario'], 2) ?></td>
                    <td class="right"><?= number_format($valorUnitario, 2) ?></td>
                    <td class="right"><?= number_format($valorTotal, 2) ?></td>
                </tr>
            <?php endforeach; ?>
        <?php else: ?>
            <tr>
                <td class="center">1</td>
                <td class="center">-</td>
                <td class="center">1.000</td>
                <td>ANULACIÓN DE COMPROBANTE DE COMPRA</td>
                <td class="right"><?= number_format($nc['Subtotal'], 2) ?></td>
                <td class="right"><?= number_format($nc['Subtotal'], 2) ?></td>
                <td class="right"><?= number_format($nc['Subtotal'], 2) ?></td>
            </tr>
        <?php endif; ?>
    </tbody>
</table>

<!-- Totales -->
<div class="totales-section">
    <div class="total-words">
        <?= $montoEnLetras ?>
    </div>
    
    <div class="totales-grid">
        <div class="total-row">
            <span class="label">Op. Gratuitas</span>
            <span>S/</span>
            <span>0.00</span>
        </div>
        <div class="total-row">
            <span class="label">Op. Gravada</span>
            <span>S/</span>
            <span><?= number_format($nc['Subtotal'], 2) ?></span>
        </div>
        <div class="total-row">
            <span class="label">Op. Inafecta</span>
            <span>S/</span>
            <span>0.00</span>
        </div>
        <div class="total-row">
            <span class="label">Op. Exonerada</span>
            <span>S/</span>
            <span>0.00</span>
        </div>
        <div class="total-row">
            <span class="label">I.G.V.</span>
            <span>S/</span>
            <span><?= number_format($nc['Igv'], 2) ?></span>
        </div>
        <div class="total-row">
            <span class="label">Total Descuentos</span>
            <span>S/</span>
            <span>0.00</span>
        </div>
        <div class="total-row">
            <span class="label">Percepción</span>
            <span>S/</span>
            <span>0.00</span>
        </div>
        <div class="total-row total-final">
            <span class="label">Monto Total</span>
            <span>S/</span>
            <span><?= number_format($nc['MontoTotal'], 2) ?></span>
        </div>
    </div>
</div>

<!-- QR y footer -->
<div class="footer-section"> 
    <div class="qr-code">
        <img src="img/Codigo_QR.png" alt="Código QR">
        <p style="margin-top: 5px; font-size: 9px;">
            Representación impresa de Nota de crédito.<br>
            Obtenga su copia en: http://www.comenares.com/<br>
        </p>
    </div>
</div>

<script>
// Ocultar URL al imprimir o descargar PDF
window.onbeforeprint = function() {
    document.title = 'NotaCredito_<?= $nc['Serie'] ?>-<?= $nc['Numero'] ?>';
};
</script>
</body>
</html>
