'use client';

/**
 * Emisor (Speaker) - Flujo WebRTC:
 * 1. Obtiene stream de cámara
 * 2. Crea RTCPeerConnection por espectador
 * 3. Añade tracks → crea offer → envía por Socket.io
 * 4. Recibe answer → setRemoteDescription
 * 5. Intercambia ICE candidates hasta conexión P2P
 */

import { useState, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Button } from '../components/ui/button';
import { useToast } from '../components/ui/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { MessageSquare, Radio, Square } from 'lucide-react';
import { SOCKET_EVENTS } from '../lib/streaming-events';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5040';

export default function BroadcastPage() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState(true);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [viewerCount, setViewerCount] = useState(0);
  const [chatItems, setChatItems] = useState<Array<{ viewerId: string; type: string; content: string; timestamp: number }>>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        toast({
          variant: 'destructive',
          title: 'Error de Cámara',
          description: 'Tu navegador no soporta la API de dispositivos multimedia.',
        });
        setHasCameraPermission(false);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);
        setLocalStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Acceso a la cámara denegado',
          description: 'Por favor, habilita los permisos de cámara en tu navegador.',
        });
      }
    };
    getCameraPermission();
    return () => {
      localStream?.getTracks().forEach(track => track.stop());
    };
  }, [toast]);

  const createPeerConnection = (viewerId: string) => {
    if (!localStream) return null;
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current?.emit(SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE, {
          to: viewerId,
          candidate: event.candidate,
        });
      }
    };
    return pc;
  };

  const startBroadcast = async () => {
    if (!localStream || !hasCameraPermission) {
      toast({
        variant: 'destructive',
        title: 'Sin señal',
        description: 'Necesitas acceso a la cámara para transmitir.',
      });
      return;
    }
    const socket = io(API_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;
    socket.on('connect', () => {
      socket.emit(SOCKET_EVENTS.BROADCAST_START);
      setIsBroadcasting(true);
      setViewerCount(0);
      toast({ title: 'Transmisión iniciada', description: 'Los espectadores pueden ver tu transmisión.' });
    });
    socket.on(SOCKET_EVENTS.VIEWER_JOINED, async ({ viewerId }: { viewerId: string }) => {
      setViewerCount(c => c + 1);
      const pc = createPeerConnection(viewerId);
      if (!pc) return;
      peerConnectionsRef.current.set(viewerId, pc);
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit(SOCKET_EVENTS.WEBRTC_OFFER, { to: viewerId, offer });
      } catch (err) {
        console.error('Error creating offer:', err);
      }
    });
    socket.on(SOCKET_EVENTS.WEBRTC_ANSWER, async ({ from, answer }: { from: string; answer: RTCSessionDescriptionInit }) => {
      const pc = peerConnectionsRef.current.get(from);
      if (pc) await pc.setRemoteDescription(new RTCSessionDescription(answer));
    });
    socket.on(SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE, async ({ from, candidate }: { from: string; candidate: RTCIceCandidateInit }) => {
      const pc = peerConnectionsRef.current.get(from);
      if (pc && candidate) await pc.addIceCandidate(new RTCIceCandidate(candidate));
    });
    socket.on(SOCKET_EVENTS.CHAT_ITEM, (item) => { setChatItems(prev => [...prev, item].slice(-200)); });
    socket.on('disconnect', () => {
      peerConnectionsRef.current.forEach(pc => pc.close());
      peerConnectionsRef.current.clear();
    });
  };

  const stopBroadcast = () => {
    peerConnectionsRef.current.forEach(pc => pc.close());
    peerConnectionsRef.current.clear();
    socketRef.current?.emit(SOCKET_EVENTS.BROADCAST_STOP);
    socketRef.current?.disconnect();
    socketRef.current = null;
    setIsBroadcasting(false);
    setViewerCount(0);
    toast({ title: 'Transmisión detenida', description: 'La transmisión ha finalizado.' });
  };

  return (
    <div className="flex flex-col h-full min-h-0 p-4 sm:p-6">
      <Card className="shrink-0">
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <span className="text-base sm:text-lg">Vista Previa del Streaming</span>
            <div className="flex flex-wrap items-center gap-2">
              {isBroadcasting && (
                <span className="text-xs sm:text-sm font-normal text-green-600 flex items-center gap-1">
                  <Radio className="h-3.5 w-3.5 sm:h-4 sm:w-4 animate-pulse" /> En vivo · {viewerCount} espectador{viewerCount !== 1 ? 'es' : ''}
                </span>
              )}
              {!isBroadcasting ? (
                <Button onClick={startBroadcast} disabled={!hasCameraPermission} size="sm" className="min-h-[44px] sm:min-h-0">
                  <Radio className="mr-2 h-4 w-4 shrink-0" /> Iniciar transmisión
                </Button>
              ) : (
                <Button variant="destructive" onClick={stopBroadcast} size="sm" className="min-h-[44px] sm:min-h-0">
                  <Square className="mr-2 h-4 w-4 shrink-0" /> Detener transmisión
                </Button>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 pt-0">
          <div className="aspect-video min-h-[200px] sm:min-h-[300px] bg-black rounded-md flex items-center justify-center text-white overflow-hidden w-full shrink-0">
            <video
              ref={videoRef}
              className="w-full h-full min-w-0 min-h-0 rounded-md object-cover"
              autoPlay
              muted
              playsInline
              style={{ WebkitTransform: 'translateZ(0)' }}
            />
          </div>
          {!hasCameraPermission && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Se requiere acceso a la cámara</AlertTitle>
              <AlertDescription>
                Por favor, permite el acceso a la cámara en tu navegador para continuar.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="px-4 sm:px-6 py-3 min-h-[48px]">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
              <span className="font-semibold text-sm sm:text-base">Chat del Evento</span>
            </div>
          </AccordionTrigger>
          <AccordionContent>
            <Card>
              <CardContent className="p-4 h-48 sm:h-64 overflow-y-auto flex flex-col gap-2">
                {chatItems.length === 0 && <p className="text-muted-foreground">Los mensajes y reacciones aparecerán aquí.</p>}
                {chatItems.map((item, i) => (
                  <div key={item.timestamp + '-' + i} className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground font-mono">{item.viewerId.slice(0,8)}</span>
                    {item.type === 'reaction' ? <span className="text-lg">{item.content}</span> : <span>{item.content}</span>}
                    <Button type="button" size="sm" variant="outline" onClick={() => setReplyTo(item.viewerId)}>Responder</Button>
                  </div>
                ))}
                {replyTo && (
                  <form onSubmit={e => { e.preventDefault(); if (replyText.trim()) { socketRef.current?.emit(SOCKET_EVENTS.CHAT_REPLY, { to: replyTo, text: replyText.trim() }); setReplyText(''); setReplyTo(null); } }} className="flex gap-2 mt-2">
                    <input value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Respuesta al espectador" className="flex-1 rounded border px-2 py-1 text-sm" />
                    <Button type="submit" size="sm">Enviar</Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => { setReplyTo(null); setReplyText(''); }}>Cancelar</Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
