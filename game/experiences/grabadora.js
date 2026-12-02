import {node,labeledButton} from './dom.js';
import {milestoneNotes,createVoiceNotePlayer,voiceNoteTime} from '../voice-notes.js';
import './grabadora.css';

export function mount(root,_data,api){
  const notes=milestoneNotes(api.save),tracks=notes.filter(note=>note.unlocked&&note.url);
  const shell=node('section','voice-recorder');shell.setAttribute('aria-label','Grabadora de mensajes de Leo');
  const intro=node('p','recorder-intro','Un pedacito de mi voz, para que me tengas cerquita.');
  const cassette=node('div','recorder-cassette');cassette.setAttribute('aria-hidden','true');
  cassette.append(node('span','cassette-love','DE LEO, PARA ITZA'),node('span','cassette-reel reel-left'),node('span','cassette-reel reel-right'),node('span','cassette-window'),node('span','cassette-bottom'));
  const title=node('h3','recorder-track-title','Mi voz para ti');
  const status=node('p','recorder-status',tracks.length?'Elige un mensaje y pulsa Reproducir.':'Aquí se guardan las notas de sus momentos juntos.');
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const audio=node('audio');audio.preload='none';audio.className='voice-note-audio';
  const player=createVoiceNotePlayer({audio,tracks,saved:api.save.voiceNotes,
    onChange:state=>{api.save.voiceNotes=state;api.onProgressChange?.();},
    onPlay:()=>api.onVoiceNotePlay?.(),
    onError:()=>{status.textContent='No se pudo reproducir este mensaje. Inténtalo otra vez.';sync();}});
  const controls=node('div','recorder-controls');
  const play=labeledButton('Reproducir',async()=>{
    if(!audio.paused){player.pause();return;}
    status.textContent='Preparando tu mensaje…';await player.play();sync();
  },'recorder-button');
  const restart=labeledButton('Volver al inicio',()=>{player.restart();status.textContent='El mensaje está listo para empezar de nuevo.';sync();},'recorder-button');
  controls.append(play,restart);
  const progress=node('input','recorder-progress');progress.type='range';progress.min='0';progress.max='1000';progress.value='0';progress.setAttribute('aria-label','Progreso del mensaje');
  const clock=node('span','recorder-clock','0:00 / 0:00');
  const progressRow=node('div','recorder-progress-row');progressRow.append(progress,clock);
  const volumeLabel=node('label','recorder-volume','Volumen '),volume=node('input');
  volume.type='range';volume.min='0';volume.max='100';volume.value=String(Math.round(player.getState().volume*100));volume.setAttribute('aria-label','Volumen de los mensajes');volumeLabel.append(volume);
  const count=node('p','recorder-count',notes.slice(0,3).filter(note=>note.unlocked).length+' / 3 notas desbloqueadas');
  const list=node('div','recorder-list');list.setAttribute('role','group');list.setAttribute('aria-label','Mensajes de Leo');
  const choices=[];
  for(const note of notes){
    const row=node('section','recorder-note');
    row.dataset.filename=note.filename;
    row.append(node('h4','',note.title));
    if(!note.unlocked)row.append(node('p','','Por descubrir · '+note.hint));
    else{
      row.append(node('p','','Desbloqueada'+(!note.text&&!note.url?' · Tu nota llegará pronto.':'')));
      if(note.text)row.append(node('p','recorder-note-text',note.text));
      if(note.url){
        const button=labeledButton('Elegir '+note.title,()=>{
          player.select(note.filename);status.textContent='Mensaje elegido. Pulsa Reproducir para escucharlo.';sync();
        },'recorder-message');
        button.dataset.filename=note.filename;choices.push(button);row.append(button);
      }
    }
    list.append(row);
  }
  let alive=true;
  function sync(){
    if(!alive)return;
    const track=player.selected(),playing=!audio.paused&&!audio.ended;
    title.textContent=track?.title??'Mi voz para ti';
    shell.classList.toggle('is-playing',playing);
    play.textContent=playing?'Pausar':'Reproducir';play.setAttribute('aria-label',playing?'Pausar mensaje':'Reproducir mensaje');
    play.disabled=restart.disabled=!track;
    const duration=Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:0;
    progress.disabled=!duration;progress.value=duration?String(Math.round(audio.currentTime/duration*1000)):'0';
    clock.textContent=voiceNoteTime(audio.currentTime)+' / '+voiceNoteTime(duration);
    for(const choice of choices)choice.setAttribute('aria-pressed',String(choice.dataset.filename===track?.filename));
  }
  progress.addEventListener('input',()=>{if(Number.isFinite(audio.duration))player.seek(Number(progress.value)/1000*audio.duration);sync();});
  volume.addEventListener('input',()=>player.setVolume(Number(volume.value)/100));
  const onPlay=()=>{status.textContent='Leo tiene algo que decirte…';sync();};
  const onPause=()=>{if(audio.getAttribute('src')&&!audio.ended)status.textContent='Mensaje en pausa.';sync();};
  const onEnded=()=>{player.pause();status.textContent='Puedes volver a escucharlo cuando quieras.';sync();};
  const listeners=[['play',onPlay],['pause',onPause],['ended',onEnded],['timeupdate',sync],['loadedmetadata',sync],['durationchange',sync]];
  for(const [name,handler] of listeners)audio.addEventListener(name,handler);
  shell.append(intro,cassette,count,list);
  if(tracks.length)shell.append(title,status,controls,progressRow,volumeLabel);
  else{cassette.classList.add('recorder-quiet');shell.append(status);}
  shell.append(audio);root.append(shell);sync();
  return ()=>{alive=false;for(const [name,handler] of listeners)audio.removeEventListener(name,handler);player.dispose();};
}
