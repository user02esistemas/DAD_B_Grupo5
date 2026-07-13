<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

// Se dispara cuando el staff cambia el estado de un pedido web (Enviado,
// Entregado, etc.) para que el cliente lo vea en vivo en "Mis compras" sin
// recargar. Canal por cliente (no por pedido) porque la app escucha mientras
// esta en la pantalla de "Mis compras", que lista todos sus pedidos.
class PedidoActualizado implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public object $pedido)
    {
    }

    /**
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('cliente.'.$this->pedido->EmailCliente.'.pedidos'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'PedidoActualizado';
    }

    public function broadcastWith(): array
    {
        return (array) $this->pedido;
    }
}
