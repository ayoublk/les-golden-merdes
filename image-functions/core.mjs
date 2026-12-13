export const HALLOWEEN_QUESTIONS=[
 {title:'Qui réalise votre film ?',hint:'À qui confier cette très mauvaise idée ?',example:'Le nom de votre réalisateur ou réalisatrice'},
 {title:'Qui incarne le ou les rôles principaux de votre film ?',hint:'Un casting qui ne laissera personne indifférent.',example:'Votre casting de rêve… ou de cauchemar'},
 {title:'Qui incarne le rôle de la première victime (celle qui se fait avoir très vite) ?',hint:'Un petit rôle. Une sortie mémorable.',example:'Qui n’atteindra pas le générique de début ?'},
 {title:'Quel est le genre de votre film d’horreur ?',hint:'Choisissez la couleur de votre cauchemar.',options:['épouvante','slasher','body horror / gore','monstres/zombies','folklore']},
 {title:'Quelle est la principale menace de votre film ?',hint:'Donnez un visage (ou pas) à la terreur.',example:'Une menace franchement peu recommandable'},
 {title:'Décrivez un jumpscare présent dans votre film',hint:'Le calme. Le silence. Et puis…',example:'Décrivez ce qui va faire sursauter la salle'},
 {title:'Décrivez un effet spécial présent dans votre film',hint:'Le budget est discutable. L’ambition, immense.',example:'Votre plus bel effet spécial artisanal'},
 {title:'Quelle est la scène la plus WTF de votre film ?',hint:'Celle que personne ne pourra expliquer après la séance.',example:'Ici, toutes les mauvaises idées sont bonnes'},
 {title:'Quel est le titre de ce film ?',hint:'L’ultime touche de mauvais goût.',example:'Le titre de votre futur nanar culte'}
];
export const CHRISTMAS_QUESTIONS=[
 {title:'Qui réalise votre film ?',hint:'À qui confier ce miracle de mauvais goût ?',example:'Le nom de votre réalisateur ou réalisatrice'},
 {title:'Qui incarne le ou les rôles principaux de votre film ?',hint:'Un casting à glisser sous le sapin.',example:'Votre casting de rêve pour le réveillon'},
 {title:'Quel personnage inattendu débarque au réveillon ?',hint:'On ne l’avait pas vraiment prévu dans le plan de table.',example:'Un invité surprise qui change la soirée'},
 {title:'Quel est le genre de votre film de Noël ?',hint:'Choisissez la recette de votre téléfilm.',options:['comédie romantique','comédie familiale','fantastique','aventure','comédie musicale']},
 {title:'Quel obstacle menace de gâcher Noël dans votre film ?',hint:'Même les miracles ont leurs complications.',example:'La catastrophe qui met Noël en péril'},
 {title:'Décrivez un moment de magie de Noël présent dans votre film',hint:'C’est le moment où tout devrait s’arranger… ou pas.',example:'Votre miracle de Noël le plus improbable'},
 {title:'Décrivez un effet spécial présent dans votre film',hint:'Neige artificielle, rennes en carton : faites-nous rêver.',example:'Votre plus bel effet spécial de Noël'},
 {title:'Tout mène à ce moment : à quoi ressemble votre grand final ?',hint:'Une dernière scène avant de lancer le générique.',example:'Racontez le grand final de votre film'},
 {title:'Quel est le titre de ce film ?',hint:'Le prochain classique douteux des fêtes.',example:'Le titre de votre nanar de Noël'}
];
export const THEMES={
 halloween:{label:'Halloween',edition:'SPÉCIALE HALLOWEEN',filmLabel:'film d’Halloween',poster:'./poster.svg',aiLabel:'L’IA maléfique invoque',questions:HALLOWEEN_QUESTIONS},
 christmas:{label:'Noël',edition:'SPÉCIALE NOËL',filmLabel:'film de Noël',poster:'./poster-christmas.svg',aiLabel:'Les lutins de l’IA emballent',questions:CHRISTMAS_QUESTIONS}
};
export const QUESTIONS=HALLOWEEN_QUESTIONS;
export function themeConfig(id='halloween'){if(!Object.hasOwn(THEMES,id))throw Error('Thématique inconnue.');return THEMES[id];}
export function themedRoom(hostId,theme='halloween',now=Date.now()){const config=themeConfig(theme);return {...newRoom(hostId,config.questions,now),theme};}
export const scoresVisible=room=>room?.phase==='finished';
export function imageLabels(film){return film.imagePlanVersion===3?['Affiche',film.theme==='christmas'?'Magie de Noël':'Jumpscare','Effet spécial',film.theme==='christmas'&&film.questionSetVersion>=2?'Grand final':'Scène WTF']:['Affiche','Jumpscare','Scène WTF et effet spécial'];}
export const fail=(message)=>{throw new Error(message)};
export function assertCursor(room,expected){if(!expected)return;for(const key of ['phase','question','filmIndex','voteOpen','voteClosed'])if(expected[key]!==room[key])fail('Le salon a déjà avancé. Attendez sa mise à jour avant de réessayer.');if(expected.revealedCount!==room.revealed.length)fail('Cette réponse a déjà été dévoilée.');}
export function newRoom(hostId,questions=QUESTIONS,now=Date.now()){return {hostId,theme:questions===CHRISTMAS_QUESTIONS?'christmas':'halloween',questionSetVersion:questions===CHRISTMAS_QUESTIONS?2:1,phase:'lobby',createdAt:now,questions,players:[],spectators:[],startedAt:null,question:0,revealed:[],voteOpen:false,voteClosed:false,voteCount:0,tallies:{},scores:{},films:[],filmIndex:0,winners:[]};}
export function join(room,id,name){if(room.players.some(p=>p.id===id)||room.spectators?.some(p=>p.id===id))return room; if(room.phase!=='lobby')fail('La partie a déjà commencé.');name=String(name||'').trim();if(name.length<2||name.length>24)fail('Le pseudo doit contenir entre 2 et 24 caractères.');if(room.players.length>=20)fail('Le salon est complet (20 joueurs).');if(room.players.some(p=>p.name.toLocaleLowerCase()===name.toLocaleLowerCase()))fail('Ce pseudo est déjà pris.');room.players.push({id,name,submitted:false,generation:'idle'});return room;}
export function validateAnswers(answers,questions){if(!Array.isArray(answers)||answers.length!==9||answers.some(a=>typeof a!=='string'||a.length>500))fail('Envoie neuf champs texte (500 caractères maximum chacun).');const clean=answers.map(a=>a.trim());if(clean[3]&&!(questions?.[3]?.options||[...CHRISTMAS_QUESTIONS[3].options,...HALLOWEEN_QUESTIONS[3].options]).includes(clean[3]))fail('Choisis un genre dans la liste.');return clean;}
export function answerAt(sub,index){return sub?.answers?.[index]?.trim()||(index===8?'Film sans titre':'Non renseigné');}
export function start(room,now=Date.now()){if(room.phase!=='lobby'||room.players.length<2)fail('Il faut au moins deux joueurs dans le salon.');room.phase='writing';room.startedAt=now;return room;}
export function beginReveal(room,{skipMissing=false}={}){
 if(room.phase!=='writing')fail('Les révélations ne peuvent pas commencer maintenant.');
 const missing=room.players.filter(p=>!p.submitted),submitted=room.players.filter(p=>p.submitted);
 if(missing.length&&!skipMissing)fail('Tous les joueurs doivent avoir envoyé leur film.');
 if(!submitted.length)fail('Il faut au moins un film envoyé pour continuer.');
 if(missing.length){room.spectators=[...(room.spectators||[]),...missing.map(p=>({id:p.id,name:p.name,reason:'missing_submission'}))];room.players=submitted;}
 room.phase='reveal';room.question=0;room.revealed=[];return room;
}
export function revealNext(room,submissions){if(room.phase!=='reveal'||room.voteOpen||room.voteClosed||room.revealed.length>=room.players.length)fail('Révélation indisponible.');const player=room.players[room.revealed.length];room.revealed.push({id:player.id,name:player.name,answer:answerAt(submissions[player.id],room.question)});return room;}
export function isGenreQuestion(room){return room.phase==='reveal'&&room.question===3;}
export function openVote(room){if(isGenreQuestion(room))fail('La question du genre ne fait pas l’objet d’un vote.');if(!['reveal','films'].includes(room.phase)||room.voteOpen||room.voteClosed)fail('Vote indisponible.');if(room.phase==='reveal'&&room.revealed.length!==room.players.length)fail('Dévoile toutes les réponses avant le vote.');if(room.phase==='films'&&room.filmIndex!==room.players.length-1)fail('Présente tous les films avant le vote final.');room.voteOpen=true;room.voteCount=0;return room;}
export function validateVote(room,voter,target){if(isGenreQuestion(room))fail('La question du genre ne fait pas l’objet d’un vote.');if(!['reveal','films'].includes(room.phase))fail('Le vote est fermé.');if(!room.voteOpen||room.voteClosed)fail('Le vote est fermé.');if(!room.players.some(p=>p.id===voter)||!room.players.some(p=>p.id===target))fail('Joueur inconnu.');if(voter===target)fail('Tu ne peux pas voter pour ton propre film.');}
export function closeVote(room,votes){if(isGenreQuestion(room))fail('La question du genre ne fait pas l’objet d’un vote.');if(!room.voteOpen)fail('Le vote n’est pas ouvert.');const counts={};for(const target of Object.values(votes)){counts[target]=(counts[target]||0)+1;}room.tallies=counts;room.voteOpen=false;room.voteClosed=true;if(room.phase==='reveal'){for(const [id,n]of Object.entries(counts))room.scores[id]=(room.scores[id]||0)+n;}else{const max=Math.max(0,...Object.values(counts));room.filmWinners=max?Object.keys(counts).filter(id=>counts[id]===max):[];for(const id of room.filmWinners)room.scores[id]=(room.scores[id]||0)+5;}return room;}
export function nextQuestion(room,submissions,{skipImages=false}={}){if(room.phase!=='reveal')fail('Révélation indisponible.');if(isGenreQuestion(room)){if(room.revealed.length!==room.players.length)fail('Dévoile tous les genres avant de continuer.');}else if(!room.voteClosed)fail('Clôture le vote avant de continuer.');if(room.question<8){room.question++;room.revealed=[];}else{if(!skipImages&&room.players.some(p=>!['ready','error','unavailable'].includes(p.generation)))fail('Les images sont encore en préparation.');room.phase='films';room.films=room.players.map(p=>({id:p.id,name:p.name,theme:room.theme||'halloween',questionSetVersion:room.questionSetVersion||1,imagePlanVersion:submissions[p.id]?.imagePlanVersion||2,title:answerAt(submissions[p.id],8),tagline:answerAt(submissions[p.id],3),images:submissions[p.id]?.images||[],synopsis:submissions[p.id]?.synopsis||'',synopsisStatus:submissions[p.id]?.synopsis?'ready':['error','unavailable'].includes(p.generation)?'error':'pending'}));room.filmIndex=0;}room.voteOpen=false;room.voteClosed=false;room.voteCount=0;room.tallies={};return room;}
export function finish(room){if(room.phase!=='films'||!room.voteClosed)fail('Clôture le vote final avant le palmarès.');const max=Math.max(...room.players.map(p=>room.scores[p.id]||0));room.winners=room.players.filter(p=>(room.scores[p.id]||0)===max).map(p=>p.id);room.phase='finished';return room;}

export function stop(room,now=Date.now()){if(['finished','stopped'].includes(room.phase))fail('La partie est déjà terminée.');room.phase='stopped';room.stoppedAt=now;room.voteOpen=false;room.voteClosed=true;room.winners=[];return room;}

export function exportReport(room,submissions,now=Date.now()){
 if(room.phase!=='finished')fail('Le récapitulatif est disponible après le palmarès.');
 return {version:1,theme:room.theme||'halloween',code:room.code||'',exportedAt:now,questions:room.questions.map(q=>q.title),films:room.players.map(p=>{
  const sub=submissions[p.id],film=room.films.find(f=>f.id===p.id);
  return {id:p.id,theme:room.theme||'halloween',questionSetVersion:room.questionSetVersion||1,author:p.name,title:sub?.answers?.[8]||film?.title||'Film sans titre',answers:room.questions.map((_,i)=>sub?.answers?.[i]||'Réponse indisponible'),synopsis:sub?.synopsis||film?.synopsis||'',imagePlanVersion:sub?.imagePlanVersion||film?.imagePlanVersion||2,images:[...(sub?.images||film?.images||[])].slice(0,4),points:room.scores[p.id]||0};
 }),winners:[...room.winners]};
}
