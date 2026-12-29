/* Primeiro acesso: cria as tabelas, a empresa e o usuário master.
   Só funciona com a chave SETUP_KEY (secret do Worker) e enquanto não existir nenhum usuário. */
import {SCHEMA} from './schema.js';
const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const fail=(m,s=400)=>json({error:m},s);
const digest=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
async function sameKey(a,b){const [x,y]=[await digest(a),await digest(b)];let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;}
const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
async function installed(db){const t=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='app_users'").first();if(!t)return false;return !!(await db.prepare('SELECT id FROM app_users LIMIT 1').first());}
export async function handleSetup(req,env,{passwordHash}){const db=env.DB;
 if(req.method==='GET')return json({instalado:await installed(db),chave:!!env.SETUP_KEY});
 if(req.method!=='POST')return fail('Método inválido.',405);
 if(!env.SETUP_KEY)return fail('Falta criar o secret SETUP_KEY no painel da Cloudflare. Veja o LEIA-ME.',503);
 const b=await req.json().catch(()=>({}));
 if(!await sameKey(String(b.chave||''),env.SETUP_KEY))return fail('Chave de instalação incorreta.',403);
 if(await installed(db))return fail('O sistema já foi instalado. Entre com seu usuário e senha.',409);
 const empresa=clean(b.empresa,150),unidade=clean(b.unidade,150)||empresa,nome=clean(b.nome,120),usuario=clean(b.usuario,100).toLowerCase(),senha=String(b.senha||'');
 if(!empresa||!nome)return fail('Informe a empresa e o seu nome.');
 if(!/^[a-z0-9._-]{3,100}$/.test(usuario))return fail('Usuário: use só letras, números, ponto, traço ou sublinhado (mínimo 3).');
 if(senha.length<12)return fail('A senha precisa ter pelo menos 12 caracteres.');
 await db.batch(SCHEMA.map(s=>db.prepare(s)));
 const org=crypto.randomUUID(),farm=crypto.randomUUID(),user=crypto.randomUUID();
 await db.batch([
  db.prepare('INSERT INTO organizations(id,name) VALUES(?,?)').bind(org,empresa),
  db.prepare('INSERT INTO farms(id,organization_id,name) VALUES(?,?,?)').bind(farm,org,unidade),
  db.prepare("INSERT INTO app_users(id,organization_id,display_name,email,username,password_hash,role,active) VALUES(?,?,?,?,?,?,'OWNER',1)").bind(user,org,nome,user+'@users.stratechne.invalid',usuario,await passwordHash(senha)),
  db.prepare("INSERT INTO user_farm_access(id,organization_id,user_id,farm_id,access_level,active) VALUES(?,?,?,?,'ADMIN',1)").bind(crypto.randomUUID(),org,user,farm)]);
 return json({ok:true},201);}
