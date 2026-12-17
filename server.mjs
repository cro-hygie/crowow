import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {parseEnv} from 'node:util'

const file = name => readFileSync(new URL(name,import.meta.url),'utf8')
let token, expiry=0
async function authenticate(){
  if(token && Date.now()<expiry) return token
  const {BLIZZARD_CLIENT_ID:id,BLIZZARD_CLIENT_SECRET:secret}=parseEnv(file('.env'))
  if(!id || !secret) throw Error('Renseigne les deux identifiants dans .env puis réessaie.')
  const response=await fetch('https://oauth.battle.net/token',{
    method:'POST',signal:AbortSignal.timeout(12000),redirect:'error',
    headers:{Authorization:'Basic '+Buffer.from(id+':'+secret).toString('base64')},
    body:new URLSearchParams({grant_type:'client_credentials'})
  })
  if(!response.ok) throw Error('Authentification Battle.net refusée ('+response.status+'). Vérifie le fichier .env.')
  const result=await response.json()
  if(!result.access_token) throw Error('Jeton Battle.net indisponible.')
  expiry=Date.now()+(result.expires_in-60)*1000
  return token=result.access_token
}
async function character(name){
  const slug=name.trim().toLowerCase().replace(/\s+/g,'-')
  if(!/^[\p{L}’']{1,30}-[\p{L}’']{1,30}$/u.test(slug)) throw Error('Indique le prénom et le nom du personnage.')
  const authorization='Bearer '+await authenticate()
  async function get(path){
    const res=await fetch('https://eu.api.blizzard.com/profile/wow/character/'+encodeURIComponent(slug)+path+'?namespace=profile-forever-eu&locale=fr_FR',{
      headers:{authorization},signal:AbortSignal.timeout(12000),redirect:'error'
    })
    if(res.status===401) expiry=0
    if(res.status===404) throw Error('Personnage introuvable sur Forever EU. Vérifie le nom, le niveau et la déconnexion en jeu.')
    if(!res.ok) throw Error('Erreur Blizzard ('+res.status+').')
    return res.json()
  }
  const p=await get('')
  if(!p.level || !p.character_class?.name) throw Error('Profil Blizzard incomplet.')
  const professions=await get('/professions').catch(()=>null)
  const jobs=professions?.primaries?.map(j=>{
    const rank=j.tiers?.at(-1)??j
    return [j.profession?.name??j.name??'',rank.skill_points??'']
  })??null
  return {level:p.level,classe:p.character_class.name,jobs}
}
const assets=new Map([['/',['index.html','text/html']],['/fort.svg',['fort.svg','image/svg+xml']]])
createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  if(req.method!=='GET'||req.headers.host!=='127.0.0.1:3000'||req.headers['sec-fetch-site']==='cross-site')return res.writeHead(403).end()
  const url=new URL(req.url,'http://127.0.0.1:3000')
  const asset=assets.get(url.pathname)
  if(asset)return res.writeHead(200,{'Content-Type':asset[1]+'; charset=utf-8'}).end(file(asset[0]))
  if(url.pathname!=='/api/character')return res.writeHead(404).end()
  res.setHeader('Content-Type','application/json; charset=utf-8')
  try{res.end(JSON.stringify(await character(url.searchParams.get('name')||'')))}
  catch(e){res.writeHead(502).end(JSON.stringify({error:e.constructor===Error&&!e.code?e.message:'Connexion à Blizzard impossible. Vérifie le réseau et le fichier .env.'}))}
}).listen(3000,'127.0.0.1',()=>console.log('CroWoW   http://127.0.0.1:3000'))
