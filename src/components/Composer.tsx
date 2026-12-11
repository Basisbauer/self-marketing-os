import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Link2, Mic, Paperclip, Sparkles, Square, X } from 'lucide-react';
import { IdeaWizard, type IdeaProposal } from './IdeaWizard';

interface Props {
  onCapture: (proposal: IdeaProposal, source: string, files: File[]) => Promise<void>;
  onStructure: (message: string, files: File[]) => IdeaProposal;
  topics: string[];
}

export function Composer({ onCapture, onStructure, topics }: Props) {
  const [message, setMessage] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState('');
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [proposal, setProposal] = useState<IdeaProposal | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      recorder.current?.stream.getTracks().forEach(track => track.stop());
    };
  }, []);

  async function record() {
    if (recorder.current?.state === 'recording') {
      recorder.current.stop();
      return;
    }
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      const media = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      media.ondataavailable = event => chunks.push(event.data);
      media.onstop = () => {
        media.stream.getTracks().forEach(track => track.stop());
        if (!mounted.current) return;
        const extension = media.mimeType.includes('mp4') ? 'm4a' : media.mimeType.includes('ogg') ? 'ogg' : 'webm';
        setFiles(current => [...current, new File(chunks, `Sprachnotiz.${extension}`, { type: media.mimeType })]);
        setRecording(false);
      };
      media.start();
      recorder.current = media;
      setRecording(true);
      setError('');
    } catch {
      stream?.getTracks().forEach(track => track.stop());
      setError('Das Mikrofon ist nicht verfügbar. Du kannst eine Audiodatei anhängen.');
    }
  }

  function submit() {
    if (busy || recording || (!message.trim() && !files.length)) return;
    setError('');
    setProposal(onStructure(message, files));
  }

  async function save() {
    if (busy || !proposal?.title.trim()) return;
    setBusy(true);
    setError('');
    try {
      await onCapture(proposal, message, files);
    } catch { setError('Die Idee konnte nicht gespeichert werden. Bitte versuche es erneut.'); }
    finally { setBusy(false); }
  }

  return <section className="capture card" aria-labelledby="capture-title">
    <div className="capture-heading flex items-center gap-3">
      <span className="capture-icon"><Sparkles size={21} /></span>
      <div className="grow"><h2 id="capture-title">Ideen erfassen</h2><p>Halte einen Gedanken fest oder füge eine Quelle hinzu.</p></div>
      <span className="local-badge"><span /> Lokaler Assistent</span>
    </div>
    {proposal ? <IdeaWizard proposal={proposal} topics={topics} files={files} busy={busy} onChange={setProposal}
      onBack={() => { setProposal(null); setError(''); }} onSave={() => void save()} /> :
    <form className="composer" onSubmit={event => { event.preventDefault(); submit(); }}
      onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); setFiles(current => [...current, ...Array.from(event.dataTransfer.files)]); }}>
      <textarea ref={inputRef} value={message} onChange={event => setMessage(event.target.value)} aria-label="Gedanke oder Link"
        placeholder="Was möchtest du festhalten?" onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); submit(); }
        }} />
      {!!files.length && <div className="file-chips">{files.map((file, index) => <span key={index}><Paperclip size={13} /> {file.name}<button type="button" aria-label={`${file.name} entfernen`} onClick={() => setFiles(current => current.filter((_, position) => position !== index))}><X size={13} /></button></span>)}</div>}
      <div className="composer-actions flex items-center gap-1">
        <input hidden ref={picker} type="file" multiple onChange={event => {
          setFiles(current => [...current, ...Array.from(event.target.files ?? [])]);
          event.target.value = '';
        }} />
        <button type="button" className="icon" title="Dateien anhängen" aria-label="Dateien anhängen" onClick={() => picker.current?.click()}><Paperclip size={17} /></button>
        <button type="button" className="icon" title="Link einfügen" aria-label="Link einfügen" onClick={() => {
          const link = window.prompt('Link eingeben');
          if (link?.trim()) setMessage(current => [current, link.trim()].filter(Boolean).join('\n'));
          inputRef.current?.focus();
        }}><Link2 size={17} /></button>
        <button type="button" className={`icon ${recording ? 'recording' : ''}`} aria-label={recording ? 'Aufnahme beenden' : 'Sprachaufnahme starten'} title={recording ? 'Aufnahme beenden' : 'Sprachaufnahme starten'} onClick={() => void record()}>{recording ? <Square size={16} /> : <Mic size={17} />}</button>
        <span className="composer-hint grow">{recording ? 'Aufnahme läuft …' : ''}</span>
        <button type="submit" className="send" disabled={recording || (!message.trim() && !files.length)} aria-label="Idee strukturieren" title="Idee strukturieren"><ArrowUp size={19} /></button>
      </div>
    </form>}
    {error && <p className="error" role="alert">{error}</p>}
  </section>;
}
