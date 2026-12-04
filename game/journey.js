import places from './data/places.json' with {type:'json'};
import moments from './data/moments.json' with {type:'json'};
import {SECRETS} from './hidden-secrets.js';
import {BOAT_ISLANDS} from './boating.js';
import {ISLAND_NOTES} from './island-memories.js';
import {PLUSHIES} from './fishing.js';
import {HOME_ACTIVITIES} from './home.js';
import {RECIPES,normalizeCooking} from './cooking.js';
import {GARDEN_FLOWERS} from './garden.js';
import {HAWAII_DRINKS} from './hawaii.js';
import {SECRET_QUESTIONS,normalizeSecretQuiz} from './secret-quiz.js';

export function journeyProgress(save){
  const groups=[];
  function group(title,items,done,label=item=>item.label){
    const missing=items.filter(item=>!done(item)).map(label);
    groups.push({title,missing,total:items.length});
  }
  const flags=save.journey||{};
  const includes=(array,id)=>Array.isArray(array)&&array.includes(id);
  group('Visitar el pueblo',places,p=>includes(save.visited,p.id),p=>p.hidden?'El rincón secreto':p.name);
  group('Descansar y acariciar a los gatos',moments,p=>flags[p.id]===true,p=>p.name);
  group('Descubrir los secretos',SECRETS,p=>includes(save.hiddenSecrets?.found,p.id),p=>p.name);
  group('Pescar los peluches',PLUSHIES,p=>save.fishing?.collection?.[p.id]>0,p=>p.name);
  group('Abrir los cofres de las islas',BOAT_ISLANDS,p=>includes(save.boating?.found,p.id));
  group('Completar el cuaderno',BOAT_ISLANDS,p=>includes(save.boating?.keepsakes,p.id),p=>ISLAND_NOTES[p.id].item);
  group('Compartir un día en casa',HOME_ACTIVITIES,p=>save.home?.counts?.[p.id]>0);
  const {servings}=normalizeCooking(save.cooking);
  group('Servir las recetas',RECIPES,p=>servings[p.id]>0);
  group('Decorar la casa con cada flor',GARDEN_FLOWERS,p=>includes(save.garden?.decorations,p.id));
  group('Probar las bebidas de Hawái',HAWAII_DRINKS,p=>save.hawaii?.drinks?.[p.id]>0);
  group('Guardar recuerdos juntos',[
    ['Conocer a Ponyo',save.metPonyo===true],
    ['Ver los fuegos en la orilla',save.lakeside?.shows>0],['Pedir un deseo en la orilla',save.lakeside?.wishes>0],
    ['Bailar en Hawái',save.hawaii?.dances>0],['Acariciar a la jirafa',save.hawaii?.giraffePets>0],
    ['Tomar una foto',save.camera?.shots>0],['Abrir el álbum',flags.album===true],
    ['Terminar la ceremonia del castillo',flags.wedding===true],['Dar un beso en «Final»',flags.kiss===true],
    ['Terminar las preguntas del rincón secreto',flags.quiz===true]
  ],entry=>entry[1],entry=>entry[0]);
  return groups;
}
export function updateJourney(save){
  const flags=save.journey??={};
  if(!flags.quiz&&normalizeSecretQuiz(save.secretQuiz).index===SECRET_QUESTIONS.length)flags.quiz=true;
  const groups=journeyProgress(save);
  if(groups.every(group=>group.missing.length===0))flags.unlocked=true;
  return groups;
}
