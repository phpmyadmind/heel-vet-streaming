'use client';

/**
 * Receptor (Viewer) - Flujo WebRTC:
 * 1. Emite watch-stream al cargar la página
 * 2. Recibe offer → crea RTCPeerConnection → setRemoteDescription
 * 3. Crea answer → envía por Socket.io
 * 4. Intercambia ICE candidates hasta conexión P2P
 * 5. Recibe stream en ontrack → asigna al <video>
 */

import { useState, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { SOCKET_EVENTS } from '../lib/streaming-events';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5040';
const reactions = ['👍', '❤️', '🎉', '👏', '😀'];

export default function ReceptorPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [chatEntries, setChatEntries] = useState<Array<{ type: string; content: string; timestamp: number; viewerId?: string; from?: string }>>([]);
  const [messageInput, setMessageInput] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const broadcasterIdRef = useRef<string | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  useEffect(() => {
    const socket = io(API_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit(SOCKET_EVENTS.WATCH_STREAM);
    });

    socket.on(SOCKET_EVENTS.BROADCAST_LIVE, ({ broadcasterId }: { broadcasterId: string }) => {
      broadcasterIdRef.current = broadcasterId;
      setIsStreaming(true);
    });

    socket.on(SOCKET_EVENTS.BROADCAST_ENDED, () => {
      setIsStreaming(false);
      broadcasterIdRef.current = null;
      pendingCandidatesRef.current = [];
      peerConnectionRef.current?.close();
      peerConnectionRef.current = null;
    });

    socket.on(SOCKET_EVENTS.WEBRTC_OFFER, async ({ from, offer }: { from: string; offer: RTCSessionDescriptionInit }) => {
      broadcasterIdRef.current = from;
      setIsStreaming(true);
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });
      peerConnectionRef.current = pc;

      pc.ontrack = (event) => {
        const video = videoRef.current;
        const stream = event.streams[0] || new MediaStream([event.track]);
        if (video) {
          video.srcObject = stream;
          video.muted = true;
          video.play().catch((err) => console.warn('Autoplay prevented:', err));
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate && broadcasterIdRef.current) {
          socket.emit(SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE, {
            to: broadcasterIdRef.current,
            candidate: event.candidate,
          });
        }
      };

      try {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        for (const candidate of pendingCandidatesRef.current) {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        }
        pendingCandidatesRef.current = [];
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit(SOCKET_EVENTS.WEBRTC_ANSWER, { to: from, answer });
      } catch (err) {
        console.error('Error handling offer:', err);
      }
    });

    socket.on(SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE, async ({ from, candidate }) => {
      const pc = peerConnectionRef.current;
      if (!candidate) return;
      if (pc && pc.remoteDescription) {
        try { await pc.addIceCandidate(new RTCIceCandidate(candidate)); }
        catch (err) { console.error('Error adding ICE candidate:', err); }
      } else { pendingCandidatesRef.current.push(candidate); }
    });

    socket.on(SOCKET_EVENTS.CHAT_MINE, (item) => { setChatEntries(prev => [...prev, item].slice(-200)); });
    socket.on(SOCKET_EVENTS.CHAT_REPLY, (item) => { setChatEntries(prev => [...prev, item].slice(-200)); });

    return () => {
      socket.disconnect();
      peerConnectionRef.current?.close();
    };
  }, []);

  const handleReaction = (reaction: string) => {
    socketRef.current?.emit(SOCKET_EVENTS.CHAT_REACTION, { emoji: reaction });
  };
  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const t = messageInput.trim();
    if (!t) return;
    socketRef.current?.emit(SOCKET_EVENTS.CHAT_MESSAGE, { text: t });
    setMessageInput('');
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 p-4 sm:p-6 min-h-0 overflow-auto">
      <div className="lg:col-span-3 min-h-0 flex flex-col">
        <Card className="flex-1 min-h-0 flex flex-col">
          <CardHeader className="p-4 sm:p-6 pb-2">
            <CardTitle className="text-base sm:text-lg">Transmisión en Vivo</CardTitle>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0 flex-1 min-h-0 flex flex-col">
            <div className="aspect-video shrink-0 bg-black rounded-md flex items-center justify-center text-white relative overflow-hidden min-h-[200px] sm:min-h-[300px] max-h-[50dvh] sm:max-h-none w-full">
              <video
                ref={videoRef}
                className={`w-full h-full min-w-0 min-h-0 object-contain absolute inset-0 ${isStreaming ? 'z-10 block' : 'z-0 opacity-0'}`}
                autoPlay
                playsInline
                muted={isMuted}
                style={{ maxWidth: '100%', maxHeight: '100%', WebkitTransform: 'translateZ(0)' }}
              />
              {isStreaming && isMuted && (
                <button
                  type="button"
                  onClick={() => setIsMuted(false)}
                  className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 px-3 py-2 sm:py-1.5 bg-black/60 hover:bg-black/80 active:bg-black/90 rounded-md text-sm flex items-center gap-2 transition-colors min-h-[44px] touch-manipulation"
                >
                  🔊 Activar sonido
                </button>
              )}
              {!isStreaming && (
                <>
                  <img
                    src="https://picsum.photos/seed/receptor-bg/1280/720"
                    alt="Próximamente"
                    className="absolute inset-0 w-full h-full rounded-md object-cover opacity-30 z-0"
                  />
                  <div className="z-10 text-center p-4 sm:p-6">
                    <h2 className="text-xl sm:text-3xl font-bold">La transmisión comenzará pronto</h2>
                    <p className="text-base sm:text-lg mt-2">Estamos preparando todo. ¡Gracias por tu paciencia!</p>
                  </div>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-1 min-h-0">
        <Card className="h-full flex flex-col">
          <CardHeader className="p-4 sm:p-6 pb-2">
            <CardTitle className="text-base sm:text-lg">Chat</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto min-h-0 p-4 sm:p-6 pt-0">
            <div className="flex flex-col-reverse gap-2">
              {[...chatEntries].reverse().map((entry, index) => (
                <div
                  key={entry.timestamp + '-' + index}
                  className={entry.type === 'reply' ? 'text-sm sm:text-base py-1 text-primary font-medium border-l-2 border-primary pl-2' : 'text-sm sm:text-base py-1'}>
                  {entry.type === 'reaction' ? <span className="text-xl">{entry.content}</span> : entry.content}
                </div>
              ))}
            </div>
          </CardContent>
          <form onSubmit={handleSendMessage} className="p-4 border-t flex gap-2">
            <input type="text" value={messageInput} onChange={e => setMessageInput(e.target.value)} placeholder="Escribe un mensaje" className="flex-1 rounded-md border px-3 py-2 text-sm" maxLength={500} />
              <Button type="submit" size="sm">Enviar</Button>
          </form>
          <div className="p-4 border-t">
            <div className="grid grid-cols-5 gap-2">
              {reactions.map((reaction) => (
                <Button
                  key={reaction}
                  variant="outline"
                  size="icon"
                  onClick={() => handleReaction(reaction)}
                  className="hover:bg-accent/50 active:scale-95 transition-transform min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 w-12 h-12 sm:w-10 sm:h-10 touch-manipulation"
                >
                  <span className="text-lg">{reaction}</span>
                </Button>
              ))}
            </div>
          </div>
        </Card>
      </div>
      </div>
      <aside className="shrink-0 border-t bg-muted/50 py-3 px-4 text-center text-sm text-muted-foreground" role="banner">
        <p>Patrocinado · Banner publicitario</p>
      </aside>
    </div>
  );
}
