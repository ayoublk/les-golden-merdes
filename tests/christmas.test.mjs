import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as game from '../functions/core.mjs';
import {briefRequest,imageRequest,validateBrief,safeImageRequest} from '../image-functions/provider.mjs';
import {emergencyBrief,seasonalSafetyInstructions,safetyContext} from '../image-functions/safety.mjs';

const answers=['Réalisatrice','Casting','Un astronaute perdu','comédie familiale','La hotte a disparu','Des cadeaux lumineux traversent la place','Un renne en carton sur des fils','Le village se retrouve autour du dernier cadeau','Noël en kit'];
test('new rooms use Christmas questions; existing Halloween questionnaires still validate separately',()=>{
 assert.equal(game.themedRoom('host').theme,'halloween');assert.throws(()=>game.themedRoom('host','inconnu'));const room=game.themedRoom('host','christmas');assert.equal(room.theme,'christmas');assert.equal(room.questions.length,9);assert.equal(room.questions[2].title,'Quel personnage inattendu débarque au réveillon ?');assert.equal(room.questions[4].title,'Quel obstacle menace de gâcher Noël dans votre film ?');assert.equal(room.questions[7].title,'Tout mène à ce moment : à quoi ressemble votre grand final ?');
 assert.deepEqual(game.validateAnswers(answers,room.questions),answers);
 assert.throws(()=>game.validateAnswers(answers.map((a,i)=>i===3?'slasher':a),room.questions));
 const old=game.newRoom('host',game.HALLOWEEN_QUESTIONS);assert.equal(old.theme,'halloween');
 assert.equal(game.validateAnswers(answers.map((a,i)=>i===3?'slasher':a),old.questions)[3],'slasher');
 assert.throws(()=>game.validateAnswers(answers,old.questions));
});
test('Christmas prompts keep the spoiler, obstacle and miracle in separate roles and scenes',()=>{
 const request=briefRequest(answers,undefined,'Lutin','christmas'),facts=JSON.parse(request.input).filmFacts;
 assert.equal(facts.unexpectedGuest,answers[2]);assert.equal(facts.obstacle,answers[4]);assert.equal(facts.magicalMoment,answers[5]);
 assert.equal(facts.firstVictimPerformer,undefined);assert.equal(facts.spoilerPerformer,undefined);assert.equal(facts.grandFinal,answers[7]);assert.equal(facts.wtfScene,undefined);assert.equal(facts.jumpscare,undefined);
 assert.match(request.instructions,/scene1 illustrates ONLY filmFacts.magicalMoment/);assert.match(request.instructions,/scene3 illustrates ONLY filmFacts.grandFinal/);assert.ok(!request.instructions.includes('character who spoils Christmas'));const legacy=JSON.parse(briefRequest(answers,undefined,'Lutin','christmas',1).input).filmFacts;assert.equal(legacy.spoilerPerformer,answers[2]);assert.equal(legacy.wtfScene,answers[7]);
 const brief=validateBrief(emergencyBrief('christmas'));
 const sub={theme:'christmas',questionSetVersion:2,imagePlanVersion:3,answers,artDirection:brief,images:['poster.png']};
 for(const [step,index]of [['scene1',5],['scene2',6],['scene3',7]]){
  const prompt=imageRequest(sub,step).body.prompt;
  const data=JSON.parse(prompt.split('AUTHORITATIVE ORIGINAL DATA: ')[1].split('\n')[0]);
  assert.equal(data.originalAnswer,answers[index]);assert.equal(data.sourceQuestion,index+1);assert.match(prompt,/Christmas film/);assert.ok(!prompt.includes('Halloween'));
  for(const other of [5,6,7].filter(i=>i!==index))assert.ok(!prompt.includes(answers[other]));
 }
 const oldSub={...sub,questionSetVersion:1};const oldPrompt=imageRequest(oldSub,'scene3').body.prompt;const oldData=JSON.parse(oldPrompt.split('AUTHORITATIVE ORIGINAL DATA: ')[1].split('\n')[0]);assert.equal(oldData.purpose,'wtfScene');assert.equal(game.imageLabels(oldSub)[3],'Scène WTF');assert.match(safeImageRequest(brief,'scene1',{theme:'christmas'}).body.prompt,/Christmas/);
 assert.ok(!seasonalSafetyInstructions('christmas').includes('Halloween'));
 assert.match(safetyContext(sub,'scene1').purpose,/Christmas/);
});
test('a full Christmas game hides running scores but retains all scoring and themed PDF metadata',()=>{
 const room=game.themedRoom('host','christmas');game.join(room,'a','Alice');game.join(room,'b','Bob');game.start(room);
 const subs=Object.fromEntries(room.players.map(p=>{p.submitted=true;p.generation='ready';return [p.id,{theme:'christmas',imagePlanVersion:3,answers,images:[]}];}));
 game.beginReveal(room);
 for(let q=0;q<9;q++){
  room.players.forEach(()=>game.revealNext(room,subs));assert.equal(game.scoresVisible(room),false);
  if(q!==3){game.openVote(room);game.closeVote(room,{a:'b'});assert.equal(game.scoresVisible(room),false);}
  game.nextQuestion(room,subs);
 }
 assert.equal(room.scores.b,8);assert.equal(room.films[0].theme,'christmas');
 assert.deepEqual(game.imageLabels(room.films[0]),['Affiche','Magie de Noël','Effet spécial','Grand final']);
 room.filmIndex=1;game.openVote(room);game.closeVote(room,{a:'b'});assert.equal(game.scoresVisible(room),false);
 game.finish(room);assert.equal(game.scoresVisible(room),true);assert.equal(room.scores.b,13);
 const report=game.exportReport(room,subs);assert.equal(report.theme,'christmas');assert.equal(report.films[0].theme,'christmas');assert.deepEqual(report.winners,['b']);
 assert.equal(game.imageLabels({imagePlanVersion:3})[1],'Jumpscare');
});
