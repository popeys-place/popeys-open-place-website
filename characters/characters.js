window.__popCharactersBooted=false;
const createClient=window.supabase?.createClient;
if(!createClient){const label=document.getElementById('account-label');const login=document.getElementById('login-panel');const status=document.getElementById('login-status');if(label)label.textContent='Account service unavailable';if(login)login.hidden=false;if(status)status.textContent='The POP account library could not be loaded. Check your connection and reload.';throw new Error('Supabase browser library did not load');}
const SUPABASE_URL='https://xcariphntrpiwprxvjpq.popClient.co';
const SUPABASE_PUBLISHABLE_KEY='sb_publishable_Fp0z6sz8VNWYrFLpkHJwhQ_Lt6HRe8L';
const popClient=createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,lock:async(_name,_timeout,fn)=>await fn()}});
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
let edition=params.get('edition')==='3d'?'3d':'2d';
let currentUser=null,characters=[],selectedIds={'2d':null,'3d':null},loadSerial=0;
const storageKey=type=>'pop:selected-toon:'+type;
function savedSelection(type){try{return localStorage.getItem(storageKey(type));}catch{return null;}}
function saveSelection(type,id){try{if(id)localStorage.setItem(storageKey(type),id);else localStorage.removeItem(storageKey(type));}catch{}}
function setEdition(type){edition=type;document.querySelectorAll('.edition-tab').forEach(button=>button.classList.toggle('active',button.dataset.edition===type));$('edition-kicker').textContent=type.toUpperCase()+' EDITION';$('edition-title').textContent='Your POP'+type.toUpperCase()+' characters';$('edition-copy').textContent='Only POP'+type.toUpperCase()+' characters appear here. POP'+(type==='2d'?'3D':'2D')+' characters and saves stay separate.';loadCharacters();}
function renderCharacters(){
 const list=$('character-list');list.replaceChildren();$('slot-count').textContent=characters.length+' / 5 SLOTS';
 if(!characters.length){const empty=document.createElement('div');empty.className='empty-state';empty.textContent='No POP'+edition.toUpperCase()+' characters yet. Create your first character below.';list.append(empty);}
 if(!characters.some(character=>character.id===selectedIds[edition]))selectedIds[edition]=characters[0]?.id||null;
 for(const character of characters){
  const card=document.createElement('button');card.type='button';card.className='character-card'+(character.id===selectedIds[edition]?' selected':'');card.setAttribute('aria-pressed',String(character.id===selectedIds[edition]));
  const avatar=document.createElement('span');avatar.className='avatar';avatar.textContent=(character.toon_name||'?').slice(0,1).toUpperCase();
  const info=document.createElement('span');info.className='character-info';const name=document.createElement('strong');name.textContent=character.toon_name||'Unnamed character';const role=document.createElement('small');role.textContent='LEVEL '+Number(character.level||1)+' · NO ONE';const xp=document.createElement('small');xp.textContent=Number(character.xp??character.current_xp??0).toLocaleString()+' XP';info.append(name,role,xp);
  const mark=document.createElement('span');mark.className='selected-mark';mark.textContent=character.id===selectedIds[edition]?'SELECTED':'SELECT';
  card.append(avatar,info,mark);card.addEventListener('click',()=>selectCharacter(character.id));list.append(card);
 }
 $('create-panel').hidden=characters.length>=5;$('selection-status').textContent=selectedIds[edition]?'Selected: '+(characters.find(c=>c.id===selectedIds[edition])?.toon_name||'character')+'.':'Select a character to continue.';
 const continueButton=$('continue-button');continueButton.classList.toggle('disabled',!selectedIds[edition]);continueButton.setAttribute('aria-disabled',String(!selectedIds[edition]));
}
function selectCharacter(id){selectedIds[edition]=id;saveSelection(edition,id);renderCharacters();}
async function launchSelectedCharacter(){
 const toonId=selectedIds[edition];
 if(edition!=='2d'||!toonId){$('selection-status').textContent='Select a POP2D character before launching Dune.';return;}
 const character=characters.find(item=>item.id===toonId);
 if(!character||character.game_type!=='2d'){ $('selection-status').textContent='That character is not a verified POP2D character. Refresh and select again.';return; }
 let child=null,session=null,relayReady=false,finished=false,timeoutId=null;
 const targetOrigin='https://popeys-dune-sneak-peek.pages.dev';
 const cleanup=()=>{window.removeEventListener('message',onReady);if(timeoutId)window.clearTimeout(timeoutId);};
 const sendHandoff=()=>{
  if(finished||!relayReady||!session)return;
  finished=true;cleanup();
  child.postMessage({type:'POP_LAUNCH_HANDOFF',edition:'2d',selected_toon_id:toonId,refresh_token:session.refresh_token},targetOrigin);
  $('selection-status').textContent='Dune is opening with '+character.toon_name+'.';
 };
 const onReady=event=>{
  if(event.origin!==targetOrigin||event.source!==child)return;
  if(event.data?.type!=='POP_LAUNCH_READY'||event.data?.edition!=='2d')return;
  relayReady=true;sendHandoff();
 };
 window.addEventListener('message',onReady);
 child=window.open(targetOrigin+'/handoff.html','pop2d-launch');
 if(!child){cleanup();$('selection-status').textContent='Your browser blocked the launch window. Allow pop-ups for this site and try again.';return;}
 $('continue-button').classList.add('disabled');
 $('selection-status').textContent='Preparing secure Dune launch…';
 timeoutId=window.setTimeout(()=>{if(!finished){cleanup();child.close();$('selection-status').textContent='The secure launch connection timed out. Please try again.';}},15000);
 const {data,error}=await popClient.auth.getSession();
 session=data?.session;
 if(error||!session?.refresh_token||session.user?.id!==currentUser?.id){
  cleanup();child.close();$('selection-status').textContent='Your POP session could not be confirmed. Please sign in again.';return;
 }
 sendHandoff();
}

