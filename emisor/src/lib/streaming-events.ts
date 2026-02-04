/**
 * Eventos de señalización WebRTC para streaming
 * Arquitectura: Emisor ◄──► data_api (Socket.io) ◄──► Receptor
 */

export const SOCKET_EVENTS = {
  // Emisor emite al iniciar transmisión
  BROADCAST_START: 'broadcast-start',
  // Emisor emite al detener transmisión
  BROADCAST_STOP: 'broadcast-stop',
  // data_api notifica a espectadores que hay emisión
  BROADCAST_LIVE: 'broadcast-live',
  // data_api notifica a todos que la emisión terminó
  BROADCAST_ENDED: 'broadcast-ended',
  // data_api notifica a emisor que un espectador se conectó
  VIEWER_JOINED: 'viewer-joined',
  // WebRTC: offer (Emisor → Receptor)
  WEBRTC_OFFER: 'webrtc-offer',
  // WebRTC: answer (Receptor → Emisor)
  WEBRTC_ANSWER: 'webrtc-answer',
  // WebRTC: ICE candidates (bidireccional)
  WEBRTC_ICE_CANDIDATE: 'webrtc-ice-candidate',
  CHAT_ITEM: 'chat-item',
  CHAT_REPLY: 'chat-reply',
} as const
