/**
 * Eventos de señalización WebRTC para streaming
 * Arquitectura: Emisor ◄──► data_api (Socket.io) ◄──► Receptor
 */

export const SOCKET_EVENTS = {
  // Receptor emite al cargar la página
  WATCH_STREAM: 'watch-stream',
  // data_api notifica que hay emisión en vivo
  BROADCAST_LIVE: 'broadcast-live',
  // data_api notifica que la emisión terminó
  BROADCAST_ENDED: 'broadcast-ended',
  // WebRTC: offer (Emisor → Receptor)
  WEBRTC_OFFER: 'webrtc-offer',
  // WebRTC: answer (Receptor → Emisor)
  WEBRTC_ANSWER: 'webrtc-answer',
  // WebRTC: ICE candidates (bidireccional)
  WEBRTC_ICE_CANDIDATE: 'webrtc-ice-candidate',
  CHAT_MESSAGE: 'chat-message',
  CHAT_REACTION: 'chat-reaction',
  CHAT_MINE: 'chat-mine',
  CHAT_REPLY: 'chat-reply',
} as const
