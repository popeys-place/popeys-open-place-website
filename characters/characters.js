window.__popCharactersBooted=false;
const createClient=window.supabase?.createClient;
if(!createClient){const label=document.getElementById('account-label');const login=document.getElementById('login-panel');const status=document.getElementById('login-status');if(label)label.textContent='Account service unavailable';if(login)login.hidden=false;if(status)status.textContent='The POP account library could not be loaded. Check your connection and reload.';throw new Error('Supabase browser library did not load');}
const SUPABASE_URL='https://xcariphntrpiwprxvjpq.supabase.co';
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
 $('create-panel').hidden=characters.length>=5;$('create-open-button').hidden=false;$('create-form').hidden=true;$('selection-status').textContent=selectedIds[edition]?'Selected: '+(characters.find(c=>c.id===selectedIds[edition])?.toon_name||'character')+'.':'Select a character to continue.';
 $('delete-character-button').disabled=!selectedIds[edition];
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
 const {data,error}=await popClient.rpc('list_pop_toons',{p_game_type:type});
 if(serial!==loadSerial||edition!==type)return;
 if(error){characters=[];renderCharacters();$('selection-status').textContent='Could not load characters: '+error.message;return;}
 characters=data||[];selectedIds[type]=savedSelection(type);
 if(!characters.some(c=>c.id===selectedIds[type])){selectedIds[type]=characters[0]?.id||null;saveSelection(type,selectedIds[type]);}
 renderCharacters();
 if(!$('trash-panel').hidden)await loadTrash();
}
async function loadTrash(){
 const panel=$('trash-panel');if(panel.hidden||!currentUser)return;
 $('trash-status').textContent='Loading deleted characters…';
 const {data,error}=await popClient.rpc('list_pop_toon_trash',{p_game_type:edition});
 const list=$('trash-list');list.replaceChildren();
 if(error){$('trash-status').textContent='Could not load Trash Bin: '+error.message;return;}
 if(!data?.length){$('trash-status').textContent='Your Trash Bin is empty.';return;}
 $('trash-status').textContent='';
 for(const toon of data){
  const item=document.createElement('div');item.className='trash-item';
  const details=document.createElement('div');details.className='trash-details';
  const name=document.createElement('strong');name.textContent=toon.toon_name||'Unnamed character';
  const expiry=document.createElement('small');const remaining=Math.max(0,Math.ceil((new Date(toon.purge_at).getTime()-Date.now())/86400000));expiry.textContent='Permanently lost in '+remaining+' day'+(remaining===1?'':'s');
  details.append(name,expiry);
  const restore=document.createElement('button');restore.type='button';restore.className='secondary-button';restore.textContent='RESTORE';restore.addEventListener('click',()=>restoreCharacter(toon.id,restore));
  item.append(details,restore);list.append(item);
 }
}
async function restoreCharacter(id,button){
 button.disabled=true;$('trash-status').textContent='Restoring character…';
 const {error}=await popClient.rpc('restore_pop_toon',{p_toon_id:id});
 button.disabled=false;
 if(error){$('trash-status').textContent=error.message;return;}
 $('trash-status').textContent='Character restored.';
 selectedIds[edition]=id;saveSelection(edition,id);
 await loadCharacters();await loadTrash();
}
async function moveSelectedToTrash(){
 const toon=characters.find(item=>item.id===selectedIds[edition]);
 if(!toon)return;
 if(!window.confirm('Move '+toon.toon_name+' to the Trash Bin? It will be permanently deleted after 7 days unless restored. You can restore only one character per account per day.'))return;
 const button=$('delete-character-button');button.disabled=true;
 $('selection-status').textContent='Moving character to Trash Bin…';
 const {error}=await popClient.rpc('delete_pop_toon',{p_toon_id:toon.id});
 if(error){$('selection-status').textContent='Could not delete character: '+error.message;button.disabled=false;return;}
 saveSelection(edition,null);selectedIds[edition]=null;
 $('selection-status').textContent=toon.toon_name+' moved to the Trash Bin. You have 7 days to restore it.';
 await loadCharacters();$('trash-panel').hidden=false;$('trash-toggle').textContent='CLOSE TRASH BIN';await loadTrash();
}
$('delete-character-button').addEventListener('click',moveSelectedToTrash);
$('trash-toggle').addEventListener('click',async()=>{
 $('trash-panel').hidden=!$('trash-panel').hidden;
 $('trash-toggle').textContent=$('trash-panel').hidden?'OPEN TRASH BIN':'CLOSE TRASH BIN';
 if(!$('trash-panel').hidden)await loadTrash();
});
function openCreator(){
 if(edition!=='2d'){$('create-status').textContent='POP3D appearance choices will be added after its character system is inspected.';return;}
 $('create-form').hidden=false;$('create-open-button').hidden=true;$('new-character-name').focus();updatePreview();
}
function closeCreator(){ $('create-form').hidden=true;$('create-open-button').hidden=false;$('create-status').textContent=''; }
function updatePreview(){
 const gender=$('new-character-gender').value,hair=$('new-character-hair').value;
 const preview=$('creator-avatar');preview.dataset.gender=gender;preview.dataset.hair=hair;
 preview.setAttribute('aria-label',gender+' character with '+hair.toLowerCase()+' hair');
 $('preview-caption').textContent=gender+' · '+hair+' hair · Nobody · Level 1';
}
$('create-open-button').addEventListener('click',openCreator);
$('creator-cancel').addEventListener('click',closeCreator);
$('new-character-gender').addEventListener('change',updatePreview);
$('new-character-hair').addEventListener('change',updatePreview);
$('create-form').addEventListener('submit',async event=>{
 event.preventDefault();if(!currentUser)return;const name=$('new-character-name').value.trim();
 const gender=$('new-character-gender').value,hair=$('new-character-hair').value;
 if(name.length<3||name.length>16){$('create-status').textContent='Character names must be 3–16 characters.';return;}
 if(characters.length>=5){$('create-status').textContent='You have used all five slots for this edition.';return;}
 if(edition!=='2d'){$('create-status').textContent='POP3D customisation is not enabled until its appearance format is verified.';return;}
 $('create-button').disabled=true;$('create-status').textContent='Creating your character…';
 const {data,error}=await popClient.rpc('create_pop_toon',{p_game_type:edition,p_toon_name:name,p_gender:gender,p_hair_colour:hair});
 $('create-button').disabled=false;
 if(error){$('create-status').textContent=error.code==='23505'?'That character name is already taken. Choose another name.':'Could not create character: '+error.message;return;}
 $('new-character-name').value='';closeCreator();await loadCharacters();selectCharacter(data);$('create-status').textContent='Character created and selected.';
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
