# Arquitectura de Streaming WebRTC

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────┐
│   Emisor    │◄───────►│  data_api        │◄───────►│  Receptor   │
│  (Speaker)  │ WebRTC  │  Socket.io       │ WebRTC  │  (Viewer)   │
│  Cámara     │         │  Señalización    │         │  Video      │
└─────────────┘         └──────────────────┘         └─────────────┘
```

## Flujo de señalización (Socket.io)

| Evento | Emisor | data_api | Receptor |
|--------|--------|----------|----------|
| **broadcast-start** | Emite al iniciar transmisión | Une al emisor a la sala, notifica a espectadores | — |
| **watch-stream** | — | Une al receptor, avisa al emisor si hay emisión | Emite al cargar la página |
| **viewer-joined** | Recibe y crea RTCPeerConnection + offer | Reenvía al emisor | — |
| **webrtc-offer** | — | Reenvía | Recibe, crea answer |
| **webrtc-answer** | Recibe y setRemoteDescription | Reenvía | Emite |
| **webrtc-ice-candidate** | Recibe/emite ICE | Reenvía | Recibe/emite ICE |
| **broadcast-ended** | Emite al detener | Notifica a todos | Oculta el video |

## Flujo WebRTC

1. **Emisor**: Obtiene stream de cámara → crea RTCPeerConnection por espectador → añade tracks → crea offer → envía por Socket.io.
2. **Receptor**: Recibe offer → crea RTCPeerConnection → setRemoteDescription(offer) → crea answer → envía por Socket.io.
3. **ICE**: Ambos intercambian candidatos ICE hasta que se establece la conexión P2P.
4. **Media**: El receptor recibe el stream en ontrack y lo asigna al `<video>`.

## Cómo ejecutar

1. **data_api** (puerto 5040): `cd data_api && npm start`
2. **emisor** (puerto 3001): `cd emisor && npm start`
3. **receptor** (puerto 3000): `cd receptor && npm start`

## Orden de prueba

1. Iniciar data_api
2. Iniciar emisor → login como speaker → **Iniciar transmisión**
3. Iniciar receptor → login como usuario → ver transmisión en vivo
