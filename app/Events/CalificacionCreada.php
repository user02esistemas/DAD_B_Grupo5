<?php

namespace App\Events;

use App\Models\CalificacionProducto;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class CalificacionCreada implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public CalificacionProducto $calificacion)
    {
    }

    /**
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('producto.'.$this->calificacion->ProductoId.'.qa'),
            new Channel('admin.calificaciones'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'CalificacionCreada';
    }

    public function broadcastWith(): array
    {
        return $this->calificacion->fresh()->toArray();
    }
}
