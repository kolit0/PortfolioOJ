import React, { useState } from 'react';
import { Check, Copy, Mail, MapPin, MessageCircle, Send, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { OWNER_PROFILE } from '../../data/portfolioData';
import { SoundController } from '../../types/os';
import {
  WIN98_RAISED,
  WIN98_SUNKEN,
  Win98Button,
  Win98GroupBox
} from './retroPrimitives';

export interface ContactMailAppProps {
  sound?: SoundController;
}

export const ContactMailApp: React.FC<ContactMailAppProps> = ({ sound }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dialogState, setDialogState] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorText, setErrorText] = useState('');

  const handleCopyEmail = async () => {
    sound?.play('iconClick');
    try {
      await navigator.clipboard.writeText(OWNER_PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for restricted clipboard contexts
      setCopied(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;

    sound?.play('iconClick');
    setSubmitting(true);
    setErrorText('');

    try {
      const response = await fetch(OWNER_PROFILE.web3FormsEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          access_key: OWNER_PROFILE.web3FormsAccessKey,
          subject: `Nuevo mensaje desde Otniel OS — ${name}`,
          from_name: 'Otniel OS Portfolio',
          name,
          email,
          phone,
          message
        })
      });

      const data = (await response.json()) as { success?: boolean; message?: string };

      if (response.ok && data.success) {
        sound?.play('success');
        setDialogState('success');
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      } else {
        setErrorText(data.message || 'No se pudo enviar el mensaje. Intenta nuevamente.');
        setDialogState('error');
      }
    } catch {
      setErrorText('Error de red al conectar con el servidor de mensajería.');
      setDialogState('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex flex-col h-full bg-[#c0c0c0] text-[#111] p-2.5 overflow-y-auto select-none">
      {/* Direct Contact Bar */}
      <Win98GroupBox title="Canales Directos" className="mb-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Win98Button
              onClick={handleCopyEmail}
              className="flex items-center gap-1.5"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#15803d]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#000080]" />
              )}
              <span>
                {copied ? '¡Email Copiado!' : `Copiar Email: ${OWNER_PROFILE.email}`}
              </span>
            </Win98Button>

            <a
              href={OWNER_PROFILE.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sound?.play('windowOpen')}
              className={`px-2.5 py-1 text-[11px] font-bold text-[#111] no-underline flex items-center gap-1.5 ${WIN98_RAISED} hover:bg-[#d8d6ce]`}
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#15803d]" />
              <span>WhatsApp: {OWNER_PROFILE.phone}</span>
            </a>
          </div>

          <div className="flex items-center gap-1 text-[11px] text-[#333] font-bold">
            <MapPin className="w-3.5 h-3.5 text-[#000080]" />
            <span>Valencia, Venezuela</span>
          </div>
        </div>
      </Win98GroupBox>

      {/* Mail Compose Form */}
      <Win98GroupBox title="Redactar Mensaje (Correo Directo)" className="flex-1 flex flex-col">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-[11px] font-bold text-[#111] mb-1"
              >
                Nombre Completo *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Carlos Mendoza"
                className={`${WIN98_SUNKEN} w-full px-2 py-1.5 text-[12px] text-[#111] outline-none focus:bg-[#fefce8]`}
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-[11px] font-bold text-[#111] mb-1"
              >
                Correo Electrónico *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="correo@empresa.com"
                className={`${WIN98_SUNKEN} w-full px-2 py-1.5 text-[12px] text-[#111] outline-none focus:bg-[#fefce8]`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-phone"
              className="block text-[11px] font-bold text-[#111] mb-1"
            >
              Teléfono / WhatsApp
            </label>
            <input
              id="contact-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+58 412 000 0000"
              className={`${WIN98_SUNKEN} w-full px-2 py-1.5 text-[12px] text-[#111] outline-none focus:bg-[#fefce8]`}
            />
          </div>

          <div className="flex-1 flex flex-col">
            <label
              htmlFor="contact-message"
              className="block text-[11px] font-bold text-[#111] mb-1"
            >
              Detalles del Proyecto o Consulta *
            </label>
            <textarea
              id="contact-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Cuéntame sobre tu plataforma, objetivos o requerimiento técnico..."
              className={`${WIN98_SUNKEN} w-full flex-1 min-h-[96px] px-2 py-1.5 text-[12px] text-[#111] outline-none resize-none focus:bg-[#fefce8]`}
            />
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-[#808080]">
            <div className="flex items-center gap-1.5 text-[10px] text-[#444]">
              <Mail className="w-3.5 h-3.5 text-[#000080]" />
              <span>Destino: {OWNER_PROFILE.email}</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`px-4 py-1.5 text-[11px] font-bold text-[#000080] flex items-center gap-1.5 cursor-pointer disabled:opacity-60 ${WIN98_RAISED} active:border-t-[#404040] active:border-l-[#404040] active:border-r-[#ffffff] active:border-b-[#ffffff]`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Enviando Mensaje...' : 'Enviar Mensaje'}</span>
            </button>
          </div>
        </form>
      </Win98GroupBox>

      {/* Classic Windows Confirmation / Error Dialog */}
      {dialogState !== 'idle' && (
        <div
          className="absolute inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => setDialogState('idle')}
        >
          <div
            className={`${WIN98_RAISED} w-full max-w-sm p-1`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between text-[11px] font-bold">
              <span>
                {dialogState === 'success'
                  ? 'Confirmación de Envío — Otniel Mail'
                  : 'Error de Transmisión'}
              </span>
              <button
                type="button"
                onClick={() => setDialogState('idle')}
                className="bg-[#c0c0c0] text-[#111] w-4 h-4 flex items-center justify-center border border-t-white border-l-white border-r-[#404040] border-b-[#404040] cursor-pointer"
                aria-label="Cerrar diálogo"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <div className="p-4 flex items-start gap-3 bg-[#c0c0c0]">
              {dialogState === 'success' ? (
                <CheckCircle2 className="w-8 h-8 text-[#15803d] shrink-0" />
              ) : (
                <AlertTriangle className="w-8 h-8 text-[#b45309] shrink-0" />
              )}
              <div className="text-[11.5px] text-[#111] leading-snug">
                {dialogState === 'success' ? (
                  <>
                    <div className="font-bold mb-1">¡Mensaje enviado correctamente!</div>
                    <p>
                      Gracias por escribir. Otniel Jimenez recibirá tu consulta directamente en{' '}
                      <span className="font-bold">{OWNER_PROFILE.email}</span> y te responderá a la
                      brevedad.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="font-bold mb-1">No se pudo completar el envío</div>
                    <p>{errorText}</p>
                  </>
                )}
              </div>
            </div>

            <div className="pb-3 px-4 flex justify-end">
              <Win98Button
                onClick={() => setDialogState('idle')}
                className="px-5"
              >
                Aceptar
              </Win98Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
