<?php

namespace App\Events;

use App\Models\PreguntaProducto;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PreguntaRespondida implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public PreguntaProducto $pregunta)
    {
    }

    /**
     * @return array<int, Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('producto.'.$this->pregunta->ProductoId.'.qa'),
            new Channel('admin.preguntas'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'PreguntaRespondida';
    }

    public function broadcastWith(): array
    {
        return $this->pregunta->fresh()->toArray();
    }
}
