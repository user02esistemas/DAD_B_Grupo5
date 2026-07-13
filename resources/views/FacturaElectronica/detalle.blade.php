<h2>Factura Electrónica – Detalle</h2>

<p><strong>Serie:</strong> <?= $factura['Serie'] ?></p>
<p><strong>Número:</strong> <?= $factura['Numero'] ?></p>
<p><strong>Estado SUNAT:</strong> <?= $factura['EstadoSunat'] ?></p>
<p><strong>Mensaje:</strong> <?= $factura['MensajeSunat'] ?></p>

<h3>XML Simulado</h3>
<pre><?= htmlspecialchars($factura['XmlSimulado']) ?></pre>

<h3>CDR Simulado</h3>
<pre><?= htmlspecialchars($factura['CdrSimulado']) ?></pre>