async function loadCharacters(){
 if(!currentUser)return;const type=edition;const serial=++loadSerial;$('selection-status').textContent='Loading your '+type.toUpperCase()+' characters…';
 const {data,error}=await popClient.from('toons').select('id,game_type,slot_number,toon_name,character_role,level,xp,current_xp,save_data,updated_at').eq('user_id',currentUser.id).eq('game_type',type).order('slot_number',{ascending:true});
 if(serial!==loadSerial||edition!==type)return;
 if(error){characters=[];renderCharacters();$('selection-status').textContent='Could not load characters: '+error.message;return;}
 characters=data||[];selectedIds[type]=savedSelection(type);
 if(!characters.some(c=>c.id===selectedIds[type])){selectedIds[type]=characters[0]?.id||null;saveSelection(type,selectedIds[type]);}
 renderCharacters();
}
$('create-form').addEventListener('submit',async event=>{
 event.preventDefault();if(!currentUser)return;const name=$('new-character-name').value.trim();
 if(name.length<3||name.length>16){$('create-status').textContent='Character names must be 3–16 characters.';return;}
 if(characters.length>=5){$('create-status').textContent='You have used all five slots for this edition.';return;}
 const occupied=new Set(characters.map(c=>Number(c.slot_number)));let slot=1;while(occupied.has(slot)&&slot<=5)slot++;
 if(slot>5){$('create-status').textContent='No free character slots remain.';return;}
 $('create-button').disabled=true;$('create-status').textContent='Creating your character…';
 const {data,error}=await popClient.from('toons').insert({user_id:currentUser.id,game_type:edition,slot_number:slot,toon_name:name,character_role:'no_one'}).select('id').single();
 $('create-button').disabled=false;
 if(error){$('create-status').textContent=error.code==='23505'?'That character slot was just taken. Refresh and try again.':'Could not create character: '+error.message;return;}
 $('new-character-name').value='';await loadCharacters();selectCharacter(data.id);$('create-status').textContent='Character created and selected.';
});
$('login-form').addEventListener('submit',async event=>{event.preventDefault();$('login-status').textContent='Signing in…';const {error}=await popClient.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value});$('login-status').textContent=error?error.message:'';});
$('signout').addEventListener('click',async()=>{await popClient.auth.signOut();});
document.querySelectorAll('.edition-tab').forEach(button=>button.addEventListener('click',()=>setEdition(button.dataset.edition)));
setEdition(edition);
$('continue-button').addEventListener('click',event=>{event.preventDefault();if(!selectedIds[edition])return;saveSelection(edition,selectedIds[edition]);if(edition==='2d')launchSelectedCharacter();else $('selection-status').textContent='POP3D direct launch will be connected when its game handoff is ready.';});
function renderSession(session){$('startup-progress')?.classList.add('done');currentUser=session?.user||null;const signedIn=!!currentUser;$('login-panel').hidden=signedIn;$('character-app').hidden=!signedIn;$('signout').hidden=!signedIn;$('account-label').textContent=signedIn?(currentUser.email||'POP member'):'Not signed in';if(signedIn)loadCharacters();else{characters=[];selectedIds={'2d':null,'3d':null};loadSerial++;}}
let sessionResolved=false;
const sessionFallback=window.setTimeout(()=>{if(!sessionResolved){$('account-label').textContent='Account check timed out. Please reload.';$('login-panel').hidden=false;$('character-app').hidden=true;}},10000);
popClient.auth.onAuthStateChange((_event,session)=>{sessionResolved=true;window.clearTimeout(sessionFallback);renderSession(session);});
popClient.auth.getSession().then(({data,error})=>{sessionResolved=true;window.clearTimeout(sessionFallback);if(error)throw error;renderSession(data.session);}).catch(error=>{sessionResolved=true;window.clearTimeout(sessionFallback);$('account-label').textContent='Account check failed. Please sign in again.';$('login-panel').hidden=false;$('character-app').hidden=true;$('login-status').textContent=error?.message||'Could not check your POP account.';});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
window.__popCharactersBooted=true;
