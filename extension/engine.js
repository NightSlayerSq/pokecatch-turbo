;(() => {
"use strict";
const __wmods = Object.create(null);
(function(__mods){__mods["rng"]=(()=>{const INV_2_POW_53=1.0 / 9007199254740992.0
const POW_2_21=2097152.0
function splitmix64(x){x=(x + 0x9e3779b97f4a7c15n)&0xffffffffffffffffn
let z=x^(x>>30n)
z=(z*0xbf58476d1ce4e5b9n)&0xffffffffffffffffn
z=z^(z>>27n)
z=(z*0x94d049bb133111ebn)&0xffffffffffffffffn
z=z^(z>>31n)
return[x,z]
}
class Rng{constructor(seed=42,stream=0){const s64=typeof seed==="bigint"?BigInt.asUintN(64,seed):BigInt.asUintN(64,BigInt(Math.trunc(Number(seed)||0)))
const st64=typeof stream==="bigint"?BigInt.asUintN(64,stream):BigInt.asUintN(64,BigInt(Math.trunc(stream)))
let x=BigInt.asUintN(64,s64^BigInt.asUintN(64,st64*0x9e3779b97f4a7c15n + 0x517cc1b727220a95n))
this.st=new Uint32Array(8)
for(let i=0;i<4;i++){let z
;[x,z]=splitmix64(x)
this.st[i*2]=Number(z&0xffffffffn)
this.st[i*2 + 1]=Number((z>>32n)&0xffffffffn)
}
this.lastLo=0
this.lastHi=0
}
nextU64Parts(){const st=this.st
const lo0=st[0]
const hi0=st[1]
const lo1=st[2]
const hi1=st[3]
let lo2=st[4]
let hi2=st[5]
let lo3=st[6]
let hi3=st[7]
const loSum=lo0 + lo3
const sumLo=loSum>>>0
const c1=loSum>0xffffffff?1:0
const sumHi=(hi0 + hi3 + c1)>>>0
const rHi=((sumHi<<23)|(sumLo>>>9))>>>0
const rLo=((sumLo<<23)|(sumHi>>>9))>>>0
const resLoSum=rLo + lo0
this.lastLo=resLoSum>>>0
const c2=resLoSum>0xffffffff?1:0
this.lastHi=(rHi + hi0 + c2)>>>0
const tHi=((lo1>>>15)|(hi1<<17))>>>0
const tLo=(lo1<<17)>>>0
lo2=(lo2^lo0)>>>0
hi2=(hi2^hi0)>>>0
lo3=(lo3^lo1)>>>0
hi3=(hi3^hi1)>>>0
const nextLo1=(lo1^lo2)>>>0
const nextHi1=(hi1^hi2)>>>0
const nextLo0=(lo0^lo3)>>>0
const nextHi0=(hi0^hi3)>>>0
lo2=(lo2^tLo)>>>0
hi2=(hi2^tHi)>>>0
const nextHi3=((lo3<<13)|(hi3>>>19))>>>0
const nextLo3=((hi3<<13)|(lo3>>>19))>>>0
st[0]=nextLo0
st[1]=nextHi0
st[2]=nextLo1
st[3]=nextHi1
st[4]=lo2
st[5]=hi2
st[6]=nextLo3
st[7]=nextHi3
}
nextDouble(){this.nextU64Parts()
const top53=this.lastHi*POW_2_21 + (this.lastLo>>>11)
return top53*INV_2_POW_53
}
nextIndex(n){return Math.trunc(this.nextDouble()*n)
}
}
function jsRound(x){return Math.floor(x + 0.5)
}
function jsFnv1a(str){let h=2166136261
const s=String(str??"")
for(let i=0;i<s.length;i++){h^=s.charCodeAt(i)&0xff
h=Math.imul(h,16777619)>>>0
}
return h>>>0
}
return{Rng,jsRound,jsFnv1a}
})()
__mods["data_loader"]=(()=>{const NUM_TYPES=18
const MAX_BATTLE_MONS=16
const MAX_QUEUE_ITEMS=32
const TYPE_NAMES=["normal","fire","water","grass","electric","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"]
const TypeId={NONE: -1,NORMAL:0,FIRE:1,WATER:2,GRASS:3,ELECTRIC:4,ICE:5,FIGHTING:6,POISON:7,GROUND:8,FLYING:9,PSYCHIC:10,BUG:11,ROCK:12,GHOST:13,DRAGON:14,DARK:15,STEEL:16,FAIRY:17
}
const MoveCat={PHYS:0,SPEC:1,STATUS:2
}
const StatusKind={NONE:0,BURN:1,POISON:2,SLEEP:3,FREEZE:4,PARALYSIS:5,CONFUSION:6,TRI:7
}
const STATUS_TO_STR=["","burn","poison","sleep","freeze","paralysis","confusion","tri"]
function statusToStr(s){return STATUS_TO_STR[s]||""
}
function strToStatus(s){if(s==="burn")return StatusKind.BURN
if(s==="poison")return StatusKind.POISON
if(s==="sleep")return StatusKind.SLEEP
if(s==="freeze")return StatusKind.FREEZE
if(s==="paralysis")return StatusKind.PARALYSIS
if(s==="confusion")return StatusKind.CONFUSION
if(s==="tri")return StatusKind.TRI
return StatusKind.NONE
}
const MultiHitKind={SINGLE:0,FIXED:1,RANGE_2_5:2,ARRAY:3
}
const BattleKind={WILD:0,TRAINER:1,GYM:2,STATIC:3
}
const PERMANENT_MEGA_IDS=new Set([71501,71502,73801,73811,73821,73831,73841,77191])
const FAST_DEX_LIMIT=1024
const LEVEL_DIFF_MAX=128
const RANK_POW_MAX=12
const STATUS_RESIST_MAX=32
function createDefaultConfig(){const nightDamage=new Float64Array(NUM_TYPES)
nightDamage.fill(1.0)
nightDamage[TypeId.GHOST]=1.1
nightDamage[TypeId.DARK]=1.1
return{teamSize:6,maxLevel:100,shinyStatBonus:0.1,rankMax:5,rankStat:1.15,hpLevelScale:1.5,hpLevelMax:2.5,hpBoost:1.1,levelGap:1.06,typeEffMin:0.0,typeEffMax:4.0,critChance:1.0 / 24.0,critMult:1.5,gymDamage:1.3,gymHpMult:1.3,gymTeamExp:0.7,enemyHpPerAlly:0.7,bossZoneTotal:1.0,enemyDmgWild:0.85,enemyDmgTrainer:0.9,enemyDmgStatic:1.0,gymTrainerDmg:0.8,doubleChance:0.3,tripleChance:0.15,tripleRegions:new Set(["unova"]),lzHp:3.0,lzPower:0.5,lzRoamHp:4.0,lzRoamPower:0.6,lzCounter:0.3,lzRage:8,lzBurst:1.0,lzAura:1.0,lzRageTeam:true,towerAbove:10,raidAura:1.0,raidLegends:1,eliteHurt:[60,44,48,52,56,60],eliteResist:[1.0,0.92,0.84,0.76,0.68,0.6],eliteHp:[1.0,1.0,1.0,1.0,1.0,1.0],elitePower:[1.0,1.0,1.0,1.0,1.0,1.0],eliteLeaguePower:[1.0,1.0,1.0,1.0,1.0,1.0],eliteLegends:1,eliteOver:0.1,shinyDexMax:0.2,elitePMin:0.4,elitePMax:2.2,mchPower:0.6,mchHp:4.0,statusBurnAtk:0.75,statusPoisonSpa:0.75,statusSleepDef:0.75,statusFreezeSpd:0.75,statusDotTurns:5,statusParaTurns:3,bossStatusHurt:60.0,bossStatusDotTurns:4,bossStatusLockMax:2,bossStatusLockCd:2,bossStatusParaBlock:0.2,bossFadeSleep:[2,1],bossFadeFreeze:[2,1],bossFadePara:[3,2,1],statusMoveChance:0.3,statusResistStep:0.6,statusResistFloor:0.25,statusResistEdgeLands:6,statusSure:0.15,statusTeam:[1.0,0.5],statusParaCost:1.0,fullParaChance:0.25,thawChance:0.2,confusionSelfHit:0.33,stallRounds:8,maxRounds:200,accCurveLo:40.0,accCurveHi:150.0,accCurveMin:80.0,multiHitOdds:[0.35,0.35,0.15,0.15],tasteMax:25.0,tasteCap:0.2,tasteLin:0.4,tasteDis0:0.2,ugFloors:1000,ugLootMult:1.2,ugRankXp:1.5,ugLv0:30,ugStep:0.7,ugOver:0.007,ugDeepFrom:200,ugDeepOver:0.002,ugHasFoeRanks:false,ugFoeRanksFrom:100,ugFoeRanksEvery:50,ugFoeRanksAfter:0.01,ugExtraFrom:250,ugExtraTo:400,ugExtraMax:2,ugCamp:0.17,ugGuardEvery:10,ugGuardMult:2.0,ugWallMs:45000.0,ugFloorExtra:0.83,ugWallSlow:[1.8,1.8,1.2,1.0],ugWallFrom:[[25,40000.0],[50,35000.0],[75,30000.0],[100,25000.0],[150,10000.0]
],ugStartBonus:[[50,1.05],[75,1.1],[100,1.15],[150,1.3]
],gemPrice:[100,170,340,1000,5000],ugWallTotalFull:[866.8,840.25,815.55,791.5,758.9,725.6,725.8],ugGuardTotalFull:[46.8,55.25,65.55,62.0,85.9,88.6,88.8],xpLowBelow:10,xpLowMax:3.0,xpWinsPerLevel:15.0,xpGrowthFrom:10,xpScale:3.0,xpGrowthExtra:1.0,chapterTimeRatio:Math.pow(40.0,1.0 / 13.0),xpLevelGrowth:Math.pow(40.0,1.0 / 104.0),xpBaseRef:60.0,xpActiveBonus:1.1,regionXpSinnoh:1.35,regionXp:{kanto:1.0,johto:1.25,hoenn:1.25,sinnoh:1.35,unova:1.35,kalos:1.35},bloc:{team:10,riposteS:150.0,hitS:1.1,specialS:12.0,specialX:3.0,bossS:5.0,spreadX:0.5,like:0.2,bst:560.0,hpK:200.0,teamK:1.0,bossK:1.0,multiTaste:"all",steps:[{lv:50,r:0,hpMult:1.0,g:0,rb:0},{lv:70,r:0,hpMult:1.0,g:1,rb:0},{lv:85,r:0,hpMult:1.0,g:2,rb:0},{lv:100,r:0,hpMult:1.0,g:2,rb:0},{lv:100,r:1,hpMult:1.0,g:3,rb:0},{lv:100,r:2,hpMult:1.0,g:3,rb:0},{lv:100,r:3,hpMult:1.0,g:4,rb:0},{lv:100,r:4,hpMult:1.0,g:5,rb:0},{lv:100,r:5,hpMult:1.0,g:0,rb:3},{lv:100,r:6,hpMult:1.0,g:2,rb:0},{lv:100,r:7,hpMult:1.0,g:2,rb:0},{lv:100,r:8,hpMult:1.0,g:2,rb:0},{lv:100,r:9,hpMult:1.0,g:2,rb:0},{lv:100,r:10,hpMult:1.0,g:2,rb:0}
],multiSteps:[{lv:50,r:0,hpMult:1.0,g:0,rb:0},{lv:70,r:0,hpMult:1.0,g:2,rb:0},{lv:78,r:0,hpMult:0.3,g:0,rb:1},{lv:85,r:0,hpMult:1.0,g:3,rb:0},{lv:92,r:0,hpMult:0.3,g:0,rb:1},{lv:100,r:0,hpMult:1.0,g:3,rb:0},{lv:100,r:1,hpMult:1.0,g:4,rb:0},{lv:100,r:1.5,hpMult:0.3,g:0,rb:1},{lv:100,r:2,hpMult:1.0,g:4,rb:0},{lv:100,r:2.5,hpMult:0.3,g:0,rb:1},{lv:100,r:3,hpMult:1.0,g:5,rb:0},{lv:100,r:4,hpMult:1.0,g:5,rb:0},{lv:100,r:5,hpMult:1.0,g:0,rb:1},{lv:100,r:6,hpMult:1.0,g:2,rb:0},{lv:100,r:7,hpMult:1.0,g:2,rb:0},{lv:100,r:8,hpMult:1.0,g:2,rb:0},{lv:100,r:9,hpMult:1.0,g:2,rb:0},{lv:100,r:10,hpMult:1.0,g:2,rb:0}
],bossMoves:new Map(),spreadMoves:new Set(["earthquake","heat-wave","hyper-voice","water-spout"])
},teamApart:[[643,[64602]],[644,[64601]]
],weatherDamage:new Map(),nightDamage,drainMoves:new Map()
}
}
function makeTypeArrayFillOne(){const a=new Float64Array(NUM_TYPES)
a.fill(1.0)
return a
}
function asNum(v,def){return v!==undefined&&v!==null&&Number.isFinite(Number(v))?Number(v):def
}
function asInt(v,def){return v!==undefined&&v!==null&&Number.isFinite(Number(v))?Math.trunc(Number(v)):def
}
function resolveGlobalZhPokemonMap(){try{const w=typeof unsafeWindow!=="undefined"?unsafeWindow:typeof window!=="undefined"?window:globalThis
return w?.I18N_DATA?.["zh-Hans"]?.pokemon||null
}catch{return null
}
}
const MEGA_XY_SUFFIX={70061:"X",70062:"Y",71501:"X",71502:"Y"}
const UNOWN_EXTRA_CHARS="ABCDEFGHIJKLMNOPQRSTUVWXYZ!?"
const ARCEUS_TYPES_ZH="火|水|草|电|冰|格斗|毒|地面|飞行|超能力|虫|岩石|幽灵|龙|恶|钢|妖精".split("|")
const FIXED_FORM_NAMES_ZH={17201:"刺刺耳皮丘",64601:"暗黑酋雷姆",64602:"焰白酋雷姆",72001:"胡帕（解放胡帕）",90025:"小智帽皮卡丘",90125:"圣诞皮卡丘",90225:"插画家皮卡丘"
}
function applyPokemonNamesZh(gd,pokemonMap){if(!gd||!pokemonMap||typeof pokemonMap!=="object")return 0
const pickZh=entry=>(Array.isArray(entry)?entry[0]:typeof entry==="string"?entry:"")
let updated=0
const list=gd.speciesById?gd.speciesById.values():[]
for(const sp of list){if(!sp)continue
if(sp.nameZh&& /[\u4e00-\u9fff]/.test(sp.nameZh)&&(!FIXED_FORM_NAMES_ZH[sp.id]||sp.nameZh===FIXED_FORM_NAMES_ZH[sp.id])){if(!sp.name_zh)sp.name_zh=sp.nameZh
continue
}
let resolved=pickZh(pokemonMap[sp.id])
if(!resolved&&FIXED_FORM_NAMES_ZH[sp.id]){resolved=FIXED_FORM_NAMES_ZH[sp.id]
}
if(!resolved){const baseName=sp.num>0?pickZh(pokemonMap[sp.num]):""
if(sp.isMega&&baseName){resolved=sp.id===73821||sp.id===73831?`原始${baseName}`:`超级${baseName}${MEGA_XY_SUFFIX[sp.id]||""}`
}else if(sp.id>=20101&&sp.id<=20127&&baseName){resolved=`${baseName} ${UNOWN_EXTRA_CHARS[sp.id - 20100]}`
}else if(sp.id>=49301&&sp.id<=49317&&baseName){resolved=`${baseName}（${ARCEUS_TYPES_ZH[sp.id - 49301]}）`
}else{resolved=baseName
}
}
if(resolved){const text=String(resolved)
sp.nameZh=text
sp.name_zh=text
updated++
}
}
return updated
}
function loadGameData(raw,opts=null){if(!raw||typeof raw!=="object"){throw new Error("game_data root must be an object")
}
const typeNameToId=new Map()
for(let i=0;i<NUM_TYPES;i++){typeNameToId.set(TYPE_NAMES[i],i)
}
const parseType=name=>{const id=typeNameToId.get(name)
return id!==undefined?id:TypeId.NONE
}
const typeChart=new Float64Array(NUM_TYPES*NUM_TYPES)
typeChart.fill(1.0)
if(Array.isArray(raw.type_chart_flat)&&raw.type_chart_flat.length===NUM_TYPES*NUM_TYPES){for(let i=0;i<NUM_TYPES*NUM_TYPES;i++){typeChart[i]=asNum(raw.type_chart_flat[i],1.0)
}
}else if(raw.type_chart&&typeof raw.type_chart==="object"){for(const[atkName,row]of Object.entries(raw.type_chart)){const atk=parseType(atkName)
if(atk<0||!row||typeof row!=="object")continue
for(const[defName,val]of Object.entries(row)){const def=parseType(defName)
if(def>=0){typeChart[atk*NUM_TYPES + def]=asNum(val,1.0)
}
}
}
}
const cfg=createDefaultConfig()
const sigPower=new Map()
const powerOverrides=new Map()
const blacklistSet=new Set()
const multiHitRaw=new Map()
const c=raw.config
if(c&&typeof c==="object"){cfg.teamSize=asInt(c.TEAM_SIZE,cfg.teamSize)
cfg.maxLevel=asInt(c.MAX_LEVEL,cfg.maxLevel)
cfg.shinyStatBonus=asNum(c.SHINY_STAT_BONUS,cfg.shinyStatBonus)
cfg.hpLevelScale=asNum(c.HP_LEVEL_SCALE,cfg.hpLevelScale)
cfg.hpLevelMax=asNum(c.HP_LEVEL_MAX,cfg.hpLevelMax)
cfg.hpBoost=asNum(c.HP_BOOST,cfg.hpBoost)
cfg.levelGap=asNum(c.LEVEL_GAP,cfg.levelGap)
cfg.typeEffMin=asNum(c.TYPE_EFF_MIN,cfg.typeEffMin)
cfg.typeEffMax=asNum(c.TYPE_EFF_MAX,cfg.typeEffMax)
cfg.critChance=asNum(c.CRIT_CHANCE,cfg.critChance)
cfg.critMult=asNum(c.CRIT_MULT,cfg.critMult)
cfg.gymDamage=asNum(c.GYM_DAMAGE,cfg.gymDamage)
cfg.gymHpMult=asNum(c.GYM_HP_MULT,cfg.gymHpMult)
cfg.gymTeamExp=asNum(c.GYM_TEAM_EXP,cfg.gymTeamExp)
cfg.enemyHpPerAlly=asNum(c.ENEMY_HP_PER_ALLY,cfg.enemyHpPerAlly)
cfg.bossZoneTotal=asNum(c.BOSS_ZONE_TOTAL,cfg.bossZoneTotal)
cfg.doubleChance=asNum(c.DOUBLE_CHANCE,cfg.doubleChance)
cfg.statusMoveChance=asNum(c.STATUS_MOVE_CHANCE,cfg.statusMoveChance)
cfg.fullParaChance=asNum(c.FULL_PARA_CHANCE,cfg.fullParaChance)
cfg.thawChance=asNum(c.THAW_CHANCE,cfg.thawChance)
cfg.confusionSelfHit=asNum(c.CONFUSION_SELF_HIT,cfg.confusionSelfHit)
cfg.stallRounds=asInt(c.STALL_ROUNDS,cfg.stallRounds)
cfg.maxRounds=asInt(c.MAX_ROUNDS,cfg.maxRounds)
cfg.statusSure=asNum(c.STATUS_SURE,cfg.statusSure)
cfg.statusParaCost=asNum(c.STATUS_PARA_COST,cfg.statusParaCost)
cfg.xpWinsPerLevel=asNum(c.XP_WINS_PER_LEVEL,cfg.xpWinsPerLevel)
cfg.xpGrowthFrom=asInt(c.XP_GROWTH_FROM,cfg.xpGrowthFrom)
cfg.xpScale=asNum(c.XP_SCALE,cfg.xpScale)
cfg.xpGrowthExtra=asNum(c.XP_GROWTH_EXTRA,cfg.xpGrowthExtra)
cfg.chapterTimeRatio=asNum(c.CHAPTER_TIME_RATIO,cfg.chapterTimeRatio)
cfg.xpLevelGrowth=asNum(c.XP_LEVEL_GROWTH,Math.pow(cfg.chapterTimeRatio,1.0 / 8.0)*cfg.xpGrowthExtra)
cfg.xpBaseRef=asNum(c.XP_BASE_REF,cfg.xpBaseRef)
cfg.xpActiveBonus=asNum(c.XP_ACTIVE_BONUS,cfg.xpActiveBonus)
if(c.XP_LOW&&typeof c.XP_LOW==="object"){cfg.xpLowBelow=asInt(c.XP_LOW.BELOW,cfg.xpLowBelow)
cfg.xpLowMax=asNum(c.XP_LOW.MAX,cfg.xpLowMax)
}
if(c.REGION_XP&&typeof c.REGION_XP==="object"){for(const[rk,rv]of Object.entries(c.REGION_XP)){cfg.regionXp[rk]=asNum(rv,cfg.regionXp[rk]??1.0)
}
cfg.regionXpSinnoh=asNum(c.REGION_XP.sinnoh,cfg.regionXpSinnoh)
}
if(c.SHINY_DEX&&typeof c.SHINY_DEX==="object"){cfg.shinyDexMax=asNum(c.SHINY_DEX.MAX,cfg.shinyDexMax)
}
if(c.MEGA_CHAPTER&&typeof c.MEGA_CHAPTER==="object"){cfg.mchPower=asNum(c.MEGA_CHAPTER.POWER,cfg.mchPower)
cfg.mchHp=asNum(c.MEGA_CHAPTER.HP,cfg.mchHp)
}
if(c.UNDERGROUND&&typeof c.UNDERGROUND==="object"){const u=c.UNDERGROUND
cfg.rankMax=asInt(u.RANK_MAX,cfg.rankMax)
cfg.rankStat=asNum(u.RANK_STAT,cfg.rankStat)
cfg.ugRankXp=asNum(u.RANK_XP,cfg.ugRankXp)
cfg.ugFloors=asInt(u.FLOORS,cfg.ugFloors)
cfg.ugLootMult=asNum(u.LOOT_MULT,cfg.ugLootMult)
cfg.ugLv0=asInt(u.LV0,cfg.ugLv0)
cfg.ugStep=asNum(u.STEP,cfg.ugStep)
cfg.ugOver=asNum(u.OVER,cfg.ugOver)
cfg.ugDeepFrom=asInt(u.DEEP_FROM,cfg.ugDeepFrom)
cfg.ugDeepOver=asNum(u.DEEP_OVER,cfg.ugDeepOver)
if(u.FOE_RANKS&&typeof u.FOE_RANKS==="object"){cfg.ugHasFoeRanks=true
cfg.ugFoeRanksFrom=asInt(u.FOE_RANKS.FROM,cfg.ugFoeRanksFrom)
cfg.ugFoeRanksEvery=asInt(u.FOE_RANKS.EVERY,cfg.ugFoeRanksEvery)
cfg.ugFoeRanksAfter=asNum(u.FOE_RANKS.AFTER,cfg.ugFoeRanksAfter)
}
if(u.EXTRA_FIGHTS&&typeof u.EXTRA_FIGHTS==="object"){cfg.ugExtraFrom=asInt(u.EXTRA_FIGHTS.FROM,cfg.ugExtraFrom)
cfg.ugExtraTo=asInt(u.EXTRA_FIGHTS.TO,cfg.ugExtraTo)
cfg.ugExtraMax=asInt(u.EXTRA_FIGHTS.MAX,cfg.ugExtraMax)
}
cfg.ugCamp=asNum(u.CAMP,cfg.ugCamp)
cfg.ugGuardEvery=asInt(u.GUARD_EVERY,cfg.ugGuardEvery)
cfg.ugGuardMult=asNum(u.GUARD_MULT,cfg.ugGuardMult)
cfg.ugWallMs=asNum(u.WALL_MS,cfg.ugWallMs)
cfg.ugFloorExtra=asNum(u.FLOOR_EXTRA,cfg.ugFloorExtra)
if(Array.isArray(u.WALL_SLOW)&&u.WALL_SLOW.length>=4){for(let i=0;i<4;i++)cfg.ugWallSlow[i]=asNum(u.WALL_SLOW[i],cfg.ugWallSlow[i])
}
if(u.WALL_FROM&&typeof u.WALL_FROM==="object"){cfg.ugWallFrom=Object.entries(u.WALL_FROM)
.map(([fk,fv])=>[Math.trunc(Number(fk)),asNum(fv,cfg.ugWallMs)])
.sort((a,b)=>a[0] - b[0])
}
if(u.START_BONUS&&typeof u.START_BONUS==="object"){cfg.ugStartBonus=Object.entries(u.START_BONUS)
.map(([fk,fv])=>[Math.trunc(Number(fk)),asNum(fv,1.0)])
.sort((a,b)=>a[0] - b[0])
}
if(Array.isArray(u.GEM_PRICE)&&u.GEM_PRICE.length>=5){cfg.gemPrice=[0,1,2,3,4].map(i=>asNum(u.GEM_PRICE[i],cfg.gemPrice[i]))
}
if(u.LOOT&&Array.isArray(u.LOOT.ITEMS)&&u.LOOT.ITEMS.length>0){cfg.ugWallTotalFull.fill(0.0)
cfg.ugGuardTotalFull.fill(0.0)
for(const row of u.LOOT.ITEMS){if(!row||!Array.isArray(row.w)||row.w.length<6)continue
const isG=Boolean(row.guard)
for(let b=0;b<7;b++){const wv=b<row.w.length?asNum(row.w[b],0.0):asNum(row.w[row.w.length - 1],0.0)
cfg.ugWallTotalFull[b] +=wv
if(isG)cfg.ugGuardTotalFull[b] +=wv
}
}
}
}
if(c.ENEMY_DAMAGE&&typeof c.ENEMY_DAMAGE==="object"){cfg.enemyDmgWild=asNum(c.ENEMY_DAMAGE.wild,cfg.enemyDmgWild)
cfg.enemyDmgTrainer=asNum(c.ENEMY_DAMAGE.trainer,cfg.enemyDmgTrainer)
cfg.enemyDmgStatic=asNum(c.ENEMY_DAMAGE.static,cfg.enemyDmgStatic)
}
if(c.GYM_TRAINERS&&typeof c.GYM_TRAINERS==="object"){cfg.gymTrainerDmg=asNum(c.GYM_TRAINERS.damage,cfg.gymTrainerDmg)
}
if(c.TRIPLE&&typeof c.TRIPLE==="object"){cfg.tripleChance=asNum(c.TRIPLE.CHANCE,cfg.tripleChance)
if(Array.isArray(c.TRIPLE.REGIONS)){cfg.tripleRegions=new Set(c.TRIPLE.REGIONS.map(String))
}
}
if(c.LEGEND_ZONE&&typeof c.LEGEND_ZONE==="object"){cfg.lzHp=asNum(c.LEGEND_ZONE.HP,cfg.lzHp)
cfg.lzPower=asNum(c.LEGEND_ZONE.POWER,cfg.lzPower)
cfg.lzRoamHp=asNum(c.LEGEND_ZONE.ROAM_HP,cfg.lzRoamHp)
cfg.lzRoamPower=asNum(c.LEGEND_ZONE.ROAM_POWER,cfg.lzRoamPower)
cfg.lzCounter=asNum(c.LEGEND_ZONE.COUNTER,cfg.lzCounter)
cfg.lzRage=asInt(c.LEGEND_ZONE.RAGE,cfg.lzRage)
cfg.lzBurst=asNum(c.LEGEND_ZONE.BURST,cfg.lzBurst)
cfg.lzAura=asNum(c.LEGEND_ZONE.AURA,cfg.lzAura)
if("RAGE_TEAM"in c.LEGEND_ZONE)cfg.lzRageTeam=Boolean(c.LEGEND_ZONE.RAGE_TEAM)
}
if(c.TOWER&&typeof c.TOWER==="object"&&"ABOVE"in c.TOWER){cfg.towerAbove=c.TOWER.ABOVE===null? -1:asInt(c.TOWER.ABOVE,cfg.towerAbove)
}
if(c.RAID&&typeof c.RAID==="object"){if("AURA"in c.RAID)cfg.raidAura=asNum(c.RAID.AURA,cfg.raidAura)
if("LEGENDS"in c.RAID)cfg.raidLegends=asInt(c.RAID.LEGENDS,cfg.raidLegends)
}
if(c.ELITE&&typeof c.ELITE==="object"){cfg.eliteLegends=asInt(c.ELITE.LEGENDS,cfg.eliteLegends)
cfg.eliteOver=asNum(c.ELITE.OVER,cfg.eliteOver)
const loadTier=(obj,dst)=>{if(!obj||typeof obj!=="object")return
for(let t=1;t<=5;t++){const k=String(t)
if(k in obj)dst[t]=asNum(obj[k],dst[t])
}
}
loadTier(c.ELITE.HURT,cfg.eliteHurt)
loadTier(c.ELITE.RESIST,cfg.eliteResist)
loadTier(c.ELITE.HP,cfg.eliteHp)
loadTier(c.ELITE.POWER,cfg.elitePower)
if(c.ELITE.LEAGUE&&typeof c.ELITE.LEAGUE==="object"){loadTier(c.ELITE.LEAGUE.POWER,cfg.eliteLeaguePower)
}
}
if(c.STATUS_FX&&typeof c.STATUS_FX==="object"){cfg.statusDotTurns=asInt(c.STATUS_FX.DOT_TURNS,cfg.statusDotTurns)
cfg.statusParaTurns=asInt(c.STATUS_FX.PARA_TURNS,cfg.statusParaTurns)
if(c.STATUS_FX.STAT&&typeof c.STATUS_FX.STAT==="object"){const st=c.STATUS_FX.STAT
if(Array.isArray(st.burn)&&st.burn.length>=2)cfg.statusBurnAtk=asNum(st.burn[1],0.75)
if(Array.isArray(st.poison)&&st.poison.length>=2)cfg.statusPoisonSpa=asNum(st.poison[1],0.75)
if(Array.isArray(st.sleep)&&st.sleep.length>=2)cfg.statusSleepDef=asNum(st.sleep[1],0.75)
if(Array.isArray(st.freeze)&&st.freeze.length>=2)cfg.statusFreezeSpd=asNum(st.freeze[1],0.75)
}
}
if(c.BOSS_STATUS&&typeof c.BOSS_STATUS==="object"){const bs=c.BOSS_STATUS
cfg.bossStatusHurt=asNum(bs.HURT,cfg.bossStatusHurt)
cfg.bossStatusDotTurns=asInt(bs.DOT_TURNS,cfg.bossStatusDotTurns)
cfg.bossStatusLockMax=asInt(bs.LOCK_MAX,cfg.bossStatusLockMax)
cfg.bossStatusLockCd=asInt(bs.LOCK_CD,cfg.bossStatusLockCd)
cfg.bossStatusParaBlock=asNum(bs.PARA_BLOCK,cfg.bossStatusParaBlock)
if(bs.FADE&&typeof bs.FADE==="object"){if(Array.isArray(bs.FADE.sleep))cfg.bossFadeSleep=bs.FADE.sleep.map(v=>asInt(v,1))
if(Array.isArray(bs.FADE.freeze))cfg.bossFadeFreeze=bs.FADE.freeze.map(v=>asInt(v,1))
if(Array.isArray(bs.FADE.paralysis))cfg.bossFadePara=bs.FADE.paralysis.map(v=>asInt(v,1))
}
}
if(c.STATUS_RESIST&&typeof c.STATUS_RESIST==="object"){cfg.statusResistStep=asNum(c.STATUS_RESIST.STEP,cfg.statusResistStep)
cfg.statusResistFloor=asNum(c.STATUS_RESIST.FLOOR,cfg.statusResistFloor)
cfg.statusResistEdgeLands=asInt(c.STATUS_RESIST.EDGE_LANDS,cfg.statusResistEdgeLands)
}
if(Array.isArray(c.STATUS_TEAM)){cfg.statusTeam=c.STATUS_TEAM.map(v=>asNum(v,1.0))
}
if(Array.isArray(c.ACC_CURVE)&&c.ACC_CURVE.length>=3){cfg.accCurveLo=asNum(c.ACC_CURVE[0],40.0)
cfg.accCurveHi=asNum(c.ACC_CURVE[1],150.0)
cfg.accCurveMin=asNum(c.ACC_CURVE[2],80.0)
}
if(Array.isArray(c.MULTI_HIT_ODDS)&&c.MULTI_HIT_ODDS.length>=4){for(let i=0;i<4;i++)cfg.multiHitOdds[i]=asNum(c.MULTI_HIT_ODDS[i],cfg.multiHitOdds[i])
}
if(c.TASTES&&typeof c.TASTES==="object"){cfg.tasteMax=asNum(c.TASTES.MAX,cfg.tasteMax)
cfg.tasteCap=asNum(c.TASTES.CAP,cfg.tasteCap)
cfg.tasteLin=asNum(c.TASTES.LIN,cfg.tasteLin)
cfg.tasteDis0=asNum(c.TASTES.DIS0,cfg.tasteDis0)
}
if(c.BLOC_BOSS&&typeof c.BLOC_BOSS==="object"){const bb=c.BLOC_BOSS
const bc=cfg.bloc
bc.team=asInt(bb.TEAM,bc.team)
bc.riposteS=asNum(bb.RIPOSTE_S,bc.riposteS)
bc.hitS=asNum(bb.HIT_S,bc.hitS)
bc.specialS=asNum(bb.SPECIAL_S,bc.specialS)
bc.specialX=asNum(bb.SPECIAL_X,bc.specialX)
bc.bossS=asNum(bb.BOSS_S,bc.bossS)
bc.spreadX=asNum(bb.SPREAD_X,bc.spreadX)
bc.like=asNum(bb.LIKE,bc.like)
bc.bst=asNum(bb.BST,bc.bst)
bc.hpK=asNum(bb.HP_K,bc.hpK)
bc.teamK=asNum(bb.TEAM_K,bc.teamK)
bc.bossK=asNum(bb.BOSS_K,bc.bossK)
const parseSteps=arr=>{if(!Array.isArray(arr)||!arr.length)return null
return arr.map(s=>({lv:asInt(s.lv,50),r:asNum(s.r,0.0),hpMult:asNum(s.hp,1.0),g:asInt(s.g,0),rb:asInt(s.rb,0)
}))
}
const parsedSteps=parseSteps(bb.STEPS)
if(parsedSteps)bc.steps=parsedSteps
if(bb.MULTI&&typeof bb.MULTI==="object"){if(typeof bb.MULTI.TASTE==="string")bc.multiTaste=bb.MULTI.TASTE
const parsedMulti=parseSteps(bb.MULTI.STEPS)
if(parsedMulti)bc.multiSteps=parsedMulti
}
if(bb.MOVES&&typeof bb.MOVES==="object"){bc.bossMoves=new Map()
for(const[bk,barr]of Object.entries(bb.MOVES)){if(!Array.isArray(barr))continue
const mlist=barr.filter(x=>typeof x==="string")
if(mlist.length)bc.bossMoves.set(Math.trunc(Number(bk)),mlist)
}
}
if(Array.isArray(bb.SPREAD)){bc.spreadMoves=new Set(bb.SPREAD.filter(x=>typeof x==="string"))
}
}
if(Array.isArray(c.TEAM_APART)){cfg.teamApart=[]
for(const pair of c.TEAM_APART){if(Array.isArray(pair)&&pair.length>=2&&Array.isArray(pair[1])){cfg.teamApart.push([asInt(pair[0],0),pair[1].map(x=>asInt(x,0))])
}
}
}
if(c.NIGHT_DAMAGE&&typeof c.NIGHT_DAMAGE==="object"){cfg.nightDamage.fill(1.0)
for(const[tn,val]of Object.entries(c.NIGHT_DAMAGE)){const tid=parseType(tn)
if(tid>=0)cfg.nightDamage[tid]=asNum(val,1.0)
}
}
if(c.WEATHER&&typeof c.WEATHER.TYPES==="object"&&c.WEATHER.TYPES){for(const[wkey,wobj]of Object.entries(c.WEATHER.TYPES)){const arr=makeTypeArrayFillOne()
if(wobj&&typeof wobj.damage==="object"&&wobj.damage){for(const[tn,val]of Object.entries(wobj.damage)){const tid=parseType(tn)
if(tid>=0)arr[tid]=asNum(val,1.0)
}
}
cfg.weatherDamage.set(wkey,arr)
}
}
if(c.SIGNATURE_POWER&&typeof c.SIGNATURE_POWER==="object"){for(const[k,v]of Object.entries(c.SIGNATURE_POWER))sigPower.set(k,Number(v))
}
if(c.MOVE_POWER_OVERRIDES&&typeof c.MOVE_POWER_OVERRIDES==="object"){for(const[k,v]of Object.entries(c.MOVE_POWER_OVERRIDES))powerOverrides.set(k,Number(v))
}
if(Array.isArray(c.MOVE_BLACKLIST)){for(const v of c.MOVE_BLACKLIST)blacklistSet.add(v)
}
if(c.MULTI_HIT&&typeof c.MULTI_HIT==="object"){for(const[k,v]of Object.entries(c.MULTI_HIT))multiHitRaw.set(k,v)
}
}
if(raw.weather&&typeof raw.weather==="object"){if(raw.weather.night_damage&&typeof raw.weather.night_damage==="object"){cfg.nightDamage.fill(1.0)
for(const[tn,val]of Object.entries(raw.weather.night_damage)){const tid=parseType(tn)
if(tid>=0)cfg.nightDamage[tid]=asNum(val,1.0)
}
}
if(raw.weather.types&&typeof raw.weather.types==="object"){for(const[wkey,wobj]of Object.entries(raw.weather.types)){const arr=makeTypeArrayFillOne()
if(wobj&&typeof wobj.damage==="object"&&wobj.damage){for(const[tn,val]of Object.entries(wobj.damage)){const tid=parseType(tn)
if(tid>=0)arr[tid]=asNum(val,1.0)
}
}
cfg.weatherDamage.set(wkey,arr)
}
}
}
const statusMovesTable=new Map()
let sigStatusMoves=new Set(["spore","sacred-fire","nuzzle","zap-cannon","inferno","dynamic-punch"])
let capStatus=75
let capDamaging=30
let capSig=75
if(raw.status&&typeof raw.status==="object"){const caps=raw.status.caps
if(caps&&typeof caps==="object"){capStatus=asInt(caps.status,75)
capDamaging=asInt(caps.damaging,30)
capSig=asInt(caps.signature,75)
if(Array.isArray(caps.signature_moves)){sigStatusMoves=new Set(caps.signature_moves.map(String))
}
}
const sm=raw.status.moves||raw.status.MOVES
if(sm&&typeof sm==="object"){for(const[mkey,arr]of Object.entries(sm)){if(Array.isArray(arr)&&arr.length>=2){statusMovesTable.set(mkey,[strToStatus(arr[0]),asInt(arr[1],0)])
}
}
}
}
let mult25=0.0
for(let i=0;i<4;i++)mult25 +=cfg.multiHitOdds[i]*(i + 2)
const moves=[]
const moveKeyToIdx=new Map()
const addMoveObj=(key,obj)=>{const idx=moves.length
const type=parseType(obj.type||"normal")
const catS=obj.cat||"phys"
const cat=catS==="spec"?MoveCat.SPEC:catS==="status"?MoveCat.STATUS:MoveCat.PHYS
const rawPower=asInt(obj.power_raw!==undefined?obj.power_raw:obj.power,0)
const rawAcc=asInt(obj.acc_raw!==undefined?obj.acc_raw:obj.acc,100)
const blacklisted=obj.blacklisted!==undefined?Boolean(obj.blacklisted):blacklistSet.has(key)
let multiKind=MultiHitKind.SINGLE
let fixedHits=1
let hitArray=null
const mhv=obj.multi_hit!=null?obj.multi_hit:multiHitRaw.get(key)
if(mhv!=null){if(mhv==="2-5"){multiKind=MultiHitKind.RANGE_2_5
}else if(Array.isArray(mhv)){multiKind=MultiHitKind.ARRAY
hitArray=mhv.map(Number)
}else if(typeof mhv==="number"){multiKind=MultiHitKind.FIXED
fixedHits=Math.trunc(mhv)
}
}
let effPower
if(sigPower.has(key)){effPower=sigPower.get(key)
}else if(powerOverrides.has(key)){effPower=powerOverrides.get(key)
}else if(multiKind===MultiHitKind.ARRAY){effPower=hitArray.reduce((a,b)=>a + b,0)
}else if(multiKind===MultiHitKind.RANGE_2_5){effPower=rawPower*mult25
}else if(multiKind===MultiHitKind.FIXED){effPower=rawPower*fixedHits
}else{effPower=rawPower
}
const minPower=multiKind===MultiHitKind.RANGE_2_5?2.0*rawPower:effPower
let effAcc
if(effPower<=0.0){effAcc=rawAcc>0?rawAcc:100.0
}else{const span=cfg.accCurveHi - cfg.accCurveLo
const t=Math.abs(span)>1e-9?Math.min(1.0,Math.max(0.0,(effPower - cfg.accCurveLo) / span)):effPower>cfg.accCurveLo?1.0:0.0
effAcc=100.0 - (100.0 - cfg.accCurveMin)*t
}
let statusKind=StatusKind.NONE
let statusRawChance=0
let statusCap=30
let statusEffChance=0
const se=obj.status_effect
if(se&&typeof se==="object"){statusKind=strToStatus(se.status)
statusRawChance=asInt(se.raw_chance,0)
statusCap=asInt(se.cap,rawPower>0?capDamaging:capStatus)
statusEffChance=asInt(se.chance,Math.min(statusRawChance,statusCap))
}else if(statusMovesTable.has(key)){const[sk,rc]=statusMovesTable.get(key)
statusKind=sk
statusRawChance=rc
statusCap=sigStatusMoves.has(key)?capSig:rawPower>0?capDamaging:capStatus
statusEffChance=Math.min(rc,statusCap)
}
moveKeyToIdx.set(key,idx)
moves.push({idx,key,type:type>=0?type:TypeId.NORMAL,cat,rawPower,rawAcc,effPower,effAcc,minPower,blacklisted,multiKind,fixedHits,hitArray,statusKind,statusRawChance,statusCap,statusEffChance
})
}
if(Array.isArray(raw.moves_compact)){for(const row of raw.moves_compact){const idx=moves.length
const[key,type,cat,rawPower,rawAcc,bl=0,mhv=null,sk=0,sRaw=0,sCap=30,sEff=0]=row
let multiKind=MultiHitKind.SINGLE
let fixedHits=1
let hitArray=null
if(mhv==="2-5")multiKind=MultiHitKind.RANGE_2_5
else if(Array.isArray(mhv)){multiKind=MultiHitKind.ARRAY
hitArray=mhv
}else if(typeof mhv==="number"&&mhv>0){multiKind=MultiHitKind.FIXED
fixedHits=mhv
}
let effPower
if(sigPower.has(key))effPower=sigPower.get(key)
else if(powerOverrides.has(key))effPower=powerOverrides.get(key)
else if(multiKind===MultiHitKind.ARRAY)effPower=hitArray.reduce((a,b)=>a + b,0)
else if(multiKind===MultiHitKind.RANGE_2_5)effPower=rawPower*mult25
else if(multiKind===MultiHitKind.FIXED)effPower=rawPower*fixedHits
else effPower=rawPower
const minPower=multiKind===MultiHitKind.RANGE_2_5?2.0*rawPower:effPower
let effAcc
if(effPower<=0.0){effAcc=rawAcc>0?rawAcc:100.0
}else{const span=cfg.accCurveHi - cfg.accCurveLo
const t=Math.abs(span)>1e-9?Math.min(1.0,Math.max(0.0,(effPower - cfg.accCurveLo) / span)):effPower>cfg.accCurveLo?1.0:0.0
effAcc=100.0 - (100.0 - cfg.accCurveMin)*t
}
moveKeyToIdx.set(key,idx)
moves.push({idx,key,type,cat,rawPower,rawAcc,effPower,effAcc,minPower,blacklisted:Boolean(bl),multiKind,fixedHits,hitArray,statusKind:sk,statusRawChance:sRaw,statusCap:sCap,statusEffChance:sEff
})
}
}else if(raw.moves&&typeof raw.moves==="object"){if(Array.isArray(raw.moves)){for(const v of raw.moves){if(v&&typeof v==="object"&&v.key)addMoveObj(v.key,v)
}
}else{for(const[k,v]of Object.entries(raw.moves)){if(v&&typeof v==="object")addMoveObj(k,v)
}
}
}
let struggleIdx=moveKeyToIdx.has("struggle")?moveKeyToIdx.get("struggle"): -1
if(struggleIdx<0){addMoveObj("struggle",{key:"struggle",type:"normal",cat:"phys",power_raw:50,acc_raw:100})
struggleIdx=moveKeyToIdx.get("struggle")
}
const moveDrainFrac=new Float64Array(moves.length)
if(c&&c.DRAIN&&typeof c.DRAIN==="object"){for(const[k,v]of Object.entries(c.DRAIN)){const midx=moveKeyToIdx.get(k)
if(midx!==undefined){const frac=Number(v)
cfg.drainMoves.set(midx,frac)
moveDrainFrac[midx]=frac
}
}
}
const singleBases=new Set()
const formBaseMap=new Map()
if(raw.forms&&Array.isArray(raw.forms.list)){for(const f of raw.forms.list){if(!f||typeof f!=="object")continue
const fid=asInt(f.id,0)
const fbase=asInt(f.base,0)
formBaseMap.set(fid,fbase)
if(f.single)singleBases.add(fbase)
}
}
const speciesById=new Map()
const fastSpecies=new Array(FAST_DEX_LIMIT).fill(null)
const allSpeciesIds=[]
const seenSpeciesIds=new Set()
const registerSpecies=sp=>{const type0=sp.types[0]
const type1=sp.numTypes>1?sp.types[1]:TypeId.NONE
sp.hasType=t=>type0===t||(sp.numTypes>1&&type1===t)
sp.effRow=null
sp.usableByLv=null
sp.isLegendOrMythical=()=>sp.legendary||sp.mythical
if(!seenSpeciesIds.has(sp.id)){seenSpeciesIds.add(sp.id)
allSpeciesIds.push(sp.id)
}
speciesById.set(sp.id,sp)
if(sp.id>=0&&sp.id<FAST_DEX_LIMIT){fastSpecies[sp.id]=sp
}
}
if(Array.isArray(raw.pokemon_compact)){for(const row of raw.pokemon_compact){const[id,num,singleGroup,types,stats6,flags,flatLearn,col7,col8]=row
const nameZh=typeof col7==="string"?col7:""
const baseExp=typeof col7==="number"?asInt(col7,cfg.xpBaseRef):asInt(col8,cfg.xpBaseRef)
let learnAll=[]
let learnDamaging=[]
let learnStatus=[]
if(typeof flatLearn==="number"){const refSp=speciesById.get(flatLearn)
if(refSp){learnAll=refSp.learnAll.slice()
learnDamaging=refSp.learnDamaging.slice()
learnStatus=refSp.learnStatus.slice()
}
}else if(Array.isArray(flatLearn)){for(let i=0;i<flatLearn.length;i +=2){const lv=flatLearn[i]
const midx=flatLearn[i + 1]
if(midx<0||midx>=moves.length)continue
const entry={level:lv,moveIdx:midx}
learnAll.push(entry)
const mv=moves[midx]
if(!mv.blacklisted&&mv.effPower>0.0){learnDamaging.push(entry)
}else if(!mv.blacklisted&&mv.effPower<=0.0&&mv.statusKind!==StatusKind.NONE){learnStatus.push(entry)
}
}
}
registerSpecies({id,num,base_id:num,singleGroup,nameZh:nameZh||"",numTypes:types.length||1,types:types.length>=2?[types[0],types[1]]:[types[0]??TypeId.NORMAL,TypeId.NONE],stats:{hp:stats6[0],atk:stats6[1],def:stats6[2],spa:stats6[3],spd:stats6[4],spe:stats6[5]
},legendary:(flags&1)!==0,mythical:(flags&2)!==0,unique:(flags&4)!==0,noShiny:(flags&8)!==0,baby:(flags&16)!==0,isMega:(flags&32)!==0,is_mega:(flags&32)!==0,tier:(flags>>6)&7,baseExp,learnAll,learnDamaging,learnStatus
})
}
}else if(raw.pokemon){const pList=Array.isArray(raw.pokemon)?raw.pokemon:Object.values(raw.pokemon)
for(const obj of pList){if(!obj||typeof obj!=="object")continue
const id=asInt(obj.id,0)
const num=asInt(obj.num!==undefined?obj.num:obj.base_id,id)
let singleGroup=0
if(obj.single_group!==undefined&&obj.single_group!==null){singleGroup=asInt(obj.single_group,0)
}else{const base=formBaseMap.has(id)?formBaseMap.get(id):id
if(singleBases.has(base))singleGroup=base
}
const typesArr=[]
if(Array.isArray(obj.types)){for(const tv of obj.types){if(typesArr.length<2){const tid=parseType(tv)
if(tid>=0)typesArr.push(tid)
}
}
}
if(!typesArr.length)typesArr.push(TypeId.NORMAL)
const st=obj.stats||{}
const stats={hp:asInt(st.hp,50),atk:asInt(st.atk,50),def:asInt(st.def,50),spa:asInt(st.spa,50),spd:asInt(st.spd,50),spe:asInt(st.spe,50)
}
const tierVal=asInt(obj.tier,0)
const isMega=obj.is_mega!==undefined?Boolean(obj.is_mega):tierVal===5
const learnAll=[]
const learnDamaging=[]
const learnStatus=[]
const la=obj.learnAll||obj.learn_all
if(Array.isArray(la)){for(const entry of la){if(Array.isArray(entry)&&entry.length>=2){const lv=asInt(entry[0],1)
const midx=moveKeyToIdx.get(entry[1])
if(midx!==undefined){const le={level:lv,moveIdx:midx}
learnAll.push(le)
const mv=moves[midx]
if(!mv.blacklisted&&mv.effPower>0.0){learnDamaging.push(le)
}else if(!mv.blacklisted&&mv.effPower<=0.0&&mv.statusKind!==StatusKind.NONE){learnStatus.push(le)
}
}
}
}
}
registerSpecies({id,num,base_id:num,singleGroup,nameZh:obj.name_zh||obj.name_fr||obj.name||"",numTypes:typesArr.length,types:typesArr.length>=2?[typesArr[0],typesArr[1]]:[typesArr[0],TypeId.NONE],stats,legendary:Boolean(obj.legendary),mythical:Boolean(obj.mythical),unique:Boolean(obj.unique),noShiny:Boolean(obj.no_shiny),baby:Boolean(obj.baby),isMega,is_mega:isMega,tier:tierVal,baseExp:asInt(obj.base_exp,cfg.xpBaseRef),learnAll,learnDamaging,learnStatus
})
}
}
const legendZones=new Map()
const formToZoneId=new Map()
const eliteP=new Map()
const readKnobs=kv=>({hasHp:kv.hp!==undefined&&kv.hp!==null,hp:kv.hp!==undefined&&kv.hp!==null?Number(kv.hp):0,hasPower:kv.power!==undefined&&kv.power!==null,power:kv.power!==undefined&&kv.power!==null?Number(kv.power):0
})
const parseZone=(zobj,defaultRoam=false)=>{if(!zobj||typeof zobj!=="object")return
const id=asInt(zobj.id,0)
const pwVal=zobj.pw!==undefined?zobj.pw:zobj.power
const wxPresent="wx"in zobj||"weather"in zobj
const wxVal=zobj.wx!==undefined?zobj.wx:zobj.weather
const cmKey=typeof zobj.cm==="string"?zobj.cm:typeof zobj.counter==="string"?zobj.counter:""
const bmKey=typeof zobj.bm==="string"?zobj.bm:typeof zobj.burst==="string"?zobj.burst:""
const lz={id,region:zobj.r||zobj.region||"",hp:zobj.hp!==undefined&&zobj.hp!==null?Number(zobj.hp):cfg.lzHp,power:pwVal!==undefined&&pwVal!==null?Number(pwVal):cfg.lzPower,hasWeather:wxPresent,weather:wxVal||"",when:zobj.when||"",moon:zobj.moon||"",level:asInt(zobj.level,100),roam:zobj.roam!==undefined?Boolean(zobj.roam):defaultRoam,noElite:Boolean(zobj.noElite),wb:Boolean(zobj.wb),isMegaZone:Boolean(zobj.is_mega),hasChroma:zobj.has_chroma!==undefined?Boolean(zobj.has_chroma):!zobj.wb&&!zobj.noElite,counterMoveIdx:cmKey&&moveKeyToIdx.has(cmKey)?moveKeyToIdx.get(cmKey): -1,burstMoveIdx:bmKey&&moveKeyToIdx.has(bmKey)?moveKeyToIdx.get(bmKey): -1,formKnobs:new Map(),eliteTierOverrides:new Map(),eliteFormOverrides:new Map(),typeDamage:zobj.wd&&typeof zobj.wd==="object"?Object.entries(zobj.wd).map(([tn,v])=>[parseType(tn),Number(v)]):null
}
const ekObj=zobj.ek||zobj.elite_knobs
if(ekObj&&typeof ekObj==="object"){for(const[tk,tv]of Object.entries(ekObj)){if(tv&&typeof tv==="object")lz.eliteTierOverrides.set(Number(tk),readKnobs(tv))
}
}
const ckObj=zobj.ck||zobj.chroma_knobs
if(ckObj&&typeof ckObj==="object"){lz.eliteTierOverrides.set(6,readKnobs(ckObj))
}
const fekObj=zobj.fek||zobj.form_elite_knobs
if(fekObj&&typeof fekObj==="object"){for(const[fk,fv]of Object.entries(fekObj)){if(!fv||typeof fv!=="object")continue
const fid=Number(fk)
let m=lz.eliteFormOverrides.get(fid)
if(!m){m=new Map()
lz.eliteFormOverrides.set(fid,m)
}
for(const[tk,tv]of Object.entries(fv)){if(tv&&typeof tv==="object")m.set(Number(tk),readKnobs(tv))
}
}
}
const fckObj=zobj.fck||zobj.form_chroma_knobs
if(fckObj&&typeof fckObj==="object"){for(const[fk,fv]of Object.entries(fckObj)){if(!fv||typeof fv!=="object")continue
const fid=Number(fk)
let m=lz.eliteFormOverrides.get(fid)
if(!m){m=new Map()
lz.eliteFormOverrides.set(fid,m)
}
m.set(6,readKnobs(fv))
}
}
const fkObj=zobj.fk||zobj.formKnobs
if(fkObj&&typeof fkObj==="object"){for(const[fk,fv]of Object.entries(fkObj)){if(!fv||typeof fv!=="object")continue
const fid=Number(fk)
lz.formKnobs.set(fid,readKnobs(fv))
formToZoneId.set(fid,lz.id)
}
}
if(Array.isArray(zobj.forms)){for(const fv of zobj.forms)formToZoneId.set(Number(fv),lz.id)
}
formToZoneId.set(lz.id,lz.id)
legendZones.set(lz.id,lz)
}
if(raw.legend_zones&&typeof raw.legend_zones==="object"){const lzr=raw.legend_zones
if(Array.isArray(lzr.zones))for(const z of lzr.zones)parseZone(z,false)
if(Array.isArray(lzr.roam_zones))for(const z of lzr.roam_zones)parseZone(z,true)
if(Array.isArray(lzr.mega_zones))for(const z of lzr.mega_zones)parseZone(z,false)
if(lzr.world_boss&&typeof lzr.world_boss==="object")parseZone(lzr.world_boss,false)
if(lzr.elite_p&&typeof lzr.elite_p==="object"){for(const[k,v]of Object.entries(lzr.elite_p))eliteP.set(Number(k),asNum(v,1.0))
}
if(lzr.elite_p_bounds&&typeof lzr.elite_p_bounds==="object"){cfg.elitePMin=asNum(lzr.elite_p_bounds.min,cfg.elitePMin)
cfg.elitePMax=asNum(lzr.elite_p_bounds.max,cfg.elitePMax)
}
}
const evoTargets=new Map()
if(raw.evo_targets&&typeof raw.evo_targets==="object"){for(const[fk,arr]of Object.entries(raw.evo_targets)){if(!Array.isArray(arr))continue
const fromId=Math.trunc(Number(fk))
const list=arr.map(x=>Math.trunc(Number(x)))
if(list.length)evoTargets.set(fromId,list)
}
}else if(raw.evolutions&&typeof raw.evolutions==="object"&&raw.evolutions.forward&&typeof raw.evolutions.forward==="object"){for(const[fk,arr]of Object.entries(raw.evolutions.forward)){if(!Array.isArray(arr))continue
const fromId=Math.trunc(Number(fk))
const list=[]
for(const edge of arr){if(edge&&typeof edge==="object"&&edge.to!==undefined&&edge.to!==null){list.push(Math.trunc(Number(edge.to)))
}
}
if(list.length)evoTargets.set(fromId,list)
}
}
const megaChapters=new Map()
const shinyLockedSet=new Set()
let hasExplicitShinyLocked=false
if(raw.side_modes&&typeof raw.side_modes==="object"){const sm=raw.side_modes
if(Array.isArray(sm.shiny_locked_ids)){hasExplicitShinyLocked=true
for(const v of sm.shiny_locked_ids)shinyLockedSet.add(Number(v))
}
if(Array.isArray(sm.mega_chapters)){for(const entry of sm.mega_chapters){if(!entry||typeof entry!=="object"||!entry.key)continue
megaChapters.set(entry.key,{key:entry.key,megaId:asInt(entry.mega,0),region:entry.reg||"",chapterIndex:asInt(entry.chapter_index, -1),when:entry.when||"",shiny:Boolean(entry.shiny),power:entry.power!==undefined&&entry.power!==null?Number(entry.power):cfg.mchPower,hp:entry.hp!==undefined&&entry.hp!==null?Number(entry.hp):cfg.mchHp
})
}
}
}
for(const[id,sp]of speciesById){if(sp.noShiny||(!hasExplicitShinyLocked&&(sp.id===493||sp.num===493))){shinyLockedSet.add(id)
}else if(sp.num!==id){const baseSp=speciesById.get(sp.num)
if(baseSp&&baseSp.noShiny)shinyLockedSet.add(id)
}
}
const fastShinyLocked=new Uint8Array(FAST_DEX_LIMIT)
for(const id of shinyLockedSet){if(id>=0&&id<FAST_DEX_LIMIT)fastShinyLocked[id]=1
}
const levelGapPow=new Float64Array(2*LEVEL_DIFF_MAX + 1)
for(let d= -LEVEL_DIFF_MAX;d<=LEVEL_DIFF_MAX;d++){levelGapPow[d + LEVEL_DIFF_MAX]=Math.pow(cfg.levelGap,d)
}
const rankStatPow=new Float64Array(RANK_POW_MAX + 1)
for(let r=0;r<=RANK_POW_MAX;r++){rankStatPow[r]=Math.pow(cfg.rankStat,r)
}
const statusResistPow=new Float64Array(STATUS_RESIST_MAX)
for(let lands=0;lands<STATUS_RESIST_MAX;lands++){statusResistPow[lands]=Math.max(cfg.statusResistFloor,Math.pow(cfg.statusResistStep,lands))
}
const teamApartMap=new Map()
for(const[a,list]of cfg.teamApart){let sa=teamApartMap.get(a)
if(!sa){sa=new Set()
teamApartMap.set(a,sa)
}
for(const b of list){sa.add(b)
let sb=teamApartMap.get(b)
if(!sb){sb=new Set()
teamApartMap.set(b,sb)
}
sb.add(a)
}
}
const gd={cfg,typeChart,moves,moveKeyToIdx,moveDrainFrac,struggleIdx,speciesById,pokemonById:speciesById,allSpeciesIds,legendZones,formToZoneId,eliteP,evoTargets,megaChapters,shinyLockedSet,levelGapPow,rankStatPow,statusResistPow,getSpecies(id){if(id>=0&&id<FAST_DEX_LIMIT)return fastSpecies[id]
return speciesById.get(id)||null
},findMove(key){const idx=moveKeyToIdx.get(key)
return idx!==undefined?idx: -1
},isShinyLocked(id){if(id>=0&&id<FAST_DEX_LIMIT)return fastShinyLocked[id]!==0
return shinyLockedSet.has(id)
},effectiveness(atkType,defSp,rawFlag=false){
if(atkType<0)return 1.0
if(!rawFlag&&atkType<NUM_TYPES){
const known=defSp.effRow
if(known)return known[atkType]
const built=new Float64Array(NUM_TYPES)
for(let t=0;t<NUM_TYPES;t++){
let v=typeChart[t*NUM_TYPES + defSp.types[0]]
if(defSp.numTypes>1&&defSp.types[1]>=0)v*=typeChart[t*NUM_TYPES + defSp.types[1]]
built[t]=v>cfg.typeEffMax?cfg.typeEffMax:v<cfg.typeEffMin?cfg.typeEffMin:v
}
defSp.effRow=built
return built[atkType]
}
const row=atkType*NUM_TYPES
let m=typeChart[row + defSp.types[0]]
if(defSp.numTypes>1&&defSp.types[1]>=0){m*=typeChart[row + defSp.types[1]]
}
if(rawFlag)return m
if(m>cfg.typeEffMax)return cfg.typeEffMax
if(m<cfg.typeEffMin)return cfg.typeEffMin
return m
},getLevelGapMult(diff){if(diff>= -LEVEL_DIFF_MAX&&diff<=LEVEL_DIFF_MAX){return levelGapPow[diff + LEVEL_DIFF_MAX]
}
return Math.pow(cfg.levelGap,diff)
},getRankStatMult(rank){if(rank>=0&&rank<=RANK_POW_MAX){return rankStatPow[rank]
}
return Math.pow(cfg.rankStat,rank)
},getStatusResistMult(lands){if(lands>=0&&lands<STATUS_RESIST_MAX){return statusResistPow[lands]
}
return Math.max(cfg.statusResistFloor,Math.pow(cfg.statusResistStep,lands))
},teamApart(a,b){const s=teamApartMap.get(a)
return Boolean(s&&s.has(b))
}
}
applyPokemonNamesZh(gd,opts?.pokemonNamesZh||resolveGlobalZhPokemonMap())
return gd
}
function canUnequipMegaMon(monOrId,gd){if(!gd)return false
const rawId=typeof monOrId==="object"&&monOrId!==null?Number(monOrId.id):Number(monOrId)
const sp=typeof gd.getSpecies==="function"?gd.getSpecies(rawId):gd.speciesById?.get(rawId)
if(!sp||!sp.isMega)return false
if(PERMANENT_MEGA_IDS.has(sp.id)||sp.legendary||sp.mythical)return false
const baseId=Number(sp.num||sp.base_id||0)
return baseId>0&&baseId!==sp.id&&Boolean(gd.getSpecies?gd.getSpecies(baseId):gd.speciesById?.has(baseId))
}
function getUnequippedBaseId(monOrId,gd){if(!canUnequipMegaMon(monOrId,gd))return null
const rawId=typeof monOrId==="object"&&monOrId!==null?Number(monOrId.id):Number(monOrId)
const sp=typeof gd.getSpecies==="function"?gd.getSpecies(rawId):gd.speciesById?.get(rawId)
const baseId=Number(sp?.num||sp?.base_id||0)
return baseId>0?baseId:null
}
const TASTE_STATS=["atk","def","spa","spd","spe"]
function parseMonSpec(gd,v,defaultLevel=50,enforceShinyLock=false){if(typeof v==="number"){return{id:Math.trunc(v),level:defaultLevel,shiny:false,shinyBonus: -1.0,rank:0,statMult:1.0,taste:{active:false,hatedStat: -1,up:[0,0,0,0,0]},banMoves:[],banKeys:[],forms:[],hpOverride: -1,statusOverride:StatusKind.NONE,sleepOverride:0,bitOverride:0,stCapOverride:0,confusedOverride:0,eliteOverride:0,isBot:false,isLent:false,xp:0,uid:"",sourceUid:"",candIdx: -1,unequipMega:false,origLevel: -1,origRank: -1,origBanLen: -1
}
}
if(!v||typeof v!=="object"){throw new Error("MonSpec must be an object or species id integer")
}
const id=Math.trunc(Number(v.id))
const level=v.level!==undefined&&v.level!==null?Math.trunc(Number(v.level)):defaultLevel
let shiny=Boolean(v.shiny)
if(enforceShinyLock&&gd.isShinyLocked(id))shiny=false
let shinyBonus= -1.0
if(v.shiny_bonus!==undefined&&v.shiny_bonus!==null){const sb=Number(v.shiny_bonus)
if(sb>=0.0)shinyBonus=sb
}
const rank=v.rank!==undefined&&v.rank!==null?Math.trunc(Number(v.rank)):0
const rawSm=v.stat_mult??v.statMult
const statMult=rawSm!==undefined&&rawSm!==null?Number(rawSm):1.0
const taste={active:false,hatedStat: -1,up:[0,0,0,0,0]}
if(v.taste&&typeof v.taste==="object"){const h=TASTE_STATS.indexOf(String(v.taste.h||""))
if(h>=0){taste.active=true
taste.hatedStat=h
if(v.taste.up&&typeof v.taste.up==="object"){for(const[k,val]of Object.entries(v.taste.up)){const idx=TASTE_STATS.indexOf(k)
if(idx>=0)taste.up[idx]=Number(val)||0
}
}
}
}
const banMoves=[]
const banKeys=[]
if(Array.isArray(v.ban)){for(const bk of v.ban){if(typeof bk==="string"){const midx=gd.findMove(bk)
if(midx>=0&&!banMoves.includes(midx)){banMoves.push(midx)
banKeys.push(bk)
}
}
}
}
const uidStr=typeof v.uid==="string"?v.uid:""
const sourceUidStr=typeof v.source_uid==="string"?v.source_uid:""
const isLent=Boolean(v.is_lent||v.lent||uidStr.startsWith("f:")||sourceUidStr.startsWith("f:"))
const xp=v.xp!==undefined&&v.xp!==null?Math.max(0,Math.trunc(Number(v.xp)||0)):0
return{id,level,shiny,shinyBonus,rank,statMult,taste,banMoves,banKeys,forms:Array.isArray(v.forms)?v.forms.map(x=>Math.trunc(Number(x))):[],hpOverride:v.hp!==undefined&&v.hp!==null?Math.trunc(Number(v.hp)): -1,statusOverride:typeof v.status==="string"?strToStatus(v.status):StatusKind.NONE,sleepOverride:v.sleep!==undefined&&v.sleep!==null?Math.max(0,Math.trunc(Number(v.sleep))):0,bitOverride:v.bit!==undefined&&v.bit!==null?Math.max(0,Math.trunc(Number(v.bit))):0,stCapOverride:(v.st_cap??v.stCap)!==undefined&&(v.st_cap??v.stCap)!==null?Math.max(0,Math.trunc(Number(v.st_cap??v.stCap))):0,confusedOverride:v.confused!==undefined&&v.confused!==null?Math.trunc(Number(v.confused)):0,eliteOverride:v.elite!==undefined&&v.elite!==null?Math.trunc(Number(v.elite)):0,isBot:Boolean(v.is_bot),isLent,xp,uid:uidStr,sourceUid:sourceUidStr,candIdx:v.cand_idx!==undefined&&v.cand_idx!==null?Math.trunc(Number(v.cand_idx)): -1,unequipMega:Boolean(v.unequip_mega),origLevel:v.orig_level!==undefined&&v.orig_level!==null?Math.trunc(Number(v.orig_level)): -1,origRank:v.orig_rank!==undefined&&v.orig_rank!==null?Math.trunc(Number(v.orig_rank)): -1,origBanLen: -1
}
}
function parseGrowthOptions(req){const gv=req&&typeof req.growth==="object"&&req.growth?req.growth:null
				if (!gv) return {allowLevelUp: false, allowRankUp: false, regionXpMult: 1.0, levelCap: 0}
const rm=Number(gv.region_xp_mult)
return{allowLevelUp:Boolean(gv.allow_level_up),allowRankUp:Boolean(gv.allow_rank_up),					regionXpMult: rm > 0.0 ? rm : 1.0,
					levelCap: Math.max(0, Math.trunc(Number(gv.level_cap) || 0)),
resources:gv.resources&&typeof gv.resources==="object"?gv.resources:null,
peak:Boolean(gv.peak)
				}
}
function getTasteBucket(m,baseOnly=false){if(baseOnly||!m||!m.taste||!m.taste.active)return 0
let bestI= -1
let bestV=1e-6
for(let i=0;i<5;i++){if(m.taste.up[i]>bestV){bestV=m.taste.up[i]
bestI=i
}
}
if(bestI===0)return 1
if(bestI===2)return 2
if(bestI===4)return 3
if(bestI===1||bestI===3)return 4
return 0
}
function parseBattleSpec(gd,v,allowEmptyEnemies=false){if(!v||typeof v!=="object"){throw new Error("BattleSpec must be a JSON object")
}
const k=v.kind||"wild"
let elite=v.elite!==undefined&&v.elite!==null?Math.trunc(Number(v.elite)):0
let kind=BattleKind.WILD
let inZone=false
let isBoss=false
let isRoam=false
let isMegaChapter=false
if(k==="legend"){kind=BattleKind.STATIC
inZone=true
isBoss=true
}else if(k==="mega_chapter"){kind=BattleKind.WILD
inZone=false
isBoss=true
isMegaChapter=true
}else if(k==="roam"){if(elite>0){kind=BattleKind.STATIC
inZone=true
isRoam=false
isBoss=true
}else{kind=BattleKind.WILD
isBoss=true
isRoam=true
}
}else if(k==="league_elite"){kind=BattleKind.GYM
if(elite<=0)elite=1
}else if(k==="trainer"){kind=BattleKind.TRAINER
}else if(k==="gym"){kind=BattleKind.GYM
}else if(k==="static"){kind=BattleKind.STATIC
}
const enemies=[]
if(Array.isArray(v.enemies)){if(v.enemies.length>MAX_BATTLE_MONS){throw new Error("Enemy team size exceeds maximum battle limit (16)")
}
for(const e of v.enemies){enemies.push(parseMonSpec(gd,e,100,false))
}
}
if(v.is_boss!==undefined&&v.is_boss!==null)isBoss=Boolean(v.is_boss)
if(v.is_roam!==undefined&&v.is_roam!==null){isRoam=Boolean(v.is_roam)
if(isRoam)isBoss=true
}
if(v.in_zone!==undefined&&v.in_zone!==null)inZone=Boolean(v.in_zone)
let zoneId=0
if(v.zone_id!==undefined&&v.zone_id!==null){zoneId=Math.trunc(Number(v.zone_id))
if(zoneId>0&&v.in_zone===undefined&&!isRoam)inZone=true
}else if(inZone&&enemies.length){zoneId=enemies[0].id
}
if(k==="league_elite"){const effElite=elite===6?5:elite
for(const e of enemies){if(e.level<gd.cfg.maxLevel)e.level=gd.cfg.maxLevel
e.rank=effElite
e.eliteOverride=effElite
}
}
const allyShinyBonus=v.ally_shiny_bonus!==undefined&&v.ally_shiny_bonus!==null?Number(v.ally_shiny_bonus): -1.0
if(v.is_mega_chapter!==undefined&&v.is_mega_chapter!==null){isMegaChapter=Boolean(v.is_mega_chapter)
}
let megaChapterKey=""
if(typeof v.mega_chapter==="string"){megaChapterKey=v.mega_chapter
isMegaChapter=true
}else if(typeof v.mch==="string"){megaChapterKey=v.mch
isMegaChapter=true
}
if(isMegaChapter){kind=BattleKind.WILD
inZone=false
isBoss=true
}
const hasPower=v.power!==undefined&&v.power!==null
let power=hasPower?Number(v.power):1.0
const hasHpPower=v.hp_power!==undefined&&v.hp_power!==null
let hpPower=hasHpPower?Number(v.hp_power):1.0
let hasWeather=false
let weather=""
if("weather"in v){hasWeather=true
if(v.weather===null)weather=""
else if(typeof v.weather==="string")weather=v.weather
else throw new Error("BattleSpec.weather must be string or null")
}
let hasPowerResolved=hasPower
let hasHpPowerResolved=hasHpPower
let hasCustomWeatherDmg=false
let customWeatherDmg=null
if(v.weather_damage&&typeof v.weather_damage==="object"){hasCustomWeatherDmg=true
customWeatherDmg=makeTypeArrayFillOne()
for(const[tn,mv]of Object.entries(v.weather_damage)){const tid=TYPE_NAMES.indexOf(tn)
if(tid>=0)customWeatherDmg[tid]=asNum(mv,1.0)
}
}
const b={id:typeof v.id==="string"?v.id:"",kind,enemies,inZone,zoneId,elite,isBoss,isRoam,doubleBattle:Boolean(v.double_battle??v.double),region:typeof v.region==="string"?v.region:"",explicitSlots:v.slots!==undefined&&v.slots!==null?Math.trunc(Number(v.slots)):0,gymPower:v.gym_power!==undefined&&v.gym_power!==null?Number(v.gym_power):1.0,hasPower:hasPowerResolved,power,hasHpPower:hasHpPowerResolved,hpPower,counterMoveIdx:typeof v.counter_move==="string"?gd.findMove(v.counter_move): -1,burstMoveIdx:typeof v.burst_move==="string"?gd.findMove(v.burst_move): -1,hasWeather,weather,hasIsNight:v.is_night!==undefined&&v.is_night!==null,isNight:Boolean(v.is_night),hasCustomWeatherDmg,customWeatherDmg,levelCap:v.level_cap!==undefined&&v.level_cap!==null?Math.trunc(Number(v.level_cap)):0,autoSwitch:v.auto_switch!==undefined?Boolean(v.auto_switch):true,healBefore:v.heal_before!==undefined?Boolean(v.heal_before):true,aliveOnlyStalemate:Boolean(v.alive_only_stalemate),weight:v.weight!==undefined&&v.weight!==null?Number(v.weight):1.0,allyShinyBonus,isMegaChapter,megaChapterKey,hasRankAura:Boolean(v.has_rank_aura)
}
if(b.isMegaChapter&&b.megaChapterKey){const mc=gd.megaChapters.get(b.megaChapterKey)
if(mc){if(!b.enemies.length){b.enemies.push(parseMonSpec(gd,{id:mc.megaId,level:gd.cfg.maxLevel,shiny:mc.shiny},gd.cfg.maxLevel,false))
}
if(!b.hasPower){b.hasPower=true
b.power=mc.power
}
if(!b.hasHpPower){b.hasHpPower=true
b.hpPower=mc.hp
}
if(!b.hasWeather&&mc.when){b.hasWeather=true
b.weather=mc.when
}
}
}
if(!b.enemies.length&&b.zoneId>0){let lz=gd.legendZones.get(b.zoneId)
if(!lz){const zid=gd.formToZoneId.get(b.zoneId)
if(zid!==undefined)lz=gd.legendZones.get(zid)
}
const bossId=b.zoneId
const bossLv=b.elite>0?gd.cfg.maxLevel:lz?lz.level:100
const bossShiny=b.elite===6&&!gd.isShinyLocked(bossId)
b.enemies.push(parseMonSpec(gd,{id:bossId,level:bossLv,shiny:bossShiny},bossLv,false))
}
if(!allowEmptyEnemies&&!b.enemies.length){throw new Error("BattleSpec requires non-empty 'enemies'")
}
for(const e of b.enemies){if(!gd.getSpecies(e.id))throw new Error(`Unknown enemy species id: ${e.id}`)
}
return b
}
return{NUM_TYPES,MAX_BATTLE_MONS,MAX_QUEUE_ITEMS,TYPE_NAMES,TypeId,MoveCat,StatusKind,statusToStr,strToStatus,MultiHitKind,BattleKind,PERMANENT_MEGA_IDS,applyPokemonNamesZh,loadGameData,canUnequipMegaMon,getUnequippedBaseId,parseMonSpec,parseGrowthOptions,getTasteBucket,parseBattleSpec}
})()
__mods["battle_sim"]=(()=>{const{Rng,jsRound}=__mods.rng
const{NUM_TYPES,MAX_BATTLE_MONS,TypeId,MoveCat,StatusKind,MultiHitKind,BattleKind,statusToStr,parseMonSpec,parseBattleSpec}=__mods.data_loader
const TRI_OPTIONS=[StatusKind.BURN,StatusKind.PARALYSIS,StatusKind.FREEZE]
const TASTE_STAT_NAMES=["atk","def","spa","spd","spe"]
const EMPTY_ARRAY=[]
function tasteToJson(t){if(!t||!t.active||t.hatedStat<0)return null
const up={}
for(let i=0;i<5;i++){if(t.up[i]>1e-6)up[TASTE_STAT_NAMES[i]]=t.up[i]
}
return{h:TASTE_STAT_NAMES[t.hatedStat],up}
}
function monSpecToJson(m){const o={id:m.id,level:m.level,shiny:m.shiny,...(m.shinyBonus>=0.0?{shiny_bonus:m.shinyBonus}:{}),rank:m.rank,...(m.xp>0?{xp:m.xp}:{}),...(m.isLent?{is_lent:true}:{}),...(Math.abs(m.statMult - 1.0)>1e-6?{stat_mult:m.statMult}:{}),taste:tasteToJson(m.taste),ban:m.banKeys.slice()
}
if(m.forms&&m.forms.length)o.forms=m.forms.slice()
if(m.uid)o.uid=m.uid
if(m.sourceUid)o.source_uid=m.sourceUid
if(m.candIdx>=0)o.cand_idx=m.candIdx
if(m.unequipMega)o.unequip_mega=true
if((m.origLevel>=1&&m.origLevel!==m.level)||(m.origRank>=0&&m.origRank!==m.rank)){o.orig_level=m.origLevel>=1?m.origLevel:m.level
o.orig_rank=m.origRank>=0?m.origRank:m.rank
}
return o
}
const CUM_XP_BASE=(()=>{const t=new Float64Array(101)
for(let lv=1;lv<100;lv++){const base=Math.floor(0.8*Math.pow(lv,2.4) + 10.0)
const growth=Math.pow(40.0,Math.max(0.0,lv - 10) / 104.0)
const step=Math.floor(base*growth*3.0)
t[lv + 1]=t[lv] + step
}
return t
})()
function getGemPriceForSpecies(gd,sp){const tier=sp?sp.tier||0:2
const gemTier=tier===5?4:Math.max(0,Math.min(3,tier))
const prices=(gd.cfg&&gd.cfg.gemPrice)||[100,170,340,1000,5000]
return prices[gemTier]
}
function calcMonGrowthCost(gd,m,regionXpMult=1.0){const origLv=m.origLevel>=1?Math.min(100,m.origLevel):Math.min(100,Math.max(1,m.level))
const origRk=m.origRank>=0?Math.min(5,m.origRank):Math.min(5,Math.max(0,m.rank))
const curLv=Math.min(100,Math.max(1,m.level))
const curRk=Math.min(5,Math.max(0,m.rank))
if(curRk<=origRk&&curLv<=origLv)return{gemCount:0,gemShards:0.0,xpCost:0.0,units:0.0}
const sp=gd.getSpecies(m.id)
const gemPrice=sp?getGemPriceForSpecies(gd,sp):340.0
const regMult=regionXpMult>0.0?regionXpMult:1.0
let gemCount=0
let gemShards=0.0
let xpCost=0.0
if(curRk>origRk){for(let r=origRk + 1;r<=curRk;r++)gemCount +=r
const deltaRk=curRk - origRk
gemShards=gemCount*gemPrice*(1.0 + 0.15*Math.max(0,deltaRk - 1))
let xp=(CUM_XP_BASE[100] - CUM_XP_BASE[origLv])*Math.pow(1.5,origRk)
for(let r=origRk + 1;r<curRk;r++){xp +=(CUM_XP_BASE[100] - CUM_XP_BASE[5])*Math.pow(1.5,r)
}
if(curLv>5){xp +=(CUM_XP_BASE[curLv] - CUM_XP_BASE[5])*Math.pow(1.5,curRk)
}
xpCost=Math.max(0.0,xp)*regMult
}else if(curLv>origLv){xpCost=Math.max(0.0,CUM_XP_BASE[curLv] - CUM_XP_BASE[origLv])*regMult*Math.pow(1.5,origRk)
}
const xpNorm=Math.max(1.0,2.5*CUM_XP_BASE[100])
return{gemCount,gemShards,xpCost,units:gemShards / 1000.0 + xpCost / xpNorm}
}
function calcTeamGrowthUnits(gd,team,growth){if(!growth||(!growth.allowLevelUp&&!growth.allowRankUp))return 0.0
let sum=0.0
for(let i=0;i<team.length;i++)sum +=calcMonGrowthCost(gd,team[i],growth.regionXpMult).units
return sum
}
function calcMonRankStepMarginalUnits(gd,m,regionXpMult=1.0){const origRk=m.origRank>=0?m.origRank:m.rank
if(m.rank<=origRk)return 0.0
const curU=calcMonGrowthCost(gd,m,regionXpMult).units
const prev={...m,rank:m.rank - 1,level:100}
const prevU=calcMonGrowthCost(gd,prev,regionXpMult).units
return Math.max(0.0,curU - prevU)
}
function projectMonGrowthInplace(gd,m,growth,stageLevelCap,stageEliteCap,anyAuraZone){const origLv=m.origLevel>=1?Math.min(100,m.origLevel):Math.min(100,Math.max(1,m.level))
const origRk=m.origRank>=0?Math.min(5,m.origRank):Math.min(5,Math.max(0,m.rank))
m.origLevel=origLv
m.origRank=origRk
if(String(m.uid||"").startsWith("f:"))return
if(!growth||(!growth.allowLevelUp&&!growth.allowRankUp))return
const capLv=Math.max(1,Math.min(100,stageLevelCap))
if(growth.allowLevelUp&&capLv>m.level){m.level=capLv
}
const canRankUp=growth.allowRankUp&&(origLv>=100||(growth.allowLevelUp&&capLv>=100))&&!(anyAuraZone&&!m.shiny)
if(canRankUp){const rkCap=stageEliteCap>=1&&stageEliteCap<=4?Math.max(origRk,stageEliteCap):Math.max(origRk,gd.cfg.rankMax||5)
if(rkCap>m.rank){m.rank=rkCap
m.level=100
}
}
}
function buildLevelBreakpoints(sp,origLevel,curLevel){const lo=Math.max(1,Math.min(100,origLevel))
const hi=Math.max(lo,Math.min(100,curLevel))
const pts=[lo]
if(hi>lo){for(let lv=(Math.floor(lo / 5) + 1)*5;lv<hi;lv +=5)pts.push(lv)
if(sp&&Array.isArray(sp.learnAll)){for(let i=0;i<sp.learnAll.length;i++){const lv=sp.learnAll[i].level
if(lv>lo&&lv<hi)pts.push(lv)
}
}
pts.push(hi)
pts.sort((a,b)=>a - b)
const uniq=[pts[0]]
for(let i=1;i<pts.length;i++){if(pts[i]!==uniq[uniq.length - 1])uniq.push(pts[i])
}
return uniq
}
return pts
}
function formatSimResult(sim,team){const perMonStats=sim.per_mon.map((pm,i)=>{const mo={slot:pm.slot,id:pm.id,level:pm.level
}
if(i<team.length){mo.shiny=team[i].shiny
if(team[i].shinyBonus>=0.0)mo.shiny_bonus=team[i].shinyBonus
mo.rank=team[i].rank
if(Math.abs(team[i].statMult - 1.0)>1e-6)mo.stat_mult=team[i].statMult
mo.taste=tasteToJson(team[i].taste)
if(team[i].sourceUid)mo.source_uid=team[i].sourceUid
if(team[i].unequipMega)mo.unequip_mega=true
}
mo.ban=pm.ban
mo.avg_damage=pm.avg_damage
mo.damage_share=pm.damage_share
mo.avg_dot_damage=pm.avg_dot_damage
mo.avg_taken=pm.avg_taken
mo.ko_rate=pm.ko_rate
mo.status_inflictions=pm.status_inflictions
mo.primary_move=pm.primary_move
mo.status_move=pm.status_move
return mo
})
return{runs:sim.runs,seed:sim.seed,win_rate:sim.win_rate,avg_rounds:sim.avg_rounds,avg_survivors:sim.avg_survivors,avg_remaining_hp_pct:sim.avg_remaining_hp_pct,avg_enemy_remaining_hp_pct:sim.avg_enemy_remaining_hp_pct,stall_rate:sim.stall_rate,aura:sim.aura,per_mon_stats:perMonStats,per_battle:sim.per_battle,...(sim.win_replay_run>=0?{win_replay_run:sim.win_replay_run}:{}),win_replay:sim.has_win_replay?sim.win_replay:null,...(sim.loss_replay_run>=0?{loss_replay_run:sim.loss_replay_run}:{}),loss_replay:sim.has_loss_replay?sim.loss_replay:null
}
}
function tasteMult(cfg,t,statIdx){if(!t||!t.active||statIdx<0||statIdx>=5)return 1.0
const raw=t.up[statIdx]
const m=Math.min(Math.max(raw,0.0),cfg.tasteMax) / cfg.tasteMax
const eff=cfg.tasteCap*((1.0 - cfg.tasteLin)*(1.0 - (1.0 - m)*(1.0 - m)) + cfg.tasteLin*m)
return 1.0 + eff - (statIdx===t.hatedStat?cfg.tasteDis0:0.0)
}
function fightLevel(m,levelCap,isFoe){if(!isFoe&&levelCap>0)return Math.min(m.level,levelCap)
return m.level
}
function calcStats(gd,sp,m,flv,enforceShinyLock=true,allyEliteTier=0,shinyBonusOverride= -1.0){const cfg=gd.cfg
const rank=Math.min(cfg.rankMax,Math.max(0,m.rank))
const effShiny=m.shiny&&(!enforceShinyLock||!gd.isShinyLocked(m.id))
const effCap=allyEliteTier===6?5:allyEliteTier
const rankMult=effCap>0&&rank>effCap?Math.pow(cfg.rankStat,effCap + (rank - effCap)*cfg.eliteOver):gd.getRankStatMult(rank)
const shinyBonus=m.shinyBonus>=0.0?m.shinyBonus:!m.isBot&&shinyBonusOverride>=0.0?shinyBonusOverride:cfg.shinyStatBonus
const mult=(effShiny?1.0 + shinyBonus:1.0)*(m.statMult>0.0?m.statMult:1.0)*rankMult
const calcOther=(base,statIdx)=>{const tm=m.taste&&m.taste.active?tasteMult(cfg,m.taste,statIdx):1.0
return Math.max(1,Math.trunc(Math.floor((Math.floor((2.0*base*flv) / 100.0) + 5.0)*mult*tm)))
}
return{hp:Math.max(1,Math.trunc(Math.floor((Math.floor((2.0*sp.stats.hp*flv) / 100.0) + flv + 10.0)*mult))),atk:calcOther(sp.stats.atk,0),def:calcOther(sp.stats.def,1),spa:calcOther(sp.stats.spa,2),spd:calcOther(sp.stats.spd,3),spe:calcOther(sp.stats.spe,4)
}
}
function hpLevelScale(cfg,flv){return Math.min(cfg.hpLevelMax,1.0 + (cfg.hpLevelScale*flv) / 100.0)
}
function calcMaxHp(gd,st,flv,inZone,hpMult=1.0){const za=inZone?1.0:gd.cfg.hpBoost
return Math.max(1,Math.trunc(Math.floor(st.hp*hpLevelScale(gd.cfg,flv)*za*hpMult)))
}
function calcRankAura(gd,team){const cfg=gd.cfg
const w=cfg.lzAura
if(w===0.0||!team.length)return 1.0
const maxLv=Math.max(1,cfg.maxLevel)
let sum=0.0
for(let i=0;i<team.length;i++){const m=team[i]
const effShiny=m.shiny&&!gd.isShinyLocked(m.id)
if(effShiny){sum +=1.0
}else{const rank=Math.min(cfg.rankMax,Math.max(0,m.rank))
const v=(Math.min(m.level,maxLv) / maxLv)*gd.getRankStatMult(rank)
sum +=Math.max(1.0,v)
}
}
return Math.pow(sum / team.length,w)
}
function calcRaidAura(gd,mine,allySlots=4){const cfg=gd.cfg
const w=cfg.raidAura??1.0
if(w===0.0||!mine.length)return 1.0
const maxLv=Math.max(1,cfg.maxLevel)
let sum=0.0
const nMine=Math.min(2,mine.length)
const effAllies=Math.max(0,allySlots)
const totalSlots=nMine + effAllies
if(totalSlots<=0)return 1.0
for(let i=0;i<nMine;i++){const m=mine[i]
const effShiny=m.shiny&&!gd.isShinyLocked(m.id)
if(effShiny){sum +=1.0
}else{const rank=Math.min(cfg.rankMax,Math.max(0,m.rank))
const v=(Math.min(m.level,maxLv) / maxLv)*gd.getRankStatMult(rank)
sum +=Math.max(1.0,v)
}
}
sum +=effAllies*1.0
return Math.pow(sum / totalSlots,w)
}
function applyRaidAuraToBattle(baseBattle,raidAura){const b={...baseBattle}
if(Math.abs(raidAura - 1.0)>1e-12){const baseHp=b.hasHpPower?b.hpPower:b.hasPower?b.power:1.0
b.hpPower=baseHp*raidAura
b.hasHpPower=true
}
return b
}
function battleAllyEliteCap(b){if((b.inZone||b.kind===BattleKind.GYM)&&b.elite>0){return b.elite===6?5:b.elite
}
return 0
}
function resolveZoneKnobs(gd,zoneId,foeId,eliteTier){const cfg=gd.cfg
let hp=cfg.lzHp
let power=cfg.lzPower
let eliteP=1.0
let effZoneId=zoneId
let lz=gd.legendZones.get(effZoneId)||null
if(!lz){const mapped=gd.formToZoneId.get(foeId)
if(mapped!==undefined){const z2=gd.legendZones.get(mapped)
if(z2){lz=z2
effZoneId=mapped
}
}
}
if(lz){hp=lz.hp
power=lz.power
const fk=lz.formKnobs.get(foeId)
if(fk){if(fk.hasHp)hp=fk.hp
if(fk.hasPower)power=fk.power
}
}
if(eliteTier>0&&eliteTier<=6){const effTier=eliteTier===6?5:eliteTier
const rawEp=gd.eliteP.has(effZoneId)?gd.eliteP.get(effZoneId):1.0
const ep=Math.min(cfg.elitePMax,Math.max(cfg.elitePMin,rawEp))
eliteP=ep
let hpVal=hp*cfg.eliteHp[effTier]
let pwVal=power*cfg.elitePower[effTier]*ep
if(lz){const ef=lz.eliteFormOverrides.get(foeId)
if(ef){const et=ef.get(eliteTier)
if(et){if(et.hasHp)hpVal=et.hp
if(et.hasPower)pwVal=et.power
}
}else{const et=lz.eliteTierOverrides.get(eliteTier)
if(et){if(et.hasHp)hpVal=et.hp
if(et.hasPower)pwVal=et.power
}
}
}
hp=hpVal
power=pwVal
}
return{hp,power,eliteP}
}
function resolveWeatherDamage(gd,b){const mults=new Float64Array(NUM_TYPES)
mults.fill(1.0)
let isNight=b.isNight
let weather=b.weather
let zoneDmg=null
if(b.zoneId>0){let lz=gd.legendZones.get(b.zoneId)||null
if(!lz){const mapped=gd.formToZoneId.get(b.zoneId)
if(mapped!==undefined)lz=gd.legendZones.get(mapped)||null
}
if(lz){zoneDmg=lz.typeDamage;if(!b.hasWeather&&lz.hasWeather)weather=lz.weather
if(!b.hasIsNight&&(lz.when==="night"||lz.moon.length>0))isNight=true
}
}
if(b.hasCustomWeatherDmg&&b.customWeatherDmg){mults.set(b.customWeatherDmg)
}else if(zoneDmg){for(const[tid,v]of zoneDmg)mults[tid]=v
}else if(weather){const wm=gd.cfg.weatherDamage.get(weather)
if(wm)mults.set(wm)
}
if(isNight){const nd=gd.cfg.nightDamage
for(let t=0;t<NUM_TYPES;t++){mults[t]*=nd[t]
}
}
return mults
}
function statusStatMult(cfg,st,statCode){if(st===StatusKind.BURN&&statCode===0)return cfg.statusBurnAtk
if(st===StatusKind.POISON&&statCode===2)return cfg.statusPoisonSpa
if(st===StatusKind.SLEEP&&statCode===1)return cfg.statusSleepDef
if(st===StatusKind.FREEZE&&statCode===3)return cfg.statusFreezeSpd
return 1.0
}
function isHardCc(st){return st===StatusKind.SLEEP||st===StatusKind.FREEZE||st===StatusKind.PARALYSIS
}
function isMoveBanned(bans,moveIdx){if(!bans||!bans.length)return false
for(let i=0;i<bans.length;i++){if(bans[i]===moveIdx)return true
}
return false
}
function banIsEffective(gd,sp,rawLevel,bans){if(!bans||!bans.length)return false
const la=sp.learnAll
const moves=gd.moves
for(let i=0;i<la.length;i++){const le=la[i]
if(le.level<=rawLevel&&!isMoveBanned(bans,le.moveIdx)){if(moves[le.moveIdx].effPower>0.0)return true
}
}
return false
}
function makeChosenMove(gd,moveIdx,powerOverride= -1.0,typeless=false){let idx=moveIdx
let isTypeless=typeless
if(idx<0||idx>=gd.moves.length){idx=gd.struggleIdx
isTypeless=true
}
const mv=gd.moves[idx]
if(!isTypeless&&powerOverride<0.0){if(!mv._chosen){mv._chosen={moveIdx:idx,power:mv.effPower,acc:mv.effAcc,type:mv.type,cat:mv.cat,typeless:false
}
}
return mv._chosen
}
return{moveIdx:idx,power:powerOverride>=0.0?powerOverride:mv.effPower,acc:mv.effAcc,type:mv.type,cat:mv.cat,typeless:isTypeless
}
}
function makeStruggle(gd){return makeChosenMove(gd,gd.struggleIdx, -1.0,true)
}
function mainMoveDe(gd,sp,rawLevel,bans){const useBan=banIsEffective(gd,sp,rawLevel,bans)
let bestIdx= -1
let bestScore= -1.0
let lastSeen= -1
const la=sp.learnAll
const moves=gd.moves
for(let i=0;i<la.length;i++){const le=la[i]
if(useBan&&isMoveBanned(bans,le.moveIdx))continue
if(le.level>rawLevel)continue
lastSeen=le.moveIdx
const mv=moves[le.moveIdx]
if(mv.blacklisted||mv.effPower<=0.0)continue
const stab=sp.hasType(mv.type)?1.5:1.0
const baseOff=mv.cat===MoveCat.PHYS?sp.stats.atk:sp.stats.spa
const score=((mv.effPower*mv.effAcc) / 100.0)*stab*baseOff
if(score>bestScore){bestScore=score
bestIdx=le.moveIdx
}
}
if(bestIdx<0&&lastSeen<0){return makeChosenMove(gd,gd.struggleIdx, -1.0,false)
}
const chosen=bestIdx>=0?bestIdx:lastSeen
return makeChosenMove(gd,chosen,bestIdx>=0?moves[chosen].effPower:0.0,false)
}
function bestMoveAgainstX(gd,sp,rawLevel,bans,defSp){const useBan=banIsEffective(gd,sp,rawLevel,bans)
let bestIdx= -1
let bestScore= -1.0
const ld=sp.learnDamaging
const moves=gd.moves
for(let i=0;i<ld.length;i++){const le=ld[i]
if(useBan&&isMoveBanned(bans,le.moveIdx))continue
if(le.level>rawLevel)continue
const mv=moves[le.moveIdx]
const eff=gd.effectiveness(mv.type,defSp,true)
const stab=sp.hasType(mv.type)?1.5:1.0
const baseOff=mv.cat===MoveCat.PHYS?sp.stats.atk:sp.stats.spa
const score=((mv.effPower*mv.effAcc) / 100.0)*stab*eff*baseOff
if(score>bestScore){bestScore=score
bestIdx=le.moveIdx
}
}
if(bestIdx<0||bestScore<=0.0){return mainMoveDe(gd,sp,rawLevel,bans)
}
return makeChosenMove(gd,bestIdx)
}
function learnLevelOf(m){return!m.isFoe&&!m.inZoneFlag?m.flv:m.spec.level
}
function canGetStatus(m,st){const sp=m.sp
if(!sp)return false
if(st===StatusKind.NONE||st===StatusKind.TRI)return false
if(st===StatusKind.CONFUSION)return m.confused<=0
if(m.status!==StatusKind.NONE)return false
if((st===StatusKind.SLEEP||st===StatusKind.FREEZE)&&m.lockCd>0)return false
if(st===StatusKind.BURN&&sp.hasType(TypeId.FIRE))return false
if(st===StatusKind.POISON&&(sp.hasType(TypeId.POISON)||sp.hasType(TypeId.STEEL)))return false
if(st===StatusKind.FREEZE&&sp.hasType(TypeId.ICE))return false
if(st===StatusKind.PARALYSIS&&sp.hasType(TypeId.ELECTRIC))return false
return true
}
function clearPrimaryStatusVs(m,cfg){m.status=StatusKind.NONE
m.sleep=0
m.lost=0
m.stCap=0
m.dotByAlly= -1
if(m.rageMax>0){m.lockCd=cfg.bossStatusLockCd + 1
}
}
function inflictStatus(m,st,rng,byAlly= -1){if(st===StatusKind.CONFUSION){m.confused=2 + Math.trunc(Math.floor(rng.nextDouble()*4.0))
return
}
m.status=st
m.lost=0
m.bit=0
m.stCap=0
if(st===StatusKind.SLEEP){m.sleep=1 + Math.trunc(Math.floor(rng.nextDouble()*3.0))
}
m.dotByAlly=st===StatusKind.BURN||st===StatusKind.POISON?byAlly: -1
}
function registerHardCc(m,cfg,st,rng){if(!isHardCc(st))return
m.sr +=1
if(m.rageMax>0){let fade=null
if(st===StatusKind.SLEEP)fade=cfg.bossFadeSleep
else if(st===StatusKind.FREEZE)fade=cfg.bossFadeFreeze
else if(st===StatusKind.PARALYSIS)fade=cfg.bossFadePara
if(fade&&fade.length){const cap=fade[Math.min(m.sr,fade.length) - 1]
m.stCap=cap
if(st===StatusKind.SLEEP){m.sleep=1 + Math.trunc(Math.floor(rng.nextDouble()*cap))
}
}
}
}
function dittoEffective(gd,att,def){if(att.spec.id===132&&def.spec.id!==132&&def.sp){return[def.sp,calcStats(gd,def.sp,att.spec,att.flv,!att.isFoe,att.isFoe?0:att.allyEliteCap,att.isFoe? -1.0:att.shinyBonusOverride)]
}
return[att.sp,att.stats]
}
function calcDamageCn(gd,attSp,attSt,attFlv,attStatus,defSt,defFlv,defStatus,moveType,moveCat,movePower,typeless,eff,crit,roll,weatherMults){const cfg=gd.cfg
const isPhys=moveCat===MoveCat.PHYS
const A=isPhys?attSt.atk*statusStatMult(cfg,attStatus,0):attSt.spa*statusStatMult(cfg,attStatus,2)
const rawD=isPhys?defSt.def*statusStatMult(cfg,defStatus,1):defSt.spd*statusStatMult(cfg,defStatus,3)
const D=Math.max(1.0,rawD)
const it=typeless?1.0:(attSp.hasType(moveType)?1.5:1.0)*weatherMults[moveType]
const et=(((2.0*attFlv) / 5.0 + 2.0)*movePower*A) / D / 50.0 + 2.0
const wt=gd.getLevelGapMult(attFlv - defFlv)
const total=et*it*eff*wt*(crit?cfg.critMult:1.0)*roll
return Math.max(1,Math.trunc(Math.floor(total)))
}
// 提速：某只宝可梦在某等级能用的伤害招式只整理一次
function usableDamaging(gd,sp,rawLv){
let byLv=sp.usableByLv
if(!byLv)byLv=sp.usableByLv=new Map()
let list=byLv.get(rawLv)
if(!list){
list=[]
for(const le of sp.learnDamaging){
if(le.level>rawLv)continue
const mv=gd.moves[le.moveIdx]
list.push({idx:le.moveIdx,type:mv.type,phys:mv.cat===MoveCat.PHYS,power:mv.effPower,k0:(mv.effAcc / 100.0)*(sp.hasType(mv.type)?1.5:1.0)})
}
byLv.set(rawLv,list)
}
return list
}

function pickMoveYn(gd,attSp,attSt,attRawLv,attFlv,attStatus,bans,targets,weatherMults){
const cfg=gd.cfg
const useBan=banIsEffective(gd,attSp,attRawLv,bans)
if(targets.length===1&&targets[0]&&targets[0].sp){
const t=targets[0]
const atk=attSt.atk*statusStatMult(cfg,attStatus,0)
const spa=attSt.spa*statusStatMult(cfg,attStatus,2)
const def=Math.max(1.0,t.stats.def*statusStatMult(cfg,t.status,1))
const spd=Math.max(1.0,t.stats.spd*statusStatMult(cfg,t.status,3))
const lvK1=(2.0*attFlv) / 5.0 + 2.0
const list=usableDamaging(gd,attSp,attRawLv)
let best= -1
let bestSc=0.0
let had=false
for(let i=0;i<list.length;i++){
const mv=list[i]
if(useBan&&isMoveBanned(bans,mv.idx))continue
had=true
const cs=0.0 + ((lvK1*mv.power*(mv.phys?atk:spa)) / (mv.phys?def:spd) / 50.0 + 2.0)*(mv.k0*weatherMults[mv.type])*gd.effectiveness(mv.type,t.sp,false)
if(cs>bestSc){
bestSc=cs
best=mv.idx
}
}
if(best<0){
if(had)return makeStruggle(gd)
return bestMoveAgainstX(gd,attSp,attRawLv,bans,t.sp)
}
return makeChosenMove(gd,best)
}
const attAtk=attSt.atk*statusStatMult(cfg,attStatus,0)
const attSpa=attSt.spa*statusStatMult(cfg,attStatus,2)
if(targets.length===1){const t0=targets[0]
if(!t0||!t0.sp)return mainMoveDe(gd,attSp,attRawLv,bans)
const t0Sp=t0.sp
const t0Def=Math.max(1.0,t0.stats.def*statusStatMult(cfg,t0.status,1))
const t0Spd=Math.max(1.0,t0.stats.spd*statusStatMult(cfg,t0.status,3))
let bestIdx= -1
let bestScore=0.0
let hadDamaging=false
const lvK=(2.0*attFlv) / 5.0 + 2.0
const ld=attSp.learnDamaging
const moves=gd.moves
for(let i=0;i<ld.length;i++){const le=ld[i]
if(useBan&&isMoveBanned(bans,le.moveIdx))continue
if(le.level>attRawLv)continue
const mv=moves[le.moveIdx]
hadDamaging=true
const isPhys=mv.cat===MoveCat.PHYS
const ps=isPhys?attAtk:attSpa
const ks=(mv.effAcc / 100.0)*(attSp.hasType(mv.type)?1.5:1.0)*weatherMults[mv.type]
const eff=gd.effectiveness(mv.type,t0Sp,false)
const dstat=isPhys?t0Def:t0Spd
const cs=((lvK*mv.effPower*ps) / dstat / 50.0 + 2.0)*ks*eff
if(cs>bestScore){bestScore=cs
bestIdx=le.moveIdx
}
}
if(bestIdx<0){if(hadDamaging)return makeStruggle(gd)
return bestMoveAgainstX(gd,attSp,attRawLv,bans,t0Sp)
}
return makeChosenMove(gd,bestIdx)
}
const tSp=[]
const tDef=[]
const tSpd=[]
const nt=Math.min(targets.length,6)
for(let i=0;i<nt;i++){const t=targets[i]
if(!t||!t.sp)continue
tSp.push(t.sp)
tDef.push(Math.max(1.0,t.stats.def*statusStatMult(cfg,t.status,1)))
tSpd.push(Math.max(1.0,t.stats.spd*statusStatMult(cfg,t.status,3)))
}
const validNt=tSp.length
if(validNt===0){return mainMoveDe(gd,attSp,attRawLv,bans)
}
let bestIdx= -1
let bestScore=0.0
let hadDamaging=false
const lvK=(2.0*attFlv) / 5.0 + 2.0
const ld=attSp.learnDamaging
const moves=gd.moves
for(let i=0;i<ld.length;i++){const le=ld[i]
if(useBan&&isMoveBanned(bans,le.moveIdx))continue
if(le.level>attRawLv)continue
const mv=moves[le.moveIdx]
hadDamaging=true
const isPhys=mv.cat===MoveCat.PHYS
const ps=isPhys?attAtk:attSpa
const ks=(mv.effAcc / 100.0)*(attSp.hasType(mv.type)?1.5:1.0)*weatherMults[mv.type]
let cs=0.0
for(let ti=0;ti<validNt;ti++){const eff=gd.effectiveness(mv.type,tSp[ti],false)
const dstat=isPhys?tDef[ti]:tSpd[ti]
cs +=((lvK*mv.effPower*ps) / dstat / 50.0 + 2.0)*ks*eff
}
if(cs>bestScore){bestScore=cs
bestIdx=le.moveIdx
}
}
if(bestIdx<0){if(hadDamaging)return makeStruggle(gd)
return bestMoveAgainstX(gd,attSp,attRawLv,bans,tSp[0])
}
return makeChosenMove(gd,bestIdx)
}
function pickMoveYnSingle(gd,att,def,weatherMults,allowDitto=false){const ptrArr=[def]
if(allowDitto&&att.spec.id===132&&def.spec.id!==132){const[sp,st]=dittoEffective(gd,att,def)
return pickMoveYn(gd,sp,st,learnLevelOf(att),att.flv,att.status,att.spec.banMoves,ptrArr,weatherMults)
}
return pickMoveYn(gd,att.sp,att.stats,learnLevelOf(att),att.flv,att.status,att.spec.banMoves,ptrArr,weatherMults)
}
const NO_KO_RESULT={found:false,dittoTransformed:false,mv:null}
const NO_STATUS_RESULT={found:false,moveIdx: -1,status:StatusKind.NONE,chance:0.0}
function pickGuaranteedKoMn(gd,att,def,isAlly,enemyDmgMult,weatherMults){const ditto=att.spec.id===132&&def.spec.id!==132
let attSp=att.sp
let attSt=att.stats
if(ditto){;[attSp,attSt]=dittoEffective(gd,att,def)
}
const ld=attSp.learnDamaging
if(!ld.length)return NO_KO_RESULT
const attRawLv=learnLevelOf(att)
const useBan=banIsEffective(gd,attSp,attRawLv,att.spec.banMoves)
const cfg=gd.cfg
const targetHp=def.hp
const attPhys=attSt.atk*statusStatMult(cfg,att.status,0)
const attSpec=attSt.spa*statusStatMult(cfg,att.status,2)
const defPhys=Math.max(1.0,def.stats.def*statusStatMult(cfg,def.status,1))
const defSpec=Math.max(1.0,def.stats.spd*statusStatMult(cfg,def.status,3))
const lvFactor=(2.0*att.flv) / 5.0 + 2.0
const wt=gd.getLevelGapMult(att.flv - def.flv)
let bestAcc= -1.0
let bestPwr= -1.0
let bestIdx= -1
const moves=gd.moves
for(let i=0;i<ld.length;i++){const le=ld[i]
if(useBan&&isMoveBanned(att.spec.banMoves,le.moveIdx))continue
if(le.level>attRawLv)continue
const mv=moves[le.moveIdx]
if(bestIdx>=0&&(mv.effAcc<bestAcc||(mv.effAcc===bestAcc&&mv.effPower<=bestPwr))){continue
}
const eff=gd.effectiveness(mv.type,def.sp,false)
if(eff===0.0)continue
const isPhys=mv.cat===MoveCat.PHYS
const A=isPhys?attPhys:attSpec
const D=isPhys?defPhys:defSpec
const it=(attSp.hasType(mv.type)?1.5:1.0)*weatherMults[mv.type]
const et=(lvFactor*mv.minPower*A) / D / 50.0 + 2.0
const ms=Math.max(1,Math.trunc(Math.floor(et*it*eff*wt*0.85)))
const dmg=isAlly?ms:Math.max(1,Math.trunc(jsRound(ms*enemyDmgMult)))
if(dmg>=targetHp){bestIdx=le.moveIdx
bestAcc=mv.effAcc
bestPwr=mv.effPower
}
}
if(bestIdx>=0){return{found:true,dittoTransformed:ditto,mv:makeChosenMove(gd,bestIdx)}
}
return NO_KO_RESULT
}
function pickStatusHs(gd,att,def){if(!att.sp||!def.sp||!att.sp.learnStatus.length){return NO_STATUS_RESULT
}
const attRawLv=learnLevelOf(att)
const useBan=banIsEffective(gd,att.sp,attRawLv,att.spec.banMoves)
const ls=att.sp.learnStatus
const moves=gd.moves
for(let i=ls.length - 1;i>=0;i--){const le=ls[i]
if(le.level>attRawLv)continue
if(useBan&&isMoveBanned(att.spec.banMoves,le.moveIdx))continue
const mv=moves[le.moveIdx]
if(canGetStatus(def,mv.statusKind)&&gd.effectiveness(mv.type,def.sp,true)!==0.0){const raw=mv.rawAcc>0?mv.rawAcc:mv.statusRawChance
return{found:true,moveIdx:le.moveIdx,status:mv.statusKind,chance:Math.min(raw,mv.statusCap)
}
}
}
return NO_STATUS_RESULT
}
function pickCounterAn(gd,boss,target,explicitMoveIdx,weatherMults){if(explicitMoveIdx>=0){const emv=gd.moves[explicitMoveIdx]
if(!(target&&target.sp&&gd.effectiveness(emv.type,target.sp,true)===0.0)){return makeChosenMove(gd,explicitMoveIdx)
}
}
if(!boss.sp)return makeStruggle(gd)
let ynMv=null
if(target&&target.sp){ynMv=pickMoveYnSingle(gd,boss,target,weatherMults,false)
}
const rawLv=learnLevelOf(boss)
const useBan=banIsEffective(gd,boss.sp,rawLv,boss.spec.banMoves)
const allCands=[]
const nonStab=[]
const ld=boss.sp.learnDamaging
const moves=gd.moves
for(let i=0;i<ld.length;i++){const le=ld[i]
if(useBan&&isMoveBanned(boss.spec.banMoves,le.moveIdx))continue
if(le.level>rawLv)continue
const mv=moves[le.moveIdx]
if(ynMv&&le.moveIdx===ynMv.moveIdx)continue
if(target&&target.sp&&gd.effectiveness(mv.type,target.sp,true)===0.0)continue
allCands.push(le.moveIdx)
if(!boss.sp.hasType(mv.type))nonStab.push(le.moveIdx)
}
const pool=nonStab.length?nonStab:allCands
if(!pool.length)return ynMv?ynMv:makeStruggle(gd)
pool.sort((a,b)=>moves[a].effPower - moves[b].effPower)
return makeChosenMove(gd,pool[0])
}
function pickCounterTn(gd,boss,target,weatherMults){if(!boss.sp||!target.sp)return{mv:makeStruggle(gd),hadStab:false}
const rawLv=learnLevelOf(boss)
const useBan=banIsEffective(gd,boss.sp,rawLv,boss.spec.banMoves)
const stabMoves=[]
const stabSeen=new Set()
const ld=boss.sp.learnDamaging
const moves=gd.moves
for(let i=0;i<ld.length;i++){const le=ld[i]
if(useBan&&isMoveBanned(boss.spec.banMoves,le.moveIdx))continue
if(le.level>rawLv)continue
const mv=moves[le.moveIdx]
if(!boss.sp.hasType(mv.type))continue
if(gd.effectiveness(mv.type,target.sp,true)===0.0)continue
if(!stabSeen.has(le.moveIdx)){stabSeen.add(le.moveIdx)
stabMoves.push(le.moveIdx)
}
}
if(!stabMoves.length){return{mv:pickCounterAn(gd,boss,target, -1,weatherMults),hadStab:false}
}
stabMoves.sort((a,b)=>moves[a].effPower - moves[b].effPower)
const chosen=stabMoves[(stabMoves.length - 1)>>1]
return{mv:makeChosenMove(gd,chosen),hadStab:true}
}
function matchupXt(gd,ally,foe,weatherMults){if(!ally.sp||!foe.sp)return 0.0
const calcTtk=(att,def,defMaxHp)=>{const[attSp,attSt]=att.spec.id===132&&def.spec.id!==132?dittoEffective(gd,att,def):[att.sp,att.stats]
const defClean={sp:def.sp,stats:def.stats,status:StatusKind.NONE
}
const st=pickMoveYn(gd,attSp,attSt,learnLevelOf(att),att.flv,StatusKind.NONE,att.spec.banMoves,[defClean],weatherMults)
const nt=st.power<=0.0?0.0:st.typeless?1.0:gd.effectiveness(st.type,def.sp,false)
let lt=0.0
if(nt!==0.0){const ss=calcDamageCn(gd,attSp,attSt,att.flv,StatusKind.NONE,def.stats,def.flv,StatusKind.NONE,st.type,st.cat,st.power,st.typeless,nt,false,0.925,weatherMults)
lt=ss*(st.acc / 100.0)
}
return lt>0.0?Math.max(1.0,defMaxHp / lt):1000.0
}
const ttkFoeToAlly=calcTtk(foe,ally,ally.maxHp)
const ttkAllyToFoe=calcTtk(ally,foe,foe.maxHp)
return Math.log2(ttkFoeToAlly / ttkAllyToFoe)
}
function calcEnemyDmgMult(gd,b,resolvedPower){const cfg=gd.cfg
if(b.kind===BattleKind.GYM){return cfg.gymDamage*(b.gymPower>0.0?b.gymPower:1.0)
}
let base=cfg.enemyDmgStatic
if(b.kind===BattleKind.WILD)base=cfg.enemyDmgWild
else if(b.kind===BattleKind.TRAINER)base=cfg.enemyDmgTrainer
return base*(resolvedPower>0.0?resolvedPower:1.0)
}
function calcEnemyHpMult(gd,b,slots,enemyCount,resolvedHpPower){const cfg=gd.cfg
let w=1.0
if(b.kind===BattleKind.GYM){const gp=b.gymPower>0.0?b.gymPower:1.0
w=cfg.gymHpMult*gp*Math.pow(Math.max(1.0,cfg.teamSize / Math.max(1,enemyCount)),cfg.gymTeamExp)
}
const slotScale=slots>=cfg.teamSize?1.0 + cfg.enemyHpPerAlly*(cfg.teamSize - 1):1.0
const hpP=resolvedHpPower>0.0?resolvedHpPower:1.0
return slotScale*w*hpP
}
function resolveSlots(gd,b,rng){const cfg=gd.cfg
if(b.explicitSlots>0)return b.explicitSlots
if(b.isBoss||b.inZone||b.kind===BattleKind.STATIC)return cfg.teamSize
const nEnemies=b.enemies.length
if(b.doubleBattle&&nEnemies>=2)return 2
if(b.kind===BattleKind.TRAINER&&nEnemies>=3&&cfg.tripleRegions.has(b.region)&&rng.nextDouble()<cfg.tripleChance){return 3
}
if(b.kind===BattleKind.TRAINER&&nEnemies>=2&&rng.nextDouble()<cfg.doubleChance){return 2
}
return 1
}
function makeMonRuntime({slotIdx=0,cacheIdx= -1,spec,sp,isFoe,inZone,flv,stats,hpMult,maxHp,hp,status,confused,rageMax=0,elite=0,allyEliteCap=0,shinyBonusOverride= -1.0}){return{slotIdx,cacheIdx,spec,sp,isFoe,inZoneFlag:inZone,flv,stats,hpMult,maxHp,hp,status,sleep:!isFoe&&spec?.sleepOverride>0?spec.sleepOverride:!isFoe&&status===StatusKind.SLEEP?1:0,confused,bit:!isFoe&&spec?.bitOverride>0?spec.bitOverride:0,lost:0,stCap:!isFoe&&spec?.stCapOverride>0?spec.stCapOverride:0,lockCd:0,sr:0,rage:0,rageMax,elite,allyEliteCap,shinyBonusOverride,missPity:false,dotByAlly: -1,towerPlateForms:null
}
}
function cloneRuntime(src){return{slotIdx:src.slotIdx,cacheIdx:src.cacheIdx,spec:src.spec,sp:src.sp,isFoe:src.isFoe,inZoneFlag:src.inZoneFlag,flv:src.flv,stats:src.stats,hpMult:src.hpMult,maxHp:src.maxHp,hp:src.hp,status:src.status,sleep:src.sleep,confused:src.confused,bit:src.bit,lost:src.lost,stCap:src.stCap,lockCd:src.lockCd,sr:src.sr,rage:src.rage,rageMax:src.rageMax,elite:src.elite,allyEliteCap:src.allyEliteCap,shinyBonusOverride:src.shinyBonusOverride,missPity:src.missPity,dotByAlly:src.dotByAlly,towerPlateForms:src.towerPlateForms?src.towerPlateForms.slice():null
}
}
function buildEnemyCacheForPreparedBattle(gd,pb){const cfg=gd.cfg
const b=pb.spec
pb.initSlots=b.explicitSlots>0?b.explicitSlots:b.isBoss||b.inZone||b.kind===BattleKind.STATIC?cfg.teamSize:1
pb.initEnemyHpMult=calcEnemyHpMult(gd,b,pb.initSlots,b.enemies.length,pb.resolvedHpPower)
pb.enemyInit=[]
if(!b.enemies.length||b.enemies.length>MAX_BATTLE_MONS){pb.hasEnemyCache=false
return
}
for(let i=0;i<b.enemies.length;i++){const raw=b.enemies[i]
const spec={...raw}
let elite=0
if(b.elite>0&&(b.inZone||b.kind===BattleKind.GYM)){const effElite=b.elite===6?5:b.elite
spec.rank=effElite
elite=effElite
if(b.inZone){spec.level=cfg.maxLevel
if(b.elite===6&&!gd.isShinyLocked(spec.id))spec.shiny=true
}
}else if(spec.eliteOverride>0){elite=spec.eliteOverride
}
const sp=gd.getSpecies(spec.id)
if(!sp)throw new Error(`Unknown enemy species id: ${spec.id}`)
const flv=spec.level
const stats=calcStats(gd,sp,spec,flv,false)
const maxHp=calcMaxHp(gd,stats,flv,b.inZone,pb.initEnemyHpMult)
const hp=spec.hpOverride>=0?Math.min(spec.hpOverride,maxHp):maxHp
pb.enemyInit.push(makeMonRuntime({slotIdx:i,cacheIdx: -1,spec,sp,isFoe:true,inZone:b.inZone,flv,stats,hpMult:pb.initEnemyHpMult,maxHp,hp,status:spec.statusOverride,confused:spec.confusedOverride,rageMax:pb.hasRage?cfg.lzRage:0,elite
})
)
}
pb.hasEnemyCache=true
}
function bindTeamToPreparedBattle(gd,pb,team){pb.allyInit=[]
pb.hasTeamCache=false
if(!team.length||team.length>MAX_BATTLE_MONS||!pb.hasEnemyCache)return
const b=pb.spec
const capTier=battleAllyEliteCap(b)
for(let i=0;i<team.length;i++){let spec=team[i]
if(spec.shiny&&gd.isShinyLocked(spec.id)){spec={...spec,shiny:false}
}
const sp=gd.getSpecies(spec.id)
if(!sp)throw new Error(`Unknown ally species id: ${spec.id}`)
const flv=fightLevel(spec,pb.effectiveLevelCap,false)
const stats=calcStats(gd,sp,spec,flv,true,capTier,b.allyShinyBonus)
const maxHp=calcMaxHp(gd,stats,flv,b.inZone,1.0)
const hp=spec.hpOverride>=0?Math.min(spec.hpOverride,maxHp):maxHp
pb.allyInit.push(makeMonRuntime({slotIdx:i,cacheIdx:i,spec,sp,isFoe:false,inZone:b.inZone,flv,stats,hpMult:1.0,maxHp,hp,status:spec.statusOverride,confused:spec.confusedOverride,elite:spec.eliteOverride,allyEliteCap:capTier,shinyBonusOverride:b.allyShinyBonus
})
)
}
if(b.autoSwitch&&team.length>1){pb.matchupTable=Array.from({length:pb.allyInit.length},(_,ai)=>Array.from({length:pb.enemyInit.length},(__,fi)=>matchupXt(gd,pb.allyInit[ai],pb.enemyInit[fi],pb.weatherMults)))
}else{pb.matchupTable=null
}
if((b.inZone||b.isBoss)&&pb.hasRage&&pb.enemyInit.length){const bossClean=cloneRuntime(pb.enemyInit[0])
bossClean.status=StatusKind.NONE
pb.bossCounterMv=new Array(pb.allyInit.length)
pb.bossCounterStatusIndep=new Uint8Array(pb.allyInit.length)
for(let ai=0;ai<pb.allyInit.length;ai++){const allyClean=cloneRuntime(pb.allyInit[ai])
allyClean.status=StatusKind.NONE
if(pb.counterMoveIdx>=0||!b.inZone){const mv=pickCounterAn(gd,bossClean,allyClean,pb.counterMoveIdx,pb.weatherMults)
pb.bossCounterMv[ai]=mv
pb.bossCounterStatusIndep[ai]=pb.counterMoveIdx>=0&&mv.moveIdx===pb.counterMoveIdx?1:0
}else{const res=pickCounterTn(gd,bossClean,allyClean,pb.weatherMults)
pb.bossCounterMv[ai]=res.mv
pb.bossCounterStatusIndep[ai]=res.hadStab?1:0
}
}
}else{pb.bossCounterMv=null
pb.bossCounterStatusIndep=null
}
pb.hasTeamCache=true
}
function prepareBattle(gd,b,team=EMPTY_ARRAY){const weatherMults=resolveWeatherDamage(gd,b)
let counterMoveIdx=b.counterMoveIdx
let burstMoveIdx=b.burstMoveIdx
let effectiveLevelCap=b.levelCap
let lz=null
if(b.inZone&&b.zoneId>0){lz=gd.legendZones.get(b.zoneId)||null
if(!lz){const mapped=gd.formToZoneId.get(b.zoneId)
if(mapped!==undefined)lz=gd.legendZones.get(mapped)||null
}
}
if(lz){if(counterMoveIdx<0)counterMoveIdx=lz.counterMoveIdx
if(burstMoveIdx<0)burstMoveIdx=lz.burstMoveIdx
if(effectiveLevelCap<=0)effectiveLevelCap=b.elite>0?gd.cfg.maxLevel:lz.level
}
let aura=1.0
let resolvedPower=1.0
let resolvedHpPower=1.0
let hasRage=false
if(b.inZone){const foeId=b.enemies.length?b.enemies[0].id:b.zoneId
const knobs=resolveZoneKnobs(gd,b.zoneId>0?b.zoneId:foeId,foeId,b.elite)
aura=b.elite>0?1.0:calcRankAura(gd,team)
const baseP=b.hasPower?b.power:knobs.power
const baseHp=b.hasHpPower?b.hpPower:knobs.hp
resolvedPower=baseP*aura*aura
resolvedHpPower=baseHp*aura
hasRage=true
}else if(b.isMegaChapter){aura=calcRankAura(gd,team)
const baseP=b.hasPower?b.power:gd.cfg.mchPower
const baseHp=b.hasHpPower?b.hpPower:gd.cfg.mchHp
resolvedPower=baseP*aura*aura
resolvedHpPower=baseHp*aura
hasRage=true
}else if(b.isRoam){aura=1.0
resolvedPower=b.hasPower?b.power:gd.cfg.lzRoamPower
resolvedHpPower=b.hasHpPower?b.hpPower:gd.cfg.lzRoamHp
hasRage=true
}else{aura=1.0
resolvedPower=b.hasPower?b.power:1.0
resolvedHpPower=b.hasHpPower?b.hpPower:resolvedPower
hasRage=b.isBoss
}
const pb={spec:b,weatherMults,aura,resolvedPower,resolvedHpPower,enemyDmgMult:calcEnemyDmgMult(gd,b,resolvedPower),counterMoveIdx,burstMoveIdx,hasRage,aliveOnlyStalemate:Boolean(b.aliveOnlyStalemate),effectiveLevelCap,initSlots:1,initEnemyHpMult:1.0,hasEnemyCache:false,enemyInit:[],hasTeamCache:false,allyInit:[],matchupTable:null,bossCounterMv:null,bossCounterStatusIndep:null
}
buildEnemyCacheForPreparedBattle(gd,pb)
if(team.length)bindTeamToPreparedBattle(gd,pb,team)
return pb
}
function clonePreparedBattleShallow(src){return{spec:src.spec,weatherMults:src.weatherMults,aura:src.aura,resolvedPower:src.resolvedPower,resolvedHpPower:src.resolvedHpPower,enemyDmgMult:src.enemyDmgMult,counterMoveIdx:src.counterMoveIdx,burstMoveIdx:src.burstMoveIdx,hasRage:src.hasRage,aliveOnlyStalemate:Boolean(src.aliveOnlyStalemate),effectiveLevelCap:src.effectiveLevelCap,initSlots:src.initSlots,initEnemyHpMult:src.initEnemyHpMult,hasEnemyCache:src.hasEnemyCache,enemyInit:src.enemyInit,hasTeamCache:false,allyInit:[],matchupTable:null,bossCounterMv:null,bossCounterStatusIndep:null
}
}
function initAllyRuntimesFromPrepared(pb,allies,preserveSurvivingPity=false){const n=pb.allyInit.length
const hasPrev=preserveSurvivingPity&&allies.length===n
const prevPity=hasPrev?allies.map(a=>a.hp>0&&a.missPity):null
allies.length=n
for(let i=0;i<n;i++){const rt=cloneRuntime(pb.allyInit[i])
if(hasPrev)rt.missPity=prevPity[i]
allies[i]=rt
}
}
function initAllyRuntimes(gd,team,levelCap,inZone,allies,preserveSurvivingPity=false,allyEliteCap=0,shinyBonusOverride= -1.0){const n=team.length
const hasPrev=preserveSurvivingPity&&allies.length===n
const prevPity=hasPrev?allies.map(a=>a.hp>0&&a.missPity):null
allies.length=n
for(let i=0;i<n;i++){let spec=team[i]
if(spec.shiny&&gd.isShinyLocked(spec.id)){spec={...spec,shiny:false}
}
const sp=gd.getSpecies(spec.id)
if(!sp)throw new Error(`Unknown ally species id: ${spec.id}`)
const flv=fightLevel(spec,levelCap,false)
const stats=calcStats(gd,sp,spec,flv,true,allyEliteCap,shinyBonusOverride)
const maxHp=calcMaxHp(gd,stats,flv,inZone,1.0)
const hp=spec.hpOverride>=0?Math.min(spec.hpOverride,maxHp):maxHp
const rt=makeMonRuntime({slotIdx:i,cacheIdx:i,spec,sp,isFoe:false,inZone,flv,stats,hpMult:1.0,maxHp,hp,status:spec.statusOverride,confused:spec.confusedOverride,elite:spec.eliteOverride,allyEliteCap,shinyBonusOverride
})
if(hasPrev)rt.missPity=prevPity[i]
allies[i]=rt
}
}
function makeMonRunStats(n){const arr=new Array(n)
for(let i=0;i<n;i++){arr[i]={damageDealt:0.0,dotDamage:0.0,damageTaken:0.0,ko:false,appeared:false,statusInflicted:[0,0,0,0,0,0,0]
}
}
return arr
}
function runBattleInplace(gd,pb,allies,rng,trackStats=true,trace=null,allyWindowCap=0){const cfg=gd.cfg
const b=pb.spec
const out={won:false,stalled:false,rounds:0,survivors:0,remainingHpPct:0.0,enemyRemainingHpPct:0.0,aura:pb.aura,activeAllyMask:0,_advSteps:1,monStats:trackStats?makeMonRunStats(allyWindowCap>0?allies.length:Math.min(allies.length,MAX_BATTLE_MONS)):EMPTY_ARRAY
}
let advSteps=1
if(allyWindowCap<=0&&allies.length>MAX_BATTLE_MONS){throw new Error("Team size exceeds maximum battle limit (16)")
}
if(!allies.length||!b.enemies.length){out.won=!b.enemies.length&&allies.length>0
return out
}
const capTier=battleAllyEliteCap(b)
for(let i=0;i<allies.length;i++){const a=allies[i]
if(!a.sp)throw new Error(`Unknown ally species id: ${a.spec.id}`)
if(a.spec.shiny&&gd.isShinyLocked(a.spec.id)){a.spec={...a.spec,shiny:false}
}
a.confused=0
a.sr=0
if(a.hp<=0)a.missPity=false
a.lockCd=0
const newFlv=fightLevel(a.spec,pb.effectiveLevelCap,false)
if(newFlv!==a.flv||a.inZoneFlag!==b.inZone||a.allyEliteCap!==capTier||a.shinyBonusOverride!==b.allyShinyBonus){a.allyEliteCap=capTier
a.shinyBonusOverride=b.allyShinyBonus
const newStats=calcStats(gd,a.sp,a.spec,newFlv,true,capTier,b.allyShinyBonus)
const newMaxHp=calcMaxHp(gd,newStats,newFlv,b.inZone,1.0)
if(newFlv!==a.flv||newStats.atk!==a.stats.atk||newStats.hp!==a.stats.hp||newMaxHp!==a.maxHp){const pct=a.maxHp>0?a.hp / a.maxHp:1.0
a.flv=newFlv
a.stats=newStats
a.maxHp=newMaxHp
a.hp=a.hp>0?Math.max(1,Math.trunc(jsRound(pct*a.maxHp))):0
}
a.inZoneFlag=b.inZone
}
}
const slots=resolveSlots(gd,b,rng)
const enemyHpMult=slots>=cfg.teamSize===pb.initSlots>=cfg.teamSize&&pb.hasEnemyCache?pb.initEnemyHpMult:calcEnemyHpMult(gd,b,slots,b.enemies.length,pb.resolvedHpPower)
let enemies
if(pb.hasEnemyCache&&b.enemies.length===pb.enemyInit.length){if(pb.enemyInit.length===1){enemies=[cloneRuntime(pb.enemyInit[0])]
}else{enemies=pb.enemyInit.map(cloneRuntime)
}
if(enemyHpMult!==pb.initEnemyHpMult){for(let i=0;i<enemies.length;i++){const e=enemies[i]
e.hpMult=enemyHpMult
e.maxHp=calcMaxHp(gd,e.stats,e.flv,b.inZone,enemyHpMult)
e.hp=e.spec.hpOverride>=0?Math.min(e.spec.hpOverride,e.maxHp):e.maxHp
}
}
}else{const enemyCnt=Math.min(b.enemies.length,MAX_BATTLE_MONS)
enemies=new Array(enemyCnt)
for(let i=0;i<enemyCnt;i++){const spec={...b.enemies[i]}
let elite=0
if(b.elite>0&&(b.inZone||b.kind===BattleKind.GYM)){const effElite=b.elite===6?5:b.elite
spec.rank=effElite
elite=effElite
if(b.inZone)spec.level=cfg.maxLevel
if(b.elite===6&&!gd.isShinyLocked(spec.id))spec.shiny=true
}else if(spec.eliteOverride>0){elite=spec.eliteOverride
}
const sp=gd.getSpecies(spec.id)
if(!sp)throw new Error(`Unknown enemy species id: ${spec.id}`)
const flv=spec.level
const stats=calcStats(gd,sp,spec,flv,false)
const maxHp=calcMaxHp(gd,stats,flv,b.inZone,enemyHpMult)
const hp=spec.hpOverride>=0?Math.min(spec.hpOverride,maxHp):maxHp
enemies[i]=makeMonRuntime({slotIdx:i,cacheIdx: -1,spec,sp,isFoe:true,inZone:b.inZone,flv,stats,hpMult:enemyHpMult,maxHp,hp,status:spec.statusOverride,confused:spec.confusedOverride,rageMax:pb.hasRage?cfg.lzRage:0,elite
})
}
}
if(trace){trace.battle_id=b.id
trace.slots=slots
trace.aura=pb.aura
trace.enemy_hp_mult=enemyHpMult
trace.enemy_dmg_mult=pb.enemyDmgMult
trace.allies=allies.map(a=>({idx:a.slotIdx,id:a.spec.id,flv:a.flv,start_hp:a.hp,max_hp:a.maxHp,shiny:a.spec.shiny,rank:a.spec.rank,...(a.elite>0?{elite:a.elite}:{}),...(a.spec.isBot?{is_bot:true}:{})
}))
trace.enemies=enemies.map(e=>({idx:e.slotIdx,id:e.spec.id,flv:e.flv,start_hp:e.hp,max_hp:e.maxHp,shiny:e.spec.shiny,rank:e.spec.rank,...(e.elite>0?{elite:e.elite}:{}),...(e.rageMax>0?{rage_max:e.rageMax}:{})
}))
trace.ally_stats=allies.map(a=>({slot:a.slotIdx,id:a.spec.id,flv:a.flv,shiny:a.spec.shiny,...(a.spec.rank>0?{rank:a.spec.rank}:{}),...(a.spec.isBot?{is_bot:true}:{}),dmg_dealt:0,dmg_taken:0,_dot_dmg:0
}))
trace.events=[]
}
let turn=0
let calm=0
let activeAllies=[]
let activeFoes=[]
let queue=[]
let qHead=0
let firstAlive=0
const countAliveAllies=()=>{if(allyWindowCap>0){while(firstAlive<allies.length&&allies[firstAlive].hp<=0)firstAlive++
return firstAlive<allies.length?1:0
}
let c=0
for(let i=0;i<allies.length;i++)if(allies[i].hp>0)c++
return c
}
const countAliveEnemies=()=>{let c=0
for(let i=0;i<enemies.length;i++)if(enemies[i].hp>0)c++
return c
}
const nEnemies=enemies.length
const useDynMatchup=allyWindowCap>0&&b.autoSwitch&&nEnemies>0
const dynMatchup=useDynMatchup?new Float64Array(allies.length*nEnemies):null
const dynCachedId=useDynMatchup?new Int32Array(allies.length).fill(-1):null
const applyNs=(cur,desired,cap,recordRemoved)=>{let changed=false
const removed=recordRemoved?[]:null
const effCap=Math.min(cap,MAX_BATTLE_MONS)
while(cur.length<effCap)cur.push(-1)
for(let d=0;d<effCap;d++){const existing=cur[d]
if(existing>=0&&desired.includes(existing))continue
let pick= -1
for(let i=0;i<desired.length;i++){const cand=desired[i]
if(!cur.includes(cand)){pick=cand
break
}
}
if(pick<0&&existing<0)continue
if(existing>=0&&removed)removed.push(existing)
cur[d]=pick
changed=true
}
while(cur.length&&cur[cur.length - 1]<0)cur.pop()
return{changed,removed}
}
const desiredFoes=[]
const aliveA=[]
const oppAlive=[]
const sortScores=new Float64Array(MAX_BATTLE_MONS)
				// 提速：同一对攻防（含异常状态）的出招选择只算一次；结果与逐次计算完全一致
				const mvCache = pb.mvCache || (pb.mvCache = new Map())
				const pairCacheOf = (att, def) => {
					let m = mvCache.get(att.stats)
					if (!m) mvCache.set(att.stats, (m = new Map()))
					let p = m.get(def.stats)
					if (!p) m.set(def.stats, (p = {yn: [], ko: []}))
					return p
				}
				const pickYnCached = (att, def) => {
 if (pb.noMvCache || att.spec.id === 132) return pickMoveYnSingle(gd, att, def, pb.weatherMults, true)
					const p = pairCacheOf(att, def)
					const k = att.status * 8 + def.status
					return p.yn[k] || (p.yn[k] = pickMoveYnSingle(gd, att, def, pb.weatherMults, true))
				}
				const NO_KO = {found: false, dittoTransformed: false, mv: null}
				const pickKoCached = (att, def, isAlly) => {
 if (pb.noMvCache || att.spec.id === 132) return pickGuaranteedKoMn(gd, att, def, isAlly, pb.enemyDmgMult, pb.weatherMults)
					const p = pairCacheOf(att, def)
					const k = att.status * 8 + def.status
					let list = p.ko[k]
					if (!list) {
						list = []
						const useBan = banIsEffective(gd, att.sp, learnLevelOf(att), att.spec.banMoves)
						const rawLv = learnLevelOf(att)
						for (const le of att.sp.learnDamaging) {
							if (useBan && isMoveBanned(att.spec.banMoves, le.moveIdx)) continue
							if (le.level > rawLv) continue
							const mv = gd.moves[le.moveIdx]
							const eff = gd.effectiveness(mv.type, def.sp, false)
							if (eff === 0.0) continue
							const ms = calcDamageCn(gd, att.sp, att.stats, att.flv, att.status, def.stats, def.flv, def.status, mv.type, mv.cat, mv.minPower, false, eff, false, 0.85, pb.weatherMults)
							list.push({dmg: isAlly ? ms : Math.max(1, Math.trunc(jsRound(ms * pb.enemyDmgMult))), acc: mv.effAcc, pwr: mv.effPower, res: {found: true, dittoTransformed: false, mv: makeChosenMove(gd, le.moveIdx)}})
						}
						list.sort((x, y) => y.acc - x.acc || y.pwr - x.pwr)
						p.ko[k] = list
					}
					for (let i = 0; i < list.length; i++) if (list[i].dmg >= def.hp) return list[i].res
					return NO_KO
				}

				let lastFieldSig = -1
				const syncFieldIfNeeded = () => {
					if (allyWindowCap > 0) return syncField()
					const sig = countAliveAllies() * 64 + countAliveEnemies()
					if (sig === lastFieldSig) return
					lastFieldSig = sig
					syncField()
				}

				const syncField = () => {const foeCap=Math.min(slots,3)
desiredFoes.length=0
for(let i=0;i<enemies.length&&desiredFoes.length<foeCap&&desiredFoes.length<MAX_BATTLE_MONS;i++){if(enemies[i].hp>0)desiredFoes.push(i)
}
aliveA.length=0
if(allyWindowCap>0){while(firstAlive<allies.length&&allies[firstAlive].hp<=0)firstAlive++
const wcap=Math.min(allyWindowCap,MAX_BATTLE_MONS)
for(let i=firstAlive;i<allies.length&&aliveA.length<wcap;i++){if(allies[i].hp>0)aliveA.push(i)
}
}else{for(let i=0;i<allies.length&&i<MAX_BATTLE_MONS;i++){if(allies[i].hp>0)aliveA.push(i)
}
}
if(trackStats){for(let k=0;k<aliveA.length;k++){const idx=aliveA[k]
if(idx>=0&&idx<out.monStats.length)out.monStats[idx].appeared=true
}
}
if(desiredFoes.length){for(let k=0;k<aliveA.length;k++){const al=allies[aliveA[k]]
if(!al.towerPlateForms||al.towerPlateForms.length<=1)continue
const evalPlate=candId=>{const csp=gd.getSpecies(candId)
if(!csp)return -1e9
let tmp=al
if(candId!==al.spec.id){tmp=cloneRuntime(al)
tmp.spec={...al.spec,id:candId}
tmp.sp=csp
tmp.stats=calcStats(gd,csp,tmp.spec,tmp.flv,true,tmp.allyEliteCap,tmp.shinyBonusOverride)
}
let s=0.0
for(let fi=0;fi<desiredFoes.length;fi++){s +=matchupXt(gd,tmp,enemies[desiredFoes[fi]],pb.weatherMults)
}
s /=desiredFoes.length
if(candId===al.spec.id)s +=0.05
return s
}
let bestId=al.spec.id
let bestSc=evalPlate(bestId)
for(let pi=0;pi<al.towerPlateForms.length;pi++){const fid=al.towerPlateForms[pi]
if(fid<=0||fid===al.spec.id)continue
const sc=evalPlate(fid)
if(sc>bestSc){bestSc=sc
bestId=fid
}
}
if(bestId!==al.spec.id){al.spec={...al.spec,id:bestId}
al.sp=gd.getSpecies(bestId)
al.stats=calcStats(gd,al.sp,al.spec,al.flv,true,al.allyEliteCap,al.shinyBonusOverride)
al.maxHp=calcMaxHp(gd,al.stats,al.flv,b.inZone,1.0)
al.hp=Math.min(al.hp,al.maxHp)
}
}
}
const allyCap=Math.min(slots,MAX_BATTLE_MONS)
let needSort=b.autoSwitch&&desiredFoes.length>0&&aliveA.length>1
if(needSort&&aliveA.length<=allyCap){let allAlreadyActive=true
for(let i=0;i<aliveA.length;i++){if(!activeAllies.includes(aliveA[i])){allAlreadyActive=false
break
}
}
if(allAlreadyActive)needSort=false
}
if(needSort){const nAlive=aliveA.length
const canUseTable=pb.hasTeamCache&&pb.matchupTable&&enemyHpMult===pb.initEnemyHpMult
for(let k=0;k<nAlive;k++){const idx=aliveA[k]
const al=allies[idx]
const ci=al.cacheIdx
const rowValid=canUseTable&&ci>=0&&ci<pb.allyInit.length&&ci<MAX_BATTLE_MONS&&al.spec.id===pb.allyInit[ci].spec.id&&al.flv===pb.allyInit[ci].flv&&al.maxHp===pb.allyInit[ci].maxHp
let s=0.0
if(rowValid){const row=pb.matchupTable[ci]
for(let j=0;j<desiredFoes.length;j++){s +=row[desiredFoes[j]]
}
}else if(useDynMatchup){if(dynCachedId[idx]!==al.spec.id){const base=idx*nEnemies
for(let fi=0;fi<nEnemies;fi++){dynMatchup[base + fi]=matchupXt(gd,al,enemies[fi],pb.weatherMults)
}
dynCachedId[idx]=al.spec.id
}
const base=idx*nEnemies
for(let j=0;j<desiredFoes.length;j++){s +=dynMatchup[base + desiredFoes[j]]
}
}else{for(let j=0;j<desiredFoes.length;j++){s +=matchupXt(gd,al,enemies[desiredFoes[j]],pb.weatherMults)
}
}
s /=desiredFoes.length
if(activeAllies.includes(idx))s +=0.1
sortScores[k]=s
}
for(let k=1;k<nAlive;k++){const curIdx=aliveA[k]
const curSc=sortScores[k]
let p=k - 1
while(p>=0&&sortScores[p]<curSc){aliveA[p + 1]=aliveA[p]
sortScores[p + 1]=sortScores[p]
p--
}
aliveA[p + 1]=curIdx
sortScores[p + 1]=curSc
}
}
if(aliveA.length>allyCap)aliveA.length=allyCap
const aRes=applyNs(activeAllies,aliveA,allyCap,true)
if(aRes.removed){for(let i=0;i<aRes.removed.length;i++){allies[aRes.removed[i]].confused=0
}
}
const fRes=applyNs(activeFoes,desiredFoes,foeCap,false)
if(trace){if(aRes.changed){trace.events.push({r:turn + 1,k:"switch",ally:true,slots:activeAllies.slice()})
}
if(fRes.changed){trace.events.push({r:turn + 1,k:"switch",ally:false,slots:activeFoes.slice()})
}
}
if(aRes.changed||fRes.changed){advSteps +=1
const filtered=[]
for(let qi=qHead;qi<queue.length;qi++){const item=queue[qi]
const act=item.isAlly?activeAllies:activeFoes
if(act.includes(item.idx))filtered.push(item)
}
queue=filtered
qHead=0
}
}
const q1v1=[{isAlly:true,idx:0},{isAlly:false,idx:0}
]
const buildQueue=()=>{if(activeAllies.length===1&&activeFoes.length===1){const ai=activeAllies[0]
const fi=activeFoes[0]
const hasA=ai>=0&&ai<allies.length&&allies[ai].hp>0
const hasF=fi>=0&&fi<enemies.length&&enemies[fi].hp>0
if(hasA&&hasF){const al=allies[ai]
const spA=al.stats.spe*(al.status===StatusKind.PARALYSIS?0.25:1.0)
rng.nextU64Parts()
const aHi=rng.lastHi
const aLo=rng.lastLo
const en=enemies[fi]
const spF=en.stats.spe*(en.status===StatusKind.PARALYSIS?0.25:1.0)
rng.nextU64Parts()
const fHi=rng.lastHi
const fLo=rng.lastLo
const aFirst=spA!==spF?spA>spF:aHi!==fHi?aHi<fHi:aLo<=fLo
q1v1[0].isAlly=aFirst
q1v1[0].idx=aFirst?ai:fi
q1v1[1].isAlly=!aFirst
q1v1[1].idx=aFirst?fi:ai
queue=q1v1
qHead=0
return
}
}
const entries=[]
for(let i=0;i<activeAllies.length;i++){const ai=activeAllies[i]
if(ai>=0&&ai<allies.length&&allies[ai].hp>0){const al=allies[ai]
const sp=al.stats.spe*(al.status===StatusKind.PARALYSIS?0.25:1.0)
rng.nextU64Parts()
entries.push({isAlly:true,idx:ai,spe:sp,tieHi:rng.lastHi,tieLo:rng.lastLo})
}
}
for(let i=0;i<activeFoes.length;i++){const fi=activeFoes[i]
if(fi>=0&&fi<enemies.length&&enemies[fi].hp>0){const en=enemies[fi]
const sp=en.stats.spe*(en.status===StatusKind.PARALYSIS?0.25:1.0)
rng.nextU64Parts()
entries.push({isAlly:false,idx:fi,spe:sp,tieHi:rng.lastHi,tieLo:rng.lastLo})
}
}
entries.sort((a,c)=>{if(a.spe!==c.spe)return c.spe - a.spe
if(a.tieHi!==c.tieHi)return a.tieHi<c.tieHi? -1:1
return a.tieLo===c.tieLo?0:a.tieLo<c.tieLo? -1:1
})
queue=entries
qHead=0
}
const statusAccMult=(target,st)=>{let m=target.elite>0&&target.elite<=5?cfg.eliteResist[target.elite]:1.0
if(isHardCc(st))m*=gd.getStatusResistMult(target.sr)
return m
}
const execHnAndApply=(att,def,forcedMv,usePity,dmgMult,applySecondary,attIsAlly,dittoTransformed=false)=>{const ditto=(!forcedMv||dittoTransformed)&&att.spec.id===132&&def.spec.id!==132
let attSp=att.sp
let attSt=att.stats
if(ditto)[attSp,attSt]=dittoEffective(gd,att,def)
const mv = forcedMv ? forcedMv : !ditto ? pickYnCached(att, def) : pickMoveYn(gd, attSp,attSt,learnLevelOf(att),att.flv,att.status,att.spec.banMoves,[def],pb.weatherMults)
const ho={damage:0,moveIdx:mv.moveIdx,moveType:mv.type,typeless:mv.typeless,hits:0,crits:0,eff:1.0,missed:false,pityHit:false,procStatus:StatusKind.NONE
}
if(mv.power<=0.0)return ho
if(usePity&&att.missPity){att.missPity=false
ho.pityHit=true
}else if(rng.nextDouble()*100.0>mv.acc){if(usePity)att.missPity=true
ho.missed=true
return ho
}
const eff=mv.typeless?1.0:gd.effectiveness(mv.type,def.sp,false)
ho.eff=eff
if(eff===0.0)return ho
const md=gd.moves[mv.moveIdx]
let totalDmg=0
if(!mv.typeless&&md.multiKind!==MultiHitKind.SINGLE){let nhits=0
const hpw=[0,0,0,0,0]
if(md.multiKind===MultiHitKind.ARRAY){nhits=Math.min(md.hitArray.length,5)
for(let i=0;i<nhits;i++)hpw[i]=md.hitArray[i]
}else if(md.multiKind===MultiHitKind.RANGE_2_5){let r=rng.nextDouble()
let w=2
for(let i=0;i<4;i++){r -=cfg.multiHitOdds[i]
if(r>0.0)w=i + 3
else break
}
nhits=Math.min(5,w)
for(let i=0;i<nhits;i++)hpw[i]=md.rawPower
}else{nhits=Math.min(5,md.fixedHits)
for(let i=0;i<nhits;i++)hpw[i]=md.rawPower
}
let remHp=def.hp
for(let i=0;i<nhits&&remHp>0;i++){const crit=rng.nextDouble()<cfg.critChance
const roll=0.85 + rng.nextDouble()*0.15
let d=calcDamageCn(gd,attSp,attSt,att.flv,att.status,def.stats,def.flv,def.status,mv.type,mv.cat,hpw[i],false,eff,crit,roll,pb.weatherMults)
if(dmgMult!==1.0)d=Math.max(1,Math.trunc(jsRound(d*dmgMult)))
totalDmg +=d
remHp -=d
ho.hits +=1
if(crit)ho.crits +=1
}
}else{const crit=rng.nextDouble()<cfg.critChance
const roll=0.85 + rng.nextDouble()*0.15
let d=calcDamageCn(gd,attSp,attSt,att.flv,att.status,def.stats,def.flv,def.status,mv.type,mv.cat,mv.power,mv.typeless,eff,crit,roll,pb.weatherMults)
if(dmgMult!==1.0)d=Math.max(1,Math.trunc(jsRound(d*dmgMult)))
totalDmg=d
ho.hits=1
if(crit)ho.crits=1
}
if(totalDmg>0)calm=0
const prevHp=def.hp
def.hp=Math.max(0,def.hp - totalDmg)
ho.damage=totalDmg
if(applySecondary&&totalDmg>0&&att.hp>0&&mv.moveIdx<gd.moveDrainFrac.length){const drainFrac=gd.moveDrainFrac[mv.moveIdx]
if(drainFrac>0.0){const dealt=Math.min(totalDmg,prevHp)
if(dealt>0){const heal=Math.min(att.maxHp - att.hp,Math.max(1,Math.trunc(Math.ceil(att.maxHp*drainFrac))))
if(heal>0)att.hp +=heal
}
}
}
if(totalDmg>0){if(attIsAlly){if(trackStats&&att.slotIdx>=0&&att.slotIdx<out.monStats.length){out.monStats[att.slotIdx].damageDealt +=totalDmg
}
if(trace&&att.slotIdx>=0&&att.slotIdx<trace.ally_stats.length){trace.ally_stats[att.slotIdx].dmg_dealt +=totalDmg
}
}else{if(trackStats&&def.slotIdx>=0&&def.slotIdx<out.monStats.length){out.monStats[def.slotIdx].damageTaken +=totalDmg
}
if(trace&&def.slotIdx>=0&&def.slotIdx<trace.ally_stats.length){trace.ally_stats[def.slotIdx].dmg_taken +=totalDmg
}
}
}
if(applySecondary&&totalDmg>0&&def.hp>0){if(def.status===StatusKind.FREEZE&&mv.type===TypeId.FIRE){clearPrimaryStatusVs(def,cfg)
}
if(!mv.typeless&&md.statusKind!==StatusKind.NONE){let effSt=md.statusKind
if(effSt===StatusKind.TRI){effSt=TRI_OPTIONS[rng.nextIndex(3)]
}
const chance=Math.min(md.statusRawChance,md.statusCap)
if(rng.nextDouble()*100.0<chance*statusAccMult(def,effSt)&&canGetStatus(def,effSt)){inflictStatus(def,effSt,rng,attIsAlly?att.slotIdx: -1)
registerHardCc(def,cfg,effSt,rng)
ho.procStatus=effSt
if(trackStats&&attIsAlly&&att.slotIdx>=0&&att.slotIdx<out.monStats.length){if(effSt>=1&&effSt<=6)out.monStats[att.slotIdx].statusInflicted[effSt] +=1
}
}
}
}
return ho
}
const execSingleIt=(att,def,isAlly)=>{const ko = pickKoCached(att, def, isAlly)
if(!ko.found){const sm=pickStatusHs(gd,att,def)
if(sm.found){let trigger=rng.nextDouble()<cfg.statusMoveChance
if(!trigger){const ymv = pickYnCached(att, def)
								if (ymv.typeless)trigger=true
}
if(trigger){const mv=gd.moves[sm.moveIdx]
let landed=false
if(gd.effectiveness(mv.type,def.sp,true)!==0.0){if(rng.nextDouble()*100.0<sm.chance*statusAccMult(def,sm.status)){inflictStatus(def,sm.status,rng,isAlly?att.slotIdx: -1)
registerHardCc(def,cfg,sm.status,rng)
calm=0
landed=true
if(trackStats&&isAlly&&att.slotIdx>=0&&att.slotIdx<out.monStats.length){if(sm.status>=1&&sm.status<=6)out.monStats[att.slotIdx].statusInflicted[sm.status] +=1
}
}
}
if(trace){trace.events.push({r:turn + 1,k:"status_move",ally:isAlly,a:att.slotIdx,t:def.slotIdx,mv:mv.key,st:statusToStr(sm.status),landed,hp:def.hp,mhp:def.maxHp
})
}
return 0
}
}
}
const dmgMult=isAlly?1.0:pb.enemyDmgMult
const ho=execHnAndApply(att,def,ko.found?ko.mv:null,true,dmgMult,true,isAlly,ko.dittoTransformed)
if(trace&&ho.moveIdx>=0){const eo={r:turn + 1,k:"move",ally:isAlly,a:att.slotIdx,t:def.slotIdx,mv:gd.moves[ho.moveIdx].key,dmg:ho.damage
}
if(ho.hits>1)eo.hits=ho.hits
if(ho.crits>0)eo.crits=ho.crits
if(Math.abs(ho.eff - 1.0)>1e-6)eo.eff=ho.eff
if(ho.missed)eo.miss=true
if(ho.pityHit)eo.pity=true
if(ho.procStatus!==StatusKind.NONE)eo.st=statusToStr(ho.procStatus)
if(def.hp<=0)eo.ko=true
if(def.maxHp>0){eo.hp=def.hp
eo.mhp=def.maxHp
}
trace.events.push(eo)
}
return ho.damage
}
const execAoeVs=(foe,targetAllies)=>{if(targetAllies.length){const sm=pickStatusHs(gd,foe,allies[targetAllies[0]])
if(sm.found&&rng.nextDouble()<cfg.statusMoveChance){const t=targetAllies[rng.nextIndex(targetAllies.length)]
execSingleIt(foe,allies[t],false)
return
}
}
const tptrs=[]
const nt=Math.min(targetAllies.length,6)
for(let i=0;i<nt;i++)tptrs.push(allies[targetAllies[i]])
const mv=pickMoveYn(gd,foe.sp,foe.stats,foe.spec.level,foe.flv,foe.status,foe.spec.banMoves,tptrs,pb.weatherMults)
if(mv.power<=0.0){const t=targetAllies[rng.nextIndex(targetAllies.length)]
execSingleIt(foe,allies[t],false)
return
}
const split=cfg.bossZoneTotal / targetAllies.length
const mult=pb.enemyDmgMult*split
if(!trace){for(let i=0;i<targetAllies.length;i++){execHnAndApply(foe,allies[targetAllies[i]],mv,false,mult,true,false)
}
}else{const targetsOut=[]
for(let i=0;i<targetAllies.length;i++){const ai=targetAllies[i]
const ho=execHnAndApply(foe,allies[ai],mv,false,mult,true,false)
const ta=allies[ai]
targetsOut.push([ai,ho.damage,ta.hp,ta.maxHp,ta.hp<=0?1:0])
}
trace.events.push({r:turn + 1,k:"aoe",ally:false,a:foe.slotIdx,mv:gd.moves[mv.moveIdx].key,targets:targetsOut
})
}
}
				syncFieldIfNeeded()
				buildQueue()
let broughtCount=0
if(allyWindowCap>0){let startI=firstAlive
while(startI<allies.length&&broughtCount<allyWindowCap){if(allies[startI].hp>0)broughtCount++
startI++
}
}else if(pb.aliveOnlyStalemate){for(let i=0;i<allies.length;i++){if(allies[i].hp>0)broughtCount++
}
}else{broughtCount=pb.assumeBrought>0?Math.max(pb.assumeBrought,allies.length):allies.length
}
broughtCount=Math.min(cfg.teamSize,broughtCount)
const rageDenom=cfg.lzRageTeam&&broughtCount>0?broughtCount:Math.max(1,cfg.teamSize)
const rageStep=cfg.teamSize / Math.max(1.0,rageDenom)
while(true){if(countAliveEnemies()===0){out.won=true
break
}
if(countAliveAllies()===0){out.won=false
break
}
					syncFieldIfNeeded()

					if (qHead >= queue.length) {turn +=1
for(let i=0;i<enemies.length;i++){if(enemies[i].lockCd>0)enemies[i].lockCd -=1
}
if(++calm>cfg.stallRounds||turn>cfg.maxRounds){advSteps +=1
out.stalled=true
let aCur=0.0,aMax=0.0,aliveCounted=0
const useTowerDenom=allyWindowCap>0||pb.aliveOnlyStalemate
if(allyWindowCap>0){let counted=0
for(let i=firstAlive;i<allies.length&&counted<allyWindowCap;i++){if(allies[i].hp>0){aCur +=allies[i].hp
aMax +=allies[i].maxHp
counted++
}
}
aliveCounted=counted
}else if(pb.aliveOnlyStalemate){const nAllies=Math.min(allies.length,MAX_BATTLE_MONS)
for(let i=0;i<nAllies;i++){if(allies[i].hp>0){aCur +=allies[i].hp
aMax +=allies[i].maxHp
aliveCounted++
}
}
}else{const nAllies=Math.min(allies.length,MAX_BATTLE_MONS)
for(let i=0;i<nAllies;i++){if(allies[i].hp>0)aCur +=allies[i].hp
aMax +=allies[i].maxHp
}
}
let eCur=0.0,eMax=0.0
for(let i=0;i<enemies.length;i++){eCur +=enemies[i].hp
eMax +=enemies[i].maxHp
}
let aPct=0.0
if(useTowerDenom){if(aMax>0.0&&aliveCounted>0){const denomScale=Math.max(cfg.teamSize,aliveCounted) / aliveCounted
aPct=aCur / (aMax*denomScale)
}
}else{aPct=aMax>0.0?aCur / aMax:0.0
}
const ePct=eMax>0.0?eCur / eMax:0.0
out.won=aPct>ePct&&b.elite===0
break
}
buildQueue()
if(!queue.length){out.won=countAliveEnemies()===0
break
}
}
const qi=queue[qHead++]
const isAlly=qi.isAlly
const actor=isAlly?allies[qi.idx]:enemies[qi.idx]
const ownActive=isAlly?activeAllies:activeFoes
if(actor.hp<=0||!ownActive.includes(qi.idx)){continue
}
oppAlive.length=0
if(isAlly){for(let i=0;i<activeFoes.length;i++){const oi=activeFoes[i]
if(oi>=0&&enemies[oi].hp>0)oppAlive.push(oi)
}
}else{for(let i=0;i<activeAllies.length;i++){const oi=activeAllies[i]
if(oi>=0&&allies[oi].hp>0)oppAlive.push(oi)
}
}
if(!oppAlive.length)continue
advSteps +=1
let skip=false
let skipReason=""
let fadedPre=""
let selfHitDmg=0
if((actor.status===StatusKind.SLEEP||actor.status===StatusKind.FREEZE)&&!isAlly&&actor.rageMax>0){const prevSt=actor.status
const limit=actor.stCap>0?Math.min(cfg.bossStatusLockMax,actor.stCap):cfg.bossStatusLockMax
const stay=actor.lost<limit&&(actor.status===StatusKind.SLEEP?actor.lost<actor.sleep:rng.nextDouble()>=cfg.thawChance)
if(stay){actor.lost +=1
skip=true
skipReason=statusToStr(prevSt)
}else{clearPrimaryStatusVs(actor,cfg)
fadedPre=statusToStr(prevSt)
}
}else if(actor.status===StatusKind.SLEEP){if(actor.sleep>0){actor.sleep -=1
skip=true
skipReason="sleep"
}else{actor.status=StatusKind.NONE
actor.sleep=0
fadedPre="sleep"
}
}else if(actor.status===StatusKind.FREEZE){if(rng.nextDouble()>=cfg.thawChance){skip=true
skipReason="freeze"
}else{actor.status=StatusKind.NONE
fadedPre="freeze"
}
}else if(actor.status===StatusKind.PARALYSIS){actor.bit +=1
if(rng.nextDouble()<cfg.fullParaChance){skip=true
skipReason="paralysis"
}
}
if(!skip&&actor.confused>0){if(--actor.confused<=0){actor.confused=0
}else if(rng.nextDouble()<cfg.confusionSelfHit){const defDenom=Math.max(1.0,actor.stats.def)
const selfDmg=Math.max(1,Math.trunc(Math.floor((((2.0*actor.flv) / 5.0 + 2.0)*40.0*actor.stats.atk) / defDenom / 50.0 + 2.0)))
calm=0
actor.hp=Math.max(0,actor.hp - selfDmg)
skip=true
skipReason="confusion"
selfHitDmg=selfDmg
if(isAlly&&actor.slotIdx>=0){if(trackStats&&actor.slotIdx<out.monStats.length){out.monStats[actor.slotIdx].damageTaken +=selfDmg
}
if(trace&&actor.slotIdx<trace.ally_stats.length){trace.ally_stats[actor.slotIdx].dmg_taken +=selfDmg
}
}
}
}
if(trace){if(fadedPre){trace.events.push({r:turn + 1,k:"status_fade",ally:isAlly,a:actor.slotIdx,st:fadedPre})
}
if(skip){const sev={r:turn + 1,k:"skip",ally:isAlly,a:actor.slotIdx,...(skipReason?{st:skipReason}:{}),...(selfHitDmg>0?{dmg:selfHitDmg}:{}),...(actor.hp<=0?{ko:true}:{}),...(actor.maxHp>0?{hp:actor.hp,mhp:actor.maxHp}:{})
}
trace.events.push(sev)
}
}
if(countAliveEnemies()===0){out.won=true
break
}
if(countAliveAllies()===0){out.won=false
break
}
let allyDmgToBoss=0
let allyTargetIdx= -1
if(!skip){if(!isAlly&&!b.inZone&&!b.isBoss&&cfg.bossZoneTotal>0.0&&slots>=cfg.teamSize&&oppAlive.length>1){execAoeVs(actor,oppAlive)
}else{let targetIdx=oppAlive[0]
if(isAlly){if(oppAlive.length>1){let bestS= -1.0
for(let i=0;i<oppAlive.length;i++){const oi=oppAlive[i]
const def=enemies[oi]
const smv = pickYnCached(actor, def)
const eff=smv.typeless?1.0:gd.effectiveness(smv.type,def.sp,false)
const sc=((Math.max(0.0,smv.power)*eff) / Math.max(1,def.hp))*(0.95 + rng.nextDouble()*0.1)
if(sc>bestS){bestS=sc
targetIdx=oi
}
}
}
allyTargetIdx=targetIdx
allyDmgToBoss=execSingleIt(actor,enemies[targetIdx],true)
}else{targetIdx=oppAlive[rng.nextIndex(oppAlive.length)]
execSingleIt(actor,allies[targetIdx],false)
}
}
}
if(countAliveEnemies()===0){out.won=true
break
}
if(countAliveAllies()===0){out.won=false
break
}
if(actor.hp>0){if(actor.status===StatusKind.PARALYSIS){const cap=actor.stCap>0?actor.stCap:cfg.statusParaTurns
if(cap>0&&actor.bit>=cap){actor.status=StatusKind.NONE
actor.bit=0
actor.stCap=0
if(trace){trace.events.push({r:turn + 1,k:"status_fade",ally:isAlly,a:actor.slotIdx,st:"paralysis"})
}
}
}else if(actor.status===StatusKind.BURN||actor.status===StatusKind.POISON){const dotSt=actor.status
const isBossFoe=!isAlly&&(b.isBoss||actor.rageMax>0)
let divisor=8.0
if(isBossFoe){divisor=actor.elite>0&&actor.elite<=5?cfg.eliteHurt[actor.elite]:cfg.bossStatusHurt
}
divisor=Math.max(1.0,divisor)
const dotDmg=Math.max(1,Math.trunc(Math.floor(actor.maxHp / divisor)))
calm=0
actor.hp=Math.max(0,actor.hp - dotDmg)
if(!isAlly){if(actor.dotByAlly>=0){if(trackStats&&actor.dotByAlly<out.monStats.length){out.monStats[actor.dotByAlly].damageDealt +=dotDmg
out.monStats[actor.dotByAlly].dotDamage +=dotDmg
}
if(trace&&actor.dotByAlly<trace.ally_stats.length){trace.ally_stats[actor.dotByAlly].dmg_dealt +=dotDmg
trace.ally_stats[actor.dotByAlly]._dot_dmg +=dotDmg
}
}
}else if(actor.slotIdx>=0){if(trackStats&&actor.slotIdx<out.monStats.length){out.monStats[actor.slotIdx].damageTaken +=dotDmg
}
if(trace&&actor.slotIdx<trace.ally_stats.length){trace.ally_stats[actor.slotIdx].dmg_taken +=dotDmg
}
}
if(trace){trace.events.push({r:turn + 1,k:"dot",ally:isAlly,a:actor.slotIdx,st:statusToStr(dotSt),dmg:dotDmg,...(actor.hp<=0?{ko:true}:{}),hp:actor.hp,mhp:actor.maxHp
})
}
actor.bit +=1
const dotTurns=isBossFoe?cfg.bossStatusDotTurns:cfg.statusDotTurns
if(dotTurns>0&&actor.bit>=dotTurns&&actor.hp>0){actor.status=StatusKind.NONE
actor.bit=0
actor.dotByAlly= -1
if(trace){trace.events.push({r:turn + 1,k:"status_fade",ally:isAlly,a:actor.slotIdx,st:statusToStr(dotSt)})
}
}
}
}
if(countAliveEnemies()===0){out.won=true
break
}
if(countAliveAllies()===0){out.won=false
break
}
if(isAlly&&(b.inZone||b.isBoss)&&!skip&&allyDmgToBoss>0){let bossIdx= -1
for(let i=0;i<activeFoes.length;i++){const fi=activeFoes[i]
if(fi>=0&&enemies[fi].hp>0&&enemies[fi].rageMax>0){bossIdx=fi
break
}
}
if(bossIdx>=0&&bossIdx===allyTargetIdx){const boss=enemies[bossIdx]
let blocked=boss.status===StatusKind.SLEEP||boss.status===StatusKind.FREEZE
if(!blocked&&boss.status===StatusKind.PARALYSIS&&rng.nextDouble()<cfg.bossStatusParaBlock){blocked=true
}
if(blocked){if(trace){trace.events.push({r:turn + 1,k:"boss_cc_block",ally:false,a:boss.slotIdx,st:statusToStr(boss.status)})
}
}else{boss.rage=Math.min(boss.rageMax,boss.rage + rageStep)
const isBurst=boss.rage>=boss.rageMax - 1e-9
const aliveActAllies=[]
for(let i=0;i<activeAllies.length;i++){const ai=activeAllies[i]
if(ai>=0&&allies[ai].hp>0)aliveActAllies.push(ai)
}
if(aliveActAllies.length){const baseMult=cfg.enemyDmgStatic*(pb.resolvedPower>0.0?pb.resolvedPower:1.0)
if(isBurst){boss.rage=0
const useExplicitBurst=pb.burstMoveIdx>=0
let teamBurstMv
if(useExplicitBurst){teamBurstMv=makeChosenMove(gd,pb.burstMoveIdx)
}else{const aptrs=[]
const na=Math.min(aliveActAllies.length,6)
for(let i=0;i<na;i++)aptrs.push(allies[aliveActAllies[i]])
teamBurstMv=pickMoveYn(gd,boss.sp,boss.stats,boss.spec.level,boss.flv,boss.status,boss.spec.banMoves,aptrs,pb.weatherMults)
}
const burstMult=baseMult*cfg.lzBurst
const burstMvFor=ai=>{const ta=allies[ai]
if(useExplicitBurst&&ta.sp&&gd.effectiveness(gd.moves[pb.burstMoveIdx].type,ta.sp,true)===0.0){return pickMoveYnSingle(gd,boss,ta,pb.weatherMults,false)
}
return teamBurstMv
}
if(!trace){for(let i=0;i<aliveActAllies.length;i++){const ai=aliveActAllies[i]
const bmvT=burstMvFor(ai)
execHnAndApply(boss,allies[ai],bmvT,true,burstMult,false,false)
}
}else{const targetsOut=[]
for(let i=0;i<aliveActAllies.length;i++){const ai=aliveActAllies[i]
const bmvT=burstMvFor(ai)
const ho=execHnAndApply(boss,allies[ai],bmvT,true,burstMult,false,false)
const ta=allies[ai]
targetsOut.push([ai,ho.damage,ta.hp,ta.maxHp,ta.hp<=0?1:0])
}
trace.events.push({r:turn + 1,k:"boss_burst",ally:false,a:boss.slotIdx,mv:gd.moves[teamBurstMv.moveIdx].key,rage:0,rmax:boss.rageMax,targets:targetsOut
})
}
}else{const ai=aliveActAllies[rng.nextIndex(aliveActAllies.length)]
const targetAlly=allies[ai]
const ci=targetAlly.cacheIdx
const canUseCachedCounter=pb.hasTeamCache&&bossIdx===0&&ci>=0&&ci<pb.allyInit.length&&ci<MAX_BATTLE_MONS&&targetAlly.spec.id===pb.allyInit[ci].spec.id&&(pb.bossCounterStatusIndep[ci]||(boss.status===StatusKind.NONE&&targetAlly.status===StatusKind.NONE))
let cmv
if(canUseCachedCounter){cmv=pb.bossCounterMv[ci]
}else if(pb.counterMoveIdx>=0||!b.inZone){cmv=pickCounterAn(gd,boss,targetAlly,pb.counterMoveIdx,pb.weatherMults)
}else{cmv=pickCounterTn(gd,boss,targetAlly,pb.weatherMults).mv
}
const counterMult=baseMult*cfg.lzCounter
const ho=execHnAndApply(boss,targetAlly,cmv,true,counterMult,false,false)
if(trace){const cev={r:turn + 1,k:"boss_counter",ally:false,a:boss.slotIdx,t:ai,mv:gd.moves[cmv.moveIdx].key,...(ho.damage>0?{dmg:ho.damage}:{}),rage:boss.rage,rmax:boss.rageMax,hp:targetAlly.hp,mhp:targetAlly.maxHp
}
if(ho.hits>1)cev.hits=ho.hits
if(ho.crits>0)cev.crits=ho.crits
if(ho.missed)cev.miss=true
if(ho.pityHit)cev.pity=true
if(targetAlly.hp<=0)cev.ko=true
trace.events.push(cev)
}
}
}
}
}
}
}
out.rounds=turn + 1
let activeMask=0
for(let i=0;i<activeAllies.length;i++){const ai=activeAllies[i]
if(ai>=0&&ai<31&&ai<allies.length&&allies[ai].hp>0){activeMask|=1<<ai
}
}
out.activeAllyMask=activeMask
let surv=0
let curSum=0.0
let maxSum=0.0
const endI=allyWindowCap>0?allies.length:Math.min(allies.length,MAX_BATTLE_MONS)
for(let i=0;i<endI;i++){maxSum +=allies[i].maxHp
if(allies[i].hp>0){surv +=1
curSum +=allies[i].hp
}else if(trackStats){const sidx=allies[i].slotIdx
if(sidx>=0&&sidx<out.monStats.length)out.monStats[sidx].ko=true
}
}
out.survivors=surv
out.remainingHpPct=maxSum>0.0?curSum / maxSum:0.0
let eCur=0.0
let eMax=0.0
for(let i=0;i<enemies.length;i++){eMax +=enemies[i].maxHp
if(enemies[i].hp>0)eCur +=enemies[i].hp
}
out.enemyRemainingHpPct=out.won?0.0:eMax>0.0?eCur / eMax:0.0
if(trace){for(let i=0;i<trace.ally_stats.length;i++){const as=trace.ally_stats[i]
if(as._dot_dmg>0)as.dot_dmg=as._dot_dmg
delete as._dot_dmg
}
trace.won=out.won
trace.stalled=out.stalled
trace.rounds=out.rounds
trace.survivors=out.survivors
}
out._advSteps=advSteps
return out
}
function traceSingleRun(gd,team,prepared,gauntlet,seed,runIdx){const traces=[]
const rng=new Rng(seed,runIdx)
const allies=[]
if(gauntlet){if(prepared[0].hasTeamCache)initAllyRuntimesFromPrepared(prepared[0],allies)
else initAllyRuntimes(gd,team,prepared[0].effectiveLevelCap,prepared[0].spec.inZone,allies,false,battleAllyEliteCap(prepared[0].spec),prepared[0].spec.allyShinyBonus)
for(let bi=0;bi<prepared.length;bi++){const healed=bi===0||prepared[bi].spec.healBefore
if(bi>0&&prepared[bi].spec.healBefore){if(prepared[bi].hasTeamCache)initAllyRuntimesFromPrepared(prepared[bi],allies,true)
else initAllyRuntimes(gd,team,prepared[bi].effectiveLevelCap,prepared[bi].spec.inZone,allies,true,battleAllyEliteCap(prepared[bi].spec),prepared[bi].spec.allyShinyBonus)
}
const bt={healed_before:healed}
const bo=runBattleInplace(gd,prepared[bi],allies,rng,false,bt)
traces.push(bt)
if(!bo.won)break
}
}else{for(let bi=0;bi<prepared.length;bi++){if(prepared[bi].hasTeamCache)initAllyRuntimesFromPrepared(prepared[bi],allies)
else initAllyRuntimes(gd,team,prepared[bi].effectiveLevelCap,prepared[bi].spec.inZone,allies,false,battleAllyEliteCap(prepared[bi].spec),prepared[bi].spec.allyShinyBonus)
const bt={healed_before:true}
runBattleInplace(gd,prepared[bi],allies,rng,false,bt)
traces.push(bt)
}
}
return traces
}
function runMonteCarlo(gd,team,battles,gauntlet,runs,seed,{trackMonStats=true,captureReplays=false,earlyStop=null,basePrepared=null,assumeBrought=0}={}){
const res={runs,seed:Number(seed),win_rate:0.0,avg_rounds:0.0,avg_survivors:0.0,avg_remaining_hp_pct:0.0,avg_enemy_remaining_hp_pct:0.0,stall_rate:0.0,aura:1.0,per_mon:[],per_battle:[],has_win_replay:false,win_replay_run: -1,win_replay:null,has_loss_replay:false,loss_replay_run: -1,loss_replay:null,aborted:false
}
if(!team.length||!battles.length||runs<=0)return res
if(team.length>MAX_BATTLE_MONS)throw new Error("Team size exceeds maximum battle limit (16)")
const prepared=new Array(battles.length)
if(basePrepared&&basePrepared.length===battles.length){for(let bi=0;bi<battles.length;bi++){const b=battles[bi]
const basePb=basePrepared[bi]
const neededAura=(b.inZone&&b.elite===0)||b.isMegaChapter?calcRankAura(gd,team):1.0
if(neededAura===basePb.aura){const pb=clonePreparedBattleShallow(basePb)
bindTeamToPreparedBattle(gd,pb,team)
prepared[bi]=pb
}else{prepared[bi]=prepareBattle(gd,b,team)
}
}
}else{for(let bi=0;bi<battles.length;bi++){prepared[bi]=prepareBattle(gd,battles[bi],team)
}
}
res.aura=prepared[0].aura
for(let bi=0;bi<prepared.length;bi++)prepared[bi].assumeBrought=assumeBrought

let totalWins=0.0
let totalRounds=0.0
let totalSurv=0.0
let totalHpPct=0.0
let totalEhpPct=0.0
let totalStalls=0.0
const nb=battles.length
const bWins=new Float64Array(nb)
const bRounds=new Float64Array(nb)
const bSurv=new Float64Array(nb)
const bHpPct=new Float64Array(nb)
const bEhpPct=new Float64Array(nb)
const bStalls=new Float64Array(nb)
const nt=team.length
const mDmg=trackMonStats?new Float64Array(nt):null
const mDot=trackMonStats?new Float64Array(nt):null
const mTaken=trackMonStats?new Float64Array(nt):null
const mKo=trackMonStats?new Float64Array(nt):null
const mSt=trackMonStats?Array.from({length:nt},()=>new Float64Array(7)):null
const runKo=gauntlet&&trackMonStats?new Uint8Array(nt):null
const winSamples=[]
const lossSamples=[]
const canEarlyStop=earlyStop&&(earlyStop.enableScoreCutoff||earlyStop.minWinRate>0.0)
const fullDruns=runs
const objTs=Math.max(1,earlyStop?earlyStop.objectiveTeamSize||6:6)
const maxRunLin=136.0 + 1.5*(nt / objTs)
let actualRuns=runs
let aborted=false
const allies=[]
for(let r=0;r<runs;r++){const rng=new Rng(seed,r)
if(gauntlet){let allWon=true
let sumRounds=0
let anyStall=false
let gauntletEhp=0.0
if(trackMonStats&&runKo)runKo.fill(0)
if(prepared[0].hasTeamCache)initAllyRuntimesFromPrepared(prepared[0],allies)
else initAllyRuntimes(gd,team,prepared[0].effectiveLevelCap,prepared[0].spec.inZone,allies,false,battleAllyEliteCap(prepared[0].spec),prepared[0].spec.allyShinyBonus)
for(let bi=0;bi<nb;bi++){if(bi>0&&prepared[bi].spec.healBefore){if(prepared[bi].hasTeamCache)initAllyRuntimesFromPrepared(prepared[bi],allies,true)
else initAllyRuntimes(gd,team,prepared[bi].effectiveLevelCap,prepared[bi].spec.inZone,allies,true,battleAllyEliteCap(prepared[bi].spec),prepared[bi].spec.allyShinyBonus)
}
const bo=runBattleInplace(gd,prepared[bi],allies,rng,trackMonStats)
sumRounds +=bo.rounds
anyStall=anyStall||bo.stalled
if(bo.won)bWins[bi] +=1.0
bRounds[bi] +=bo.rounds
bSurv[bi] +=bo.survivors
bHpPct[bi] +=bo.remainingHpPct
bEhpPct[bi] +=bo.enemyRemainingHpPct
if(bo.stalled)bStalls[bi] +=1.0
if(trackMonStats){for(let mi=0;mi<nt&&mi<bo.monStats.length&&mi<MAX_BATTLE_MONS;mi++){const ms=bo.monStats[mi]
mDmg[mi] +=ms.damageDealt
mDot[mi] +=ms.dotDamage
mTaken[mi] +=ms.damageTaken
if(ms.ko)runKo[mi]=1
for(let s=1;s<=6;s++)mSt[mi][s] +=ms.statusInflicted[s]
}
}
if(!bo.won){allWon=false
gauntletEhp=(bo.enemyRemainingHpPct + (nb - 1 - bi)) / nb
for(let rem=bi + 1;rem<nb;rem++)bEhpPct[rem] +=1.0
break
}
}
if(trackMonStats){for(let mi=0;mi<nt&&mi<MAX_BATTLE_MONS;mi++){if(runKo[mi])mKo[mi] +=1.0
}
}
if(allWon){totalWins +=1.0
if((trackMonStats||captureReplays)&&winSamples.length<24)winSamples.push({runIdx:r,rounds:sumRounds})
}else if((trackMonStats||captureReplays)&&lossSamples.length<24){lossSamples.push({runIdx:r,rounds:sumRounds})
}
totalRounds +=sumRounds
totalEhpPct +=gauntletEhp
if(anyStall)totalStalls +=1.0
let surv=0,cHp=0.0,mHp=0.0
for(let i=0;i<allies.length;i++){mHp +=allies[i].maxHp
if(allies[i].hp>0){surv +=1
cHp +=allies[i].hp
}
}
totalSurv +=surv
totalHpPct +=mHp>0.0?cHp / mHp:0.0
}else{let wSum=0.0,wWin=0.0,wRnd=0.0,wSurv=0.0,wHp=0.0,wEhp=0.0,wSt=0.0
let allBWon=true
for(let bi=0;bi<nb;bi++){if(prepared[bi].hasTeamCache)initAllyRuntimesFromPrepared(prepared[bi],allies)
else initAllyRuntimes(gd,team,prepared[bi].effectiveLevelCap,prepared[bi].spec.inZone,allies,false,battleAllyEliteCap(prepared[bi].spec),prepared[bi].spec.allyShinyBonus)
const bo=runBattleInplace(gd,prepared[bi],allies,rng,trackMonStats)
const wt=prepared[bi].spec.weight>0.0?prepared[bi].spec.weight:1.0
wSum +=wt
if(bo.won){bWins[bi] +=1.0
wWin +=wt
}else{allBWon=false
}
bRounds[bi] +=bo.rounds
wRnd +=wt*bo.rounds
bSurv[bi] +=bo.survivors
wSurv +=wt*bo.survivors
bHpPct[bi] +=bo.remainingHpPct
wHp +=wt*bo.remainingHpPct
bEhpPct[bi] +=bo.enemyRemainingHpPct
wEhp +=wt*bo.enemyRemainingHpPct
if(bo.stalled){bStalls[bi] +=1.0
wSt +=wt
}
if(trackMonStats){for(let mi=0;mi<nt&&mi<bo.monStats.length&&mi<MAX_BATTLE_MONS;mi++){const ms=bo.monStats[mi]
mDmg[mi] +=ms.damageDealt
mDot[mi] +=ms.dotDamage
mTaken[mi] +=ms.damageTaken
if(ms.ko)mKo[mi] +=1.0
for(let s=1;s<=6;s++)mSt[mi][s] +=ms.statusInflicted[s]
}
}
}
const denom=Math.max(1e-9,wSum)
totalWins +=wWin / denom
totalRounds +=wRnd / denom
totalSurv +=wSurv / denom
totalHpPct +=wHp / denom
totalEhpPct +=wEhp / denom
totalStalls +=wSt / denom
if(trackMonStats||captureReplays){if(allBWon&&winSamples.length<24)winSamples.push({runIdx:r,rounds:wRnd / denom})
else if(!allBWon&&lossSamples.length<24)lossSamples.push({runIdx:r,rounds:wRnd / denom})
}
}
if(canEarlyStop){const done=r + 1
const rem=runs - done
if(rem>0){if(earlyStop.minWinRate>0.0){if((totalWins + rem) / fullDruns<earlyStop.minWinRate - 1e-9){actualRuns=done
aborted=true
break
}
}
if(earlyStop.enableScoreCutoff){let upperScore=0.0
const maxWr=(totalWins + rem) / fullDruns
const speedQualifies=Boolean(earlyStop.speedFarm)&&totalStalls<=1e-9&&maxWr>=0.95 - 1e-9
if(speedQualifies){const teamRatio=nt / objTs
const minAvgRounds=(totalRounds + rem) / fullDruns
const qualLin=100.0*(totalWins + rem) + 35.0*(done - totalEhpPct + rem) + 0.25*(totalSurv / objTs + rem*teamRatio) + 0.15*(totalHpPct + rem)
upperScore=qualLin / fullDruns + 40.0 + 0.8*Math.max(0.0,60.0 - minAvgRounds)
}else{const curSumLin=100.0*totalWins + 35.0*(done - totalEhpPct) + 1.5*(totalSurv / objTs) + totalHpPct - 2.0*totalStalls
upperScore=(curSumLin + rem*maxRunLin) / fullDruns
}
if(earlyStop.multiNonGauntlet&&nb>1){let minBw=bWins[0]
let maxBehp=bEhpPct[0]
for(let bi=1;bi<nb;bi++){if(bWins[bi]<minBw)minBw=bWins[bi]
if(bEhpPct[bi]>maxBehp)maxBehp=bEhpPct[bi]
}
upperScore +=((minBw + rem) / fullDruns)*20.0 + (1.0 - maxBehp / fullDruns)*10.0
}
if(upperScore<=earlyStop.cutoffScore - 1e-9){actualRuns=done
aborted=true
break
}
}
}
}
}
res.aborted=aborted
res.runs=actualRuns
const druns=Math.max(1,actualRuns)
res.win_rate=totalWins / druns
res.avg_rounds=totalRounds / druns
res.avg_survivors=totalSurv / druns
res.avg_remaining_hp_pct=totalHpPct / druns
res.avg_enemy_remaining_hp_pct=totalEhpPct / druns
res.stall_rate=totalStalls / druns
if((trackMonStats||captureReplays)&&!aborted){if(winSamples.length){let bestR=winSamples[0].runIdx
let bestDiff=Math.abs(winSamples[0].rounds - res.avg_rounds)
for(let i=0;i<winSamples.length;i++){const ws=winSamples[i]
const df=Math.abs(ws.rounds - res.avg_rounds)
if(df<bestDiff||(df===bestDiff&&ws.runIdx<bestR)){bestDiff=df
bestR=ws.runIdx
}
}
res.win_replay_run=bestR
if(captureReplays){res.has_win_replay=true
res.win_replay=traceSingleRun(gd,team,prepared,gauntlet,seed,bestR)
}
}
if(lossSamples.length){let bestR=lossSamples[0].runIdx
let bestDiff=Math.abs(lossSamples[0].rounds - res.avg_rounds)
for(let i=0;i<lossSamples.length;i++){const ls=lossSamples[i]
const df=Math.abs(ls.rounds - res.avg_rounds)
if(df<bestDiff||(df===bestDiff&&ls.runIdx<bestR)){bestDiff=df
bestR=ls.runIdx
}
}
res.loss_replay_run=bestR
if(captureReplays){res.has_loss_replay=true
res.loss_replay=traceSingleRun(gd,team,prepared,gauntlet,seed,bestR)
}
}
}
res.per_battle=new Array(nb)
for(let bi=0;bi<nb;bi++){res.per_battle[bi]={id:battles[bi].id||`battle_${bi}`,win_rate:bWins[bi] / druns,avg_rounds:bRounds[bi] / druns,avg_survivors:bSurv[bi] / druns,avg_remaining_hp_pct:bHpPct[bi] / druns,avg_enemy_remaining_hp_pct:bEhpPct[bi] / druns,stall_rate:bStalls[bi] / druns
}
}
if(trackMonStats&&!aborted){let sumAllDmg=0.0
for(let mi=0;mi<nt;mi++)sumAllDmg +=mDmg[mi]
const battleDiv=gauntlet?druns:druns*nb
const refPb=prepared[nb - 1]
let refFoe=null
if(refPb.spec.enemies.length){const fspec=refPb.spec.enemies[refPb.spec.enemies.length - 1]
const fsp=gd.getSpecies(fspec.id)
if(fsp){refFoe=makeMonRuntime({spec:fspec,sp:fsp,isFoe:true,inZone:refPb.spec.inZone,flv:fspec.level,stats:calcStats(gd,fsp,fspec,fspec.level,false),hpMult:1.0,maxHp:1,hp:1,status:StatusKind.NONE,confused:0
})
}
}
const monCnt=Math.min(nt,MAX_BATTLE_MONS)
res.per_mon=new Array(monCnt)
for(let mi=0;mi<monCnt;mi++){let primaryMove=""
let statusMove=null
if(refFoe&&refFoe.sp){let mspec=team[mi]
if(mspec.shiny&&gd.isShinyLocked(mspec.id))mspec={...mspec,shiny:false}
const msp=gd.getSpecies(mspec.id)
if(msp){const capT=battleAllyEliteCap(refPb.spec)
const flv=fightLevel(mspec,refPb.effectiveLevelCap,false)
const rtA=makeMonRuntime({spec:mspec,sp:msp,isFoe:false,inZone:refPb.spec.inZone,flv,stats:calcStats(gd,msp,mspec,flv,true,capT,refPb.spec.allyShinyBonus),hpMult:1.0,maxHp:1,hp:1,status:StatusKind.NONE,confused:0,allyEliteCap:capT,shinyBonusOverride:refPb.spec.allyShinyBonus
})
const ymv=pickMoveYnSingle(gd,rtA,refFoe,refPb.weatherMults,true)
if(ymv.moveIdx>=0)primaryMove=gd.moves[ymv.moveIdx].key
const smv=pickStatusHs(gd,rtA,refFoe)
if(smv.found&&smv.moveIdx>=0)statusMove=gd.moves[smv.moveIdx].key
}
}
res.per_mon[mi]={slot:mi,id:team[mi].id,level:team[mi].level,ban:team[mi].banKeys.slice(),avg_damage:mDmg[mi] / druns,damage_share:sumAllDmg>0.0?mDmg[mi] / sumAllDmg:0.0,avg_dot_damage:mDot[mi] / druns,avg_taken:mTaken[mi] / druns,ko_rate:mKo[mi] / battleDiv,status_inflictions:{burn:mSt[mi][StatusKind.BURN] / druns,poison:mSt[mi][StatusKind.POISON] / druns,sleep:mSt[mi][StatusKind.SLEEP] / druns,freeze:mSt[mi][StatusKind.FREEZE] / druns,paralysis:mSt[mi][StatusKind.PARALYSIS] / druns,confusion:mSt[mi][StatusKind.CONFUSION] / druns
},primary_move:primaryMove,status_move:statusMove
}
}
}
return res
}
// 同一套模拟，每打完一场看一下要不要先让游戏画一帧
async function runMonteCarloCo(gd,team,battles,gauntlet,runs,seed,{trackMonStats=true,captureReplays=false,earlyStop=null,basePrepared=null,assumeBrought=0}={},pause=null){
const res={runs,seed:Number(seed),win_rate:0.0,avg_rounds:0.0,avg_survivors:0.0,avg_remaining_hp_pct:0.0,avg_enemy_remaining_hp_pct:0.0,stall_rate:0.0,aura:1.0,per_mon:[],per_battle:[],has_win_replay:false,win_replay_run: -1,win_replay:null,has_loss_replay:false,loss_replay_run: -1,loss_replay:null,aborted:false
}
if(!team.length||!battles.length||runs<=0)return res
if(team.length>MAX_BATTLE_MONS)throw new Error("Team size exceeds maximum battle limit (16)")
const prepared=new Array(battles.length)
if(basePrepared&&basePrepared.length===battles.length){for(let bi=0;bi<battles.length;bi++){const b=battles[bi]
const basePb=basePrepared[bi]
const neededAura=(b.inZone&&b.elite===0)||b.isMegaChapter?calcRankAura(gd,team):1.0
if(neededAura===basePb.aura){const pb=clonePreparedBattleShallow(basePb)
bindTeamToPreparedBattle(gd,pb,team)
prepared[bi]=pb
}else{prepared[bi]=prepareBattle(gd,b,team)
}
}
}else{for(let bi=0;bi<battles.length;bi++){prepared[bi]=prepareBattle(gd,battles[bi],team)
}
}
res.aura=prepared[0].aura
for(let bi=0;bi<prepared.length;bi++)prepared[bi].assumeBrought=assumeBrought

let totalWins=0.0
let totalRounds=0.0
let totalSurv=0.0
let totalHpPct=0.0
let totalEhpPct=0.0
let totalStalls=0.0
const nb=battles.length
const bWins=new Float64Array(nb)
const bRounds=new Float64Array(nb)
const bSurv=new Float64Array(nb)
const bHpPct=new Float64Array(nb)
const bEhpPct=new Float64Array(nb)
const bStalls=new Float64Array(nb)
const nt=team.length
const mDmg=trackMonStats?new Float64Array(nt):null
const mDot=trackMonStats?new Float64Array(nt):null
const mTaken=trackMonStats?new Float64Array(nt):null
const mKo=trackMonStats?new Float64Array(nt):null
const mSt=trackMonStats?Array.from({length:nt},()=>new Float64Array(7)):null
const runKo=gauntlet&&trackMonStats?new Uint8Array(nt):null
const winSamples=[]
const lossSamples=[]
const canEarlyStop=earlyStop&&(earlyStop.enableScoreCutoff||earlyStop.minWinRate>0.0)
const fullDruns=runs
const objTs=Math.max(1,earlyStop?earlyStop.objectiveTeamSize||6:6)
const maxRunLin=136.0 + 1.5*(nt / objTs)
let actualRuns=runs
let aborted=false
const allies=[]
for(let r=0;r<runs;r++){
if(pause&&pause.due())await pause.wait()
const rng=new Rng(seed,r)
if(gauntlet){let allWon=true
let sumRounds=0
let anyStall=false
let gauntletEhp=0.0
if(trackMonStats&&runKo)runKo.fill(0)
if(prepared[0].hasTeamCache)initAllyRuntimesFromPrepared(prepared[0],allies)
else initAllyRuntimes(gd,team,prepared[0].effectiveLevelCap,prepared[0].spec.inZone,allies,false,battleAllyEliteCap(prepared[0].spec),prepared[0].spec.allyShinyBonus)
for(let bi=0;bi<nb;bi++){if(bi>0&&prepared[bi].spec.healBefore){if(prepared[bi].hasTeamCache)initAllyRuntimesFromPrepared(prepared[bi],allies,true)
else initAllyRuntimes(gd,team,prepared[bi].effectiveLevelCap,prepared[bi].spec.inZone,allies,true,battleAllyEliteCap(prepared[bi].spec),prepared[bi].spec.allyShinyBonus)
}
const bo=runBattleInplace(gd,prepared[bi],allies,rng,trackMonStats)
sumRounds +=bo.rounds
anyStall=anyStall||bo.stalled
if(bo.won)bWins[bi] +=1.0
bRounds[bi] +=bo.rounds
bSurv[bi] +=bo.survivors
bHpPct[bi] +=bo.remainingHpPct
bEhpPct[bi] +=bo.enemyRemainingHpPct
if(bo.stalled)bStalls[bi] +=1.0
if(trackMonStats){for(let mi=0;mi<nt&&mi<bo.monStats.length&&mi<MAX_BATTLE_MONS;mi++){const ms=bo.monStats[mi]
mDmg[mi] +=ms.damageDealt
mDot[mi] +=ms.dotDamage
mTaken[mi] +=ms.damageTaken
if(ms.ko)runKo[mi]=1
for(let s=1;s<=6;s++)mSt[mi][s] +=ms.statusInflicted[s]
}
}
if(!bo.won){allWon=false
gauntletEhp=(bo.enemyRemainingHpPct + (nb - 1 - bi)) / nb
for(let rem=bi + 1;rem<nb;rem++)bEhpPct[rem] +=1.0
break
}
}
if(trackMonStats){for(let mi=0;mi<nt&&mi<MAX_BATTLE_MONS;mi++){if(runKo[mi])mKo[mi] +=1.0
}
}
if(allWon){totalWins +=1.0
if((trackMonStats||captureReplays)&&winSamples.length<24)winSamples.push({runIdx:r,rounds:sumRounds})
}else if((trackMonStats||captureReplays)&&lossSamples.length<24){lossSamples.push({runIdx:r,rounds:sumRounds})
}
totalRounds +=sumRounds
totalEhpPct +=gauntletEhp
if(anyStall)totalStalls +=1.0
let surv=0,cHp=0.0,mHp=0.0
for(let i=0;i<allies.length;i++){mHp +=allies[i].maxHp
if(allies[i].hp>0){surv +=1
cHp +=allies[i].hp
}
}
totalSurv +=surv
totalHpPct +=mHp>0.0?cHp / mHp:0.0
}else{let wSum=0.0,wWin=0.0,wRnd=0.0,wSurv=0.0,wHp=0.0,wEhp=0.0,wSt=0.0
let allBWon=true
for(let bi=0;bi<nb;bi++){if(prepared[bi].hasTeamCache)initAllyRuntimesFromPrepared(prepared[bi],allies)
else initAllyRuntimes(gd,team,prepared[bi].effectiveLevelCap,prepared[bi].spec.inZone,allies,false,battleAllyEliteCap(prepared[bi].spec),prepared[bi].spec.allyShinyBonus)
const bo=runBattleInplace(gd,prepared[bi],allies,rng,trackMonStats)
const wt=prepared[bi].spec.weight>0.0?prepared[bi].spec.weight:1.0
wSum +=wt
if(bo.won){bWins[bi] +=1.0
wWin +=wt
}else{allBWon=false
}
bRounds[bi] +=bo.rounds
wRnd +=wt*bo.rounds
bSurv[bi] +=bo.survivors
wSurv +=wt*bo.survivors
bHpPct[bi] +=bo.remainingHpPct
wHp +=wt*bo.remainingHpPct
bEhpPct[bi] +=bo.enemyRemainingHpPct
wEhp +=wt*bo.enemyRemainingHpPct
if(bo.stalled){bStalls[bi] +=1.0
wSt +=wt
}
if(trackMonStats){for(let mi=0;mi<nt&&mi<bo.monStats.length&&mi<MAX_BATTLE_MONS;mi++){const ms=bo.monStats[mi]
mDmg[mi] +=ms.damageDealt
mDot[mi] +=ms.dotDamage
mTaken[mi] +=ms.damageTaken
if(ms.ko)mKo[mi] +=1.0
for(let s=1;s<=6;s++)mSt[mi][s] +=ms.statusInflicted[s]
}
}
}
const denom=Math.max(1e-9,wSum)
totalWins +=wWin / denom
totalRounds +=wRnd / denom
totalSurv +=wSurv / denom
totalHpPct +=wHp / denom
totalEhpPct +=wEhp / denom
totalStalls +=wSt / denom
if(trackMonStats||captureReplays){if(allBWon&&winSamples.length<24)winSamples.push({runIdx:r,rounds:wRnd / denom})
else if(!allBWon&&lossSamples.length<24)lossSamples.push({runIdx:r,rounds:wRnd / denom})
}
}
if(canEarlyStop){const done=r + 1
const rem=runs - done
if(rem>0){if(earlyStop.minWinRate>0.0){if((totalWins + rem) / fullDruns<earlyStop.minWinRate - 1e-9){actualRuns=done
aborted=true
break
}
}
if(earlyStop.enableScoreCutoff){let upperScore=0.0
const maxWr=(totalWins + rem) / fullDruns
const speedQualifies=Boolean(earlyStop.speedFarm)&&totalStalls<=1e-9&&maxWr>=0.95 - 1e-9
if(speedQualifies){const teamRatio=nt / objTs
const minAvgRounds=(totalRounds + rem) / fullDruns
const qualLin=100.0*(totalWins + rem) + 35.0*(done - totalEhpPct + rem) + 0.25*(totalSurv / objTs + rem*teamRatio) + 0.15*(totalHpPct + rem)
upperScore=qualLin / fullDruns + 40.0 + 0.8*Math.max(0.0,60.0 - minAvgRounds)
}else{const curSumLin=100.0*totalWins + 35.0*(done - totalEhpPct) + 1.5*(totalSurv / objTs) + totalHpPct - 2.0*totalStalls
upperScore=(curSumLin + rem*maxRunLin) / fullDruns
}
if(earlyStop.multiNonGauntlet&&nb>1){let minBw=bWins[0]
let maxBehp=bEhpPct[0]
for(let bi=1;bi<nb;bi++){if(bWins[bi]<minBw)minBw=bWins[bi]
if(bEhpPct[bi]>maxBehp)maxBehp=bEhpPct[bi]
}
upperScore +=((minBw + rem) / fullDruns)*20.0 + (1.0 - maxBehp / fullDruns)*10.0
}
if(upperScore<=earlyStop.cutoffScore - 1e-9){actualRuns=done
aborted=true
break
}
}
}
}
}
res.aborted=aborted
res.runs=actualRuns
const druns=Math.max(1,actualRuns)
res.win_rate=totalWins / druns
res.avg_rounds=totalRounds / druns
res.avg_survivors=totalSurv / druns
res.avg_remaining_hp_pct=totalHpPct / druns
res.avg_enemy_remaining_hp_pct=totalEhpPct / druns
res.stall_rate=totalStalls / druns
if((trackMonStats||captureReplays)&&!aborted){if(winSamples.length){let bestR=winSamples[0].runIdx
let bestDiff=Math.abs(winSamples[0].rounds - res.avg_rounds)
for(let i=0;i<winSamples.length;i++){const ws=winSamples[i]
const df=Math.abs(ws.rounds - res.avg_rounds)
if(df<bestDiff||(df===bestDiff&&ws.runIdx<bestR)){bestDiff=df
bestR=ws.runIdx
}
}
res.win_replay_run=bestR
if(captureReplays){res.has_win_replay=true
res.win_replay=traceSingleRun(gd,team,prepared,gauntlet,seed,bestR)
}
}
if(lossSamples.length){let bestR=lossSamples[0].runIdx
let bestDiff=Math.abs(lossSamples[0].rounds - res.avg_rounds)
for(let i=0;i<lossSamples.length;i++){const ls=lossSamples[i]
const df=Math.abs(ls.rounds - res.avg_rounds)
if(df<bestDiff||(df===bestDiff&&ls.runIdx<bestR)){bestDiff=df
bestR=ls.runIdx
}
}
res.loss_replay_run=bestR
if(captureReplays){res.has_loss_replay=true
res.loss_replay=traceSingleRun(gd,team,prepared,gauntlet,seed,bestR)
}
}
}
res.per_battle=new Array(nb)
for(let bi=0;bi<nb;bi++){res.per_battle[bi]={id:battles[bi].id||`battle_${bi}`,win_rate:bWins[bi] / druns,avg_rounds:bRounds[bi] / druns,avg_survivors:bSurv[bi] / druns,avg_remaining_hp_pct:bHpPct[bi] / druns,avg_enemy_remaining_hp_pct:bEhpPct[bi] / druns,stall_rate:bStalls[bi] / druns
}
}
if(trackMonStats&&!aborted){let sumAllDmg=0.0
for(let mi=0;mi<nt;mi++)sumAllDmg +=mDmg[mi]
const battleDiv=gauntlet?druns:druns*nb
const refPb=prepared[nb - 1]
let refFoe=null
if(refPb.spec.enemies.length){const fspec=refPb.spec.enemies[refPb.spec.enemies.length - 1]
const fsp=gd.getSpecies(fspec.id)
if(fsp){refFoe=makeMonRuntime({spec:fspec,sp:fsp,isFoe:true,inZone:refPb.spec.inZone,flv:fspec.level,stats:calcStats(gd,fsp,fspec,fspec.level,false),hpMult:1.0,maxHp:1,hp:1,status:StatusKind.NONE,confused:0
})
}
}
const monCnt=Math.min(nt,MAX_BATTLE_MONS)
res.per_mon=new Array(monCnt)
for(let mi=0;mi<monCnt;mi++){let primaryMove=""
let statusMove=null
if(refFoe&&refFoe.sp){let mspec=team[mi]
if(mspec.shiny&&gd.isShinyLocked(mspec.id))mspec={...mspec,shiny:false}
const msp=gd.getSpecies(mspec.id)
if(msp){const capT=battleAllyEliteCap(refPb.spec)
const flv=fightLevel(mspec,refPb.effectiveLevelCap,false)
const rtA=makeMonRuntime({spec:mspec,sp:msp,isFoe:false,inZone:refPb.spec.inZone,flv,stats:calcStats(gd,msp,mspec,flv,true,capT,refPb.spec.allyShinyBonus),hpMult:1.0,maxHp:1,hp:1,status:StatusKind.NONE,confused:0,allyEliteCap:capT,shinyBonusOverride:refPb.spec.allyShinyBonus
})
const ymv=pickMoveYnSingle(gd,rtA,refFoe,refPb.weatherMults,true)
if(ymv.moveIdx>=0)primaryMove=gd.moves[ymv.moveIdx].key
const smv=pickStatusHs(gd,rtA,refFoe)
if(smv.found&&smv.moveIdx>=0)statusMove=gd.moves[smv.moveIdx].key
}
}
res.per_mon[mi]={slot:mi,id:team[mi].id,level:team[mi].level,ban:team[mi].banKeys.slice(),avg_damage:mDmg[mi] / druns,damage_share:sumAllDmg>0.0?mDmg[mi] / sumAllDmg:0.0,avg_dot_damage:mDot[mi] / druns,avg_taken:mTaken[mi] / druns,ko_rate:mKo[mi] / battleDiv,status_inflictions:{burn:mSt[mi][StatusKind.BURN] / druns,poison:mSt[mi][StatusKind.POISON] / druns,sleep:mSt[mi][StatusKind.SLEEP] / druns,freeze:mSt[mi][StatusKind.FREEZE] / druns,paralysis:mSt[mi][StatusKind.PARALYSIS] / druns,confusion:mSt[mi][StatusKind.CONFUSION] / druns
},primary_move:primaryMove,status_move:statusMove
}
}
}
return res
}
runMonteCarlo.co=runMonteCarloCo
function simulateFromRequest(gd,req){const team=[]
if(Array.isArray(req.team)){if(req.team.length>MAX_BATTLE_MONS)throw new Error("Team size exceeds maximum battle limit (16)")
for(const item of req.team){const ms=parseMonSpec(gd,item,50,true)
if(!gd.getSpecies(ms.id))throw new Error(`Unknown team species id: ${ms.id}`)
team.push(ms)
}
}
const battles=[]
if(Array.isArray(req.battles)){for(const b of req.battles)battles.push(parseBattleSpec(gd,b))
}else if(req.battle&&typeof req.battle==="object"){battles.push(parseBattleSpec(gd,req.battle))
}
if(!team.length||!battles.length)throw new Error("simulate requires non-empty 'team' and 'battle'/'battles'")
const gauntlet=Boolean(req.gauntlet)
const runs=Math.max(1,Math.trunc(Number(req.runs??400)))
const seed=Math.trunc(Number(req.seed??42))
const captureReplays=req.capture_replay!=null?Boolean(req.capture_replay):true
const trackMonStats=req.track_mon_stats!=null?Boolean(req.track_mon_stats):true
const earlyStop=req.min_win_rate!=null?{minWinRate:Number(req.min_win_rate)}:null
const sim=runMonteCarlo(gd,team,battles,gauntlet,runs,seed,{trackMonStats,captureReplays,earlyStop})
const out=formatSimResult(sim,team)
out.mode="simulate"
return out
}
async function simulateFromRequestCo(gd,req,pause=null){const team=[]
if(Array.isArray(req.team)){if(req.team.length>MAX_BATTLE_MONS)throw new Error("Team size exceeds maximum battle limit (16)")
for(const item of req.team){const ms=parseMonSpec(gd,item,50,true)
if(!gd.getSpecies(ms.id))throw new Error(`Unknown team species id: ${ms.id}`)
team.push(ms)
}
}
const battles=[]
if(Array.isArray(req.battles)){for(const b of req.battles)battles.push(parseBattleSpec(gd,b))
}else if(req.battle&&typeof req.battle==="object"){battles.push(parseBattleSpec(gd,req.battle))
}
if(!team.length||!battles.length)throw new Error("simulate requires non-empty 'team' and 'battle'/'battles'")
const gauntlet=Boolean(req.gauntlet)
const runs=Math.max(1,Math.trunc(Number(req.runs??400)))
const seed=Math.trunc(Number(req.seed??42))
const captureReplays=req.capture_replay!=null?Boolean(req.capture_replay):true
const trackMonStats=req.track_mon_stats!=null?Boolean(req.track_mon_stats):true
const earlyStop=req.min_win_rate!=null?{minWinRate:Number(req.min_win_rate)}:null
const sim=await runMonteCarloCo(gd,team,battles,gauntlet,runs,seed,{trackMonStats,captureReplays,earlyStop},pause)
const out=formatSimResult(sim,team)
out.mode="simulate"
return out
}
simulateFromRequest.co=simulateFromRequestCo
return{tasteToJson,monSpecToJson,getGemPriceForSpecies,CUM_XP_BASE,
calcMonGrowthCost,
calcTeamGrowthUnits,calcMonRankStepMarginalUnits,projectMonGrowthInplace,buildLevelBreakpoints,formatSimResult,tasteMult,fightLevel,calcStats,hpLevelScale,calcMaxHp,calcRankAura,calcRaidAura,applyRaidAuraToBattle,battleAllyEliteCap,resolveZoneKnobs,resolveWeatherDamage,statusStatMult,isHardCc,isMoveBanned,banIsEffective,makeChosenMove,makeStruggle,mainMoveDe,bestMoveAgainstX,dittoEffective,calcDamageCn,pickMoveYn,pickMoveYnSingle,pickGuaranteedKoMn,pickStatusHs,pickCounterAn,pickCounterTn,matchupXt,calcEnemyDmgMult,calcEnemyHpMult,resolveSlots,cloneRuntime,buildEnemyCacheForPreparedBattle,bindTeamToPreparedBattle,prepareBattle,clonePreparedBattleShallow,initAllyRuntimesFromPrepared,initAllyRuntimes,runBattleInplace,traceSingleRun,runMonteCarlo,simulateFromRequest}
})()
__mods["teambuilder"]=(()=>{const{MAX_BATTLE_MONS,TYPE_NAMES,TypeId,MoveCat,StatusKind,BattleKind,parseMonSpec,parseBattleSpec,parseGrowthOptions,getTasteBucket}=__mods.data_loader
			const {calcMonGrowthCost,CUM_XP_BASE} = __mods["battle_sim"]
			const {isHardCc, isMoveBanned, banIsEffective, makeChosenMove,dittoEffective,pickMoveYnSingle,pickStatusHs,pickCounterAn,pickCounterTn,calcStats,calcMaxHp,battleAllyEliteCap,fightLevel,calcEnemyHpMult,prepareBattle,matchupXt,runMonteCarlo,monSpecToJson,formatSimResult,calcTeamGrowthUnits,calcMonRankStepMarginalUnits,projectMonGrowthInplace,buildLevelBreakpoints}=__mods.battle_sim
function cloneMonSpec(m){return{...m,taste:m.taste?{active:m.taste.active,hatedStat:m.taste.hatedStat,up:m.taste.up.slice()}:{active:false,hatedStat: -1,up:[0,0,0,0,0]},banMoves:m.banMoves?m.banMoves.slice():[],banKeys:m.banKeys?m.banKeys.slice():[],forms:m.forms?m.forms.slice():[]
}
}
function isCandidateExcluded(m,c){if(c.excludedIds&&c.excludedIds.has(m.id))return true
if(m.sourceUid&&c.excludedUids&&c.excludedUids.has(m.sourceUid))return true
if(m.uid&&c.excludedUids&&c.excludedUids.has(m.uid))return true
return false
}
// 好友借出的宝可梦 uid 以 f: 开头：每队数量受限，也不能改它的禁招或等级
const isLentUid=u=>typeof u==="string"&&u.startsWith("f:")

function canAddToTeam(gd,team,cand,c,skipSlot= -1){const csp=gd.getSpecies(cand.id)
if(!csp)return false
let legends=csp.isLegendOrMythical()?1:0
let megas=csp.isMega?1:0
if(c.maxLent>=0&&isLentUid(cand.uid)){
let lentCount=1
for(let i=0;i<team.length;i++)if(i!==skipSlot&&isLentUid(team[i].uid))lentCount++
if(lentCount>c.maxLent)return false
}
for(let i=0;i<team.length;i++){
if(i===skipSlot)continue
const m=team[i]
const msp=gd.getSpecies(m.id)
if(!msp)continue
if(cand.candIdx>=0&&m.candIdx===cand.candIdx)return false
if(cand.uid&&m.uid===cand.uid)return false
if(cand.sourceUid&&m.sourceUid===cand.sourceUid)return false
if(c.noDuplicateSpecies&&m.id===cand.id){if(!c.allowShinyPair||m.shiny===cand.shiny||csp.isMega||csp.singleGroup>0){return false
}
}
if(c.respectSingleForm&&csp.singleGroup>0&&csp.singleGroup===msp.singleGroup)return false
if(c.respectTeamApart&&gd.teamApart(cand.id,m.id))return false
if(msp.isLegendOrMythical())legends +=1
if(msp.isMega)megas +=1
}
if(c.maxLegends>=0&&legends>c.maxLegends)return false
if(c.maxMegas>=0&&megas>c.maxMegas)return false
if(c.exclusiveGroups&&c.exclusiveGroups.length){for(let gi=0;gi<c.exclusiveGroups.length;gi++){const grp=c.exclusiveGroups[gi]
if(!grp.includes(cand.id))continue
for(let i=0;i<team.length;i++){if(i===skipSlot)continue
if(grp.includes(team[i].id))return false
}
}
}
return true
}
function analyticalRa(gd,att,def,weatherMults,forcedMoveIdx= -1){if(!att.sp||!def.sp)return 0.0
const[attSp,attSt]=att.spec.id===132&&def.spec.id!==132?dittoEffective(gd,att,def):[att.sp,att.stats]
let best=0.0
const lvK=(2.0*att.flv) / 5.0 + 2.0
const moves=gd.moves
const evalMv=midx=>{const mv=moves[midx]
if(mv.effPower<=0.0)return
const isPhys=mv.cat===MoveCat.PHYS
const A=isPhys?attSt.atk:attSt.spa
const D=Math.max(1.0,isPhys?def.stats.def:def.stats.spd)
const base=(lvK*mv.effPower*A) / D / 50.0 + 2.0
const stab=attSp.hasType(mv.type)?1.5:1.0
const eff=gd.effectiveness(mv.type,def.sp,false)
const w=weatherMults[mv.type]
const val=base*(mv.effAcc / 100.0)*stab*eff*w
if(val>best)best=val
}
if(forcedMoveIdx>=0){evalMv(forcedMoveIdx)
}else{const attRawLv=!att.isFoe&&!att.inZoneFlag?att.flv:att.spec.level
const useBan=banIsEffective(gd,attSp,attRawLv,att.spec.banMoves)
const ld=attSp.learnDamaging
for(let i=0;i<ld.length;i++){const le=ld[i]
if(useBan&&isMoveBanned(att.spec.banMoves,le.moveIdx))continue
if(le.level>attRawLv)continue
evalMv(le.moveIdx)
}
}
return best*gd.getLevelGapMult(att.flv - def.flv)
}
function makeRuntimeStub({spec,sp,isFoe,inZone,flv,stats,maxHp,rageMax=0,elite=0,allyEliteCap=0,shinyBonusOverride= -1.0}){return{spec,sp,isFoe,inZoneFlag:inZone,flv,stats,maxHp,hp:maxHp,status:StatusKind.NONE,confused:0,lockCd:0,rageMax,elite,allyEliteCap,shinyBonusOverride
}
}
function canGetStatusClean(m,st){const sp=m.sp
if(!sp)return false
if(st===StatusKind.NONE||st===StatusKind.TRI)return false
if(st===StatusKind.CONFUSION)return true
if(st===StatusKind.BURN&&sp.hasType(TypeId.FIRE))return false
if(st===StatusKind.POISON&&(sp.hasType(TypeId.POISON)||sp.hasType(TypeId.STEEL)))return false
if(st===StatusKind.FREEZE&&sp.hasType(TypeId.ICE))return false
if(st===StatusKind.PARALYSIS&&sp.hasType(TypeId.ELECTRIC))return false
return true
}
function analyticalBossStatus(gd,ally,boss,pb){const cfg=gd.cfg
const bossHp=boss.maxHp
const hurtDiv=Math.max(1.0,boss.elite>0&&boss.elite<=5?cfg.eliteHurt[boss.elite]:cfg.bossStatusHurt)
const dotTick=bossHp / hurtDiv
const eliteRes=boss.elite>0&&boss.elite<=5?cfg.eliteResist[boss.elite]:1.0
const sm=pickStatusHs(gd,ally,boss)
const ymv=pickMoveYnSingle(gd,ally,boss,pb.weatherMults,true)
const et=sm.found?cfg.statusMoveChance:0.0
let pDot=0.0
let pCc=0.0
if(sm.found){if(sm.status===StatusKind.BURN||sm.status===StatusKind.POISON){pDot +=et*(sm.chance / 100.0)*eliteRes
}else if(isHardCc(sm.status)){pCc +=et*(sm.chance / 100.0)*eliteRes
}
}
if(ymv.moveIdx>=0&&!ymv.typeless){const md=gd.moves[ymv.moveIdx]
if(md.statusKind!==StatusKind.NONE){const pSec=(1.0 - et)*(ymv.acc / 100.0)*(Math.min(md.statusRawChance,md.statusCap) / 100.0)*eliteRes
if((md.statusKind===StatusKind.BURN||md.statusKind===StatusKind.POISON)&&canGetStatusClean(boss,md.statusKind)){pDot +=pSec
}else if(md.statusKind===StatusKind.TRI){if(canGetStatusClean(boss,StatusKind.BURN))pDot +=pSec / 3.0
if(canGetStatusClean(boss,StatusKind.FREEZE))pCc +=pSec / 3.0
if(canGetStatusClean(boss,StatusKind.PARALYSIS))pCc +=pSec / 3.0
}else if(isHardCc(md.statusKind)&&canGetStatusClean(boss,md.statusKind)){pCc +=pSec
}
}
}
const rn=cfg.bossStatusDotTurns
const dotUptime=pDot>0.0?(rn*pDot) / (rn*pDot + 1.0):0.0
const dotVal=dotTick*dotUptime
const ccVal=(pCc>0.0?(2.0*pCc) / (2.0*pCc + 1.0):0.0)*bossHp*0.01
return[dotVal,ccVal]
}
const SPEED_FARM_MIN_WIN_RATE=0.95
const SPEED_FARM_BASE_BONUS=40.0
const SPEED_FARM_ROUND_CAP=60.0
const SPEED_FARM_ROUND_WEIGHT=0.8
function computeTeamObjective(r,teamSize,multiNonGauntlet,speedFarm=false){let score=r.win_rate*100.0 + 35.0*(1.0 - r.avg_enemy_remaining_hp_pct)
if(multiNonGauntlet&&r.per_battle&&r.per_battle.length>1){let minWr=1.0
let maxEhp=0.0
for(let i=0;i<r.per_battle.length;i++){const pb=r.per_battle[i]
if(pb.win_rate<minWr)minWr=pb.win_rate
if(pb.avg_enemy_remaining_hp_pct>maxEhp)maxEhp=pb.avg_enemy_remaining_hp_pct
}
score +=minWr*20.0 + (1.0 - maxEhp)*10.0
}
if(speedFarm&&r.win_rate>=SPEED_FARM_MIN_WIN_RATE - 1e-9&&r.stall_rate<=1e-9){score +=SPEED_FARM_BASE_BONUS + SPEED_FARM_ROUND_WEIGHT*Math.max(0.0,SPEED_FARM_ROUND_CAP - r.avg_rounds)
score +=0.25*(r.avg_survivors / Math.max(1,teamSize)) + 0.15*r.avg_remaining_hp_pct
return score
}
score +=1.5*(r.avg_survivors / Math.max(1,teamSize))
score +=1.0*r.avg_remaining_hp_pct
score -=0.015*Math.min(r.avg_rounds,60.0)*r.win_rate
score -=2.0*r.stall_rate
return score
}
function classifyRole(pm,avgTaken,maxDmgShare,isBossFight){const si=pm.status_inflictions||{}
const totalCc=(si.sleep||0) + (si.freeze||0) + (si.paralysis||0) + (si.confusion||0)
const totalDotInf=(si.burn||0) + (si.poison||0)
if(isBossFight&&pm.avg_dot_damage>=pm.avg_damage*0.25&&pm.avg_dot_damage>100.0){return"dot_specialist"
}
if(isBossFight&&totalDotInf>=0.4&&pm.damage_share<maxDmgShare*0.85){return"dot_specialist"
}
if(totalCc>=0.5&&pm.damage_share<0.16){return"status_support"
}
if(pm.damage_share>=Math.max(0.22,maxDmgShare*0.85)){return"main_dps"
}
if(pm.ko_rate<=0.25&&pm.avg_taken>=avgTaken*0.9&&avgTaken>0.0){return"tank_pivot"
}
return"type_counter"
}
function computeCandidateScores(gd,prepared,cleanPool,targetTeamSize){const nBattles=prepared.length
const battleEnemies=new Array(nBattles)
for(let bi=0;bi<nBattles;bi++){const pb=prepared[bi]
const b=pb.spec
const slots=b.explicitSlots>0?b.explicitSlots:b.isBoss||b.inZone||b.kind===BattleKind.STATIC?gd.cfg.teamSize:b.doubleBattle?2:1
const hpMult=calcEnemyHpMult(gd,b,slots,b.enemies.length,pb.resolvedHpPower)
const list=new Array(b.enemies.length)
for(let ei=0;ei<b.enemies.length;ei++){const espec={...b.enemies[ei]}
let elite=0
if(b.elite>0&&(b.inZone||b.kind===BattleKind.GYM)){const effElite=b.elite===6?5:b.elite
espec.rank=effElite
elite=effElite
if(b.inZone){espec.level=gd.cfg.maxLevel
if(b.elite===6&&!gd.isShinyLocked(espec.id))espec.shiny=true
}
}
const sp=gd.getSpecies(espec.id)
if(!sp)throw new Error(`Unknown enemy species id: ${espec.id}`)
const flv=espec.level
const stats=calcStats(gd,sp,espec,flv,false)
const maxHp=calcMaxHp(gd,stats,flv,b.inZone,hpMult)
list[ei]=makeRuntimeStub({spec:espec,sp,isFoe:true,inZone:b.inZone,flv,stats,maxHp,rageMax:pb.hasRage?gd.cfg.lzRage:0,elite
})
}
battleEnemies[bi]=list
}
const cscores=new Array(cleanPool.length)
for(let ci=0;ci<cleanPool.length;ci++){const cs={cand_idx:ci,id:cleanPool[ci].id,level:cleanPool[ci].level,analytical_score:0.0,burst_score:0.0,dot_score:0.0,cc_score:0.0,tank_score:0.0,per_battle_score:new Float64Array(nBattles),role_hint:"dps"
}
let wSum=0.0
for(let bi=0;bi<nBattles;bi++){const enemiesList=battleEnemies[bi]
if(!enemiesList.length)continue
const pb=prepared[bi]
const b=pb.spec
const wt=b.weight>0.0?b.weight:1.0
wSum +=wt
const mspec=cleanPool[ci]
const sp=gd.getSpecies(mspec.id)
if(!sp)continue
const capT=battleAllyEliteCap(b)
const flv=fightLevel(mspec,pb.effectiveLevelCap,false)
const stats=calcStats(gd,sp,mspec,flv,true,capT,b.allyShinyBonus)
const maxHp=calcMaxHp(gd,stats,flv,b.inZone,1.0)
const ally=makeRuntimeStub({spec:mspec,sp,isFoe:false,inZone:b.inZone,flv,stats,maxHp,allyEliteCap:capT,shinyBonusOverride:b.allyShinyBonus
})
if(b.inZone||b.isBoss){const boss=enemiesList[0]
const dmgOut=analyticalRa(gd,ally,boss,pb.weatherMults)
let auraS=1.0
if(((b.inZone&&b.elite===0)||b.isMegaChapter)&&!ally.spec.shiny&&ally.spec.rank>0&&gd.cfg.lzAura>0.0){const effRk=Math.min(gd.cfg.rankMax,Math.max(0,ally.spec.rank))
const lvNorm=Math.min(ally.spec.level,gd.cfg.maxLevel) / Math.max(1,gd.cfg.maxLevel)
const rawS=(5.0 + Math.max(1.0,lvNorm*gd.getRankStatMult(effRk))) / 6.0
auraS=Math.pow(rawS,gd.cfg.lzAura)
}
const auraS2=auraS*auraS
const ts=Math.max(1,targetTeamSize)
const normIn=(analyticalRa(gd,boss,ally,pb.weatherMults)*pb.enemyDmgMult*auraS2) / ts
const cmv=pb.counterMoveIdx>=0||!b.inZone?pickCounterAn(gd,boss,ally,pb.counterMoveIdx,pb.weatherMults):pickCounterTn(gd,boss,ally,pb.weatherMults).mv
const cntIn=gd.cfg.lzCounter*analyticalRa(gd,boss,ally,pb.weatherMults,cmv.moveIdx)*gd.cfg.enemyDmgStatic*pb.resolvedPower*auraS2
const bmv=pb.burstMoveIdx>=0&&gd.effectiveness(gd.moves[pb.burstMoveIdx].type,ally.sp,true)!==0.0?makeChosenMove(gd,pb.burstMoveIdx):pickMoveYnSingle(gd,boss,ally,pb.weatherMults,false)
const ragePerRound=gd.cfg.lzRageTeam?gd.cfg.teamSize:ts
const brstIn=(ragePerRound / Math.max(1,gd.cfg.lzRage))*gd.cfg.lzBurst*analyticalRa(gd,boss,ally,pb.weatherMults,bmv.moveIdx)*gd.cfg.enemyDmgStatic*pb.resolvedPower*auraS2
const inDps=Math.max(1.0,normIn + cntIn + brstIn)
const surv=ally.maxHp / inDps
const directVal=(dmgOut*surv) / auraS
const burstVal=dmgOut / auraS
const[dotV,ccV]=analyticalBossStatus(gd,ally,boss,pb)
cs.per_battle_score[bi]=directVal
cs.analytical_score +=wt*directVal
cs.burst_score +=wt*burstVal
cs.dot_score +=wt*dotV*surv
cs.cc_score +=wt*ccV*surv
cs.tank_score +=wt*surv*(dmgOut>0?1.0:0.2)
}else{let sumVal=0.0
let maxEnemyVal=0.0
let sumSurv=0.0
let sumBurst=0.0
for(let ei=0;ei<enemiesList.length;ei++){const foe=enemiesList[ei]
const outD=analyticalRa(gd,ally,foe,pb.weatherMults)
let inD=analyticalRa(gd,foe,ally,pb.weatherMults)*pb.enemyDmgMult
if(!b.inZone&&!b.isBoss&&b.kind===BattleKind.STATIC&&targetTeamSize>1){inD /=targetTeamSize
}
const ttk=foe.maxHp / Math.max(1.0,outD)
const ttd=ally.maxHp / Math.max(1.0,inD)
const speedBonus=ally.stats.spe>foe.stats.spe?1.12:1.0
const ratio=Math.min(12.0,(ttd / Math.max(0.5,ttk))*speedBonus)
sumVal +=ratio
if(ratio>maxEnemyVal)maxEnemyVal=ratio
sumSurv +=Math.min(15.0,ttd)
sumBurst +=1.0 / Math.max(0.5,ttk)
}
const avgVal=enemiesList.length?sumVal / enemiesList.length:0.0
const bscore=0.7*avgVal + 0.3*maxEnemyVal
cs.per_battle_score[bi]=bscore
cs.analytical_score +=wt*bscore
cs.burst_score +=wt*(enemiesList.length?sumBurst / enemiesList.length:0.0)
cs.tank_score +=wt*(enemiesList.length?sumSurv / enemiesList.length:0.0)
}
}
if(wSum>0.0){cs.analytical_score /=wSum
cs.burst_score /=wSum
cs.dot_score /=wSum
cs.cc_score /=wSum
cs.tank_score /=wSum
}
cs.role_hint=cs.dot_score>cs.analytical_score*0.45&&cs.dot_score>0.0?"dot_specialist":cs.cc_score>cs.analytical_score*0.3&&cs.cc_score>0.0?"status_support":"dps"
cscores[ci]=cs
}
return cscores
}
function makeCandidateDedupKey(m,baseOnly){let k=String(m.id)
if(!baseOnly){k +=m.shiny?":s1":":s0"
const tb=getTasteBucket(m,false)
if(tb>0)k +=`:t${tb}`
}
if(m.unequipMega){k +=":u"
if(m.sourceUid)k +=`:${m.sourceUid}`
}
return k
}
function isSamePoolCand(a,b){return a.id===b.id&&a.shiny===b.shiny&&a.candIdx===b.candIdx&&a.unequipMega===b.unequipMega&&a.sourceUid===b.sourceUid
}
function makeMonSigKey(m){if(m.candIdx>=0)return`c:${m.candIdx}`
return`m:${m.id}:${m.shiny?1:0}:${m.unequipMega?1:0}:${m.unequipMega&&m.sourceUid?m.sourceUid:""}`
}
function teamSignature(team){return team.map(makeMonSigKey).sort().join("|")
}
// 搜索写成可暂停的形式：需要一次算很多队时先把清单交出去（yield），
// 有帮手线程就并行算好再继续，没有就照常逐个算。随机数固定，两种方式的结果完全一致。
function runGenSync(gen){
let step=gen.next()
while(!step.done)step=gen.next(null)
return step.value
}
async function runGenAsync(gen,evaluateJobs){
let step=gen.next()
while(!step.done){
let got=null
try{
got=await evaluateJobs(step.value)
}catch(err){
if(err?.name==="AbortError")throw err
}
step=gen.next(got)
}
return step.value
}
let evalContextSeq=0
function makeEvalContext(battles,gauntlet,seed,objectiveTeamSize,multiNonGauntlet,speedFarm){
return{id:`${Date.now().toString(36)}-${Math.random().toString(36).slice(2,8)}-${++evalContextSeq}`,battles,gauntlet,seed,es:{objectiveTeamSize,multiNonGauntlet,speedFarm}}
}
function evalMonKey(m){
return`${m.uid}/${m.id}/${m.candIdx}/${m.shiny?1:0}/${m.unequipMega?1:0}/${m.level}/${m.rank}/${m.banMoves&&m.banMoves.length?m.banMoves.join("."):""}`
}
function orderedTeamKey(team,off,runs){
let k=`${off}:${runs}`
for(let i=0;i<team.length;i++)k +="|" + evalMonKey(team[i])
return k
}
// 帮手线程执行的部分：参数与主搜索完全相同
function runEvalJob(gd,ctx,prepared,team,off,runs,cutoff,stats){
const es=cutoff> -1e17?{enableScoreCutoff:true,cutoffScore:cutoff,minWinRate: -1.0,...ctx.es}:null
return runMonteCarlo(gd,team,ctx.battles,ctx.gauntlet,runs,ctx.seed + off,{trackMonStats:Boolean(stats),captureReplays:false,earlyStop:es,basePrepared:prepared,assumeBrought:0})
}
function runEvalJobCo(gd,ctx,prepared,team,off,runs,cutoff,stats,pause){
const es=cutoff> -1e17?{enableScoreCutoff:true,cutoffScore:cutoff,minWinRate: -1.0,...ctx.es}:null
return runMonteCarlo.co(gd,team,ctx.battles,ctx.gauntlet,runs,ctx.seed + off,{trackMonStats:Boolean(stats),captureReplays:false,earlyStop:es,basePrepared:prepared,assumeBrought:0},pause)
}
function prepareEvalContext(gd,ctx){
return ctx.battles.map(b=>prepareBattle(gd,b,[]))
}
function recommendTeams(...args){
return runGenSync(recommendTeamsGen(...args))
}

function* recommendTeamsGen(gd,battles,gauntlet,candidatePool,rawConstraints,params,opts=null){const t0=performance.now()
const out={elapsed_ms:0.0,candidates_total:0,shortlist_count:0,recommendations:[],candidate_rankings:[]
}
if(!battles.length||!candidatePool.length)return out
const onProgress=typeof opts?.onProgress==="function"?opts.onProgress:null
let lastProgressPct=0
const emitProgress=(pct,label)=>{if(!onProgress)return
const clamped=Math.max(lastProgressPct,Math.min(99,Math.round(pct)))
lastProgressPct=clamped
try{onProgress({pct:clamped,label})
}catch{}
}
const rc=rawConstraints||{}
const constraints={teamSize:rc.teamSize!=null?rc.teamSize:6,noDuplicateSpecies:rc.noDuplicateSpecies!=null?Boolean(rc.noDuplicateSpecies):true,maxLegends:rc.maxLegends!=null?rc.maxLegends: -1,maxMegas:rc.maxMegas!=null?rc.maxMegas:1,respectTeamApart:rc.respectTeamApart!=null?Boolean(rc.respectTeamApart):true,respectSingleForm:rc.respectSingleForm!=null?Boolean(rc.respectSingleForm):true,baseOnly:rc.baseOnly!=null?Boolean(rc.baseOnly):true,allowShinyPair:rc.allowShinyPair!=null?Boolean(rc.allowShinyPair):false,requiredIds:rc.requiredIds?rc.requiredIds.slice():[],excludedIds:rc.excludedIds||new Set(),excludedUids:rc.excludedUids||new Set(),exclusiveGroups:rc.exclusiveGroups||[],
maxLent:rc.maxLent!=null?rc.maxLent:1
}
let anyBoss=false
let anyEliteZone=false
let anyAuraZone=false
let allNonZoneCapped=battles.length>0
let maxCapLv=1
let stageEliteCap=0
for(let i=0;i<battles.length;i++){const b=battles[i]
if(b.inZone||b.isBoss)anyBoss=true
if((b.inZone||b.kind===BattleKind.GYM)&&b.elite>0)anyEliteZone=true
if((b.inZone&&b.elite===0)||b.isMegaChapter||b.hasRankAura)anyAuraZone=true
if(!b.inZone&&b.levelCap>0){if(b.levelCap>maxCapLv)maxCapLv=b.levelCap
}else{allNonZoneCapped=false
}
const ecap=battleAllyEliteCap(b)
if(ecap>0){stageEliteCap=stageEliteCap===0?ecap:Math.min(stageEliteCap,ecap)
}else{stageEliteCap= -1
}
}
if(stageEliteCap<0)stageEliteCap=0
const stageLevelCap=allNonZoneCapped?Math.min(100,Math.max(1,maxCapLv)):100
if(constraints.maxLegends<0&&anyEliteZone){constraints.maxLegends=gd.cfg.eliteLegends
}
const growth=params.growth&&(params.growth.allowLevelUp||params.growth.allowRankUp)?params.growth:null
				const growthLevelCap = growth && growth.levelCap > 0 ? Math.min(100, growth.levelCap) : stageLevelCap

				const refShinyBonus = battles[0].allyShinyBonus>=0.0?battles[0].allyShinyBonus:gd.cfg.shinyStatBonus
const monQuality=m=>{if(constraints.baseOnly)return m.level
const sp=gd.getSpecies(m.id)
if(!sp)return m.level
const flv=Math.min(100,Math.max(1,m.level),stageLevelCap)
const st=calcStats(gd,sp,m,flv,true,stageEliteCap,refShinyBonus)
const off=Math.max(st.atk,st.spa)
let q=1.35*off + 1.05*st.spe + 0.85*(st.hp + st.def + st.spd)
if(anyAuraZone&&!m.shiny&&m.rank>0){const rkMult=gd.getRankStatMult(Math.min(gd.cfg.rankMax,Math.max(0,m.rank)))
q*=0.5 / (rkMult*rkMult)
}
return q
}
const cleanPool=[]
const seenDedup=new Map()
const seenId=new Map()
for(let i=0;i<candidatePool.length;i++){const orig=candidatePool[i]
const sp=gd.getSpecies(orig.id)
if(!sp)continue
if(isCandidateExcluded(orig,constraints))continue
if(constraints.maxLegends===0&&sp.isLegendOrMythical())continue
if(constraints.maxMegas===0&&sp.isMega)continue
const m=cloneMonSpec(orig)
if(gd.isShinyLocked(m.id))m.shiny=false
if(constraints.baseOnly){m.shiny=false
m.rank=0
m.statMult=1.0
m.taste={active:false,hatedStat: -1,up:[0,0,0,0,0]}
}else if(growth){projectMonGrowthInplace(gd, m, growth, growthLevelCap, stageEliteCap, anyAuraZone)
					}
					// 好友那只不和自己的同种合并；传说区域里等阶会影响首领强度，不同等阶也都留下
const dkey=makeCandidateDedupKey(m,constraints.baseOnly)+(isLentUid(m.uid)?":f":"")+(anyAuraZone&&!constraints.baseOnly&&!m.shiny&&m.rank>0?`:r${m.rank}`:"")
let pos
if(!seenDedup.has(dkey)){pos=cleanPool.length
seenDedup.set(dkey,pos)
cleanPool.push(m)
}else{pos=seenDedup.get(dkey)
						const qNew = monQuality(m)
						const qOld = monQuality(cleanPool[pos])
						if (qNew > qOld + 1e-9) cleanPool[pos] = m
						else if (growth && Math.abs(qNew - qOld) <= 1e-9 && calcMonGrowthCost(gd, m, growth.regionXpMult).units < calcMonGrowthCost(gd, cleanPool[pos], growth.regionXpMult).units) cleanPool[pos] = m
}
if(!seenId.has(m.id)||monQuality(cleanPool[pos])>monQuality(cleanPool[seenId.get(m.id)])){seenId.set(m.id,pos)
}
}
out.candidates_total=cleanPool.length
if(!cleanPool.length)return out
const maxCap=Math.max(1,gd.cfg.teamSize)
const targetTeamSize=Math.min(constraints.teamSize,maxCap,MAX_BATTLE_MONS,cleanPool.length)
if(targetTeamSize<=0)return out
const prepared=battles.map(b=>prepareBattle(gd,b,[]))
const cscores=computeCandidateScores(gd,prepared,cleanPool,targetTeamSize)
const slCap=Math.min(cleanPool.length,Math.max(params.shortlistSize,targetTeamSize*2))
const maxSlLegends=constraints.maxLegends>=0?Math.max(constraints.maxLegends*4,Math.trunc(slCap / 3)):slCap
const maxSlMegas=constraints.maxMegas>=0?Math.max(constraints.maxMegas*4,Math.trunc(slCap / 3)):slCap
let slLegends=0
let slMegas=0
const shortlist=[]
const inShortlist=new Set()
const pushSlCapped=(ci,force=false)=>{if(inShortlist.has(ci))return false
const sp=gd.getSpecies(cleanPool[ci].id)
const isLeg=Boolean(sp&&sp.isLegendOrMythical())
const isMega=Boolean(sp&&sp.isMega)
if(!force){if(isLeg&&slLegends>=maxSlLegends)return false
if(isMega&&slMegas>=maxSlMegas)return false
}
inShortlist.add(ci)
shortlist.push(ci)
if(isLeg)slLegends +=1
if(isMega)slMegas +=1
return true
}
const requiredMons=[]
for(let i=0;i<constraints.requiredIds.length;i++){if(requiredMons.length>=targetTeamSize)break
const rid=constraints.requiredIds[i]
if(seenId.has(rid)){const pos=seenId.get(rid)
const cand=cleanPool[pos]
if(!canAddToTeam(gd,requiredMons,cand,constraints))continue
pushSlCapped(pos,true)
requiredMons.push(cand)
}
}
const byOverall=Array.from({length:cleanPool.length},(_,i)=>i)
byOverall.sort((a,b)=>cscores[b].analytical_score - cscores[a].analytical_score)
for(let i=0;i<Math.min(byOverall.length,20);i++){const cs=cscores[byOverall[i]]
out.candidate_rankings.push({id:cs.id,level:cs.level,analytical_score:cs.analytical_score,dot_score:cs.dot_score,cc_score:cs.cc_score,tank_score:cs.tank_score,role_hint:cs.role_hint
})
}
const speedFarm=Boolean(params.speedFarm)
const speedFarmTwoSwap=Boolean(params.speedFarmTwoSwap)
if(anyBoss){const nOverall=Math.max(targetTeamSize,Math.trunc(slCap*(speedFarm?0.4:0.55)))
for(let i=0;i<byOverall.length&&shortlist.length<nOverall;i++)pushSlCapped(byOverall[i],false)
if(speedFarm){const byBurst=Array.from({length:cleanPool.length},(_,i)=>i)
byBurst.sort((a,b)=>cscores[b].burst_score - cscores[a].burst_score)
let burstAdded=0
const burstLim=Math.max(6,Math.trunc(slCap*0.25))
for(let i=0;i<byBurst.length&&burstAdded<burstLim&&shortlist.length<slCap;i++){const idx=byBurst[i]
if(cscores[idx].burst_score<=0.0)break
if(pushSlCapped(idx,false))burstAdded +=1
}
}
const byDot=Array.from({length:cleanPool.length},(_,i)=>i)
byDot.sort((a,b)=>cscores[b].dot_score - cscores[a].dot_score)
let dotAdded=0
const dotLim=Math.max(4,Math.trunc(slCap*0.25))
for(let i=0;i<byDot.length&&dotAdded<dotLim&&shortlist.length<slCap;i++){const idx=byDot[i]
if(cscores[idx].dot_score<=0.0)break
if(pushSlCapped(idx,false))dotAdded +=1
}
const byCc=Array.from({length:cleanPool.length},(_,i)=>i)
byCc.sort((a,b)=>cscores[b].cc_score - cscores[a].cc_score)
let ccAdded=0
const ccLim=Math.max(2,Math.trunc(slCap*0.1))
for(let i=0;i<byCc.length&&ccAdded<ccLim&&shortlist.length<slCap;i++){const idx=byCc[i]
if(cscores[idx].cc_score<=0.0)break
if(pushSlCapped(idx,false))ccAdded +=1
}
const byTank=Array.from({length:cleanPool.length},(_,i)=>i)
byTank.sort((a,b)=>cscores[b].tank_score - cscores[a].tank_score)
let tkAdded=0
const tkLim=Math.max(3,Math.trunc(slCap*0.1))
for(let i=0;i<byTank.length&&tkAdded<tkLim&&shortlist.length<slCap;i++){if(pushSlCapped(byTank[i],false))tkAdded +=1
}
}else{const nOverall=Math.max(targetTeamSize,Math.trunc((slCap*2) / 5))
for(let i=0;i<byOverall.length&&shortlist.length<nOverall&&shortlist.length<slCap;i++)pushSlCapped(byOverall[i],false)
const bOrder=Array.from({length:battles.length},(_,i)=>i)
bOrder.sort((a,b)=>{const gymA=battles[a].kind===BattleKind.GYM?1:0
const gymB=battles[b].kind===BattleKind.GYM?1:0
if(gymA!==gymB)return gymB - gymA
const wa=battles[a].weight>0.0?battles[a].weight:1.0
const wb=battles[b].weight>0.0?battles[b].weight:1.0
if(Math.abs(wa - wb)>1e-6)return wb - wa
return b - a
})
const remCap=Math.max(0,slCap - shortlist.length)
const perB=Math.max(1,Math.min(5,Math.trunc(remCap / Math.max(1,battles.length))))
for(let oi=0;oi<bOrder.length&&shortlist.length<slCap;oi++){const bi=bOrder[oi]
const byB=Array.from({length:cleanPool.length},(_,i)=>i)
byB.sort((a,b)=>cscores[b].per_battle_score[bi] - cscores[a].per_battle_score[bi])
let added=0
for(let i=0;i<byB.length&&added<perB&&shortlist.length<slCap;i++){if(pushSlCapped(byB[i],false))added +=1
}
}
}
for(let i=0;i<byOverall.length&&shortlist.length<slCap;i++)pushSlCapped(byOverall[i],false)
// 好友能借的里挑最强的几只，保证进入搜索
let lentIn=0
for(const ci of shortlist)if(isLentUid(cleanPool[ci].uid))lentIn++
for(let i=0;i<byOverall.length&&lentIn<2;i++){
const idx=byOverall[i]
if(!isLentUid(cleanPool[idx].uid)||inShortlist.has(idx))continue
lentIn++

inShortlist.add(idx)
shortlist.push(idx)
}
if(constraints.maxLegends>=0||constraints.maxMegas>=0||constraints.maxLent>=0){const regTarget=Math.max(targetTeamSize,12)
let regCount=0
for(let i=0;i<shortlist.length;i++){const sp=gd.getSpecies(cleanPool[shortlist[i]].id)
if(sp&&!sp.isLegendOrMythical()&&!sp.isMega&&!isLentUid(cleanPool[shortlist[i]].uid))regCount +=1
}
if(regCount<regTarget){for(let i=0;i<byOverall.length&&regCount<regTarget;i++){const idx=byOverall[i]
if(inShortlist.has(idx))continue
const sp=gd.getSpecies(cleanPool[idx].id)
if(!sp||sp.isLegendOrMythical()||sp.isMega||isLentUid(cleanPool[idx].uid))continue
inShortlist.add(idx)
shortlist.push(idx)
regCount +=1
}
}
}
out.shortlist_count=shortlist.length
emitProgress(6,"筛选候选池")
const stage2Pool=cleanPool.map(cloneMonSpec)
let maxBattleLv=1
for(let i=0;i<prepared.length;i++){const pb=prepared[i]
const effLv=!pb.spec.inZone&&pb.effectiveLevelCap>0?pb.effectiveLevelCap:gd.cfg.maxLevel
if(effLv>maxBattleLv)maxBattleLv=effLv
}
const applyPrescoreBans=params.prescoreBanAware&&params.optimizeBansAll&&!anyBoss
const prebannedByKey=new Map()
if(applyPrescoreBans){for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
const wm=stage2Pool[ci]
const sp=gd.getSpecies(wm.id)
if(!sp||!sp.learnStatus.length||isLentUid(wm.uid))continue
const candLv=Math.min(wm.level,maxBattleLv)
let hasDmg=false
for(let j=0;j<sp.learnDamaging.length;j++){const le=sp.learnDamaging[j]
if(le.level<=candLv&&!isMoveBanned(wm.banMoves,le.moveIdx)){hasDmg=true
break
}
}
if(!hasDmg)continue
const sigKey=makeMonSigKey(wm)
let pbList=prebannedByKey.get(sigKey)
if(!pbList){pbList=[]
prebannedByKey.set(sigKey,pbList)
}
for(let j=0;j<sp.learnStatus.length;j++){const le=sp.learnStatus[j]
if(le.level>candLv)continue
const mv=gd.moves[le.moveIdx]
if(!isMoveBanned(wm.banMoves,le.moveIdx)){wm.banMoves.push(le.moveIdx)
wm.banKeys.push(mv.key)
pbList.push(le.moveIdx)
}
}
}
}
emitProgress(10,"预评估变化技")
				const seedTeamsMapped = []
				for (const uids of params.seedTeams || []) {
					const team = []
					for (const u of uids) {
						const m = stage2Pool.find(x => x.uid === u)
						if (m && canAddToTeam(gd, team, m, constraints)) team.push(m)
					}
					if (team.length) seedTeamsMapped.push(team)
				}

				const multiNonGauntlet = !gauntlet && battles.length > 1
				const evalRuns =Math.max(16,params.evalRuns)
const fixedPrefix=requiredMons.length
				let searchRuns = 0
				const evalCtx=makeEvalContext(battles,gauntlet,params.seed,targetTeamSize,multiNonGauntlet,speedFarm)
				const ready=new Map()
				const pruned=new Set()
				// 只要至少 2 只不同的队：和已有的队太像就直接跳过，不花模拟场次
const avoidTeams=params.avoidTeams&&params.avoidTeams.length?params.avoidTeams:null
const tooAlike=team=>{
if(!avoidTeams)return false
for(const other of avoidTeams){
let same=0
for(const m of team)if(other.has(m.id))same++
if(same>targetTeamSize - 2)return true
}
return false
}
const growthPenalty=team=>growth&&!growth.peak?0.12*calcTeamGrowthUnits(gd,team,growth):0.0
				// 提前并行算好一批；被淘汰的（不可能超过当前最好成绩）只在这一批内有效
				const prefetch=function*(teams,off,runs,cutoff= -1e18,keep=0,known=[],stats=false){
				pruned.clear()
				const list=[]
				const keys=[]
				const seen=new Set()
				for(const t of teams){
if(avoidTeams&&!stats&&tooAlike(t))continue
const k=orderedTeamKey(t,off,runs)
				if(seen.has(k)||(!stats&&ready.has(k)))continue
				seen.add(k)
				list.push(t)
				keys.push(k)
				}
				if(list.length<2)return null
				const extra=growth?list.map(growthPenalty):null
				const got=yield{ctx:evalCtx,teams:list,off,runs,cutoff,keep,known,extra,stats,objective:r=>computeTeamObjective(r,targetTeamSize,multiNonGauntlet,speedFarm)}
				if(!got)return null
				if(stats)return new Map(keys.map((k,i)=>[k,got[i]]))
				for(let i=0;i<keys.length;i++){
				const r=got[i]
				if(!r)continue
				if(r.aborted)pruned.add(keys[i])
				else ready.set(keys[i],r)
				}
				return null
				}
				const evalTeamFast = (team, seedOff = 0,runsOverride=0,cutoffScore= -1e18,minWinRate= -1.0)=>{
const rcnt=runsOverride>0?runsOverride:evalRuns
if(avoidTeams&&tooAlike(team))return[-1e9,{aborted:true,runs:0,win_rate:0,avg_rounds:0}]
if(ready.size||pruned.size){
const key=orderedTeamKey(team,seedOff,rcnt)
const hit=ready.get(key)
if(hit){
searchRuns +=hit.runs
return[computeTeamObjective(hit,targetTeamSize,multiNonGauntlet,speedFarm) - growthPenalty(team),hit]
}
if(cutoffScore> -1e17&&pruned.has(key))return[-1e9,{aborted:true,runs:0}]
}
const es=
cutoffScore> -1e17||minWinRate>0.0
?{enableScoreCutoff:cutoffScore> -1e17,cutoffScore,objectiveTeamSize:targetTeamSize,multiNonGauntlet,minWinRate:minWinRate>0.0?minWinRate: -1.0,speedFarm
}
:null
const r=runMonteCarlo(gd,team,battles,gauntlet,rcnt,params.seed + seedOff,{						trackMonStats: false,
						captureReplays: false,
						earlyStop:es,basePrepared:prepared,assumeBrought:0
					})
					searchRuns += r.runs
					if (r.aborted) return [-1e9, r]
					const gPen=growthPenalty(team)
return[computeTeamObjective(r,targetTeamSize,multiNonGauntlet,speedFarm) - gPen,r]
}
const evalTeamStep=function*(team, seedOff = 0,runsOverride=0,cutoffScore= -1e18,minWinRate= -1.0){
const rcnt=runsOverride>0?runsOverride:evalRuns
if(avoidTeams&&tooAlike(team))return[-1e9,{aborted:true,runs:0,win_rate:0,avg_rounds:0}]
if(ready.size||pruned.size){
const key=orderedTeamKey(team,seedOff,rcnt)
const hit=ready.get(key)
if(hit){
searchRuns +=hit.runs
return[computeTeamObjective(hit,targetTeamSize,multiNonGauntlet,speedFarm) - growthPenalty(team),hit]
}
if(cutoffScore> -1e17&&pruned.has(key))return[-1e9,{aborted:true,runs:0}]
}
const es=
cutoffScore> -1e17||minWinRate>0.0
?{enableScoreCutoff:cutoffScore> -1e17,cutoffScore,objectiveTeamSize:targetTeamSize,multiNonGauntlet,minWinRate:minWinRate>0.0?minWinRate: -1.0,speedFarm
}
:null
const r=(yield{mc:[gd,team,battles,gauntlet,rcnt,params.seed + seedOff,{						trackMonStats: false,
						captureReplays: false,
						earlyStop:es,basePrepared:prepared,assumeBrought:0
					}]})||runMonteCarlo(gd,team,battles,gauntlet,rcnt,params.seed + seedOff,{						trackMonStats: false,
						captureReplays: false,
						earlyStop:es,basePrepared:prepared,assumeBrought:0
					})
					searchRuns += r.runs
					if (r.aborted) return [-1e9, r]
					const gPen=growthPenalty(team)
return[computeTeamObjective(r,targetTeamSize,multiNonGauntlet,speedFarm) - gPen,r]
}
const evalBatch=(teamsToEval,seedOff,runsOverride=0,initialCutoff= -1e18,keepTopK=1)=>{const n=teamsToEval.length
const results=new Array(n)
if(!n)return results
const trackTopK=keepTopK>1
let runningCutoff=initialCutoff
const topScores=[]
for(let i=0;i<n;i++){const pair=evalTeamFast(teamsToEval[i],seedOff,runsOverride,runningCutoff)
results[i]=pair
const sc=pair[0]
if(!trackTopK){if(sc>runningCutoff)runningCutoff=sc
}else if(sc> -1e8){topScores.push(sc)
topScores.sort((a,b)=>b - a)
if(topScores.length>keepTopK)topScores.length=keepTopK
if(topScores.length>=keepTopK&&topScores[topScores.length - 1]>runningCutoff){runningCutoff=topScores[topScores.length - 1]
}
}
}
return results
}
const startSeeds=[requiredMons.slice()]
if(fixedPrefix<targetTeamSize){if(anyBoss){let bestDotCi= -1
let bestDotV=0.0
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
if(cscores[ci].dot_score>bestDotV&&canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints)){bestDotV=cscores[ci].dot_score
bestDotCi=ci
}
}
if(bestDotCi>=0)startSeeds.push([...requiredMons,stage2Pool[bestDotCi]])
let picked=0
for(let i=0;i<byOverall.length;i++){const ci=byOverall[i]
if(!inShortlist.has(ci))continue
if(!canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints))continue
if(++picked===2){startSeeds.push([...requiredMons,stage2Pool[ci]])
break
}
}
}else if(params.topK>1||params.beamWidth>1){let picked=0
for(let i=0;i<byOverall.length;i++){const ci=byOverall[i]
if(!inShortlist.has(ci))continue
if(!canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints))continue
if(++picked===2){startSeeds.push([...requiredMons,stage2Pool[ci]])
break
}
}
}
if(speedFarm){let bestBurstCi= -1
let bestBurstV=0.0
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
if(cscores[ci].burst_score>bestBurstV&&canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints)){bestBurstV=cscores[ci].burst_score
bestBurstCi=ci
}
}
if(bestBurstCi>=0)startSeeds.push([...requiredMons,stage2Pool[bestBurstCi]])
}
if(constraints.maxLegends===1&&constraints.maxMegas===1){let topCi= -1
for(let i=0;i<byOverall.length;i++){const ci=byOverall[i]
if(!inShortlist.has(ci))continue
if(!canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints))continue
topCi=ci
break
}
if(topCi>=0){const tsp=gd.getSpecies(stage2Pool[topCi].id)
if(tsp&&tsp.isLegendOrMythical()&&tsp.isMega){for(let i=0;i<byOverall.length;i++){const ci=byOverall[i]
if(!inShortlist.has(ci))continue
if(!canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints))continue
const nsp=gd.getSpecies(stage2Pool[ci].id)
if(nsp&&nsp.isLegendOrMythical()&&!nsp.isMega){startSeeds.push([...requiredMons,stage2Pool[ci]])
break
}
}
}
}
}
}
const poolTeams=[]
const seenSigs=new Set()
if(params.beamWidth>1&&fixedPrefix<targetTeamSize){const bw=Math.min(8,Math.max(2,params.beamWidth))
const totalSteps=targetTeamSize - fixedPrefix
let beam=[{team:requiredMons.slice(),score: -1e9,sim:null}]
for(let step=0;step<totalSteps;step++){emitProgress(10 + (step / totalSteps)*34,`搜索初始阵容 (${step + 1}/${totalSteps})`)
const expTeams=[]
const expSigs=new Set()
for(let bi=0;bi<beam.length;bi++){const bstate=beam[bi]
if(bstate.team.length>=targetTeamSize){const sig=teamSignature(bstate.team)
if(!expSigs.has(sig)){expSigs.add(sig)
expTeams.push(bstate.team)
}
continue
}
let hadLegalChild=false
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
if(!canAddToTeam(gd,bstate.team,stage2Pool[ci],constraints))continue
hadLegalChild=true
const trial=[...bstate.team,stage2Pool[ci]]
const sig=teamSignature(trial)
if(!expSigs.has(sig)){expSigs.add(sig)
expTeams.push(trial)
}
}
if(!hadLegalChild){const sig=teamSignature(bstate.team)
if(!expSigs.has(sig)){expSigs.add(sig)
expTeams.push(bstate.team)
}
}
}
if(!expTeams.length)break
const isFinalStep=step===totalSteps - 1
const stepSeed=isFinalStep?100:100 + step
const stepRuns=isFinalStep?evalRuns:Math.min(evalRuns,Math.max(18,Math.trunc(evalRuns / 2)))
yield* prefetch(expTeams,stepSeed,stepRuns, -1e18,bw)
const batchRes=evalBatch(expTeams,stepSeed,stepRuns, -1e18,bw)
pruned.clear()
const scored=[]
const keptSigs=new Set()
for(let i=0;i<expTeams.length;i++){if(batchRes[i][0]> -1e8){scored.push({team:expTeams[i],score:batchRes[i][0],sim:batchRes[i][1]})
}
}
if(!scored.length)break
scored.sort((a,b)=>b.score - a.score)
if(scored.length>bw)scored.length=bw
for(let i=0;i<scored.length;i++)keptSigs.add(teamSignature(scored[i].team))
if(step===0&&bw>=2&&totalSteps>1){let tailReplace=0
const injectAnchor=function*(ci){if(ci<0||!canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints))return
const t=[...requiredMons,stage2Pool[ci]]
const sig=teamSignature(t)
if(keptSigs.has(sig))return
keptSigs.add(sig)
const[sc,sr]=yield*evalTeamStep(t,stepSeed,stepRuns)
if(sc<= -1e8)return
if(scored.length<bw){scored.push({team:t,score:sc,sim:sr})
}else if(tailReplace + 1<scored.length){scored[scored.length - 1 - tailReplace++]={team:t,score:sc,sim:sr}
}
}
if(anyBoss){let bestDotCi= -1
let bestDotV=0.0
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
if(cscores[ci].dot_score>bestDotV&&canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints)){bestDotV=cscores[ci].dot_score
bestDotCi=ci
}
}
yield*injectAnchor(bestDotCi)
}
if(speedFarm){let bestBurstCi= -1
let bestBurstV=0.0
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
if(cscores[ci].burst_score>bestBurstV&&canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints)){bestBurstV=cscores[ci].burst_score
bestBurstCi=ci
}
}
yield*injectAnchor(bestBurstCi)
}
if(constraints.maxLegends===1&&constraints.maxMegas===1){let topCi= -1
for(let i=0;i<byOverall.length;i++){const ci=byOverall[i]
if(!inShortlist.has(ci))continue
if(!canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints))continue
topCi=ci
break
}
if(topCi>=0){const tsp=gd.getSpecies(stage2Pool[topCi].id)
if(tsp&&tsp.isLegendOrMythical()&&tsp.isMega){for(let i=0;i<byOverall.length;i++){const ci=byOverall[i]
if(!inShortlist.has(ci))continue
if(!canAddToTeam(gd,requiredMons,stage2Pool[ci],constraints))continue
const nsp=gd.getSpecies(stage2Pool[ci].id)
if(nsp&&nsp.isLegendOrMythical()&&!nsp.isMega){yield*injectAnchor(ci)
break
}
}
}
}
}
}
beam=scored
emitProgress(10 + ((step + 1) / totalSteps)*34,`搜索初始阵容 (${step + 1}/${totalSteps})`)
}
for(let i=0;i<beam.length;i++){const bs=beam[i]
if(!bs.team.length)continue
if(bs.score< -1e8){const[sc,sr]=yield*evalTeamStep(bs.team,100)
bs.score=sc
bs.sim=sr
}
const sig=teamSignature(bs.team)
if(!seenSigs.has(sig)){seenSigs.add(sig)
poolTeams.push(bs)
}
}
}else{for(let si=0;si<startSeeds.length;si++){if(!speedFarm&&si>0&&params.topK===1&&poolTeams.length&&poolTeams[0].sim.win_rate>=1.0&&poolTeams[0].sim.stall_rate<=0.0){break
}
const cur=startSeeds[si].slice()
let curScore= -1e9
let curSim=null
while(cur.length<targetTeamSize){const legalCis=[]
const batchTeams=[]
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
if(!canAddToTeam(gd,cur,stage2Pool[ci],constraints))continue
legalCis.push(ci)
batchTeams.push([...cur,stage2Pool[ci]])
}
if(!legalCis.length)break
const stepRuns=cur.length + 1<targetTeamSize?Math.min(evalRuns,Math.max(14,Math.trunc(evalRuns / 2))):evalRuns
yield* prefetch(batchTeams,100,stepRuns, -1e18,1)
const batchRes=evalBatch(batchTeams,100,stepRuns)
pruned.clear()
let bestCi= -1
let bestSc= -1e9
let bestSim=null
for(let i=0;i<legalCis.length;i++){if(batchRes[i][0]>bestSc){bestSc=batchRes[i][0]
bestCi=legalCis[i]
bestSim=batchRes[i][1]
}
}
emitProgress(10 + ((si + (cur.length + 1) / Math.max(1,targetTeamSize)) / Math.max(1,startSeeds.length))*34,"搜索初始阵容")
if(bestCi<0)break
cur.push(stage2Pool[bestCi])
curScore=bestSc
curSim=bestSim
}
emitProgress(10 + ((si + 1) / Math.max(1,startSeeds.length))*34,"搜索初始阵容")
if(!cur.length)continue
if(curScore< -1e8){const[sc,sr]=yield*evalTeamStep(cur,100)
curScore=sc
curSim=sr
}
const sig=teamSignature(cur)
if(!seenSigs.has(sig)){seenSigs.add(sig)
poolTeams.push({team:cur,score:curScore,sim:curSim})
}
}
}
emitProgress(46,"优化成员替换")
poolTeams.sort((a,b)=>b.score - a.score)
{const uniquePool=[]
const dedupSigs=new Set()
for(let i=0;i<poolTeams.length;i++){const sig=teamSignature(poolTeams[i].team)
if(!dedupSigs.has(sig)){dedupSigs.add(sig)
uniquePool.push(poolTeams[i])
}
}
poolTeams.length=0
for(let i=0;i<uniquePool.length;i++)poolTeams.push(uniquePool[i])
}
const refineLimit=poolTeams.length
let provenPerfect=false
if(!speedFarm&&!growth&&params.topK===1&&poolTeams.length&&poolTeams[0].team.length>=targetTeamSize&&poolTeams[0].sim&&poolTeams[0].sim.win_rate>=1.0&&poolTeams[0].sim.stall_rate<=0.0){const[,proof]=yield*evalTeamStep(poolTeams[0].team,760,300)
provenPerfect=proof.win_rate>=1.0&&proof.stall_rate<=0.0
if(provenPerfect)poolTeams.length=1
}
const occupiedSigs=new Set()
const preservedSnapshots=[]
for(let pi=0;pi<refineLimit;pi++){if(provenPerfect)break
if(!speedFarm&&pi>0&&params.topK===1&&params.beamWidth<=1&&poolTeams[0].sim.win_rate>=0.99&&poolTeams[0].sim.stall_rate<=0.0){break
}
if(!speedFarm&&pi>0&&params.beamWidth>1&&poolTeams[0].sim.win_rate>=1.0&&poolTeams[0].sim.stall_rate<=0.0&&evalRuns>=48){break
}
const pt=poolTeams[pi]
const origSnapshot=params.beamWidth>1?{team:pt.team.map(cloneMonSpec),score:pt.score,sim:pt.sim}:null
let maxR=pi===0?params.swapRounds:Math.min(1,params.swapRounds)
if(!speedFarm&&pi===0&&params.topK===1&&pt.sim.win_rate>=1.0&&pt.sim.stall_rate<=0.0){maxR=Math.min(maxR,1)
}
if(speedFarm&&pt.sim.win_rate>=SPEED_FARM_MIN_WIN_RATE - 1e-9&&pt.sim.stall_rate<=1e-9){maxR=Math.max(maxR,2)
}
const numMutable=pt.team.length - fixedPrefix
if(numMutable<=0){occupiedSigs.add(teamSignature(pt.team))
continue
}
let everChanged=false
let slotsSinceChange=0
let converged=false
for(let round=0;round<maxR&&!converged;round++){let improved=false
for(let slot=fixedPrefix;slot<pt.team.length;slot++){const orig=pt.team[slot]
const legalCis=[]
const batchTeams=[]
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
if(isSamePoolCand(stage2Pool[ci],orig))continue
if(!canAddToTeam(gd,pt.team,stage2Pool[ci],constraints,slot))continue
const trial=pt.team.slice()
trial[slot]=stage2Pool[ci]
if(pi>0&&occupiedSigs.has(teamSignature(trial)))continue
legalCis.push(ci)
batchTeams.push(trial)
}
let bestSc=pt.score + 1e-6
yield* prefetch(batchTeams,100,evalRuns,bestSc,1,[bestSc])
const batchRes=evalBatch(batchTeams,100,0,bestSc)
pruned.clear()
let bestCi= -1
let bestSim=null
for(let i=0;i<legalCis.length;i++){if(batchRes[i][0]>bestSc){bestSc=batchRes[i][0]
bestCi=legalCis[i]
bestSim=batchRes[i][1]
}
}
const slotFrac=(pi + (round + (slot - fixedPrefix + 1) / Math.max(1,numMutable)) / Math.max(1,maxR)) / Math.max(1,refineLimit)
emitProgress(46 + slotFrac*22,"优化成员替换")
if(bestCi>=0){pt.team[slot]=stage2Pool[bestCi]
pt.score=bestSc
pt.sim=bestSim
improved=true
everChanged=true
slotsSinceChange=0
if(numMutable<=1){converged=true
break
}
}else if(everChanged){if(++slotsSinceChange>=numMutable - 1){converged=true
break
}
}
}
if(!improved)break
}
occupiedSigs.add(teamSignature(pt.team))
if(origSnapshot&&everChanged){preservedSnapshots.push(origSnapshot)
}
}
if(preservedSnapshots.length){const currentSigs=new Set()
for(let i=0;i<poolTeams.length;i++)currentSigs.add(teamSignature(poolTeams[i].team))
for(let i=0;i<preservedSnapshots.length;i++){const snap=preservedSnapshots[i]
const sig=teamSignature(snap.team)
if(!currentSigs.has(sig)){currentSigs.add(sig)
poolTeams.push(snap)
}
}
}
poolTeams.sort((a,b)=>b.score - a.score)
const twoRounds=params.twoSwap?Math.max(1,params.twoSwapRounds):0
let twoSwapChanged=false
const preTwoSwapTop=twoRounds>0&&poolTeams.length&&params.beamWidth>1?{team:poolTeams[0].team.map(cloneMonSpec),score:poolTeams[0].score,sim:poolTeams[0].sim}:null
for(let tround=0;tround<twoRounds&&poolTeams.length;tround++){const topWr=poolTeams[0].sim.win_rate
if(!speedFarm){if(topWr>=0.999)break
}else if(topWr>=SPEED_FARM_MIN_WIN_RATE - 1e-9){if(!speedFarmTwoSwap||tround>=1)break
}
emitProgress(70 + (tround / Math.max(1,twoRounds))*10,"组合微调")
const bestT=poolTeams[0]
if(bestT.team.length - fixedPrefix<2)break
const diag=((yield{mc:[gd,bestT.team,battles,gauntlet,evalRuns,params.seed + 200 + tround,{trackMonStats:true,captureReplays:false,basePrepared:prepared
}]})||runMonteCarlo(gd,bestT.team,battles,gauntlet,evalRuns,params.seed + 200 + tround,{trackMonStats:true,captureReplays:false,basePrepared:prepared
}))
const mutSlots=[]
for(let s=fixedPrefix;s<bestT.team.length;s++)mutSlots.push(s)
mutSlots.sort((a,b)=>diag.per_mon[a].damage_share - diag.per_mon[b].damage_share)
const curKeys=new Set()
for(let i=0;i<bestT.team.length;i++)curKeys.add(makeMonSigKey(bestT.team[i]))
const pairTeams=[]
const pairSigs=new Set()
const tryPushPair=(slotA,slotB,ciA,ciB)=>{const baseRem=[]
for(let idx=0;idx<bestT.team.length;idx++){if(idx!==slotA&&idx!==slotB)baseRem.push(bestT.team[idx])
}
if(!canAddToTeam(gd,baseRem,stage2Pool[ciA],constraints))return
const mid=[...baseRem,stage2Pool[ciA]]
if(!canAddToTeam(gd,mid,stage2Pool[ciB],constraints))return
const t2=bestT.team.slice()
t2[slotA]=stage2Pool[ciA]
t2[slotB]=stage2Pool[ciB]
const sig=teamSignature(t2)
if(!pairSigs.has(sig)){pairSigs.add(sig)
pairTeams.push(t2)
}
}
const ext=[]
const extCap=params.beamWidth>=5?16:12
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
if(!curKeys.has(makeMonSigKey(stage2Pool[ci]))){ext.push(ci)
if(ext.length>=extCap)break
}
}
const s1=mutSlots[0]
const s2=mutSlots[1]
for(let i=0;i<ext.length;i++){for(let j=i + 1;j<ext.length;j++){tryPushPair(s1,s2,ext[i],ext[j])
}
}
if(constraints.maxMegas===1){let sMega= -1
let sNonMega= -1
for(let i=0;i<mutSlots.length;i++){const s=mutSlots[i]
const ssp=gd.getSpecies(bestT.team[s].id)
if(ssp&&ssp.isMega){if(sMega<0)sMega=s
}else{if(sNonMega<0)sNonMega=s
}
}
if(sMega>=0&&sNonMega>=0){const extMegas=[]
const extNonMegas=[]
const megaUid=bestT.team[sMega].sourceUid
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
const cm=stage2Pool[ci]
const csp=gd.getSpecies(cm.id)
if(!csp)continue
if(csp.isMega){if(!curKeys.has(makeMonSigKey(cm))&&extMegas.length<8)extMegas.push(ci)
}else if((!curKeys.has(makeMonSigKey(cm))||(megaUid&&cm.sourceUid===megaUid))&&extNonMegas.length<12){extNonMegas.push(ci)
}
}
for(let i=0;i<extMegas.length;i++){for(let j=0;j<extNonMegas.length;j++){tryPushPair(sMega,sNonMega,extNonMegas[j],extMegas[i])
}
}
}
}
if(constraints.maxLegends===1){let sLeg= -1
let sReg= -1
for(let i=0;i<mutSlots.length;i++){const s=mutSlots[i]
const ssp=gd.getSpecies(bestT.team[s].id)
if(ssp&&ssp.isLegendOrMythical()){if(sLeg<0)sLeg=s
}else{if(sReg<0)sReg=s
}
}
if(sLeg>=0&&sReg>=0){const extLegs=[]
const extRegs=[]
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
const cm=stage2Pool[ci]
const csp=gd.getSpecies(cm.id)
if(!csp||curKeys.has(makeMonSigKey(cm)))continue
if(csp.isLegendOrMythical()){if(extLegs.length<6)extLegs.push(ci)
}else{if(extRegs.length<10)extRegs.push(ci)
}
}
for(let i=0;i<extLegs.length;i++){for(let j=0;j<extRegs.length;j++){tryPushPair(sLeg,sReg,extRegs[j],extLegs[i])
}
}
}
}
const pairSeed=220 + tround
const[refSc]=yield*evalTeamStep(bestT.team,pairSeed)
let bestSc=refSc + 0.05
yield* prefetch(pairTeams,pairSeed,evalRuns,bestSc,1,[bestSc])
const pairRes=evalBatch(pairTeams,pairSeed,0,bestSc)
pruned.clear()
let bestIdx= -1
for(let i=0;i<pairTeams.length;i++){if(pairRes[i][0]>bestSc){bestSc=pairRes[i][0]
bestIdx=i
}
}
if(bestIdx>=0){bestT.team=pairTeams[bestIdx]
bestT.score=bestSc
bestT.sim=pairRes[bestIdx][1]
twoSwapChanged=true
}else{break
}
}
if(twoSwapChanged&&preTwoSwapTop&&params.beamWidth>1&&poolTeams.length){if(teamSignature(preTwoSwapTop.team)!==teamSignature(poolTeams[0].team)){poolTeams.splice(1,0,preTwoSwapTop)
}
}
if(twoSwapChanged&&poolTeams.length>1&&params.beamWidth<=1){const[sc100,sr100]=yield*evalTeamStep(poolTeams[0].team,100)
poolTeams[0].score=sc100
poolTeams[0].sim=sr100
}
if(poolTeams.length<params.topK&&poolTeams.length){const baseTeam=poolTeams[0].team
for(let slot=fixedPrefix;slot<baseTeam.length&&poolTeams.length<params.topK + 2;slot++){let bestCi= -1
let bestSc= -1e9
let bestSr=null
const trial=baseTeam.slice()
for(let i=0;i<shortlist.length;i++){const ci=shortlist[i]
const bmon=baseTeam[slot]
if(isSamePoolCand(stage2Pool[ci],bmon))continue
if(!canAddToTeam(gd,trial,stage2Pool[ci],constraints,slot))continue
trial[slot]=stage2Pool[ci]
const sig=teamSignature(trial)
if(seenSigs.has(sig))continue
const[sc,sr]=yield*evalTeamStep(trial,100,0,bestSc)
if(sc>bestSc){bestSc=sc
bestCi=ci
bestSr=sr
}
}
if(bestCi>=0){trial[slot]=stage2Pool[bestCi]
const sig=teamSignature(trial)
if(!seenSigs.has(sig)){seenSigs.add(sig)
poolTeams.push({team:trial.slice(),score:bestSc,sim:bestSr})
}
}
}
}
if(!twoSwapChanged||params.beamWidth<=1){poolTeams.sort((a,b)=>b.score - a.score)
}else if(poolTeams.length>1){const tail=poolTeams.slice(1).sort((a,b)=>b.score - a.score)
for(let i=0;i<tail.length;i++)poolTeams[i + 1]=tail[i]
}
{const uniquePool=[]
const dedupSigs=new Set()
for(let i=0;i<poolTeams.length;i++){const sig=teamSignature(poolTeams[i].team)
if(!dedupSigs.has(sig)){dedupSigs.add(sig)
uniquePool.push(poolTeams[i])
}
}
poolTeams.length=0
for(let i=0;i<uniquePool.length;i++)poolTeams.push(uniquePool[i])
}
				// ===== 精修：多起点局部搜索 + 禁招一起比较 + 独立随机数复核 =====
				const refineCfg = params.refine
				const refinedTeams = []
				const refineActive = Boolean(refineCfg && refineCfg.enabled && poolTeams.length)
				const banKeyOf = m => (m.banMoves && m.banMoves.length ? m.banMoves.slice().sort((x, y) => x - y).join(".") : "")
				const fullSig = team => team.map(m => `${makeMonSigKey(m)}#${m.level}/${m.rank}#${banKeyOf(m)}`).sort().join("|")
				const memo = new Map()
				const evalMemo = (team, off, runs, cutoff = -1e18) => {
					const key = `${off}:${runs}:${fullSig(team)}`
					const hit = memo.get(key)
					if (hit) return hit
					const r = evalTeamFast(team, off, runs, cutoff)
					if (r[0] > -1e8) memo.set(key, r)
					return r
				}
				const learnedStatusIdx = m => {
					const sp = gd.getSpecies(m.id)
					if (!sp || !sp.learnStatus.length || isLentUid(m.uid) || !(params.optimizeBans || params.optimizeBansAll)) return []
					let lv = 1
					for (let bi = 0; bi < prepared.length; bi++) {
						const pb = prepared[bi]
						const l = !pb.spec.inZone && pb.effectiveLevelCap > 0 ? Math.min(m.level, pb.effectiveLevelCap) : m.level
						if (l > lv) lv = l
					}
					const hasDmg = sp.learnDamaging.some(le => le.level <= lv)
					if (!hasDmg) return []
					const res = []
					for (let li = sp.learnStatus.length - 1; li >= 0; li--) {
						const le = sp.learnStatus[li]
						if (le.level <= lv && !res.includes(le.moveIdx)) res.push(le.moveIdx)
					}
					return res
				}
				const withBans = (m, idxs) => {
					const c = cloneMonSpec(m)
					c.banMoves = idxs.slice()
					c.banKeys = idxs.map(x => gd.moves[x].key)
					return c
				}
				const notInMemo=(teams,off,runs)=>teams.filter(t=>!memo.has(`${off}:${runs}:${fullSig(t)}`))
				const tuneBans = function*(team, runs, off) {
					let cur = team.slice()
					let [curSc, curSim] = evalMemo(cur, off, runs)
					const trialOf = op => {
						const m = cur[op.mi]
						let bans
						if (op.kind === "all") {
							if (m.banMoves.length >= op.st.length) return null
							bans = op.st
						} else if (op.kind === "none") {
							if (!m.banMoves.length) return null
							bans = []
						} else bans = m.banMoves.includes(op.idx) ? m.banMoves.filter(x => x !== op.idx) : [...m.banMoves, op.idx]
						const t = cur.slice()
						t[op.mi] = withBans(m, bans)
						return t
					}
					for (let pass = 0; pass < 2; pass++) {
						const ops = []
						for (let mi = 0; mi < cur.length; mi++) {
							const st = learnedStatusIdx(cur[mi])
							if (!st.length) continue
							if (pass === 0) ops.push({mi, st, kind: "all"}, {mi, st, kind: "none"})
							if (st.length > 1) for (const idx of st) ops.push({mi, st, kind: "one", idx})
						}
						let changed = false
						let aheadTo = 0
						for (let oi = 0; oi < ops.length; oi++) {
							if (oi >= aheadTo) {
								aheadTo = Math.min(ops.length, oi + 16)
								yield* prefetch(notInMemo(ops.slice(oi, aheadTo).map(trialOf).filter(Boolean), off, runs), off, runs, curSc + 0.7)
							}
							const trial = trialOf(ops[oi])
							if (!trial) continue
							const [sc, sim] = evalMemo(trial, off, runs, curSc + 0.7)
							if (sc > curSc + 0.7) {
								cur = trial
								curSc = sc
								curSim = sim
								changed = true
								aheadTo = oi + 1
							}
						}
						pruned.clear()
						if (!changed) break
					}
					return {team: cur, sc: curSc, sim: curSim}
				}
				if (refineActive) {
					const R1 = Math.max(16, refineCfg.screenRuns || evalRuns)
					const R2 = Math.max(R1, refineCfg.confirmRuns || 120)
					const R3 = Math.max(R2, refineCfg.verifyRuns || 400)
					const wideCap = Math.max(shortlist.length, Math.min(cleanPool.length, refineCfg.wideShortlist || 60))
					const wide = shortlist.slice()
					{
						const inWide = new Set(wide)
						for (let i = 0; i < byOverall.length && wide.length < wideCap; i++) {
							if (!inWide.has(byOverall[i])) {
								inWide.add(byOverall[i])
								wide.push(byOverall[i])
							}
						}
					}
					const fillFrom = (base, order) => {
						const team = base.slice()
						for (const m of requiredMons) if (canAddToTeam(gd, team, m, constraints)) team.push(m)
						for (let i = 0; i < order.length && team.length < targetTeamSize; i++) {
							const m = stage2Pool[order[i]]
							if (canAddToTeam(gd, team, m, constraints)) team.push(m)
						}
						return team
					}
					const starts = []
					const startSigs = new Set()
					const addStart = team => {
						if (!team.length) return
						const sig = teamSignature(team)
						if (startSigs.has(sig)) return
						startSigs.add(sig)
						starts.push(team)
					}
					const nPool = Math.min(poolTeams.length, refineCfg.poolStarts || 3)
					for (let i = 0; i < nPool; i++) addStart(poolTeams[i].team.slice())
					if (!fixedPrefix) for (const st of seedTeamsMapped) addStart(fillFrom(st, byOverall))
					if (refineCfg.extraStarts) {
						addStart(fillFrom([], byOverall))
						if (anyBoss) {
							const byTank2 = byOverall.slice().sort((a, b) => cscores[b].tank_score - cscores[a].tank_score)
							const byDot2 = byOverall.slice().sort((a, b) => cscores[b].dot_score - cscores[a].dot_score)
							const mix = []
							for (let i = 0; i < 40; i++) {
								if (i < byOverall.length) mix.push(byOverall[i])
								if (i % 2 === 0 && i >> 1 < byDot2.length && cscores[byDot2[i >> 1]].dot_score > 0) mix.push(byDot2[i >> 1])
								if (i % 3 === 0 && i / 3 < byTank2.length) mix.push(byTank2[i / 3])
							}
							addStart(fillFrom([], mix.concat(byOverall)))
						}
					}
					const isPerfect = sim => !speedFarm && sim.win_rate >= 0.9999 && sim.stall_rate <= 0.0
					yield* prefetch(notInMemo(starts, 700, R2), 700, R2)
const scored = []
for (const team of starts) scored.push(yield* tuneBans(team, R2, 700))
					scored.sort((a, b) => b.sc - a.sc)
					const climbs = Math.min(scored.length, refineCfg.climbs || 3)
					for (let si = 0; si < climbs; si++) {
						const cur = scored[si]
						if (si > 0 && isPerfect(scored[0].sim)) break
						let [curA] = evalMemo(cur.team, 100, R1)
						let idle = 0
						const nSlots = cur.team.length
						const nFree = nSlots - fixedPrefix
						const maxSteps = (refineCfg.sweeps || 3) * nFree
						for (let step = 0; step < maxSteps && idle < nFree; step++) {
							if (isPerfect(cur.sim)) break
							const slot = fixedPrefix + (step % nFree)
							const list = si === 0 ? wide : shortlist
							const top = []
							const floorSc = curA - (refineCfg.slack || 6)
							const keep = refineCfg.keep || 4
{
const ahead = []
const known = []
for (let i = 0; i < list.length; i++) {
const m = stage2Pool[list[i]]
if (isSamePoolCand(m, cur.team[slot]) || !canAddToTeam(gd, cur.team, m, constraints, slot)) continue
const trial = cur.team.slice()
trial[slot] = m
const hit = memo.get(`100:${R1}:${fullSig(trial)}`)
if (hit) known.push(hit[0])
else ahead.push(trial)
}
yield* prefetch(ahead, 100, R1, floorSc, keep, known)
}
for (let i = 0; i < list.length; i++) {
								const m = stage2Pool[list[i]]
								if (isSamePoolCand(m, cur.team[slot])) continue
								if (!canAddToTeam(gd, cur.team, m, constraints, slot)) continue
								const trial = cur.team.slice()
								trial[slot] = m
								const cut = top.length >= keep ? Math.max(floorSc, top[top.length - 1].sc) : floorSc
								const [sc] = evalMemo(trial, 100, R1, cut)
								if (sc <= cut) continue
								top.push({trial, sc})
								top.sort((a, b) => b.sc - a.sc)
								if (top.length > keep) top.length = keep
							}
							let best = null
let bestSc = cur.sc + 0.4
pruned.clear()
{
const ahead = []
for (const t of top) {
ahead.push(t.trial)
const m = t.trial[slot]
const st = learnedStatusIdx(m)
if (st.length) {
const alt = t.trial.slice()
alt[slot] = m.banMoves.length ? withBans(m, []) : withBans(m, st)
ahead.push(alt)
}
}
yield* prefetch(notInMemo(ahead, 700, R2), 700, R2, bestSc, 1, [bestSc])
}
for (const t of top) {
								const variants = [t.trial]
								const m = t.trial[slot]
								const st = learnedStatusIdx(m)
								if (st.length) {
									const alt = t.trial.slice()
									alt[slot] = m.banMoves.length ? withBans(m, []) : withBans(m, st)
									variants.push(alt)
								}
								for (const trial of variants) {
									const [sc, sim] = evalMemo(trial, 700, R2, bestSc)
									if (sc > bestSc) {
										bestSc = sc
										best = {team: trial, sc, sim}
									}
								}
							}
							if (best) {
								cur.team = best.team
								cur.sc = best.sc
								cur.sim = best.sim
								curA = evalMemo(cur.team, 100, R1)[0]
								idle = 0
							} else idle++
pruned.clear()
emitProgress(70 + ((si + (step + 1) / maxSteps) / climbs) * 12, "精修阵容")
						}
					}
					// 复核：换一组随机数、更多场次，只在差距可信时才换掉原队
					scored.sort((a, b) => b.sc - a.sc)
					const verify = []
					const vs = new Set()
					const addVerify = team => {
						const sig = fullSig(team)
						if (vs.has(sig)) return
						vs.add(sig)
						const [sc, sim] = evalMemo(team, 900, R3)
						verify.push({team, score: sc, sim})
					}
					yield* prefetch(notInMemo(scored.slice(0, 3).map(x => x.team), 900, R3), 900, R3)
for (let i = 0; i < Math.min(scored.length, 3); i++) {
addVerify(scored[i].team)
if (i < 2) addVerify((yield* tuneBans(scored[i].team, Math.max(R2, 200), 750)).team)
						emitProgress(82 + i, "复核候选阵容")
					}
										const keepSig = seedTeamsMapped.length ? teamSignature(seedTeamsMapped[0]) : ""
					for (const v of verify) v.rankScore = v.score + (keepSig && teamSignature(v.team) === keepSig ? 1.0 : 0.0)
					verify.sort((a, b) => b.rankScore - a.rankScore)
					for (const v of verify) refinedTeams.push(v)
				}


emitProgress(80,"复核候选阵容")
// 保底：原搜索流程的结果也进入最终复核，和精修结果用同样的场次比较
const keepClassic=refineActive&&!growth&&params.beamWidth>1&&poolTeams.length>1
const internalTopK=keepClassic?params.topK + 1:!refineActive&&params.beamWidth>1&&poolTeams.length>=2?Math.max(params.topK,2):params.topK
const finalists=[]
const finalSigs=new Set()
for(const rt of refinedTeams){
if(finalists.length>=params.topK)break
if(finalSigs.has(teamSignature(rt.team)))continue
finalSigs.add(teamSignature(rt.team))
finalists.push(rt.team.map(cloneMonSpec))
}
const refinedCount=finalists.length
const classicSigs=keepClassic?new Set():finalSigs
if((keepClassic||!finalists.length)&&params.beamWidth>1&&poolTeams.length>1){const verifyCount=Math.min(poolTeams.length,Math.max(4,internalTopK))
if(verifyCount>1){
const verifyRuns=Math.max(evalRuns*2,80)
yield* prefetch(poolTeams.slice(0,verifyCount).map(p=>p.team),150,verifyRuns)
for(let idx=0;idx<verifyCount;idx++){const[vsc,vsr]=yield*evalTeamStep(poolTeams[idx].team,150,verifyRuns)
poolTeams[idx].score=vsc
poolTeams[idx].sim=vsr
emitProgress(80 + ((idx + 1) / Math.max(1,verifyCount))*6,"复核候选阵容")
}
const verifiedSlice=poolTeams.slice(0,verifyCount).sort((a,b)=>b.score - a.score)
for(let idx=0;idx<verifyCount;idx++)poolTeams[idx]=verifiedSlice[idx]
for(let idx=0;idx<verifyCount;idx++){const sig=teamSignature(poolTeams[idx].team)
if(!classicSigs.has(sig)){
classicSigs.add(sig)
finalists.push(poolTeams[idx].team.map(cloneMonSpec))
if(finalists.length>=internalTopK)break
}
}
}
}
for(let i=0;i<poolTeams.length&&finalists.length<internalTopK;i++){const pt=poolTeams[i]
const sig=teamSignature(pt.team)
if(!finalSigs.has(sig)){finalSigs.add(sig)
finalists.push(pt.team.map(cloneMonSpec))
}
}
if((!refineActive||finalists.length>refinedCount)&&((params.optimizeBans&&anyBoss)||params.optimizeBansAll)){
					emitProgress(86,"优化变化技禁招")
for(let fi=refineActive?refinedCount:0;fi<finalists.length;fi++){const team=finalists[fi]
const origBanMoves=team.map(m=>m.banMoves.slice())
const origBanKeys=team.map(m=>m.banKeys.slice())
let[baseSc,baseSr]=yield*evalTeamStep(team,300)
for(let mi=0;mi<team.length;mi++){const sp=gd.getSpecies(team[mi].id)
if(!sp)continue
let maxLearnLv=1
for(let bi=0;bi<prepared.length;bi++){const pb=prepared[bi]
const lvI=!pb.spec.inZone&&pb.effectiveLevelCap>0?Math.min(team[mi].level,pb.effectiveLevelCap):team[mi].level
if(lvI>maxLearnLv)maxLearnLv=lvI
}
const banCands=[]
const includeDotStatus=params.optimizeBansAll&&!anyBoss
for(let li=sp.learnStatus.length - 1;li>=0;li--){const le=sp.learnStatus[li]
if(le.level>maxLearnLv)continue
const mv=gd.moves[le.moveIdx]
if(anyBoss||includeDotStatus||(mv.statusKind!==StatusKind.BURN&&mv.statusKind!==StatusKind.POISON)){banCands.push(le.moveIdx)
}
}
const pbForMon=prebannedByKey.get(makeMonSigKey(team[mi]))||null
for(let ci=0;ci<banCands.length;ci++){const bidx=banCands[ci]
const bkey=gd.moves[bidx].key
const wasBanned=isMoveBanned(team[mi].banMoves,bidx)
const minWrFloor=speedFarm&&baseSr.win_rate>=SPEED_FARM_MIN_WIN_RATE - 1e-9?SPEED_FARM_MIN_WIN_RATE:baseSr.win_rate
if(wasBanned){const isStage2Preban=Boolean(pbForMon&&pbForMon.includes(bidx))
if(!isStage2Preban)continue
team[mi].banMoves=team[mi].banMoves.filter(x=>x!==bidx)
team[mi].banKeys=team[mi].banKeys.filter(x=>x!==bkey)
const[sc,sr]=yield*evalTeamStep(team,300,0, -1e18,minWrFloor)
if(sc> -1e8&&(sr.win_rate>=baseSr.win_rate + 0.015||(sr.win_rate>=minWrFloor - 1e-9&&sc>=baseSc - 0.1))){baseSc=sc
baseSr=sr
}else{team[mi].banMoves.push(bidx)
team[mi].banKeys.push(bkey)
}
}else{team[mi].banMoves.push(bidx)
team[mi].banKeys.push(bkey)
const[sc,sr]=yield*evalTeamStep(team,300,0, -1e18,minWrFloor)
const minDelta=speedFarm?0.35:0.3
if(sc> -1e8&&(sr.win_rate>=baseSr.win_rate + 0.015||(sr.win_rate>=minWrFloor - 1e-9&&sc>baseSc + minDelta))){baseSc=sc
baseSr=sr
}else{team[mi].banMoves.pop()
team[mi].banKeys.pop()
}
}
}
emitProgress(86 + ((fi + (mi + 1) / Math.max(1,team.length)) / Math.max(1,finalists.length))*6,"优化变化技禁招")
}
const banDeltas=[]
for(let mi=0;mi<team.length;mi++){const origSorted=origBanMoves[mi].slice().sort((a,b)=>a - b)
const curSorted=team[mi].banMoves.slice().sort((a,b)=>a - b)
let sameSet=origSorted.length===curSorted.length
if(sameSet){for(let k=0;k<origSorted.length;k++){if(origSorted[k]!==curSorted[k]){sameSet=false
break
}
}
}
if(sameSet){team[mi].banMoves=origBanMoves[mi].slice()
team[mi].banKeys=origBanKeys[mi].slice()
continue
}
const origSet=new Set(origBanMoves[mi])
const curSet=new Set(team[mi].banMoves)
for(let k=0;k<team[mi].banMoves.length;k++){const bidx=team[mi].banMoves[k]
if(!origSet.has(bidx))banDeltas.push({mi,moveIdx:bidx,moveKey:gd.moves[bidx].key,added:true})
}
for(let k=0;k<origBanMoves[mi].length;k++){const bidx=origBanMoves[mi][k]
if(!curSet.has(bidx))banDeltas.push({mi,moveIdx:bidx,moveKey:gd.moves[bidx].key,added:false})
}
}
if(banDeltas.length){const preTeam=team.map((m,mi)=>{const cp=cloneMonSpec(m)
cp.banMoves=origBanMoves[mi].slice()
cp.banKeys=origBanKeys[mi].slice()
return cp
})
const banVerifyRuns=Math.max(evalRuns*2,160)
const[preSc,preSr]=yield*evalTeamStep(preTeam,350,banVerifyRuns)
const[curSc,curSr]=yield*evalTeamStep(team,350,banVerifyRuns)
const passesBanGate=(candSc,candSr)=>{if(candSr.win_rate>=preSr.win_rate + 0.015 - 1e-9)return true
if(speedFarm&&preSr.win_rate>=SPEED_FARM_MIN_WIN_RATE - 1e-9&&candSr.win_rate>=SPEED_FARM_MIN_WIN_RATE - 1e-9&&preSr.stall_rate<=1e-9&&candSr.stall_rate<=1e-9){const saved=preSr.avg_rounds - candSr.avg_rounds
const relSaved=preSr.avg_rounds>0?saved / preSr.avg_rounds:0
if((saved>=0.35||relSaved>=0.03)&&candSc>preSc + 0.2)return true
}
if(candSr.win_rate>=preSr.win_rate - 1e-9&&candSr.stall_rate<=preSr.stall_rate + 1e-9&&candSc>=preSc + 0.35){return true
}
return false
}
if(!passesBanGate(curSc,curSr)){let bestTrialTeam=null
let bestTrialSc= -1e18
if(banDeltas.length>1){for(let ri=banDeltas.length - 1;ri>=0;ri--){const d=banDeltas[ri]
const trialTeam=team.map(cloneMonSpec)
if(d.added){trialTeam[d.mi].banMoves=trialTeam[d.mi].banMoves.filter(x=>x!==d.moveIdx)
trialTeam[d.mi].banKeys=trialTeam[d.mi].banKeys.filter(x=>x!==d.moveKey)
}else{trialTeam[d.mi].banMoves.push(d.moveIdx)
trialTeam[d.mi].banKeys.push(d.moveKey)
}
const[tSc,tSr]=yield*evalTeamStep(trialTeam,350,banVerifyRuns)
if(passesBanGate(tSc,tSr)&&tSc>bestTrialSc){bestTrialSc=tSc
bestTrialTeam=trialTeam
}
}
}
if(bestTrialTeam){for(let mi=0;mi<team.length;mi++){team[mi].banMoves=bestTrialTeam[mi].banMoves
team[mi].banKeys=bestTrialTeam[mi].banKeys
}
}else{for(let mi=0;mi<team.length;mi++){team[mi].banMoves=origBanMoves[mi].slice()
team[mi].banKeys=origBanKeys[mi].slice()
}
}
}
}
}
}
if(growth){emitProgress(90,"收敛最低养成投入方案")
					const trimRuns = Math.max(evalRuns, refineActive ? 400 : 240)
					const trimOff = refineActive ? 950 : 0
for(let fi=0;fi<finalists.length;fi++){const team=finalists[fi]
						const untrimmed = team.map(cloneMonSpec)
						const [, peakSr] = yield*evalTeamStep(team, trimOff, trimRuns)
if(growth.peak&&peakSr.win_rate<0.3)continue
const passesTrim=candSr=>{if(candSr.win_rate<peakSr.win_rate - 0.005 - 1e-9)return false
if(speedFarm&&peakSr.win_rate>=0.99&&candSr.avg_rounds>peakSr.avg_rounds*1.05 + 0.3)return false
return true
}
if(growth.allowRankUp){const locked=new Uint8Array(team.length)
for(let step=0;step<team.length*5;step++){let bestIdx= -1
let bestMarg= -1.0
for(let i=0;i<team.length;i++){if(locked[i])continue
const origRk=team[i].origRank>=0?team[i].origRank:team[i].rank
if(team[i].rank<=origRk)continue
const marg=calcMonRankStepMarginalUnits(gd,team[i],growth.regionXpMult)
if(marg>bestMarg){bestMarg=marg
bestIdx=i
}
}
if(bestIdx<0)break
const savedRk=team[bestIdx].rank
team[bestIdx].rank=savedRk - 1
const [, candSr] = yield*evalTeamStep(team, trimOff, trimRuns)
if(passesTrim(candSr)){continue
}
team[bestIdx].rank=savedRk
locked[bestIdx]=1
}
}
if(growth.allowLevelUp){for(let i=0;i<team.length;i++){const origRk=team[i].origRank>=0?team[i].origRank:team[i].rank
const origLv=team[i].origLevel>=1?team[i].origLevel:team[i].level
if(team[i].rank>origRk||team[i].level<=origLv)continue
const sp=gd.getSpecies(team[i].id)
const bps=buildLevelBreakpoints(sp,origLv,team[i].level)
let lo=0
let hi=bps.length - 1
let bestLv=team[i].level
const savedLv=team[i].level
while(lo<=hi){const mid=(lo + hi)>>1
team[i].level=bps[mid]
const [, candSr] = yield*evalTeamStep(team, trimOff, trimRuns)
if(passesTrim(candSr)){bestLv=bps[mid]
hi=mid - 1
}else{lo=mid + 1
}
}
team[i].level=bestLv<=savedLv?bestLv:savedLv
}
}
if(refineActive){
const[,fullSr]=yield*evalTeamStep(untrimmed,1300,600)
const[,trimSr]=yield*evalTeamStep(team,1300,600)
if(trimSr.win_rate<fullSr.win_rate - (growth.peak?0.005:0.015))finalists[fi]=untrimmed
}
}
}
if (fixedPrefix === 0 && !(refineActive && anyBoss)) {
										const leadRuns = Math.max(evalRuns, 160)
					const leadOff = refineActive ? 980 : 0
for(let fi=0;fi<finalists.length;fi++){const team=finalists[fi]
if(team.length<2)continue
{
const ahead=[team.slice()]
for(let k=1;k<team.length;k++){
const t=team.slice()
t[0]=team[k]
t[k]=team[0]
ahead.push(t)
}
yield* prefetch(ahead,leadOff,leadRuns)
}
let[baseLeadSc]=yield*evalTeamStep(team, leadOff, leadRuns)
let bestSlot=0
let bestLeadSc=baseLeadSc
for(let k=1;k<team.length;k++){const tmp=team[0]
team[0]=team[k]
team[k]=tmp
const[sc]=yield*evalTeamStep(team, leadOff, leadRuns)
team[k]=team[0]
team[0]=tmp
if(sc>bestLeadSc + 1e-6){bestLeadSc=sc
bestSlot=k
}
}
if(bestSlot>0){const tmp=team[0]
team[0]=team[bestSlot]
team[bestSlot]=tmp
}else if(prepared.length&&prepared[0].enemyInit&&prepared[0].enemyInit.length){const pb0=prepared[0]
const pbLead=prepareBattle(gd,battles[0],team)
const foe0=pbLead.enemyInit[0]
if(foe0&&pbLead.allyInit.length===team.length){let bestXtIdx=0
let bestXt=matchupXt(gd,pbLead.allyInit[0],foe0,pb0.weatherMults)
for(let k=1;k<team.length;k++){const xt=matchupXt(gd,pbLead.allyInit[k],foe0,pb0.weatherMults)
if(xt>bestXt + 1e-6){bestXt=xt
bestXtIdx=k
}
}
if(bestXtIdx>0){const tmp=team[0]
team[0]=team[bestXtIdx]
team[bestXtIdx]=tmp
const[scCheck]=yield*evalTeamStep(team, leadOff, leadRuns)
if(scCheck<baseLeadSc - 1e-6){team[bestXtIdx]=team[0]
team[0]=tmp
}
}
}
}
}
}
const finalRuns=Math.max(evalRuns,params.finalRuns)
emitProgress(92,"高精度胜率复核")
const finalReady=params.captureReplay?null:yield* prefetch(finalists,0,finalRuns, -1e18,0,[],true)
for(let fi=0;fi<finalists.length;fi++){
const team=finalists[fi]
const sim=finalReady?.get(orderedTeamKey(team,0,finalRuns))||((yield{mc:[gd,team,battles,gauntlet,finalRuns,params.seed,{trackMonStats:true,captureReplays:params.captureReplay,basePrepared:prepared
}]})||runMonteCarlo(gd,team,battles,gauntlet,finalRuns,params.seed,{trackMonStats:true,captureReplays:params.captureReplay,basePrepared:prepared
}))
const score=computeTeamObjective(sim,targetTeamSize,multiNonGauntlet,speedFarm)
let avgTaken=0.0
let maxShare=0.0
for(let i=0;i<sim.per_mon.length;i++){avgTaken +=sim.per_mon[i].avg_taken
if(sim.per_mon[i].damage_share>maxShare)maxShare=sim.per_mon[i].damage_share
}
if(sim.per_mon.length)avgTaken /=sim.per_mon.length
const roles=team.map((_,i)=>classifyRole(sim.per_mon[i],avgTaken,maxShare,anyBoss))
out.recommendations.push({rank:1,team,roles,sim,score})
emitProgress(92 + ((fi + 1) / Math.max(1,finalists.length))*4,"高精度胜率复核")
}
out.recommendations.sort((a,b)=>b.score - a.score)
if(out.recommendations.length&&params.topK>0){const maxOut=Math.max(1,params.topK)
if(out.recommendations.length>maxOut){out.recommendations.length=maxOut
}
}
for(let i=0;i<out.recommendations.length;i++){out.recommendations[i].rank=i + 1
}
				out.elapsed_ms = performance.now() - t0
				out.search_runs = searchRuns
				return out
			}

			function parseRecommendConstraints(req,defaultTeamSize=6,defaultBaseOnly=true){const c={teamSize:req.team_size!=null?Math.trunc(Number(req.team_size)):defaultTeamSize,noDuplicateSpecies:true,maxLegends:req.max_legends!=null?Math.trunc(Number(req.max_legends)): -1,maxMegas:req.max_megas!=null?Math.trunc(Number(req.max_megas)):1,respectTeamApart:true,respectSingleForm:true,baseOnly:req.base_only!=null?Boolean(req.base_only):defaultBaseOnly,allowShinyPair:req.allow_shiny_pair!=null?Boolean(req.allow_shiny_pair):false,requiredIds:[],excludedIds:new Set(),excludedUids:new Set(),
exclusiveGroups:[],
maxLent:1
}
const readUidSet=arr=>{if(!Array.isArray(arr))return
for(const x of arr){if(typeof x==="string"&&x)c.excludedUids.add(x)
}
}
readUidSet(req.excluded_uids)
const cv=req.constraints
if(cv&&typeof cv==="object"){if(cv.team_size!=null)c.teamSize=Math.trunc(Number(cv.team_size))
if(cv.no_duplicate_species!=null)c.noDuplicateSpecies=Boolean(cv.no_duplicate_species)
if(cv.max_legends!=null)c.maxLegends=Math.trunc(Number(cv.max_legends))
if(cv.max_megas!=null)c.maxMegas=Math.trunc(Number(cv.max_megas))
if(cv.respect_team_apart!=null)c.respectTeamApart=Boolean(cv.respect_team_apart)
if(cv.respect_single_form!=null)c.respectSingleForm=Boolean(cv.respect_single_form)
if(cv.base_only!=null)c.baseOnly=Boolean(cv.base_only)
if(cv.allow_shiny_pair!=null)c.allowShinyPair=Boolean(cv.allow_shiny_pair)
if(Array.isArray(cv.required_ids))c.requiredIds=cv.required_ids.map(x=>Math.trunc(Number(x)))
if(Array.isArray(cv.excluded_ids))for(const x of cv.excluded_ids)c.excludedIds.add(Math.trunc(Number(x)))
readUidSet(cv.excluded_uids)
if(Array.isArray(cv.exclusive_groups)){for(const g of cv.exclusive_groups){if(Array.isArray(g)&&g.length>=2)c.exclusiveGroups.push(g.map(x=>Math.trunc(Number(x))))
}
}
}
return c
}
function parseSearchParams(req,defaultCaptureReplay=false){const sp={shortlistSize:36,topK:3,evalRuns:120,finalRuns:600,swapRounds:2,twoSwap:true,twoSwapRounds:1,beamWidth:1,prescoreBanAware:true,optimizeBans:false,optimizeBansAll:false,captureReplay:req.capture_replay!=null?Boolean(req.capture_replay):defaultCaptureReplay,speedFarm:false,speedFarmTwoSwap:false,seed:42,					refine: null,
					seedTeams: [],
					growth: parseGrowthOptions(req)
}
const sv=req.search
let hasExplicitSfTwoSwap=false
let explicitSfTwoSwap=false
if(sv&&typeof sv==="object"){					if (sv.refine && typeof sv.refine === "object") sp.refine = sv.refine
					if(Array.isArray(sv.avoid_teams))sp.avoidTeams=sv.avoid_teams.filter(Array.isArray).map(t=>new Set(t.map(Number)))
if (Array.isArray(sv.seed_teams)) sp.seedTeams = sv.seed_teams.filter(Array.isArray).slice(0, 4).map(t => t.map(String))
					if (sv.shortlist_size != null) sp.shortlistSize=Math.max(1,Math.trunc(Number(sv.shortlist_size)))
if(sv.top_k!=null)sp.topK=Math.max(1,Math.trunc(Number(sv.top_k)))
if(sv.eval_runs!=null)sp.evalRuns=Math.max(1,Math.trunc(Number(sv.eval_runs)))
if(sv.final_runs!=null)sp.finalRuns=Math.max(1,Math.trunc(Number(sv.final_runs)))
if(sv.sim_runs!=null)sp.finalRuns=Math.max(1,Math.trunc(Number(sv.sim_runs)))
if(sv.swap_rounds!=null)sp.swapRounds=Math.max(0,Math.trunc(Number(sv.swap_rounds)))
if(sv.two_swap!=null)sp.twoSwap=Boolean(sv.two_swap)
if(sv.two_swap_rounds!=null)sp.twoSwapRounds=Math.max(1,Math.trunc(Number(sv.two_swap_rounds)))
if(sv.beam_width!=null)sp.beamWidth=Math.max(1,Math.trunc(Number(sv.beam_width)))
if(sv.prescore_ban_aware!=null)sp.prescoreBanAware=Boolean(sv.prescore_ban_aware)
if(sv.optimize_bans!=null)sp.optimizeBans=Boolean(sv.optimize_bans)
if(sv.optimize_bans_all!=null)sp.optimizeBansAll=Boolean(sv.optimize_bans_all)
if(sv.capture_replay!=null)sp.captureReplay=Boolean(sv.capture_replay)
if(sv.speed_farm!=null)sp.speedFarm=Boolean(sv.speed_farm)
if(sv.speed_farm_two_swap!=null){hasExplicitSfTwoSwap=true
explicitSfTwoSwap=Boolean(sv.speed_farm_two_swap)
}
if(sv.seed!=null)sp.seed=Math.trunc(Number(sv.seed))
}
if(req.speed_farm!=null)sp.speedFarm=Boolean(req.speed_farm)
const deep=req.search_depth==="deep"||Boolean(sv&&typeof sv==="object"&&sv.search_depth==="deep")
sp.speedFarmTwoSwap=sp.speedFarm&&(hasExplicitSfTwoSwap?explicitSfTwoSwap:deep)
return sp
}
// ===== 按现有资源养成：用背包里的糖果、宝石和钱，找「花得最少、提升最大」的方案 =====
const EXP_CANDY_UNITS=[["exp-candy-big",600000],["exp-candy-xl",150000],["exp-candy-m",9000],["exp-candy-s",600]]
const levelXpBase=(lv,rank)=>(CUM_XP_BASE[lv + 1] - CUM_XP_BASE[lv])*Math.pow(1.5,rank)

function gemKeysOfSpecies(gd,id){
const sp=gd.getSpecies(id)
if(!sp)return[]
const tier=sp.tier===5?4:Math.max(0,Math.min(3,sp.tier||0))
return[...new Set(sp.types.slice(0,sp.numTypes||sp.types.length).filter(t=>t>=0&&t<TYPE_NAMES.length).map(t=>`${TYPE_NAMES[t]}:${tier}`))]
}

// 一颗高级宝石可由 3 颗低一级的合成，最高合到「稀有」
function gemStock(gems,key){
const[type,tierText]=key.split(":")
const tier=Number(tierText)
let have=gems[key]||0
if(tier===1)have +=Math.floor((gems[`${type}:0`]||0) / 3)
if(tier===2)have +=Math.floor(((gems[`${type}:1`]||0) + Math.floor((gems[`${type}:0`]||0) / 3)) / 3)
return have
}

function takeGems(gems,key,count,used){
const own=Math.min(gems[key]||0,count)
if(own>0){
gems[key]-=own
used[key]=(used[key]||0) + own
}
const lack=count - own
if(lack<=0)return true
const[type,tierText]=key.split(":")
const tier=Number(tierText)
if(tier!==1&&tier!==2)return false
return takeGems(gems,`${type}:${tier - 1}`,lack*3,used)
}

// 整队方案的资源账：返回 null 表示现有资源不够
function payGrowthPlan(gd,team,res){
const levels=[]
const gems={...res.gems}
const perMon=[]
let gemShare=0
for(let i=0;i<team.length;i++){
const m=team[i]
const pay={candies:{},rare:0,buy:{},money:0,gems:{}}
perMon.push(pay)
const oLv=m.origLevel>=1?m.origLevel:m.level
const oRk=m.origRank>=0?m.origRank:m.rank
if(m.level===oLv&&m.rank===oRk)continue
if(m.rank<oRk||(m.rank===oRk&&m.level<oLv))return null
const info=res.mons?.[m.sourceUid||String(m.uid||"").replace(/:unequip$/,"")]
let seg=0
const pushLevels=(from,to,rank)=>{
for(let lv=from;lv<to;lv++){
let need=levelXpBase(lv,rank)
if(seg===0&&lv===from&&info?.xp>0)need=Math.max(1,need - info.xp)
levels.push({i,seg,lv,need,rare:false})
}
seg++
}
if(m.rank===oRk)pushLevels(oLv,m.level,oRk)
else{
pushLevels(oLv,100,oRk)
for(let r=oRk + 1;r<=m.rank;r++){
const keys=gemKeysOfSpecies(gd,m.id).sort((a,b)=>gemStock(gems,b) - gemStock(gems,a))
let left=r
for(const key of keys){
const n=Math.min(left,gemStock(gems,key))
if(n>0&&takeGems(gems,key,n,pay.gems))left-=n
if(left<=0)break
}
if(left>0)return null
pushLevels(5,r===m.rank?m.level:100,r)
}
for(const[key,n]of Object.entries(pay.gems))gemShare +=n / Math.max(3,res.gems[key]||0)
}
}
// 神奇糖果一颗升一级，留给最贵的等级
let rareLeft=res.rare||0
let rareEq=0
if(rareLeft>0){
for(const e of levels.slice().sort((a,b)=>b.need - a.need)){
if(rareLeft<=0||e.need<600000)break
e.rare=true
rareLeft--
rareEq +=e.need
perMon[e.i].rare++
}
}
const stock={...res.candies}
let money=res.money||0
let xpEq=0
const bySeg=new Map()
for(const e of levels){
if(e.rare)continue
const k=`${e.i}:${e.seg}`
bySeg.set(k,(bySeg.get(k)||0) + e.need)
}
const shop=(res.shop||[]).slice().sort((a,b)=>b.xp / b.price - a.xp / a.price)
for(const[k,need]of[...bySeg].sort((a,b)=>b[1] - a[1])){
const pay=perMon[Number(k.split(":")[0])]
let left=need
xpEq +=need
for(const[id,val]of EXP_CANDY_UNITS){
const n=Math.min(stock[id]||0,Math.floor(left / val))
if(n>0){
stock[id]-=n
pay.candies[id]=(pay.candies[id]||0) + n
left-=n*val
}
}
if(left>0){
const cover=EXP_CANDY_UNITS.slice().reverse().find(([id,val])=>(stock[id]||0)>0&&val>=left)
if(cover){
stock[cover[0]]--
pay.candies[cover[0]]=(pay.candies[cover[0]]||0) + 1
left=0
}
}
if(left>0){
if(!shop.length)return null
const best=shop[0]
let n=Math.floor(left / best.xp)
if(n>0){
pay.buy[best.id]=(pay.buy[best.id]||0) + n
pay.money +=n*best.price
money-=n*best.price
left-=n*best.xp
}
if(left>0){
const tail=shop.map(s=>({s,n:Math.ceil(left / s.xp)})).sort((a,b)=>a.n*a.s.price - b.n*b.s.price)[0]
pay.buy[tail.s.id]=(pay.buy[tail.s.id]||0) + tail.n
pay.money +=tail.n*tail.s.price
money-=tail.n*tail.s.price
}
if(money<0)return null
}
}
const supply=EXP_CANDY_UNITS.reduce((sum,[id,val])=>sum + (res.candies?.[id]||0)*val,0) + (res.rare||0)*2500000 + (shop.length?((res.money||0) / shop[0].price)*shop[0].xp:0)
const share=(xpEq + rareEq*0.8) / Math.max(20000000,supply)
const touched=perMon.filter((p,i)=>{
const m=team[i]
return(m.origLevel>=1&&m.level>m.origLevel)||(m.origRank>=0&&m.rank>m.origRank)
}).length
return{perMon,share,gemShare,touched}
}

function* planGrowthWithResources(ctx){
const{gd,battles,gauntlet,pool,constraints,sp,baseTeam,baseWin,growthLevelCap,onProgress}=ctx
const res=sp.growth.resources
const speedFarm=Boolean(sp.speedFarm)
const multi=!gauntlet&&battles.length>1
const prepared=battles.map(b=>prepareBattle(gd,b,[]))
const anyBoss=battles.some(b=>b.inZone||b.isBoss)
const anyAura=battles.some(b=>(b.inZone&&b.elite===0)||b.isMegaChapter||b.hasRankAura)
let eliteCap=0
for(const b of battles){
const e=battleAllyEliteCap(b)
if(e>0)eliteCap=eliteCap?Math.min(eliteCap,e):e
}
const size=baseTeam.length
let runsUsed=0
const memo=new Map()
const sigOf=team=>team.map(m=>`${m.uid}#${m.level}/${m.rank}#${(m.banMoves||[]).slice().sort((a,b)=>a - b).join(".")}`).sort().join("|")
const evalCtx=makeEvalContext(battles,gauntlet,sp.seed,size,multi,speedFarm)
const objective=r=>computeTeamObjective(r,size,multi,speedFarm)
const pruned=new Set()
const evalTeam=(team,off,runs,cutoff= -1e18)=>{
const key=`${off}:${runs}:${sigOf(team)}`
let hit=memo.get(key)
if(!hit){
if(cutoff> -1e17&&pruned.has(key))return[-1e9,null]
const r=runEvalJob(gd,evalCtx,prepared,team,off,runs,cutoff,false)
runsUsed +=r.runs
if(r.aborted)return[-1e9,null]
hit=[objective(r),r]
memo.set(key,hit)
}
return hit
}
const prefetch=function*(teams,off,runs,cutoff= -1e18,keep=0,extra=null){
pruned.clear()
const list=[]
const keys=[]
const more=[]
const known=[]
const seen=new Set()
teams.forEach((t,i)=>{
const k=`${off}:${runs}:${sigOf(t)}`
if(seen.has(k))return
seen.add(k)
const hit=memo.get(k)
if(hit){
known.push(hit[0] - (extra?extra[i]:0))
return
}
list.push(t)
keys.push(k)
if(extra)more.push(extra[i])
})
if(list.length<2)return
const got=yield{ctx:evalCtx,teams:list,off,runs,cutoff,keep,known,extra:extra?more:null,stats:false,objective}
if(!got)return
for(let i=0;i<keys.length;i++){
const r=got[i]
if(!r)continue
if(r.aborted)pruned.add(keys[i])
else{
runsUsed +=r.runs
memo.set(keys[i],[objective(r),r])
}
}
}
const payOf=team=>payGrowthPlan(gd,team,res)
// 代价分：花掉的家底比例越大、动的宝可梦越多，要求的提升就越大
const fee=pay=>20*pay.share + 5*pay.gemShare + 0.8*pay.touched
const canGrow=m=>!isLentUid(m.uid)&&res.mons?.[m.sourceUid||String(m.uid||"").replace(/:unequip$/,"")]?.ok===true
const withState=(m,level,rank)=>{
const x=cloneMonSpec(m)
if(!(x.origLevel>=1))x.origLevel=m.level
if(!(x.origRank>=0))x.origRank=m.rank
x.level=level
x.rank=rank
return x
}
const originOf=m=>withState(m,m.origLevel>=1?m.origLevel:m.level,m.origRank>=0?m.origRank:m.rank)
const rankTop=eliteCap>=1&&eliteCap<=4?eliteCap:gd.cfg.rankMax||5
const targetsOf=m=>{
if(!canGrow(m))return[]
const o=originOf(m)
const out=[]
if(sp.growth.allowLevelUp&&o.level<growthLevelCap){
const total=growthLevelCap - o.level
const marks=new Set([growthLevelCap,o.level + Math.ceil(total / 2),o.level + 5,o.level + 2].filter(l=>l>o.level&&l<=growthLevelCap))
for(const l of marks)out.push(withState(o,l,o.rank))
}
if(sp.growth.allowRankUp&&(o.level>=100||(sp.growth.allowLevelUp&&growthLevelCap>=100))&&!(anyAura&&!o.shiny)){
for(let r=o.rank + 1;r<=rankTop;r++)out.push(withState(o,100,r))
}
return out.filter(x=>payOf([x]))
}
const statusBan=m=>{
if(anyBoss||isLentUid(m.uid))return m
const species=gd.getSpecies(m.id)
const x=cloneMonSpec(m)
const idx=[...new Set((species?.learnStatus||[]).filter(le=>le.level<=x.level).map(le=>le.moveIdx))]
x.banMoves=idx
x.banKeys=idx.map(k=>gd.moves[k].key)
return x
}
// 替补里真正值得培养的：按养成后的强度排
const seen=new Set()
const bench=[]
for(const m0 of pool){
if(isCandidateExcluded(m0,constraints))continue
if(gd.isShinyLocked(m0.id))m0.shiny=false
const tg=targetsOf(m0)
if(!tg.length)continue
const uid=String(m0.uid)
if(seen.has(uid))continue
seen.add(uid)
const byLevel=tg.filter(t=>t.rank===originOf(m0).rank).sort((a,b)=>b.level - a.level)[0]
const byRank=tg.filter(t=>t.rank>originOf(m0).rank).sort((a,b)=>b.rank - a.rank)[0]
if(byLevel)bench.push(statusBan(byLevel))
if(byRank)bench.push(statusBan(byRank))
}
let benchTop=[]
if(bench.length){
const cs=computeCandidateScores(gd,prepared,bench,size)
benchTop=bench.map((m,i)=>({m,s:cs[i].analytical_score})).sort((a,b)=>b.s - a.s).slice(0,sp.beamWidth>=3?26:16).map(x=>x.m)
}
const S1=100
const climb=function*(start,from,to){
let cur=start
let pay=payOf(cur)
if(!pay)return null
let[sc,sim]=evalTeam(cur,2100,160)
let val=sc - fee(pay)
const limit=sp.beamWidth>=3?14:9
for(let step=0;step<limit;step++){
const trials=[]
const push=(team,kind)=>{
const p=payOf(team)
if(p)trials.push({team,p,f:fee(p),kind})
}
for(let i=0;i<cur.length;i++){
const m=cur[i]
for(const t of[...targetsOf(m),originOf(m)]){
if(t.level===m.level&&t.rank===m.rank)continue
t.banMoves=m.banMoves.slice()
t.banKeys=m.banKeys.slice()
const team=cur.slice()
team[i]=t
push(team,"grow")
}
for(const b of benchTop){
if(b.uid===m.uid||cur.some((x,k)=>k!==i&&x.uid===b.uid)||!canAddToTeam(gd,cur,b,constraints,i))continue
const team=cur.slice()
team[i]=b
push(team,"swap")
}
}
if(!trials.length)break
const[curFast]=evalTeam(cur,2000,40)
const curFastVal=curFast - fee(pay)
// 只需要前 6 名：不可能进前 6 的提前停算，不影响结果
const floorV=curFastVal - 4
yield* prefetch(trials.map(t=>t.team),2000,40,floorV,6,trials.map(t=>t.f))
const best6=[]
for(const t of trials){
const cut=best6.length>=6?Math.max(floorV,best6[5]):floorV
t.v=evalTeam(t.team,2000,40,cut + t.f)[0] - t.f
if(t.v>cut){
best6.push(t.v)
best6.sort((a,b)=>b - a)
if(best6.length>6)best6.length=6
}
}
pruned.clear()
trials.sort((a,b)=>b.v - a.v)
const finals=trials.slice(0,6).filter(t=>t.v>=floorV)
yield* prefetch(finals.map(t=>t.team),2100,160,val + 0.6,1,finals.map(t=>t.f))
let best=null
for(const t of trials.slice(0,6)){
if(t.v<curFastVal - 4)break
const[s2,r2]=evalTeam(t.team,2100,160,(best?Math.max(best.v2,val + 0.6):val + 0.6) + t.f)
const v2=s2 - t.f
if(v2>val + 0.6&&(!best||v2>best.v2))best={...t,s2,r2,v2}
}
pruned.clear()
onProgress?.(from + ((to - from)*(step + 1)) / limit,"计算最划算的养成")
if(!best)break
cur=best.team
pay=best.p
sc=best.s2
sim=best.r2
val=best.v2
}
return{team:cur,pay,val,sim}
}
const starts=[baseTeam.map(cloneMonSpec)]
if(benchTop.length){
// 另一个起点：每只都按「单独养得起」的上限组出的队，再退回到整队养得起
const bestOf=new Map()
for(const m of bench)if(!bestOf.has(m.uid))bestOf.set(m.uid,m)
const grown=pool.map(m=>{
const g=bestOf.get(m.uid)
return g?withState(m,g.level,g.rank):cloneMonSpec(m)
})
const alt=(yield* recommendTeamsGen(gd,battles,gauntlet,grown,constraints,{...sp,growth:null,refine:null,finalRuns:100,seedTeams:[]},{onProgress:onProgress?i=>onProgress(48 + (Number(i?.pct)||0)*0.16,"养成后 · 组队"):null})).recommendations[0]
// 每只都按单独养得起的上限拉满仍然一场不赢、而且差得很远：整队一起养更不可能，直接结束
if(alt&&baseWin<=0&&alt.sim.win_rate<=0&&alt.sim.avg_enemy_remaining_hp_pct>0.25)return{team:baseTeam,steps:[],startRate:0,runsUsed}
if(alt){
let team=alt.team.map(cloneMonSpec)
for(let guard=0;guard<team.length&&!payOf(team);guard++){
let worst= -1
let worstScore= -1e18
for(let i=0;i<team.length;i++){
const o=originOf(team[i])
if(o.level===team[i].level&&o.rank===team[i].rank)continue
const cost=payGrowthPlan(gd,[team[i]],res)
const drop=team.slice()
drop[i]={...o,banMoves:team[i].banMoves.slice(),banKeys:team[i].banKeys.slice()}
const s=evalTeam(drop,2000,40)[0] + (cost?fee(cost):50)
if(s>worstScore){
worstScore=s
worst=i
}
}
if(worst<0)break
team=team.slice()
team[worst]={...originOf(team[worst]),banMoves:team[worst].banMoves.slice(),banKeys:team[worst].banKeys.slice()}
}
if(payOf(team))starts.push(team)
}
}
let best=null
for(let k=0;k<starts.length;k++){
const r=yield* climb(starts[k],64 + k*15,79 + k*15)
if(!r)continue
r.check=evalTeam(r.team,2300,500)[0] - fee(r.pay)
if(!best||r.check>best.check)best=r
}
if(!best)return null
// 把等级压到刚好够用
let team=best.team
let val=evalTeam(team,2400,400)[0] - fee(payOf(team))
for(let i=0;i<team.length;i++){
const o=originOf(team[i])
if(team[i].rank!==o.rank||team[i].level<=o.level)continue
for(const frac of[0.2,0.4,0.6,0.8]){
const lv=o.level + Math.ceil((team[i].level - o.level)*frac)
if(lv>=team[i].level)continue
const t=team.slice()
t[i]={...withState(team[i],lv,o.rank),banMoves:team[i].banMoves.slice(),banKeys:team[i].banKeys.slice()}
const v=evalTeam(t,2400,400)[0] - fee(payOf(t))
if(v>=val - 0.05){
team=t
val=v
break
}
}
}
// 给出先后顺序：每一步都选当下最划算的
const pay=payOf(team)
const grownIdx=[]
for(let i=0;i<team.length;i++){
const o=originOf(team[i])
if(team[i].level!==o.level||team[i].rank!==o.rank)grownIdx.push(i)
}
const stepTeam=team.map(originOf).map((m,i)=>({...m,banMoves:team[i].banMoves.slice(),banKeys:team[i].banKeys.slice()}))
const startRate=evalTeam(stepTeam,0,600)[1].win_rate
const steps=[]
let state=stepTeam
const left=new Set(grownIdx)
while(left.size){
yield* prefetch([...left].map(i=>{
const t=state.slice()
t[i]=team[i]
return t
}),2500,200)
let pick= -1
let pickV= -1e18
for(const i of left){
const t=state.slice()
t[i]=team[i]
const v=evalTeam(t,2500,200)[0] - fee(payGrowthPlan(gd,[team[i]],res)||{share:1,gemShare:1,touched:1})
if(v>pickV){
pickV=v
pick=i
}
}
state=state.slice()
state[pick]=team[pick]
left.delete(pick)
const o=originOf(team[pick])
steps.push({uid:team[pick].uid,id:team[pick].id,from_level:o.level,to_level:team[pick].level,from_rank:o.rank,to_rank:team[pick].rank,win_rate:evalTeam(state,0,600)[1].win_rate,...pay.perMon[pick]})
}
return{team,steps,startRate,runsUsed}
}

function recommendFromRequest(gd,req,opts=null){
return runGenSync(recommendFromRequestGen(gd,req,opts))
}
function recommendFromRequestAsync(gd,req,opts,evaluateJobs){
return runGenAsync(recommendFromRequestGen(gd,req,opts),evaluateJobs)
}
// 把一支确定的队伍包装成搜索结果（重新跑一遍正式场次的模拟）
function describeTeam(gd,team,battles,gauntlet,sp,sim=null){
const s=sim||runMonteCarlo(gd,team,battles,gauntlet,Math.max(16,sp.evalRuns,sp.finalRuns),sp.seed,{trackMonStats:true})
const maxShare=Math.max(0,...s.per_mon.map(p=>p.damage_share))
const avgTaken=s.per_mon.reduce((sum,p)=>sum + p.avg_taken,0) / Math.max(1,s.per_mon.length)
const boss=battles.some(b=>b.inZone||b.isBoss)
return{rank:1,team,roles:team.map((_,i)=>classifyRole(s.per_mon[i],avgTaken,maxShare,boss)),sim:s,score:computeTeamObjective(s,team.length,!gauntlet&&battles.length>1,Boolean(sp.speedFarm))}
}
// 刚算过「不养成」的结果就直接拿来用；只要有一只对不上（等级、等阶、形态变了）就重算
function baseFromHint(gd,hint,pool,battles,gauntlet,sp){
if(!Array.isArray(hint)||!hint.length)return null
const team=[]
for(const h of hint){
const own=pool.find(m=>m.uid===String(h?.uid||"")&&m.id===Number(h.id)&&m.level===Number(h.level)&&m.rank===Number(h.rank||0))
if(!own)return null
const m=cloneMonSpec(own)
const bans=(Array.isArray(h.ban)?h.ban:[]).map(k=>gd.findMove(k)).filter(i=>i>=0)
m.banMoves=bans
m.banKeys=bans.map(i=>gd.moves[i].key)
team.push(m)
}
const rec=describeTeam(gd,team,battles,gauntlet,sp)
return{elapsed_ms:0,candidates_total:pool.length,shortlist_count:0,recommendations:[rec],candidate_rankings:[],search_runs:rec.sim.runs}
}

function* recommendFromRequestGen(gd,req,opts=null){const battles=[]
if(Array.isArray(req.battles)){for(const b of req.battles)battles.push(parseBattleSpec(gd,b))
}else if(req.battle&&typeof req.battle==="object"){battles.push(parseBattleSpec(gd,req.battle))
}
if(!battles.length)throw new Error("recommend requires non-empty 'battles' or 'battle'")
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):50
const pool=[]
if(Array.isArray(req.candidate_pool)){for(const item of req.candidate_pool)pool.push(parseMonSpec(gd,item,defaultLevel,true))
}
if(!pool.length)throw new Error("recommend requires non-empty 'candidate_pool'")
const c=parseRecommendConstraints(req,6,true)
const sp=parseSearchParams(req,true)
const gauntlet=Boolean(req.gauntlet)
				const growthOn = Boolean(sp.growth && (sp.growth.allowLevelUp || sp.growth.allowRankUp))
				let res
				let growthInfo = null
				if(growthOn&&sp.growth.peak){
const hint=Array.isArray(req.base_hint)?req.base_hint.map(m=>String(m?.uid||"")).filter(Boolean):[]
res=yield* recommendTeamsGen(gd,battles,gauntlet,pool,c,{...sp,seedTeams:hint.length?[hint,...(sp.seedTeams||[])]:sp.seedTeams},opts)
}else if (growthOn && sp.refine && sp.refine.enabled) {
					const onP = typeof opts?.onProgress === "function" ? opts.onProgress : null
					const part = (from, to, tag) => ({
						...(opts || {}),
						onProgress: onP ? info => onP({pct: from + ((to - from) * (Number(info?.pct) || 0)) / 100, label: `${tag}${info?.label || ""}`}) : null
					})
					const base = baseFromHint(gd,req.base_hint,pool,battles,gauntlet,sp)||(yield* recommendTeamsGen(gd, battles, gauntlet, pool, c, {...sp, growth: {...sp.growth, allowLevelUp: false, allowRankUp: false}}, part(0, 48, "现有等级 · ")))
					const baseTop = base.recommendations[0] || null
					// 现在的队已经接近满胜率，养成不可能再带来看得见的提升，不用再算
if(baseTop&&!sp.speedFarm&&baseTop.sim.win_rate>(sp.growth.resources?0.98:0.99) + 1e-9){
growthInfo=sp.growth.resources?{mode:"resources",base_win_rate:baseTop.sim.win_rate,helps:false,as_is_win_rate:null,steps:[]}:{base_win_rate:baseTop.sim.win_rate,helps:false,as_is_win_rate:null}
res=base
}else if(sp.growth.resources&&baseTop){
const capped=battles.every(b=>!b.inZone&&b.levelCap>0)?Math.max(...battles.map(b=>b.levelCap)):100
const lvCap=sp.growth.levelCap>0?Math.min(100,sp.growth.levelCap):Math.min(100,capped)
const plan=yield* planGrowthWithResources({gd,battles,gauntlet,pool:pool.map(cloneMonSpec),constraints:{...c,maxLegends:c.maxLegends<0&&battles.some(b=>(b.inZone||b.kind===BattleKind.GYM)&&b.elite>0)?gd.cfg.eliteLegends:c.maxLegends},sp,baseTeam:baseTop.team,baseWin:baseTop.sim.win_rate,growthLevelCap:lvCap,onProgress:onP?(pct,label)=>onP({pct,label}):null})
const sim=plan&&plan.steps.length?((yield{mc:[gd,plan.team,battles,gauntlet,sp.finalRuns,sp.seed,{trackMonStats:true}]})||runMonteCarlo(gd,plan.team,battles,gauntlet,sp.finalRuns,sp.seed,{trackMonStats:true})):null
const quicker=sim&&sp.speedFarm&&sim.win_rate>=SPEED_FARM_MIN_WIN_RATE - 1e-9&&sim.avg_rounds<baseTop.sim.avg_rounds - 0.3
const helps=Boolean(sim&&(sim.win_rate>=baseTop.sim.win_rate + 0.02||quicker))
growthInfo={mode:"resources",base_win_rate:baseTop.sim.win_rate,helps,as_is_win_rate:helps?plan.startRate:null,steps:helps?plan.steps:[]}
res=base
if(helps){
const maxShare=Math.max(0,...sim.per_mon.map(p=>p.damage_share))
const avgTaken=sim.per_mon.reduce((s,p)=>s + p.avg_taken,0) / Math.max(1,sim.per_mon.length)
const bossStage=battles.some(b=>b.inZone||b.isBoss)
res={...base,search_runs:base.search_runs + plan.runsUsed,recommendations:[{...baseTop,team:plan.team,roles:plan.team.map((_,i)=>classifyRole(sim.per_mon[i],avgTaken,maxShare,bossStage)),sim,score:computeTeamObjective(sim,plan.team.length,!gauntlet&&battles.length>1,Boolean(sp.speedFarm))}]}
}
}else{
const seeds = baseTop ? [baseTop.team.map(m => m.uid), ...(sp.seedTeams || [])] : sp.seedTeams
					res = yield* recommendTeamsGen(gd, battles, gauntlet, pool, c, {...sp, seedTeams: seeds}, part(48, 99, "养成后 · "))
					res.search_runs += base.search_runs
					res.elapsed_ms += base.elapsed_ms
					const top = res.recommendations[0] || null
					if (baseTop) {
						const speedGain = sp.speedFarm && top && top.sim.win_rate >= SPEED_FARM_MIN_WIN_RATE - 1e-9 && top.sim.avg_rounds < baseTop.sim.avg_rounds - 0.3
						const better = top && (top.sim.win_rate >= baseTop.sim.win_rate + 0.01 || speedGain)
						if (!better) res = {...res, recommendations: base.recommendations}
						growthInfo = {base_win_rate: baseTop.sim.win_rate, helps: Boolean(better), as_is_win_rate: null}
						if (better) {
							const asIs = top.team.map(m => {
								const x = {...m}
								if (x.origLevel >= 1) x.level = Math.min(x.level, x.origLevel)
								if (x.origRank >= 0) x.rank = Math.min(x.rank, x.origRank)
								return x
							})
							growthInfo.as_is_win_rate = ((yield{mc:[gd, asIs, battles, gauntlet, 400, sp.seed, {trackMonStats: false}]})||runMonteCarlo(gd, asIs, battles, gauntlet, 400, sp.seed, {trackMonStats: false})).win_rate
}
}
}
				} else {
					res = yield* recommendTeamsGen(gd, battles, gauntlet, pool, c, sp, opts)
				}
				return {
					mode: "recommend",
					...(growthInfo ? {growth_info: growthInfo} : {}),elapsed_ms:res.elapsed_ms,					candidates_total: res.candidates_total,
					search_runs: res.search_runs,
					shortlist_count: res.shortlist_count,
					recommendations: res.recommendations.map(rt=>({rank:rt.rank,win_rate:rt.sim.win_rate,avg_rounds:rt.sim.avg_rounds,avg_survivors:rt.sim.avg_survivors,avg_remaining_hp_pct:rt.sim.avg_remaining_hp_pct,avg_enemy_remaining_hp_pct:rt.sim.avg_enemy_remaining_hp_pct,stall_rate:rt.sim.stall_rate,aura:rt.sim.aura,score:rt.score,team:rt.team.map((m,i)=>({...monSpecToJson(m),role:rt.roles[i],avg_damage:rt.sim.per_mon[i].avg_damage,damage_share:rt.sim.per_mon[i].damage_share,avg_dot_damage:rt.sim.per_mon[i].avg_dot_damage,avg_taken:rt.sim.per_mon[i].avg_taken,ko_rate:rt.sim.per_mon[i].ko_rate,primary_move:rt.sim.per_mon[i].primary_move,status_move:rt.sim.per_mon[i].status_move,status_inflictions:rt.sim.per_mon[i].status_inflictions
})),per_battle:rt.sim.per_battle,sim:formatSimResult(rt.sim,rt.team)
})),candidate_rankings:res.candidate_rankings
}
}
return{monSpecToJson,formatSimResult,isCandidateExcluded,canAddToTeam,analyticalRa,analyticalBossStatus,SPEED_FARM_MIN_WIN_RATE,SPEED_FARM_BASE_BONUS,SPEED_FARM_ROUND_CAP,SPEED_FARM_ROUND_WEIGHT,computeTeamObjective,classifyRole,computeCandidateScores,makeCandidateDedupKey,isSamePoolCand,recommendTeams,parseRecommendConstraints,parseSearchParams,recommendFromRequest,recommendFromRequestAsync,runEvalJob,runEvalJobCo,prepareEvalContext}
})()
__mods["side_modes"]=(()=>{const{Rng,jsRound,jsFnv1a}=__mods.rng
const{MAX_BATTLE_MONS,StatusKind,parseMonSpec,parseBattleSpec,parseGrowthOptions}=__mods.data_loader
const{monSpecToJson,calcStats,calcMaxHp,calcRankAura,calcRaidAura,applyRaidAuraToBattle,battleAllyEliteCap,fightLevel,bestMoveAgainstX,pickMoveYnSingle,pickStatusHs,matchupXt,buildEnemyCacheForPreparedBattle,bindTeamToPreparedBattle,prepareBattle,clonePreparedBattleShallow,cloneRuntime,initAllyRuntimesFromPrepared,initAllyRuntimes,runBattleInplace,traceSingleRun,runMonteCarlo,simulateFromRequest,calcTeamGrowthUnits,calcMonRankStepMarginalUnits,projectMonGrowthInplace,buildLevelBreakpoints}=__mods.battle_sim
const{isCandidateExcluded,canAddToTeam,analyticalRa,SPEED_FARM_MIN_WIN_RATE,computeTeamObjective,computeCandidateScores,makeCandidateDedupKey,isSamePoolCand,parseRecommendConstraints,recommendFromRequest}=__mods.teambuilder
const COSMETIC_DUP_PAIRS=[[17201,172],[42101,421],[42201,422],[42301,423],[52101,521],[55001,550],[58501,585],[58502,585],[58503,585],[58601,586],[58602,586],[58603,586],[59201,592],[59301,593],[66801,668],[67801,678],...Array.from({length:19},(_,i)=>[66601 + i,666]),...Array.from({length:4},(_,i)=>[66901 + i,669]),...Array.from({length:4},(_,i)=>[67001 + i,670]),...Array.from({length:4},(_,i)=>[67101 + i,671]),...Array.from({length:9},(_,i)=>[67601 + i,676])]
const COSMETIC_BASE_OF=new Map(COSMETIC_DUP_PAIRS)
class ParkMillerRng{constructor(seed){const m=(Number(seed)>>>0)%2147483647
this.state=m===0?1:m
}
next(){this.state=(this.state*16807)%2147483647
return this.state / 2147483647.0
}
nextInt(n){if(n<=1)return 0
const idx=Math.floor(this.next()*n)
return Math.min(n - 1,Math.max(0,idx))
}
}
function pmShuffle(src,rng){const out=src.slice()
for(let i=out.length - 1;i>0;i--){const j=rng.nextInt(i + 1)
const tmp=out[i]
out[i]=out[j]
out[j]=tmp
}
return out
}
function makeBlankMonSpec(id=0,level=100){return{id,level,shiny:false,shinyBonus: -1.0,rank:0,statMult:1.0,taste:{active:false,hatedStat: -1,up:[0,0,0,0,0]},banMoves:[],banKeys:[],forms:[],hpOverride: -1,statusOverride:StatusKind.NONE,sleepOverride:0,bitOverride:0,stCapOverride:0,confusedOverride:0,eliteOverride:0,isBot:false,uid:"",sourceUid:"",candIdx: -1,unequipMega:false,origLevel: -1,origRank: -1,origBanLen: -1
}
}
function pruneUnlearnedBansForTeam(gd,team){for(let mi=0;mi<team.length;mi++){const m=team[mi]
if(!m.banMoves||!m.banMoves.length)continue
const sp=resolveSpecies(gd,m.id)
if(!sp)continue
const lvCap=Math.min(100,m.level)
const learned=new Set()
for(let i=0;i<sp.learnAll.length;i++){if(sp.learnAll[i].level<=lvCap)learned.add(sp.learnAll[i].moveIdx)
}
const keptM=[]
const keptK=[]
for(let j=0;j<m.banMoves.length;j++){const bidx=m.banMoves[j]
if(learned.has(bidx)){keptM.push(bidx)
if(j<m.banKeys.length)keptK.push(m.banKeys[j])
}
}
m.banMoves=keptM
m.banKeys=keptK
}
}
function cloneMonSpec(m){return{...m,taste:m.taste?{active:m.taste.active,hatedStat:m.taste.hatedStat,up:m.taste.up.slice()}:{active:false,hatedStat: -1,up:[0,0,0,0,0]},banMoves:m.banMoves?m.banMoves.slice():[],banKeys:m.banKeys?m.banKeys.slice():[],forms:m.forms?m.forms.slice():[]
}
}
function cloneBattleSpecForMutation(src){return{...src,enemies:src.enemies.map(e=>cloneMonSpec(e))
}
}
function resolveSpecies(gd,id){if(typeof gd.getSpecies==="function")return gd.getSpecies(id)
return gd.pokemonById?.get(id)||gd.speciesById?.get(id)||null
}
function statusInfToJson(arr){return{burn:arr[StatusKind.BURN]||0,poison:arr[StatusKind.POISON]||0,sleep:arr[StatusKind.SLEEP]||0,freeze:arr[StatusKind.FREEZE]||0,paralysis:arr[StatusKind.PARALYSIS]||0,confusion:arr[StatusKind.CONFUSION]||0
}
}
function speciesBst(sp){const st=sp.stats
return st.hp + st.atk + st.def + st.spa + st.spd + st.spe
}
function isFinalNonLegendInDex(gd,sp,minDex,maxDex,excludeUnique=false){if(!sp||sp.id<minDex||sp.id>maxDex)return false
if(sp.legendary||sp.mythical||sp.baby||(excludeUnique&&sp.unique))return false
const evos=gd.evoTargets?gd.evoTargets.get(sp.id):null
if(evos&&evos.length){for(let i=0;i<evos.length;i++){if(evos[i]<=maxDex)return false
}
}
return true
}
function calcSixStatTotal(gd,m,allyShinyBonus= -1.0){const sp=resolveSpecies(gd,m.id)
if(!sp)return 0
const st=calcStats(gd,sp,m,Math.min(100,m.level),true,0,allyShinyBonus)
return st.hp + st.atk + st.def + st.spa + st.spd + st.spe
}
function calcCombatStatScore(gd,m,allyShinyBonus= -1.0){const sp=resolveSpecies(gd,m.id)
if(!sp)return 0
const st=calcStats(gd,sp,m,Math.min(100,m.level),true,0,allyShinyBonus)
return 1.35*Math.max(st.atk,st.spa) + 1.05*st.spe + 0.85*(st.hp + st.def + st.spd)
}
function makeSideProgressEmitter(opts){const onProgress=typeof opts?.onProgress==="function"?opts.onProgress:null
let lastPct=0
return(pct,label)=>{if(!onProgress)return
const clamped=Math.max(lastPct,Math.min(99,Math.round(pct)))
lastPct=clamped
try{onProgress({pct:clamped,label})
}catch{}
}
}
function countCandyRareNodes(startFloor,endFloor){const lo=Math.max(10,Math.trunc(startFloor))
const hi=Math.trunc(endFloor)
if(hi<lo)return 0
let cnt=0
for(let f=lo;f<=hi;f++){if(f<=30?(f - 10)%10===0:(f - 30)%20===0)cnt++
}
return cnt
}
function isDeepSearch(req){if(!req||typeof req!=="object")return false
if(req.search_depth==="deep")return true
const sv=req.search
if(sv&&typeof sv==="object"){if(sv.search_depth==="deep")return true
if(sv.beam_width!=null&&Math.trunc(Number(sv.beam_width))>=4)return true
}
return false
}
function dedupSideModePool(gd,req,c,allyShinyBonus,defaultLevel,growth=null){const clean=[]
const seen=new Map()
if(!Array.isArray(req.candidate_pool))return clean
const useGrowth=Boolean(growth&&(growth.allowLevelUp||growth.allowRankUp))
for(const item of req.candidate_pool){const m=parseMonSpec(gd,item,defaultLevel,true)
const sp=resolveSpecies(gd,m.id)
if(!sp)continue
if(isCandidateExcluded(m,c))continue
if(c.maxLegends===0&&sp.isLegendOrMythical())continue
if(c.maxMegas===0&&sp.isMega)continue
if(c.baseOnly){m.shiny=false
m.rank=0
m.statMult=1.0
m.taste={active:false,hatedStat: -1,up:[0,0,0,0,0]}
}else if(useGrowth){projectMonGrowthInplace(gd,m,growth,100,0,false)
}
const dk=makeCandidateDedupKey(m,c.baseOnly)
const pos=seen.get(dk)
if(pos===undefined){seen.set(dk,clean.length)
clean.push(m)
}else if(calcCombatStatScore(gd,m,allyShinyBonus)>calcCombatStatScore(gd,clean[pos],allyShinyBonus)){clean[pos]=m
}
}
return clean
}
function trimSideModeGrowth(gd,team,growth,evalFn,passesFn){if(!growth||(!growth.allowLevelUp&&!growth.allowRankUp))return
const peak=evalFn(team)
if(growth.allowRankUp){const locked=new Uint8Array(team.length)
for(let step=0;step<team.length*5;step++){let bestIdx= -1
let bestMarg= -1.0
for(let i=0;i<team.length;i++){if(locked[i])continue
const origRk=team[i].origRank>=0?team[i].origRank:team[i].rank
if(team[i].rank<=origRk)continue
const marg=calcMonRankStepMarginalUnits(gd,team[i],growth.regionXpMult)
if(marg>bestMarg){bestMarg=marg
bestIdx=i
}
}
if(bestIdx<0)break
const savedRk=team[bestIdx].rank
const stepUnits=bestMarg
team[bestIdx].rank=savedRk - 1
const cand=evalFn(team)
if(passesFn(cand,peak,stepUnits)){continue
}
team[bestIdx].rank=savedRk
locked[bestIdx]=1
}
}
if(growth.allowLevelUp){for(let i=0;i<team.length;i++){const origRk=team[i].origRank>=0?team[i].origRank:team[i].rank
const origLv=team[i].origLevel>=1?team[i].origLevel:team[i].level
if(team[i].rank>origRk||team[i].level<=origLv)continue
const sp=resolveSpecies(gd,team[i].id)
const bps=buildLevelBreakpoints(sp,origLv,team[i].level)
let lo=0
let hi=bps.length - 1
let bestLv=team[i].level
const savedLv=team[i].level
while(lo<=hi){const mid=(lo + hi)>>1
team[i].level=bps[mid]
const cand=evalFn(team)
if(passesFn(cand,peak,0.0)){bestLv=bps[mid]
hi=mid - 1
}else{lo=mid + 1
}
}
team[i].level=bestLv<=savedLv?bestLv:savedLv
}
}
}
function optimizeTeamBansInplace(gd,team,battles,gauntlet,evalRuns,seed,skipSlots=null,speedFarm=false){if(!team.length||!battles.length)return
const multiNonG=!gauntlet&&battles.length>1
const tsize=team.length
const basePrep=battles.map(b=>prepareBattle(gd,b))
let baseSr=runMonteCarlo(gd,team,battles,gauntlet,evalRuns,seed,{trackMonStats:false,captureReplays:false,basePrepared:basePrep
})
let baseSc=computeTeamObjective(baseSr,tsize,multiNonG,speedFarm)
for(let mi=0;mi<team.length;mi++){if(skipSlots&&skipSlots.has(mi))continue
const sp=resolveSpecies(gd,team[mi].id)
if(!sp)continue
let maxLearnLv=1
for(let bi=0;bi<basePrep.length;bi++){const pb=basePrep[bi]
const lvI=!pb.spec.inZone&&pb.effectiveLevelCap>0?Math.min(team[mi].level,pb.effectiveLevelCap):team[mi].level
if(lvI>maxLearnLv)maxLearnLv=lvI
}
const banCands=[]
for(let i=sp.learnStatus.length - 1;i>=0;i--){if(sp.learnStatus[i].level<=maxLearnLv){banCands.push(sp.learnStatus[i].moveIdx)
}
}
for(let i=0;i<banCands.length;i++){const bidx=banCands[i]
if(team[mi].banMoves.includes(bidx))continue
team[mi].banMoves.push(bidx)
team[mi].banKeys.push(gd.moves[bidx].key)
const minWrFloor=speedFarm&&baseSr.win_rate>=SPEED_FARM_MIN_WIN_RATE - 1e-9?SPEED_FARM_MIN_WIN_RATE:baseSr.win_rate
const sr=runMonteCarlo(gd,team,battles,gauntlet,evalRuns,seed,{trackMonStats:false,captureReplays:false,earlyStop:{minWinRate:minWrFloor,speedFarm},basePrepared:basePrep
})
const aborted=sr.aborted
const sc=aborted? -1e9:computeTeamObjective(sr,tsize,multiNonG,speedFarm)
if(!aborted&&(sr.win_rate>=baseSr.win_rate + 0.015||(sr.win_rate>=minWrFloor - 1e-9&&sc>baseSc + 0.35))){baseSr=sr
baseSc=sc
}else{team[mi].banMoves.pop()
team[mi].banKeys.pop()
}
}
}
}
function readFinalRuns(req,defaultVal){if(req.final_runs!=null)return Math.max(1,Math.trunc(Number(req.final_runs)))
if(req.search&&typeof req.search==="object"&&req.search.final_runs!=null){return Math.max(1,Math.trunc(Number(req.search.final_runs)))
}
return defaultVal
}
function readFinalRunsExact(req,defaultVal){let val=defaultVal
if(req.final_runs!=null){val=Math.trunc(Number(req.final_runs))
}else if(req.search&&typeof req.search==="object"){if(req.search.final_runs!=null)val=Math.trunc(Number(req.search.final_runs))
if(req.search.sim_runs!=null)val=Math.trunc(Number(req.search.sim_runs))
}
return Math.max(1,val)
}
function buildRaidBotPool(gd,botDexMax=721){const ids=[]
for(let i=0;i<gd.allSpeciesIds.length;i++){const id=gd.allSpeciesIds[i]
const sp=resolveSpecies(gd,id)
if(sp&&isFinalNonLegendInDex(gd,sp,1,botDexMax)){ids.push(id)
}
}
ids.sort((a,b)=>a - b)
return ids
}
function simulateRaidSpecs(gd,mine,baseBattle,params){const fixedAllies=Array.isArray(params.fixedAllies)?params.fixedAllies.slice(0,4):[]
const raidAura=calcRaidAura(gd,mine,4)
const battle=applyRaidAuraToBattle(baseBattle,raidAura)
const botDexMax=params.botDexMax??721
const runs=Math.max(1,Math.trunc(params.runs??400))
const seedNum=Math.trunc(params.seed??42)||0
const seedU64=BigInt.asUintN(64,BigInt(seedNum))
const captureReplay=params.captureReplay!=null?Boolean(params.captureReplay):true
let botPool=buildRaidBotPool(gd,botDexMax)
if(botPool.length<4)botPool=buildRaidBotPool(gd,151)
let totalWins=0.0
let totalRounds=0.0
let totalSurv=0.0
let totalHp=0.0
let totalEhp=0.0
let totalStalls=0.0
const mDmg=new Float64Array(6)
const mDot=new Float64Array(6)
const mTaken=new Float64Array(6)
const mKo=new Float64Array(6)
const mSt=Array.from({length:6},()=>new Float64Array(7))
let winR= -1
let lossR= -1
let winTeam=null
let lossTeam=null
const basePb=prepareBattle(gd,battle)
const allies=[]
const fillRunTeam=botRng=>{const rt=mine.slice()
for(let fi=0;fi<fixedAllies.length&&rt.length<6;fi++){rt.push(fixedAllies[fi])
}
while(rt.length<6){const pid=botPool[botRng.nextIndex(botPool.length)]
if((rt.length===3&&rt[2].id===pid)||(rt.length===5&&rt[4].id===pid))continue
const bm=makeBlankMonSpec(pid,97 + botRng.nextIndex(4))
bm.statMult=1.0
bm.isBot=true
rt.push(bm)
}
return rt
}
for(let r=0;r<runs;r++){const botRng=new Rng(seedU64^0x9e3779b97f4a7c15n,BigInt(r))
const runTeam=fillRunTeam(botRng)
const neededAura=(battle.inZone&&battle.elite===0)||battle.isMegaChapter?calcRankAura(gd,runTeam):1.0
let pb
if(neededAura===basePb.aura){pb=clonePreparedBattleShallow(basePb)
bindTeamToPreparedBattle(gd,pb,runTeam)
}else{pb=prepareBattle(gd,battle,runTeam)
}
const fightRng=new Rng(seedNum,r)
if(pb.hasTeamCache){initAllyRuntimesFromPrepared(pb,allies)
}else{initAllyRuntimes(gd,runTeam,pb.effectiveLevelCap,pb.spec.inZone,allies,false,battleAllyEliteCap(pb.spec),pb.spec.allyShinyBonus)
}
const bo=runBattleInplace(gd,pb,allies,fightRng,true,null)
if(bo.won){totalWins +=1.0
if(winR<0){winR=r
winTeam=runTeam
}
}else if(lossR<0){lossR=r
lossTeam=runTeam
}
totalRounds +=bo.rounds
totalSurv +=bo.survivors
totalHp +=bo.remainingHpPct
totalEhp +=bo.enemyRemainingHpPct
if(bo.stalled)totalStalls +=1.0
for(let mi=0;mi<runTeam.length&&mi<bo.monStats.length;mi++){const ms=bo.monStats[mi]
mDmg[mi] +=ms.damageDealt
mDot[mi] +=ms.dotDamage
mTaken[mi] +=ms.damageTaken
if(ms.ko)mKo[mi] +=1.0
for(let s=1;s<=6;s++)mSt[mi][s] +=ms.statusInflicted[s]
}
}
const druns=runs
let sumAllDmg=0.0
for(let i=0;i<6;i++)sumAllDmg +=mDmg[i]
const refPb=prepareBattle(gd,battle,mine)
let refFoe=null
if(refPb.spec.enemies.length){const esp=refPb.spec.enemies[0]
const sp=resolveSpecies(gd,esp.id)
if(sp){refFoe={spec:esp,sp,isFoe:true,flv:esp.level,status:StatusKind.NONE,confused:0,lockCd:0,rageMax:0,stats:calcStats(gd,sp,esp,esp.level,false)
}
}
}
const pms=[]
for(let mi=0;mi<mine.length;mi++){const mm=mine[mi]
const mo={slot:mi,id:mm.id,level:mm.level,shiny:mm.shiny,rank:mm.rank,taste:monSpecToJson(mm).taste,...(mm.sourceUid?{source_uid:mm.sourceUid}:{}),...(mm.unequipMega?{unequip_mega:true}:{}),ban:mm.banKeys.slice(),avg_damage:mDmg[mi] / druns,damage_share:sumAllDmg>0.0?mDmg[mi] / sumAllDmg:0.0,avg_dot_damage:mDot[mi] / druns,avg_taken:mTaken[mi] / druns,ko_rate:mKo[mi] / druns,status_inflictions:statusInfToJson(mSt[mi])
}
if(refFoe){const sp=resolveSpecies(gd,mm.id)
if(sp){const allyCap=battleAllyEliteCap(refPb.spec)
const flv=fightLevel(mm,refPb.effectiveLevelCap,false)
const aRt={spec:mm,sp,isFoe:false,inZoneFlag:refPb.spec.inZone,flv,status:StatusKind.NONE,allyEliteCap:allyCap,shinyBonusOverride:refPb.spec.allyShinyBonus,stats:calcStats(gd,sp,mm,flv,true,allyCap,refPb.spec.allyShinyBonus)
}
const ymv=pickMoveYnSingle(gd,aRt,refFoe,refPb.weatherMults,true)
mo.primary_move=ymv.moveIdx>=0?gd.moves[ymv.moveIdx].key:""
const smv=pickStatusHs(gd,aRt,refFoe)
mo.status_move=smv.found&&smv.moveIdx>=0?gd.moves[smv.moveIdx].key:null
}
}
pms.push(mo)
}
let botDmg=0.0
let botDot=0.0
let botTaken=0.0
let botKo=0.0
for(let bi=mine.length;bi<6;bi++){botDmg +=mDmg[bi]
botDot +=mDot[bi]
botTaken +=mTaken[bi]
botKo +=mKo[bi]
}
pms.push({slot:2,id:0,is_bot_summary:true,level:99,avg_damage:botDmg / druns,damage_share:sumAllDmg>0.0?botDmg / sumAllDmg:0.0,avg_dot_damage:botDot / druns,avg_taken:botTaken / druns,ko_rate:botKo / (druns*Math.max(1,6 - mine.length))
})
const out={mode:"simulate_raid",ally_mode:"random_bots",runs,seed:seedNum,win_rate:totalWins / druns,avg_rounds:totalRounds / druns,avg_survivors:totalSurv / druns,avg_remaining_hp_pct:totalHp / druns,avg_enemy_remaining_hp_pct:totalEhp / druns,stall_rate:totalStalls / druns,aura:raidAura,per_mon_stats:pms,...(params.includeFixedAllyStats&&fixedAllies.length>0
?{fixed_ally_stats:fixedAllies.map((fa,fi)=>{const slotIdx=mine.length + fi
return{slot:slotIdx,id:fa.id,...(fa.uid?{uid:fa.uid}:{}),...(fa.sourceUid?{source_uid:fa.sourceUid}:{}),avg_damage:mDmg[slotIdx] / druns,damage_share:sumAllDmg>0.0?mDmg[slotIdx] / sumAllDmg:0.0,avg_dot_damage:mDot[slotIdx] / druns,avg_taken:mTaken[slotIdx] / druns,ko_rate:mKo[slotIdx] / druns
}
})
}
:{})
}
if(captureReplay&&winR>=0){const wpb=prepareBattle(gd,battle,winTeam)
out.win_replay_run=winR
out.win_replay=traceSingleRun(gd,winTeam,[wpb],false,seedNum,winR)
}else{out.win_replay=null
}
if(captureReplay&&lossR>=0){const lpb=prepareBattle(gd,battle,lossTeam)
out.loss_replay_run=lossR
out.loss_replay=traceSingleRun(gd,lossTeam,[lpb],false,seedNum,lossR)
}else{out.loss_replay=null
}
return out
}
function simulateRaidFromRequest(gd,req){const mine=[]
if(Array.isArray(req.mine)){if(req.mine.length>MAX_BATTLE_MONS){throw new Error("Team size exceeds maximum battle limit (16)")
}
for(const item of req.mine){const ms=parseMonSpec(gd,item,100,true)
if(resolveSpecies(gd,ms.id))mine.push(ms)
}
}
if(!mine.length)throw new Error("simulate_raid requires non-empty 'mine'")
if(mine.length>2)mine.length=2
const fixedAllies=[]
if(Array.isArray(req.fixed_allies)){for(const item of req.fixed_allies){if(fixedAllies.length>=4)break
const fs=parseMonSpec(gd,item,100,false)
if(resolveSpecies(gd,fs.id)){fs.isBot=true
fixedAllies.push(fs)
}
}
}
const battle=parseBattleSpec(gd,req.battle)
return simulateRaidSpecs(gd,mine,battle,{botDexMax:req.bot_dex_max!=null?Math.trunc(Number(req.bot_dex_max)):721,runs:Math.max(1,Math.trunc(Number(req.runs??400))),seed:Math.trunc(Number(req.seed??42))||0,captureReplay:req.capture_replay!=null?Boolean(req.capture_replay):true,fixedAllies
})
}
function recommendRaidFromRequest(gd,req,opts=null){const emitProgress=makeSideProgressEmitter(opts)
emitProgress(15,"筛选团体战候选池")
const battle=parseBattleSpec(gd,req.battle)
let allyShinyBonus=battle.allyShinyBonus
if(req.ally_shiny_bonus!=null){allyShinyBonus=Number(req.ally_shiny_bonus)
}
if(allyShinyBonus>=0.0){battle.allyShinyBonus=allyShinyBonus
}
const botDexMax=req.bot_dex_max!=null?Math.trunc(Number(req.bot_dex_max)):721
const fixedAllies=[]
let fixedLegends=0
let fixedMegas=0
if(Array.isArray(req.fixed_allies)){for(const item of req.fixed_allies){if(fixedAllies.length>=4)break
const fs=parseMonSpec(gd,item,100,false)
const fsp=resolveSpecies(gd,fs.id)
if(fsp){fs.isBot=true
if(fsp.isLegendOrMythical())fixedLegends++
if(fsp.isMega)fixedMegas++
fixedAllies.push(fs)
}
}
}
const c=parseRecommendConstraints(req,2,false)
c.maxLent= -1
if(req.allow_shiny_pair==null&&!(req.constraints&&typeof req.constraints==="object"&&req.constraints.allow_shiny_pair!=null)){c.allowShinyPair=true
}
if(c.maxLegends<0&&!String(battle.id||"").startsWith("raid_fete15_")){c.maxLegends=Math.max(0,(gd.cfg.raidLegends??1) - fixedLegends)
}else if(c.maxLegends>=0&&fixedLegends>0){c.maxLegends=Math.max(0,c.maxLegends - fixedLegends)
}
if(c.maxMegas>=0&&fixedMegas>0){c.maxMegas=Math.max(0,c.maxMegas - fixedMegas)
}
for(const fa of fixedAllies){c.excludedIds.add(fa.id)
const fsp=resolveSpecies(gd,fa.id)
if(fsp&&fsp.singleGroup>0){for(const sid of gd.allSpeciesIds){const osp=resolveSpecies(gd,sid)
if(osp&&osp.singleGroup===fsp.singleGroup)c.excludedIds.add(sid)
}
}
}
c.teamSize=Math.min(2,Math.max(1,c.teamSize))
const seedNum=Math.trunc(Number(req.seed??42))||0
const seedU64=BigInt.asUintN(64,BigInt(seedNum))
const finalRuns=readFinalRunsExact(req,250)
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const anyAuraZone=(battle.inZone&&battle.elite===0)||battle.isMegaChapter
const stageEliteCap=battleAllyEliteCap(battle)
let bpool=buildRaidBotPool(gd,botDexMax)
if(bpool.length<4)bpool=buildRaidBotPool(gd,151)
const makeRepBotsForAllies=alliesList=>{const out=alliesList.slice(0,4)
const brng=new Rng(seedU64^0x517cc1b727220a95n,1n)
while(out.length<4){const bm=makeBlankMonSpec(bpool[brng.nextIndex(bpool.length)],98)
bm.statMult=1.0
bm.isBot=true
out.push(bm)
}
return out
}
const repBots=makeRepBotsForAllies(fixedAllies)
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const pool=[]
if(Array.isArray(req.candidate_pool)){for(const item of req.candidate_pool){const m=parseMonSpec(gd,item,defaultLevel,true)
const sp=resolveSpecies(gd,m.id)
if(!sp)continue
if(isCandidateExcluded(m,c))continue
if(c.maxLegends===0&&sp.isLegendOrMythical())continue
if(c.maxMegas===0&&sp.isMega)continue
if(c.baseOnly){m.shiny=false
m.rank=0
m.statMult=1.0
m.taste={active:false,hatedStat: -1,up:[0,0,0,0,0]}
}else if(useGrowth){projectMonGrowthInplace(gd,m,growth,100,stageEliteCap,anyAuraZone)
}
pool.push(m)
}
}
if(!pool.length)throw new Error("recommend_raid requires non-empty candidate_pool")
let requestedTopK=3
if(req.top_k!=null){requestedTopK=Math.max(1,Math.trunc(Number(req.top_k)))
}else if(req.search&&typeof req.search==="object"&&req.search.top_k!=null){requestedTopK=Math.max(1,Math.trunc(Number(req.search.top_k)))
}
const uniquePool=[]
const bestIdxByKey=new Map()
const bestIdxById=new Map()
for(const m of pool){const dk=makeCandidateDedupKey(m,c.baseOnly)
let pos=bestIdxByKey.get(dk)
if(pos===undefined){pos=uniquePool.length
bestIdxByKey.set(dk,pos)
uniquePool.push(m)
}else if(calcCombatStatScore(gd,m,allyShinyBonus)>calcCombatStatScore(gd,uniquePool[pos],allyShinyBonus)){uniquePool[pos]=m
}
const prevIdPos=bestIdxById.get(m.id)
if(prevIdPos===undefined||calcCombatStatScore(gd,uniquePool[pos],allyShinyBonus)>calcCombatStatScore(gd,uniquePool[prevIdPos],allyShinyBonus)){bestIdxById.set(m.id,pos)
}
}
const basePrep=[prepareBattle(gd,battle)]
const targetTs=Math.max(1,gd.cfg.teamSize)
const cscores=computeCandidateScores(gd,basePrep,uniquePool,targetTs)
if((gd.cfg.raidAura??1.0)>0.0){for(let i=0;i<uniquePool.length;i++){const um=uniquePool[i]
if(!um.shiny&&um.rank>0){const slotAura=calcRaidAura(gd,[um],4)
if(slotAura>1.0){cscores[i].analytical_score /=slotAura
cscores[i].burst_score /=slotAura
}
}
}
}
const byAnalytical=Array.from({length:uniquePool.length},(_,i)=>i)
byAnalytical.sort((a,b)=>cscores[b].analytical_score - cscores[a].analytical_score)
const requiredMons=[]
const cands=[]
const used=new Set()
for(const rid of c.requiredIds){if(requiredMons.length>=c.teamSize)break
const idx=bestIdxById.get(rid)
if(idx!==undefined&&canAddToTeam(gd,requiredMons,uniquePool[idx],c)){const rm=uniquePool[idx]
requiredMons.push(rm)
const dk=makeCandidateDedupKey(rm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(rm)
}
}
}
const deep=isDeepSearch(req)
let speedFarm=Boolean(req.speed_farm)
if(req.search&&typeof req.search==="object"&&req.search.speed_farm!=null){speedFarm=Boolean(req.search.speed_farm)
}
const candCap=deep?22:16
const pairEvalRuns=deep?64:44
if(speedFarm){const byBurst=Array.from({length:uniquePool.length},(_,i)=>i)
byBurst.sort((a,b)=>cscores[b].burst_score - cscores[a].burst_score)
const analyticalQuota=Math.min(candCap,Math.max(requiredMons.length,Math.trunc((candCap*60 + 99) / 100)))
for(const ci of byAnalytical){if(cands.length>=analyticalQuota)break
const cm=uniquePool[ci]
const dk=makeCandidateDedupKey(cm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(cm)
}
}
for(const ci of byBurst){if(cands.length>=candCap)break
const cm=uniquePool[ci]
const dk=makeCandidateDedupKey(cm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(cm)
}
}
}
for(const ci of byAnalytical){if(cands.length>=candCap)break
const cm=uniquePool[ci]
const dk=makeCandidateDedupKey(cm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(cm)
}
}
for(const m of uniquePool){if(cands.length>=candCap)break
const dk=makeCandidateDedupKey(m,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(m)
}
}
const rawFriendMode=String(req.friend_borrow_mode||"").toLowerCase()
const friendBorrowMode=rawFriendMode==="max"?"max":rawFriendMode==="off"?"off":"smart"
const rawFriendPool=!fixedAllies.length&&friendBorrowMode!=="off"&&Array.isArray(req.friend_pool)&&req.friend_pool.length?req.friend_pool:null
const friendQuotaMap=req.friend_remaining_quota&&typeof req.friend_remaining_quota==="object"?req.friend_remaining_quota:{}
let friendShortlist=[]
if(rawFriendPool){const parsedFriends=[]
for(const item of rawFriendPool){if(!item||typeof item!=="object")continue
const fs=parseMonSpec(gd,item,defaultLevel,false)
const fsp=resolveSpecies(gd,fs.id)
if(!fsp||fsp.isLegendOrMythical())continue
if(c.maxMegas===0&&fsp.isMega)continue
fs.isBot=true
fs._from=String(item.from||item.lent?.from||"")
fs._friendName=String(item.friend_name||item.lent?.name||"")
fs._isLent=true
if(fs._from&&friendQuotaMap[fs._from]!=null&&Math.trunc(Number(friendQuotaMap[fs._from]))<=0)continue
parsedFriends.push(fs)
}
if(parsedFriends.length){const fscores=computeCandidateScores(gd,basePrep,parsedFriends,targetTs)
const fOrder=Array.from({length:parsedFriends.length},(_,i)=>i)
if(speedFarm){fOrder.sort((a,b)=>0.55*fscores[b].analytical_score + 0.45*fscores[b].burst_score - (0.55*fscores[a].analytical_score + 0.45*fscores[a].burst_score))
}else{fOrder.sort((a,b)=>fscores[b].analytical_score - fscores[a].analytical_score)
}
const seenFriendOfferKeys=new Set()
const shortCap=deep?28:22
for(const fi of fOrder){if(friendShortlist.length>=shortCap)break
const fm=parsedFriends[fi]
const offerUid=fm.sourceUid||fm.uid||`${fm._from}:${fm.id}:${fm.shiny?1:0}:${fm.rank}`
if(seenFriendOfferKeys.has(offerUid))continue
seenFriendOfferKeys.add(offerUid)
friendShortlist.push(fm)
}
if(friendShortlist.some(fm=>resolveSpecies(gd,fm.id)?.isMega)){let nonMegaInCands=cands.filter(cm=>!resolveSpecies(gd,cm.id)?.isMega).length
for(const ci of byAnalytical){if(nonMegaInCands>=6)break
const cm=uniquePool[ci]
if(resolveSpecies(gd,cm.id)?.isMega)continue
const dk=makeCandidateDedupKey(cm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(cm)
nonMegaInCands++
}
}
}
}
}
const selectCompatLentAllies=(mineTeam,maxLent)=>{if(maxLent<=0||!friendShortlist.length)return[]
const picked=[]
const combined=mineTeam.slice()
const usedByFriend=Object.create(null)
for(const fm of friendShortlist){if(picked.length>=maxLent)break
const fid=fm._from||""
if(fid){const cap=friendQuotaMap[fid]!=null?Math.max(0,Math.trunc(Number(friendQuotaMap[fid]))):3
if((usedByFriend[fid]||0)>=cap)continue
}
if(!canAddToTeam(gd,combined,fm,c))continue
picked.push(fm)
combined.push(fm)
if(fid)usedByFriend[fid]=(usedByFriend[fid]||0) + 1
}
return picked
}
const trimMineForAllies=(rawMine,activeAllies)=>{if(!useGrowth)return rawMine
const trimmed=rawMine.map(cloneMonSpec)
const botTail=makeRepBotsForAllies(activeAllies).map(cloneMonSpec)
const trimRuns=Math.max(pairEvalRuns,64)
trimSideModeGrowth(gd,trimmed,growth,mSlice=>
runMonteCarlo(gd,[...mSlice,...botTail],[applyRaidAuraToBattle(battle,calcRaidAura(gd,mSlice,4))],false,trimRuns,seedNum + 77,{trackMonStats:false,captureReplays:false
}),(cand,peak,stepUnits)=>cand.win_rate>=peak.win_rate - 0.005&&(!speedFarm||peak.win_rate<SPEED_FARM_MIN_WIN_RATE||cand.avg_rounds<=peak.avg_rounds + Math.max(0.15,0.12*stepUnits))
)
pruneUnlearnedBansForTeam(gd,trimmed)
return trimmed
}
const buildRecEntry=(mineSlice,activeAllies,rankNum,captureRep,preTrimMine=null)=>{const simRes=simulateRaidSpecs(gd,mineSlice,battle,{botDexMax,runs:finalRuns,seed:seedNum,captureReplay:captureRep,fixedAllies:activeAllies,includeFixedAllyStats:friendShortlist.length>0
})
const mineArr=mineSlice.map((mm,mi)=>{const mj=monSpecToJson(mm)
if(simRes.per_mon_stats?.[mi]?.damage_share!=null){mj.damage_share=simRes.per_mon_stats[mi].damage_share
}
return mj
})
const lentArr=friendShortlist.length
?activeAllies.map((lm,fi)=>({...monSpecToJson(lm),is_lent:true,...(lm._from?{from:lm._from}:{}),...(lm._friendName?{friend_name:lm._friendName}:{}),ban:[],damage_share:simRes.fixed_ally_stats?.[fi]?.damage_share??0
}))
:[]
return{mineSlice,preTrimMine:preTrimMine||mineSlice,lentSlice:activeAllies,rec:{rank:rankNum,win_rate:simRes.win_rate,avg_rounds:simRes.avg_rounds,team:lentArr.length?[...mineArr,...lentArr]:mineArr,...(friendShortlist.length?{mine_team:mineArr,lent_team:lentArr,borrowed_count:lentArr.length}:{}),sim:simRes
}
}
}
const solveRaidLineup=(maxLent,topLimit)=>{const teamCands=[]
let kthCutoff= -1e18
const evalMineCand=mineTeam=>{const chosenLent=maxLent>0?selectCompatLentAllies(mineTeam,maxLent):fixedAllies
const activeRepBots=maxLent>0?makeRepBotsForAllies(chosenLent):repBots
const auraBattle=applyRaidAuraToBattle(battle,calcRaidAura(gd,mineTeam,4))
const full=mineTeam.slice()
for(let k=0;k<4&&full.length<6&&k<activeRepBots.length;k++)full.push(activeRepBots[k])
const earlyStop=
kthCutoff> -1e17&&!useGrowth
?{enableScoreCutoff:true,cutoffScore:kthCutoff,objectiveTeamSize:full.length,multiNonGauntlet:false,speedFarm
}
:null
const sr=runMonteCarlo(gd,full,[auraBattle],false,pairEvalRuns,seedNum + 55,{trackMonStats:false,captureReplays:false,earlyStop
})
if(sr.aborted)return
const baseSc=computeTeamObjective(sr,full.length,false,speedFarm)
const sc=useGrowth?baseSc - 0.12*calcTeamGrowthUnits(gd,mineTeam,growth):baseSc
teamCands.push({mine:mineTeam,lent:chosenLent,rep:activeRepBots,sc})
if(topLimit===1&&!useGrowth&&sc>kthCutoff){kthCutoff=sc
}
}
if(requiredMons.length>=c.teamSize){evalMineCand(requiredMons)
}else if(c.teamSize===1){for(const m of cands){if(canAddToTeam(gd,[],m,c))evalMineCand([m])
}
}else if(requiredMons.length===1){for(const m of cands){if(canAddToTeam(gd,requiredMons,m,c)){evalMineCand([requiredMons[0],m])
}
}
}else{for(let i=0;i<cands.length;i++){if(!canAddToTeam(gd,[],cands[i],c))continue
const pairT=[cands[i]]
for(let j=i + 1;j<cands.length;j++){if(!canAddToTeam(gd,pairT,cands[j],c))continue
evalMineCand([cands[i],cands[j]])
}
}
if(!teamCands.length){for(const m of cands){if(canAddToTeam(gd,[],m,c))evalMineCand([m])
}
}
}
teamCands.sort((a,b)=>b.sc - a.sc)
const topN=Math.min(topLimit,teamCands.length)
const built=[]
for(let k=0;k<topN;k++){const activeRep=teamCands[k].rep
const full6=teamCands[k].mine.map(cloneMonSpec)
const mineCnt=full6.length
const raidBotSlots=new Set()
for(let bi=0;bi<4&&full6.length<6&&bi<activeRep.length;bi++){raidBotSlots.add(full6.length)
full6.push(cloneMonSpec(activeRep[bi]))
}
const optBattle=applyRaidAuraToBattle(battle,calcRaidAura(gd,teamCands[k].mine,4))
optimizeTeamBansInplace(gd,full6,[optBattle],false,60,seedNum + 77,raidBotSlots,speedFarm)
const rawMineSlice=full6.slice(0,mineCnt)
const preTrimMine=useGrowth?rawMineSlice.map(cloneMonSpec):null
const mineSlice=useGrowth?trimMineForAllies(rawMineSlice,teamCands[k].lent):rawMineSlice
built.push(buildRecEntry(mineSlice,teamCands[k].lent,k + 1,k===0,preTrimMine))
}
return built
}
if(!friendShortlist.length){emitProgress(35,"评估团体战双人组合")
const built=solveRaidLineup(0,requestedTopK)
emitProgress(72,"优化禁招与收敛最低养成")
return{mode:"recommend_raid",recommendations:built.map(b=>b.rec)
}
}
const RAID_SMART_NO_BORROW_WIN_RATE=0.98
if(friendBorrowMode==="max"){emitProgress(35,"联合评估自有与好友助战组合")
const builtMax=solveRaidLineup(4,requestedTopK)
const built0=solveRaidLineup(0,1)
emitProgress(72,"优化禁招与收敛最低养成")
if(built0.length&&builtMax.length&&computeTeamObjective(built0[0].rec.sim,6,false,speedFarm)>computeTeamObjective(builtMax[0].rec.sim,6,false,speedFarm) + 0.05){return{mode:"recommend_raid",recommendations:built0.map(b=>b.rec)}
}
return{mode:"recommend_raid",recommendations:builtMax.map(b=>b.rec)
}
}
emitProgress(30,"评估纯自有出战胜率")
const built0=solveRaidLineup(0,requestedTopK)
const entry0=built0[0]||null
if(!speedFarm&&entry0&&entry0.rec.win_rate>=RAID_SMART_NO_BORROW_WIN_RATE - 1e-9){emitProgress(85,"纯自有胜率已达标，省下当日好友额度")
return{mode:"recommend_raid",recommendations:built0.map(b=>b.rec)
}
}
emitProgress(52,"按需寻优最少好友助战")
const builtFull=solveRaidLineup(4,1)
const entryFull=builtFull[0]||null
if(!entryFull||!entryFull.lentSlice.length){return{mode:"recommend_raid",recommendations:built0.map(b=>b.rec)
}
}
const maxBorrowed=entryFull.lentSlice.length
const bestAtK=new Array(maxBorrowed + 1).fill(null)
bestAtK[0]=entry0
bestAtK[maxBorrowed]=entryFull
const isBetterRaidSim=(candEntry,refEntry)=>{if(!refEntry)return true
if(!candEntry)return false
return computeTeamObjective(candEntry.rec.sim,6,false,speedFarm)>computeTeamObjective(refEntry.rec.sim,6,false,speedFarm)
}
for(let k=1;k<maxBorrowed;k++){const subLent=entryFull.lentSlice.slice(0,k)
const mineForK=useGrowth?trimMineForAllies(entryFull.preTrimMine,subLent):entryFull.mineSlice
let bestK=buildRecEntry(mineForK,subLent,1,true,entryFull.preTrimMine)
if(entry0){const compatFrom0=selectCompatLentAllies(entry0.preTrimMine,k)
if(compatFrom0.length===k){const altMineForK=useGrowth?trimMineForAllies(entry0.preTrimMine,compatFrom0):entry0.mineSlice
const altK=buildRecEntry(altMineForK,compatFrom0,1,true,entry0.preTrimMine)
if(isBetterRaidSim(altK,bestK))bestK=altK
}
}
bestAtK[k]=bestK
}
let chosenK=0
const wr0=entry0?Number(entry0.rec.win_rate||0):0
if(!speedFarm){let hitTargetK= -1
let maxWr=wr0
for(let k=0;k<=maxBorrowed;k++){const ek=bestAtK[k]
if(!ek)continue
const wr=Number(ek.rec.win_rate||0)
if(wr>maxWr)maxWr=wr
if(hitTargetK<0&&wr>=RAID_SMART_NO_BORROW_WIN_RATE - 1e-9){hitTargetK=k
}
}
if(hitTargetK>=0){chosenK=hitTargetK
}else if(maxWr>wr0 + 0.01){for(let k=1;k<=maxBorrowed;k++){if(bestAtK[k]&&Number(bestAtK[k].rec.win_rate||0)>=maxWr - 0.005 - 1e-9){chosenK=k
break
}
}
}
}else{const qualifiedKs=[]
let maxWr=wr0
for(let k=0;k<=maxBorrowed;k++){const ek=bestAtK[k]
if(!ek)continue
const wr=Number(ek.rec.win_rate||0)
if(wr>maxWr)maxWr=wr
if(wr>=SPEED_FARM_MIN_WIN_RATE - 0.005 - 1e-9)qualifiedKs.push(k)
}
if(qualifiedKs.length>0){let minRounds=Infinity
for(const k of qualifiedKs){const rds=Number(bestAtK[k].rec.avg_rounds||Infinity)
if(rds<minRounds)minRounds=rds
}
chosenK=qualifiedKs[0]
for(const k of qualifiedKs){if(Number(bestAtK[k].rec.avg_rounds||Infinity)<=minRounds + 0.25 + 1e-9){chosenK=k
break
}
}
}else if(maxWr>wr0 + 0.01){for(let k=1;k<=maxBorrowed;k++){if(bestAtK[k]&&Number(bestAtK[k].rec.win_rate||0)>=maxWr - 0.005 - 1e-9){chosenK=k
break
}
}
}
}
emitProgress(85,"收敛最优助战阵容")
if(chosenK===0&&built0.length){return{mode:"recommend_raid",recommendations:built0.map(b=>b.rec)
}
}
const chosen=bestAtK[chosenK]||entryFull
return{mode:"recommend_raid",recommendations:[chosen.rec]
}
}
function mcCoop(...args){
while(args.length<7)args.push(undefined)
return runMonteCarlo.co(...args,coop.pause?{due:()=>!coop.due||coop.due(),wait:coop.pause}:null)
}
async function optimizeTeamBansCo(gd,team,battles,gauntlet,evalRuns,seed,skipSlots=null,speedFarm=false){if(!team.length||!battles.length)return
const multiNonG=!gauntlet&&battles.length>1
const tsize=team.length
const basePrep=battles.map(b=>prepareBattle(gd,b))
let baseSr=(await mcCoop(gd,team,battles,gauntlet,evalRuns,seed,{trackMonStats:false,captureReplays:false,basePrepared:basePrep
}))
let baseSc=computeTeamObjective(baseSr,tsize,multiNonG,speedFarm)
for(let mi=0;mi<team.length;mi++){if(skipSlots&&skipSlots.has(mi))continue
const sp=resolveSpecies(gd,team[mi].id)
if(!sp)continue
let maxLearnLv=1
for(let bi=0;bi<basePrep.length;bi++){const pb=basePrep[bi]
const lvI=!pb.spec.inZone&&pb.effectiveLevelCap>0?Math.min(team[mi].level,pb.effectiveLevelCap):team[mi].level
if(lvI>maxLearnLv)maxLearnLv=lvI
}
const banCands=[]
for(let i=sp.learnStatus.length - 1;i>=0;i--){if(sp.learnStatus[i].level<=maxLearnLv){banCands.push(sp.learnStatus[i].moveIdx)
}
}
for(let i=0;i<banCands.length;i++){const bidx=banCands[i]
if(team[mi].banMoves.includes(bidx))continue
team[mi].banMoves.push(bidx)
team[mi].banKeys.push(gd.moves[bidx].key)
const minWrFloor=speedFarm&&baseSr.win_rate>=SPEED_FARM_MIN_WIN_RATE - 1e-9?SPEED_FARM_MIN_WIN_RATE:baseSr.win_rate
const sr=(await mcCoop(gd,team,battles,gauntlet,evalRuns,seed,{trackMonStats:false,captureReplays:false,earlyStop:{minWinRate:minWrFloor,speedFarm},basePrepared:basePrep
}))
const aborted=sr.aborted
const sc=aborted? -1e9:computeTeamObjective(sr,tsize,multiNonG,speedFarm)
if(!aborted&&(sr.win_rate>=baseSr.win_rate + 0.015||(sr.win_rate>=minWrFloor - 1e-9&&sc>baseSc + 0.35))){baseSr=sr
baseSc=sc
}else{team[mi].banMoves.pop()
team[mi].banKeys.pop()
}
}
}
}
async function recommendRaidFromRequestCo(gd,req,opts=null){const emitProgress=makeSideProgressEmitter(opts)
emitProgress(15,"筛选团体战候选池")
const battle=parseBattleSpec(gd,req.battle)
let allyShinyBonus=battle.allyShinyBonus
if(req.ally_shiny_bonus!=null){allyShinyBonus=Number(req.ally_shiny_bonus)
}
if(allyShinyBonus>=0.0){battle.allyShinyBonus=allyShinyBonus
}
const botDexMax=req.bot_dex_max!=null?Math.trunc(Number(req.bot_dex_max)):721
const fixedAllies=[]
let fixedLegends=0
let fixedMegas=0
if(Array.isArray(req.fixed_allies)){for(const item of req.fixed_allies){if(fixedAllies.length>=4)break
const fs=parseMonSpec(gd,item,100,false)
const fsp=resolveSpecies(gd,fs.id)
if(fsp){fs.isBot=true
if(fsp.isLegendOrMythical())fixedLegends++
if(fsp.isMega)fixedMegas++
fixedAllies.push(fs)
}
}
}
const c=parseRecommendConstraints(req,2,false)
c.maxLent= -1
if(req.allow_shiny_pair==null&&!(req.constraints&&typeof req.constraints==="object"&&req.constraints.allow_shiny_pair!=null)){c.allowShinyPair=true
}
if(c.maxLegends<0&&!String(battle.id||"").startsWith("raid_fete15_")){c.maxLegends=Math.max(0,(gd.cfg.raidLegends??1) - fixedLegends)
}else if(c.maxLegends>=0&&fixedLegends>0){c.maxLegends=Math.max(0,c.maxLegends - fixedLegends)
}
if(c.maxMegas>=0&&fixedMegas>0){c.maxMegas=Math.max(0,c.maxMegas - fixedMegas)
}
for(const fa of fixedAllies){c.excludedIds.add(fa.id)
const fsp=resolveSpecies(gd,fa.id)
if(fsp&&fsp.singleGroup>0){for(const sid of gd.allSpeciesIds){const osp=resolveSpecies(gd,sid)
if(osp&&osp.singleGroup===fsp.singleGroup)c.excludedIds.add(sid)
}
}
}
c.teamSize=Math.min(2,Math.max(1,c.teamSize))
const seedNum=Math.trunc(Number(req.seed??42))||0
const seedU64=BigInt.asUintN(64,BigInt(seedNum))
const finalRuns=readFinalRunsExact(req,250)
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const anyAuraZone=(battle.inZone&&battle.elite===0)||battle.isMegaChapter
const stageEliteCap=battleAllyEliteCap(battle)
let bpool=buildRaidBotPool(gd,botDexMax)
if(bpool.length<4)bpool=buildRaidBotPool(gd,151)
const makeRepBotsForAllies=alliesList=>{const out=alliesList.slice(0,4)
const brng=new Rng(seedU64^0x517cc1b727220a95n,1n)
while(out.length<4){const bm=makeBlankMonSpec(bpool[brng.nextIndex(bpool.length)],98)
bm.statMult=1.0
bm.isBot=true
out.push(bm)
}
return out
}
const repBots=makeRepBotsForAllies(fixedAllies)
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const pool=[]
if(Array.isArray(req.candidate_pool)){for(const item of req.candidate_pool){const m=parseMonSpec(gd,item,defaultLevel,true)
const sp=resolveSpecies(gd,m.id)
if(!sp)continue
if(isCandidateExcluded(m,c))continue
if(c.maxLegends===0&&sp.isLegendOrMythical())continue
if(c.maxMegas===0&&sp.isMega)continue
if(c.baseOnly){m.shiny=false
m.rank=0
m.statMult=1.0
m.taste={active:false,hatedStat: -1,up:[0,0,0,0,0]}
}else if(useGrowth){projectMonGrowthInplace(gd,m,growth,100,stageEliteCap,anyAuraZone)
}
pool.push(m)
}
}
if(!pool.length)throw new Error("recommend_raid requires non-empty candidate_pool")
let requestedTopK=3
if(req.top_k!=null){requestedTopK=Math.max(1,Math.trunc(Number(req.top_k)))
}else if(req.search&&typeof req.search==="object"&&req.search.top_k!=null){requestedTopK=Math.max(1,Math.trunc(Number(req.search.top_k)))
}
const uniquePool=[]
const bestIdxByKey=new Map()
const bestIdxById=new Map()
for(const m of pool){const dk=makeCandidateDedupKey(m,c.baseOnly)
let pos=bestIdxByKey.get(dk)
if(pos===undefined){pos=uniquePool.length
bestIdxByKey.set(dk,pos)
uniquePool.push(m)
}else if(calcCombatStatScore(gd,m,allyShinyBonus)>calcCombatStatScore(gd,uniquePool[pos],allyShinyBonus)){uniquePool[pos]=m
}
const prevIdPos=bestIdxById.get(m.id)
if(prevIdPos===undefined||calcCombatStatScore(gd,uniquePool[pos],allyShinyBonus)>calcCombatStatScore(gd,uniquePool[prevIdPos],allyShinyBonus)){bestIdxById.set(m.id,pos)
}
}
const basePrep=[prepareBattle(gd,battle)]
const targetTs=Math.max(1,gd.cfg.teamSize)
const cscores=computeCandidateScores(gd,basePrep,uniquePool,targetTs)
if((gd.cfg.raidAura??1.0)>0.0){for(let i=0;i<uniquePool.length;i++){const um=uniquePool[i]
if(!um.shiny&&um.rank>0){const slotAura=calcRaidAura(gd,[um],4)
if(slotAura>1.0){cscores[i].analytical_score /=slotAura
cscores[i].burst_score /=slotAura
}
}
}
}
const byAnalytical=Array.from({length:uniquePool.length},(_,i)=>i)
byAnalytical.sort((a,b)=>cscores[b].analytical_score - cscores[a].analytical_score)
const requiredMons=[]
const cands=[]
const used=new Set()
for(const rid of c.requiredIds){if(requiredMons.length>=c.teamSize)break
const idx=bestIdxById.get(rid)
if(idx!==undefined&&canAddToTeam(gd,requiredMons,uniquePool[idx],c)){const rm=uniquePool[idx]
requiredMons.push(rm)
const dk=makeCandidateDedupKey(rm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(rm)
}
}
}
const deep=isDeepSearch(req)
let speedFarm=Boolean(req.speed_farm)
if(req.search&&typeof req.search==="object"&&req.search.speed_farm!=null){speedFarm=Boolean(req.search.speed_farm)
}
const candCap=deep?22:16
const pairEvalRuns=deep?64:44
if(speedFarm){const byBurst=Array.from({length:uniquePool.length},(_,i)=>i)
byBurst.sort((a,b)=>cscores[b].burst_score - cscores[a].burst_score)
const analyticalQuota=Math.min(candCap,Math.max(requiredMons.length,Math.trunc((candCap*60 + 99) / 100)))
for(const ci of byAnalytical){if(cands.length>=analyticalQuota)break
const cm=uniquePool[ci]
const dk=makeCandidateDedupKey(cm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(cm)
}
}
for(const ci of byBurst){if(cands.length>=candCap)break
const cm=uniquePool[ci]
const dk=makeCandidateDedupKey(cm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(cm)
}
}
}
for(const ci of byAnalytical){if(cands.length>=candCap)break
const cm=uniquePool[ci]
const dk=makeCandidateDedupKey(cm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(cm)
}
}
for(const m of uniquePool){if(cands.length>=candCap)break
const dk=makeCandidateDedupKey(m,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(m)
}
}
const rawFriendMode=String(req.friend_borrow_mode||"").toLowerCase()
const friendBorrowMode=rawFriendMode==="max"?"max":rawFriendMode==="off"?"off":"smart"
const rawFriendPool=!fixedAllies.length&&friendBorrowMode!=="off"&&Array.isArray(req.friend_pool)&&req.friend_pool.length?req.friend_pool:null
const friendQuotaMap=req.friend_remaining_quota&&typeof req.friend_remaining_quota==="object"?req.friend_remaining_quota:{}
let friendShortlist=[]
if(rawFriendPool){const parsedFriends=[]
for(const item of rawFriendPool){if(!item||typeof item!=="object")continue
const fs=parseMonSpec(gd,item,defaultLevel,false)
const fsp=resolveSpecies(gd,fs.id)
if(!fsp||fsp.isLegendOrMythical())continue
if(c.maxMegas===0&&fsp.isMega)continue
fs.isBot=true
fs._from=String(item.from||item.lent?.from||"")
fs._friendName=String(item.friend_name||item.lent?.name||"")
fs._isLent=true
if(fs._from&&friendQuotaMap[fs._from]!=null&&Math.trunc(Number(friendQuotaMap[fs._from]))<=0)continue
parsedFriends.push(fs)
}
if(parsedFriends.length){const fscores=computeCandidateScores(gd,basePrep,parsedFriends,targetTs)
const fOrder=Array.from({length:parsedFriends.length},(_,i)=>i)
if(speedFarm){fOrder.sort((a,b)=>0.55*fscores[b].analytical_score + 0.45*fscores[b].burst_score - (0.55*fscores[a].analytical_score + 0.45*fscores[a].burst_score))
}else{fOrder.sort((a,b)=>fscores[b].analytical_score - fscores[a].analytical_score)
}
const seenFriendOfferKeys=new Set()
const shortCap=deep?28:22
for(const fi of fOrder){if(friendShortlist.length>=shortCap)break
const fm=parsedFriends[fi]
const offerUid=fm.sourceUid||fm.uid||`${fm._from}:${fm.id}:${fm.shiny?1:0}:${fm.rank}`
if(seenFriendOfferKeys.has(offerUid))continue
seenFriendOfferKeys.add(offerUid)
friendShortlist.push(fm)
}
if(friendShortlist.some(fm=>resolveSpecies(gd,fm.id)?.isMega)){let nonMegaInCands=cands.filter(cm=>!resolveSpecies(gd,cm.id)?.isMega).length
for(const ci of byAnalytical){if(nonMegaInCands>=6)break
const cm=uniquePool[ci]
if(resolveSpecies(gd,cm.id)?.isMega)continue
const dk=makeCandidateDedupKey(cm,c.baseOnly)
if(!used.has(dk)){used.add(dk)
cands.push(cm)
nonMegaInCands++
}
}
}
}
}
const selectCompatLentAllies=(mineTeam,maxLent)=>{if(maxLent<=0||!friendShortlist.length)return[]
const picked=[]
const combined=mineTeam.slice()
const usedByFriend=Object.create(null)
for(const fm of friendShortlist){if(picked.length>=maxLent)break
const fid=fm._from||""
if(fid){const cap=friendQuotaMap[fid]!=null?Math.max(0,Math.trunc(Number(friendQuotaMap[fid]))):3
if((usedByFriend[fid]||0)>=cap)continue
}
if(!canAddToTeam(gd,combined,fm,c))continue
picked.push(fm)
combined.push(fm)
if(fid)usedByFriend[fid]=(usedByFriend[fid]||0) + 1
}
return picked
}
const trimMineForAllies=async (rawMine,activeAllies)=>{if(!useGrowth)return rawMine
const trimmed=rawMine.map(cloneMonSpec)
const botTail=makeRepBotsForAllies(activeAllies).map(cloneMonSpec)
const trimRuns=Math.max(pairEvalRuns,64)
;(await trimSideModeGrowthCo(gd,trimmed,growth,async mSlice=>
(await mcCoop(gd,[...mSlice,...botTail],[applyRaidAuraToBattle(battle,calcRaidAura(gd,mSlice,4))],false,trimRuns,seedNum + 77,{trackMonStats:false,captureReplays:false
})),(cand,peak,stepUnits)=>cand.win_rate>=peak.win_rate - 0.005&&(!speedFarm||peak.win_rate<SPEED_FARM_MIN_WIN_RATE||cand.avg_rounds<=peak.avg_rounds + Math.max(0.15,0.12*stepUnits))
))
pruneUnlearnedBansForTeam(gd,trimmed)
return trimmed
}
const buildRecEntry=(mineSlice,activeAllies,rankNum,captureRep,preTrimMine=null)=>{const simRes=simulateRaidSpecs(gd,mineSlice,battle,{botDexMax,runs:finalRuns,seed:seedNum,captureReplay:captureRep,fixedAllies:activeAllies,includeFixedAllyStats:friendShortlist.length>0
})
const mineArr=mineSlice.map((mm,mi)=>{const mj=monSpecToJson(mm)
if(simRes.per_mon_stats?.[mi]?.damage_share!=null){mj.damage_share=simRes.per_mon_stats[mi].damage_share
}
return mj
})
const lentArr=friendShortlist.length
?activeAllies.map((lm,fi)=>({...monSpecToJson(lm),is_lent:true,...(lm._from?{from:lm._from}:{}),...(lm._friendName?{friend_name:lm._friendName}:{}),ban:[],damage_share:simRes.fixed_ally_stats?.[fi]?.damage_share??0
}))
:[]
return{mineSlice,preTrimMine:preTrimMine||mineSlice,lentSlice:activeAllies,rec:{rank:rankNum,win_rate:simRes.win_rate,avg_rounds:simRes.avg_rounds,team:lentArr.length?[...mineArr,...lentArr]:mineArr,...(friendShortlist.length?{mine_team:mineArr,lent_team:lentArr,borrowed_count:lentArr.length}:{}),sim:simRes
}
}
}
const solveRaidLineup=async (maxLent,topLimit)=>{const teamCands=[]
let kthCutoff= -1e18
const evalMineCand=async mineTeam=>{const chosenLent=maxLent>0?selectCompatLentAllies(mineTeam,maxLent):fixedAllies
const activeRepBots=maxLent>0?makeRepBotsForAllies(chosenLent):repBots
const auraBattle=applyRaidAuraToBattle(battle,calcRaidAura(gd,mineTeam,4))
const full=mineTeam.slice()
for(let k=0;k<4&&full.length<6&&k<activeRepBots.length;k++)full.push(activeRepBots[k])
const earlyStop=
kthCutoff> -1e17&&!useGrowth
?{enableScoreCutoff:true,cutoffScore:kthCutoff,objectiveTeamSize:full.length,multiNonGauntlet:false,speedFarm
}
:null
const sr=(await mcCoop(gd,full,[auraBattle],false,pairEvalRuns,seedNum + 55,{trackMonStats:false,captureReplays:false,earlyStop
}))
if(sr.aborted)return
const baseSc=computeTeamObjective(sr,full.length,false,speedFarm)
const sc=useGrowth?baseSc - 0.12*calcTeamGrowthUnits(gd,mineTeam,growth):baseSc
teamCands.push({mine:mineTeam,lent:chosenLent,rep:activeRepBots,sc})
if(topLimit===1&&!useGrowth&&sc>kthCutoff){kthCutoff=sc
}
}
if(requiredMons.length>=c.teamSize){(await evalMineCand(requiredMons))
}else if(c.teamSize===1){for(const m of cands){if(canAddToTeam(gd,[],m,c))(await evalMineCand([m]))
}
}else if(requiredMons.length===1){for(const m of cands){if(canAddToTeam(gd,requiredMons,m,c)){(await evalMineCand([requiredMons[0],m]))
}
}
}else{for(let i=0;i<cands.length;i++){if(!canAddToTeam(gd,[],cands[i],c))continue
const pairT=[cands[i]]
for(let j=i + 1;j<cands.length;j++){if(!canAddToTeam(gd,pairT,cands[j],c))continue
(await evalMineCand([cands[i],cands[j]]))
}
}
if(!teamCands.length){for(const m of cands){if(canAddToTeam(gd,[],m,c))(await evalMineCand([m]))
}
}
}
teamCands.sort((a,b)=>b.sc - a.sc)
const topN=Math.min(topLimit,teamCands.length)
const built=[]
for(let k=0;k<topN;k++){const activeRep=teamCands[k].rep
const full6=teamCands[k].mine.map(cloneMonSpec)
const mineCnt=full6.length
const raidBotSlots=new Set()
for(let bi=0;bi<4&&full6.length<6&&bi<activeRep.length;bi++){raidBotSlots.add(full6.length)
full6.push(cloneMonSpec(activeRep[bi]))
}
const optBattle=applyRaidAuraToBattle(battle,calcRaidAura(gd,teamCands[k].mine,4))
;(await optimizeTeamBansCo(gd,full6,[optBattle],false,60,seedNum + 77,raidBotSlots,speedFarm))
const rawMineSlice=full6.slice(0,mineCnt)
const preTrimMine=useGrowth?rawMineSlice.map(cloneMonSpec):null
const mineSlice=useGrowth?(await trimMineForAllies(rawMineSlice,teamCands[k].lent)):rawMineSlice
built.push(buildRecEntry(mineSlice,teamCands[k].lent,k + 1,k===0,preTrimMine))
}
return built
}
if(!friendShortlist.length){emitProgress(35,"评估团体战双人组合")
const built=(await solveRaidLineup(0,requestedTopK))
emitProgress(72,"优化禁招与收敛最低养成")
return{mode:"recommend_raid",recommendations:built.map(b=>b.rec)
}
}
const RAID_SMART_NO_BORROW_WIN_RATE=0.98
if(friendBorrowMode==="max"){emitProgress(35,"联合评估自有与好友助战组合")
const builtMax=(await solveRaidLineup(4,requestedTopK))
const built0=(await solveRaidLineup(0,1))
emitProgress(72,"优化禁招与收敛最低养成")
if(built0.length&&builtMax.length&&computeTeamObjective(built0[0].rec.sim,6,false,speedFarm)>computeTeamObjective(builtMax[0].rec.sim,6,false,speedFarm) + 0.05){return{mode:"recommend_raid",recommendations:built0.map(b=>b.rec)}
}
return{mode:"recommend_raid",recommendations:builtMax.map(b=>b.rec)
}
}
emitProgress(30,"评估纯自有出战胜率")
const built0=(await solveRaidLineup(0,requestedTopK))
const entry0=built0[0]||null
if(!speedFarm&&entry0&&entry0.rec.win_rate>=RAID_SMART_NO_BORROW_WIN_RATE - 1e-9){emitProgress(85,"纯自有胜率已达标，省下当日好友额度")
return{mode:"recommend_raid",recommendations:built0.map(b=>b.rec)
}
}
emitProgress(52,"按需寻优最少好友助战")
const builtFull=(await solveRaidLineup(4,1))
const entryFull=builtFull[0]||null
if(!entryFull||!entryFull.lentSlice.length){return{mode:"recommend_raid",recommendations:built0.map(b=>b.rec)
}
}
const maxBorrowed=entryFull.lentSlice.length
const bestAtK=new Array(maxBorrowed + 1).fill(null)
bestAtK[0]=entry0
bestAtK[maxBorrowed]=entryFull
const isBetterRaidSim=(candEntry,refEntry)=>{if(!refEntry)return true
if(!candEntry)return false
return computeTeamObjective(candEntry.rec.sim,6,false,speedFarm)>computeTeamObjective(refEntry.rec.sim,6,false,speedFarm)
}
for(let k=1;k<maxBorrowed;k++){const subLent=entryFull.lentSlice.slice(0,k)
const mineForK=useGrowth?(await trimMineForAllies(entryFull.preTrimMine,subLent)):entryFull.mineSlice
let bestK=buildRecEntry(mineForK,subLent,1,true,entryFull.preTrimMine)
if(entry0){const compatFrom0=selectCompatLentAllies(entry0.preTrimMine,k)
if(compatFrom0.length===k){const altMineForK=useGrowth?(await trimMineForAllies(entry0.preTrimMine,compatFrom0)):entry0.mineSlice
const altK=buildRecEntry(altMineForK,compatFrom0,1,true,entry0.preTrimMine)
if(isBetterRaidSim(altK,bestK))bestK=altK
}
}
bestAtK[k]=bestK
}
let chosenK=0
const wr0=entry0?Number(entry0.rec.win_rate||0):0
if(!speedFarm){let hitTargetK= -1
let maxWr=wr0
for(let k=0;k<=maxBorrowed;k++){const ek=bestAtK[k]
if(!ek)continue
const wr=Number(ek.rec.win_rate||0)
if(wr>maxWr)maxWr=wr
if(hitTargetK<0&&wr>=RAID_SMART_NO_BORROW_WIN_RATE - 1e-9){hitTargetK=k
}
}
if(hitTargetK>=0){chosenK=hitTargetK
}else if(maxWr>wr0 + 0.01){for(let k=1;k<=maxBorrowed;k++){if(bestAtK[k]&&Number(bestAtK[k].rec.win_rate||0)>=maxWr - 0.005 - 1e-9){chosenK=k
break
}
}
}
}else{const qualifiedKs=[]
let maxWr=wr0
for(let k=0;k<=maxBorrowed;k++){const ek=bestAtK[k]
if(!ek)continue
const wr=Number(ek.rec.win_rate||0)
if(wr>maxWr)maxWr=wr
if(wr>=SPEED_FARM_MIN_WIN_RATE - 0.005 - 1e-9)qualifiedKs.push(k)
}
if(qualifiedKs.length>0){let minRounds=Infinity
for(const k of qualifiedKs){const rds=Number(bestAtK[k].rec.avg_rounds||Infinity)
if(rds<minRounds)minRounds=rds
}
chosenK=qualifiedKs[0]
for(const k of qualifiedKs){if(Number(bestAtK[k].rec.avg_rounds||Infinity)<=minRounds + 0.25 + 1e-9){chosenK=k
break
}
}
}else if(maxWr>wr0 + 0.01){for(let k=1;k<=maxBorrowed;k++){if(bestAtK[k]&&Number(bestAtK[k].rec.win_rate||0)>=maxWr - 0.005 - 1e-9){chosenK=k
break
}
}
}
}
emitProgress(85,"收敛最优助战阵容")
if(chosenK===0&&built0.length){return{mode:"recommend_raid",recommendations:built0.map(b=>b.rec)
}
}
const chosen=bestAtK[chosenK]||entryFull
return{mode:"recommend_raid",recommendations:[chosen.rec]
}
}
function candyXpForNext(level){const lv=Math.max(1,Math.min(99,Math.trunc(Number(level))))
const baseXp=Math.floor(0.8*Math.pow(lv,2.4) + 10.0)
const g0=Math.pow(Math.pow(400.0 / 10.0,1.0 / 13.0),1.0 / 8.0)
const growth=Math.pow(g0,Math.max(0,lv - 10))
return Math.floor(baseXp*growth*3.0)
}
function buildCandyPool(gd,themeType,maxDex){const typeIdx=TYPE_NAME_LIST.indexOf(themeType)
const effTid=typeIdx>=0?typeIdx:0
const kCandyDexSteps=[151,251,386,493]
let curDex=maxDex
let pool=[]
while(true){pool=[]
for(const id of gd.allSpeciesIds){const sp=resolveSpecies(gd,id)
if(sp&&sp.hasType(effTid)&&isFinalNonLegendInDex(gd,sp,1,curDex)){pool.push(id)
}
}
if(pool.length<6){pool=[]
for(const id of gd.allSpeciesIds){const sp=resolveSpecies(gd,id)
if(sp&&id>=1&&id<=curDex&&!sp.legendary&&!sp.mythical&&!sp.baby&&sp.hasType(effTid)){pool.push(id)
}
}
}
if(pool.length)break
let nextDex= -1
for(const stepDex of kCandyDexSteps){if(stepDex>curDex){nextDex=stepDex
break
}
}
if(nextDex<0)break
curDex=nextDex
}
pool.sort((a,b)=>a - b)
return pool
}
function simulateCandySpecs(gd,team,params,fullOutput=true){const themeType=params.themeType||"normal"
const maxDex=params.maxDex??721
const startFloor=Math.max(1,Math.trunc(params.startFloor??1))
const maxFloor=Math.min(2000,Math.max(startFloor,Math.max(10,Math.trunc(params.maxFloor??120))))
const isNight=Boolean(params.isNight)
const allyShinyBonus=params.allyShinyBonus?? -1.0
const runs=Math.max(1,Math.trunc(params.runs??150))
const seed=Math.trunc(params.seed??42)
const dayKey=params.dayKey||""
const pool=params.pool||buildCandyPool(gd,themeType,maxDex)
if(!pool.length)throw new Error(`Empty CandyRun pool for type: ${themeType}`)
const lvAt=F=>(F<=56?80.0 + (20.0*(F - 1)) / 55.0:100.0)
const foeLv=F=>Math.min(100,Math.floor(lvAt(F)))
const foeRank=F=>(F<60?0:Math.min(5,1 + Math.trunc((F - 60) / 5)))
const foeSmult=F=>1.0 + 0.04*Math.max(0,F - 80)
const clearedFloors=new Int32Array(runs)
let sumXl=0.0
let sumBig=0.0
let sumRare=0.0
let sumRareNodes=0.0
const mDmg=new Float64Array(team.length)
const mTaken=fullOutput?new Float64Array(team.length):null
const mKo=new Float64Array(team.length)
let totalBattlesFought=0
const fbTpl=parseBattleSpec(gd,{kind:"trainer",is_night:isNight,level_cap:100,auto_switch:true,heal_before:false,ally_shiny_bonus:allyShinyBonus>=0.0?allyShinyBonus:null,enemies:Array.from({length:6},()=>({id:pool[0],level:80}))
})
const pbTpl=prepareBattle(gd,fbTpl,team)
pbTpl.aliveOnlyStalemate=true
const pb=clonePreparedBattleShallow(pbTpl)
pb.spec=cloneBattleSpecForMutation(pbTpl.spec)
pb.allyInit=pbTpl.allyInit
pb.hasTeamCache=pbTpl.hasTeamCache
pb.matchupTable=pb.allyInit.length>1?Array.from({length:pb.allyInit.length},()=>new Float64Array(6)):null
const prepareCandyFloor=(F,rDay,setId,deckKey)=>{if(!setId&&params.floorDeck){const cached=params.floorDeck.get(deckKey)
if(cached){pb.enemyInit=cached.enemyInit
pb.initSlots=cached.initSlots
pb.initEnemyHpMult=cached.initEnemyHpMult
pb.hasEnemyCache=true
if(pb.allyInit.length>1){for(let ai=0;ai<pb.allyInit.length&&ai<MAX_BATTLE_MONS;ai++){for(let fi=0;fi<pb.enemyInit.length&&fi<MAX_BATTLE_MONS;fi++){pb.matchupTable[ai][fi]=matchupXt(gd,pb.allyInit[ai],pb.enemyInit[fi],pb.weatherMults)
}
}
pb.hasTeamCache=true
}
return
}
}
if(setId)pb.spec.id=`candy_F${F}`
const pm=new ParkMillerRng(jsFnv1a(`candy|${rDay}|${F}`))
const flv=foeLv(F)
const frk=foeRank(F)
const fsm=foeSmult(F)
for(let i=0;i<6;i++){const e=pb.spec.enemies[i]
e.id=pool[pm.nextInt(pool.length)]
e.level=flv
e.rank=frk
e.statMult=fsm
}
buildEnemyCacheForPreparedBattle(gd,pb)
if(!setId&&params.floorDeck&&pb.hasEnemyCache){params.floorDeck.set(deckKey,{enemyInit:pb.enemyInit,initSlots:pb.initSlots,initEnemyHpMult:pb.initEnemyHpMult
})
}
if(pb.allyInit.length>1&&pb.hasEnemyCache){for(let ai=0;ai<pb.allyInit.length&&ai<MAX_BATTLE_MONS;ai++){for(let fi=0;fi<pb.enemyInit.length&&fi<MAX_BATTLE_MONS;fi++){pb.matchupTable[ai][fi]=matchupXt(gd,pb.allyInit[ai],pb.enemyInit[fi],pb.weatherMults)
}
}
pb.hasTeamCache=true
}
}
const allies=[]
for(let r=0;r<runs;r++){const rDay=dayKey||`sim_candy_${seed}_${r}`
const rng=new Rng(seed,r)
initAllyRuntimesFromPrepared(pbTpl,allies)
let highest=startFloor - 1
let runRareNodes=0
for(let F=startFloor;F<=maxFloor;F++){if(F%5===0){initAllyRuntimesFromPrepared(pbTpl,allies,true)
highest=F
if(F>=10&&(F<=30?(F - 10)%10===0:(F - 30)%20===0)){sumRare +=5.0
runRareNodes +=1
}
if(fullOutput){const lRef=Math.min(99,jsRound(lvAt(F)))
const isXl=lRef<90
const candyXp=isXl?150000.0:600000.0
const lam=F<=56?1.0:Math.pow(1.21,(F - 56) / 5.0)
const nExp=Math.max(1,jsRound((candyXpForNext(lRef)*lam) / candyXp))
if(isXl)sumXl +=nExp
else sumBig +=nExp
}
continue
}
prepareCandyFloor(F,rDay,false,dayKey?F:`${rDay}|${F}`)
const bo=runBattleInplace(gd,pb,allies,rng,true,null)
totalBattlesFought +=1
for(let mi=0;mi<team.length&&mi<bo.monStats.length;mi++){mDmg[mi] +=bo.monStats[mi].damageDealt
if(mTaken)mTaken[mi] +=bo.monStats[mi].damageTaken
if(bo.monStats[mi].ko)mKo[mi] +=1.0
}
if(!bo.won)break
highest=F
}
clearedFloors[r]=highest
sumRareNodes +=runRareNodes
}
const sortedFl=Array.from(clearedFloors).sort((a,b)=>a - b)
let sumFl=0
for(let r=0;r<runs;r++)sumFl +=clearedFloors[r]
const avgFl=sumFl / runs
const p10Fl=sortedFl[Math.trunc(runs*0.1)]
const p15Fl=sortedFl[Math.trunc(runs*0.15)]
const p20Fl=sortedFl[Math.trunc(runs*0.2)]
const p50Fl=sortedFl[Math.trunc(runs*0.5)]
const p90Fl=sortedFl[Math.min(runs - 1,Math.trunc(runs*0.9))]
const guarRareNodes=countCandyRareNodes(startFloor,p15Fl)
const avgRareNodes=sumRareNodes / runs
if(!fullOutput){return{avg_floor:avgFl,p10_floor:p10Fl,p15_floor:p15Fl,p20_floor:p20Fl,p50_floor:p50Fl,p90_floor:p90Fl,guar_rare_nodes:guarRareNodes,avg_rare_nodes:avgRareNodes,mDmg,mKo,totalBattlesFought
}
}
let repR=0
let bestD=1e9
for(let r=0;r<runs;r++){const d=Math.abs(clearedFloors[r] - avgFl)
if(d<bestD){bestD=d
repR=r
}
}
const repLog=[]
let wipeTrace=null
{const rDay=dayKey||`sim_candy_${seed}_${repR}`
const rng=new Rng(seed,repR)
initAllyRuntimesFromPrepared(pbTpl,allies)
let justHealed=true
for(let F=startFloor;F<=maxFloor;F++){if(F%5===0){initAllyRuntimesFromPrepared(pbTpl,allies,true)
justHealed=true
repLog.push({floor:F,kind:"camp",survivors:team.length,hp_pct:1.0
})
continue
}
const isWipeFloor=F===clearedFloors[repR] + 1
prepareCandyFloor(F,rDay,isWipeFloor,dayKey?F:`${rDay}|${F}`)
const bt=isWipeFloor?{healed_before:justHealed}:null
const bo=runBattleInplace(gd,pb,allies,rng,false,bt)
justHealed=false
repLog.push({floor:F,kind:"battle",won:bo.won,rounds:bo.rounds,survivors:bo.survivors,hp_pct:bo.remainingHpPct,foe_lv:foeLv(F),foe_rank:foeRank(F),enemies:pb.spec.enemies.map(e=>e.id)
})
if(!bo.won){if(isWipeFloor)wipeTrace=bt
break
}
}
}
const druns=runs
const milestones={}
const milestoneList=[20,30,40,50,60,70,80,90,100,120]
for(let mf=130;mf<=Math.min(maxFloor,310);mf +=20)milestoneList.push(mf)
for(const mf of milestoneList){if(mf<=maxFloor){let cnt=0
for(let i=0;i<runs;i++)if(clearedFloors[i]>=mf)cnt++
milestones[`F${mf}`]=cnt / druns
}
}
let sumDmg=0.0
for(let i=0;i<team.length;i++)sumDmg +=mDmg[i]
const pms=team.map((m,mi)=>({...monSpecToJson(m),slot:mi,avg_damage:mDmg[mi] / druns,damage_share:sumDmg>0.0?mDmg[mi] / sumDmg:0.0,avg_taken:mTaken[mi] / druns,ko_rate:totalBattlesFought>0?mKo[mi] / totalBattlesFought:0.0
}))
return{mode:"simulate_candy",type:themeType,start_floor:startFloor,runs,avg_floor:avgFl,p10_floor:p10Fl,p15_floor:p15Fl,p20_floor:p20Fl,p50_floor:p50Fl,p90_floor:p90Fl,avg_candy_xl:sumXl / druns,avg_candy_big:sumBig / druns,avg_rare_candy:sumRare / druns,milestones,per_mon_stats:pms,timeline:repLog,wipe_replay:wipeTrace
}
}
function simulateCandyFromRequest(gd,req){const team=[]
if(Array.isArray(req.team)){if(req.team.length>MAX_BATTLE_MONS){throw new Error("Team size exceeds maximum battle limit (16)")
}
for(const item of req.team){const ms=parseMonSpec(gd,item,100,true)
if(resolveSpecies(gd,ms.id))team.push(ms)
}
}
if(!team.length)throw new Error("simulate_candy requires non-empty 'team'")
if(team.length>6)team.length=6
const startFloor=Math.max(1,Math.trunc(Number(req.start_floor??1)))
const maxFloor=Math.min(2000,Math.max(startFloor,Math.max(10,req.max_floor!=null?Math.trunc(Number(req.max_floor)):120)))
return simulateCandySpecs(gd,team,{themeType:typeof req.type==="string"&&req.type?req.type:"normal",maxDex:req.max_dex!=null?Math.trunc(Number(req.max_dex)):721,startFloor,maxFloor,isNight:Boolean(req.is_night),allyShinyBonus:req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0,runs:Math.max(1,Math.trunc(Number(req.runs??150))),seed:Math.trunc(Number(req.seed??42)),dayKey:typeof req.day_key==="string"?req.day_key:""
},true
)
}
function recommendCandyFromRequest(gd,req,opts=null){const emitProgress=makeSideProgressEmitter(opts)
emitProgress(15,"筛选糖果工厂候选池")
const themeType=typeof req.type==="string"&&req.type?req.type:"normal"
const maxDex=req.max_dex!=null?Math.trunc(Number(req.max_dex)):721
const startFloor=Math.max(1,Math.trunc(Number(req.start_floor??1)))
const maxFloor=Math.min(2000,Math.max(startFloor,Math.max(10,req.max_floor!=null?Math.trunc(Number(req.max_floor)):120)))
const isNight=Boolean(req.is_night)
const allyShinyBonus=req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0
const seed=Math.trunc(Number(req.seed??42))
const dayKey=typeof req.day_key==="string"?req.day_key:""
const optimizeBans=req.optimize_bans!=null?Boolean(req.optimize_bans):true
const deep=isDeepSearch(req)
const finalRuns=readFinalRuns(req,deep?80:35)
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const c=parseRecommendConstraints(req,6,false)
if(req.allow_shiny_pair==null&&!(req.constraints&&typeof req.constraints==="object"&&req.constraints.allow_shiny_pair!=null)){c.allowShinyPair=true
}
c.teamSize=Math.min(6,Math.max(1,c.teamSize))
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const clean=dedupSideModePool(gd,req,c,allyShinyBonus,defaultLevel,growth)
if(!clean.length)throw new Error("recommend_candy requires non-empty candidate_pool")
const rawFoePool=buildCandyPool(gd,themeType,maxDex)
if(!rawFoePool.length)throw new Error(`Empty CandyRun pool for type: ${themeType}`)
const foePool=rawFoePool.slice().sort((a,b)=>speciesBst(resolveSpecies(gd,b)) - speciesBst(resolveSpecies(gd,a)))
if(foePool.length>12)foePool.length=12
const wmults=new Float64Array(18)
wmults.fill(1.0)
if(isNight){for(let i=0;i<18;i++)wmults[i]=gd.cfg.nightDamage[i]
}
const repFoes=foePool.map(fid=>{const spec=makeBlankMonSpec(fid,100)
spec.rank=3
const sp=resolveSpecies(gd,fid)
const stats=calcStats(gd,sp,spec,100,false)
const maxHp=calcMaxHp(gd,stats,100,false,1.0)
return{spec,sp,isFoe:true,inZoneFlag:false,flv:100,status:StatusKind.NONE,confused:0,lockCd:0,rageMax:0,stats,maxHp,hp:maxHp}
})
const scores=clean.map((m,i)=>{const sp=resolveSpecies(gd,m.id)
const flv=Math.min(100,m.level)
const stats=calcStats(gd,sp,m,flv,true,0,allyShinyBonus)
const maxHp=calcMaxHp(gd,stats,flv,false,1.0)
const ally={spec:m,sp,isFoe:false,inZoneFlag:false,flv,stats,maxHp,hp:maxHp}
let sum=0.0
for(const foe of repFoes){const outD=analyticalRa(gd,ally,foe,wmults) / Math.max(1.0,foe.maxHp)
const inD=analyticalRa(gd,foe,ally,wmults) / Math.max(1.0,ally.maxHp)
const spdB=ally.stats.spe>=foe.stats.spe?1.12:0.94
sum +=(outD*spdB) / Math.max(0.08,inD)
}
return{idx:i,val:sum / Math.max(1,repFoes.length)}
})
scores.sort((a,b)=>b.val - a.val)
const shortlistCap=deep?26:16
const screenRuns=deep?7:5
const optRuns=deep?18:10
const swapPasses=deep?2:1
let team=[]
const shortlist=[]
const inShortlist=new Set()
const bestIdxById=new Map()
for(let i=0;i<clean.length;i++){const id=clean[i].id
if(!bestIdxById.has(id)||calcCombatStatScore(gd,clean[i],allyShinyBonus)>calcCombatStatScore(gd,clean[bestIdxById.get(id)],allyShinyBonus)){bestIdxById.set(id,i)
}
}
for(const rid of c.requiredIds){if(team.length>=c.teamSize)break
const ci=bestIdxById.get(rid)
if(ci!==undefined&&canAddToTeam(gd,team,clean[ci],c)){team.push(cloneMonSpec(clean[ci]))
if(!inShortlist.has(ci)){inShortlist.add(ci)
shortlist.push(ci)
}
}
}
const fixedPrefix=team.length
for(let i=0;i<scores.length;i++){const ci=scores[i].idx
if(shortlist.length<shortlistCap&&!inShortlist.has(ci)){inShortlist.add(ci)
shortlist.push(ci)
}
if(team.length<c.teamSize&&canAddToTeam(gd,team,clean[ci],c)){team.push(cloneMonSpec(clean[ci]))
}
}
if(!team.length)throw new Error("No legal Candy Factory team could be formed")
const floorDeck=new Map()
const evalCandyMetrics=(t,rcnt,seedOff=17)=>
simulateCandySpecs(gd,t,{themeType,maxDex,startFloor,maxFloor,isNight,allyShinyBonus,runs:rcnt,seed:seed + seedOff,dayKey,pool:rawFoePool,floorDeck
},false
)
const scoreCandyMetrics=(t,sr)=>{const guarFl=0.5*(sr.p15_floor + sr.p20_floor)
const base=2.2*guarFl + 6.0*sr.guar_rare_nodes + 1.5*sr.avg_rare_nodes + 0.35*sr.avg_floor + 0.1*sr.p50_floor
return useGrowth?base - 0.08*calcTeamGrowthUnits(gd,t,growth):base
}
const evalCandyFast=(t,rcnt,seedOff=17)=>{const sr=evalCandyMetrics(t,rcnt,seedOff)
return{sc:scoreCandyMetrics(t,sr),sr}
}
emitProgress(28,"糖果工厂单人替换搜索")
let curEval=evalCandyFast(team,optRuns,17)
let curSc=curEval.sc
let curSr=curEval.sr
let curConf=deep?0.5*(curSc + evalCandyFast(team,optRuns,131).sc):curSc
let curScreen=evalCandyFast(team,screenRuns,17).sc
for(let pass=0;pass<swapPasses;pass++){let passImproved=false
for(let slot=fixedPrefix;slot<team.length;slot++){for(const ci of shortlist){const cand=clean[ci]
if(isSamePoolCand(cand,team[slot]))continue
if(!canAddToTeam(gd,team,cand,c,slot))continue
const trial=team.map(cloneMonSpec)
trial[slot]=cloneMonSpec(cand)
const ev0=evalCandyFast(trial,screenRuns,17)
if(ev0.sc<curScreen - 1.5)continue
const ev=evalCandyFast(trial,optRuns,17)
if(ev.sc>curSc + 0.08){if(deep){const confSc=evalCandyFast(trial,optRuns,131).sc
const combined=0.5*(ev.sc + confSc)
if(combined<=curConf + 0.08)continue
curConf=combined
}else{curConf=ev.sc
}
curSc=ev.sc
curSr=ev.sr
curScreen=ev0.sc
team=trial
passImproved=true
}
}
}
if(!passImproved)break
}
if(team.length>=fixedPrefix + 2){emitProgress(52,"糖果工厂双人组合替换")
const twoSwapRounds=deep?2:1
const weakCap=deep?3:2
const extCap=deep?11:6
const screenDropTol=deep?1.2:1.0
for(let round=0;round<twoSwapRounds;round++){const mutSlots=[]
for(let s=fixedPrefix;s<team.length;s++)mutSlots.push(s)
const totalDmg=Array.from(curSr.mDmg).reduce((a,b)=>a + b,0)
const battles=Math.max(1,curSr.totalBattlesFought)
mutSlots.sort((a,b)=>{const wa=(curSr.mKo[a] / battles)*10000.0 - (totalDmg>0?curSr.mDmg[a] / totalDmg:0)*100.0
const wb=(curSr.mKo[b] / battles)*10000.0 - (totalDmg>0?curSr.mDmg[b] / totalDmg:0)*100.0
return wb - wa
})
if(mutSlots.length>weakCap)mutSlots.length=weakCap
const extCands=[]
for(const ci of shortlist){const cm=clean[ci]
let inTeam=false
for(const tm of team){if(isSamePoolCand(cm,tm)){inTeam=true
break
}
}
if(!inTeam){extCands.push(ci)
if(extCands.length>=extCap)break
}
}
let bestPairSc=curSc + 0.08
let bestPairConf=curConf + 0.08
let bestPairTeam=null
let bestPairSr=null
const baseScreen=evalCandyFast(team,screenRuns,17).sc
for(let si=0;si<mutSlots.length;si++){for(let sj=si + 1;sj<mutSlots.length;sj++){const s1=mutSlots[si]
const s2=mutSlots[sj]
const baseRem=[]
for(let idx=0;idx<team.length;idx++){if(idx!==s1&&idx!==s2)baseRem.push(team[idx])
}
for(let i=0;i<extCands.length;i++){const ca=clean[extCands[i]]
if(!canAddToTeam(gd,baseRem,ca,c))continue
const mid=[...baseRem,ca]
for(let j=i + 1;j<extCands.length;j++){const cb=clean[extCands[j]]
if(!canAddToTeam(gd,mid,cb,c))continue
const trial=team.map(cloneMonSpec)
trial[s1]=cloneMonSpec(ca)
trial[s2]=cloneMonSpec(cb)
const sc0=evalCandyFast(trial,screenRuns,17).sc
if(sc0<baseScreen - screenDropTol)continue
const ev=evalCandyFast(trial,optRuns,17)
if(ev.sc>bestPairSc){if(deep){const confSc=evalCandyFast(trial,optRuns,131).sc
const combined=0.5*(ev.sc + confSc)
if(combined<=bestPairConf)continue
bestPairConf=combined
}else{bestPairConf=ev.sc
}
bestPairSc=ev.sc
bestPairTeam=trial
bestPairSr=ev.sr
}
}
}
}
}
if(bestPairTeam){curSc=bestPairSc
curConf=bestPairConf
curSr=bestPairSr
team=bestPairTeam
curScreen=evalCandyFast(team,screenRuns,17).sc
}else{break
}
}
}
if(optimizeBans){emitProgress(72,"优化糖果工厂变化技禁招")
curScreen=evalCandyFast(team,screenRuns,17).sc
for(let mi=0;mi<team.length;mi++){const sp=resolveSpecies(gd,team[mi].id)
if(!sp)continue
const lvCap=Math.min(100,team[mi].level)
for(let i=sp.learnStatus.length - 1;i>=0;i--){if(sp.learnStatus[i].level>lvCap)continue
const bidx=sp.learnStatus[i].moveIdx
if(team[mi].banMoves.includes(bidx))continue
team[mi].banMoves.push(bidx)
team[mi].banKeys.push(gd.moves[bidx].key)
const ev0=evalCandyFast(team,screenRuns,17)
if(ev0.sc<curScreen - 0.3){team[mi].banMoves.pop()
team[mi].banKeys.pop()
continue
}
const ev=evalCandyFast(team,optRuns,17)
if(ev.sc>=curSc + 0.08){curSc=ev.sc
curSr=ev.sr
curScreen=ev0.sc
}else{team[mi].banMoves.pop()
team[mi].banKeys.pop()
}
}
}
}
if(team.length>fixedPrefix + 1){emitProgress(80,"优化出战槽位顺序")
curScreen=evalCandyFast(team,screenRuns,17).sc
const orderPasses=deep?2:1
for(let pass=0;pass<orderPasses;pass++){let changed=false
for(let i=fixedPrefix;i<team.length;i++){for(let j=i + 1;j<team.length;j++){const tmp=team[i]
team[i]=team[j]
team[j]=tmp
const ev0=evalCandyFast(team,screenRuns,17)
if(ev0.sc<curScreen - 0.3){team[j]=team[i]
team[i]=tmp
continue
}
const ev=evalCandyFast(team,optRuns,17)
if(ev.sc>curSc + 0.05){curSc=ev.sc
curSr=ev.sr
curScreen=ev0.sc
changed=true
}else{team[j]=team[i]
team[i]=tmp
}
}
}
if(!changed)break
}
}
if(useGrowth){emitProgress(86,"收敛最低养成投入方案")
const trimRuns=Math.max(optRuns,48)
trimSideModeGrowth(gd,team,growth,t=>evalCandyMetrics(t,trimRuns,17),(cand,peak,stepUnits)=>{const cGuar=0.5*(cand.p15_floor + cand.p20_floor)
const pGuar=0.5*(peak.p15_floor + peak.p20_floor)
return cGuar>=pGuar - 1.0&&cand.avg_floor>=peak.avg_floor - Math.max(0.8,0.45*stepUnits)
}
)
}
emitProgress(92,"高精度层数复核")
const tArr=team.map(monSpecToJson)
const simOut=simulateCandySpecs(gd,team,{themeType,maxDex,startFloor,maxFloor,isNight,allyShinyBonus,runs:finalRuns,seed,dayKey,pool:rawFoePool,floorDeck
},true
)
return{mode:"recommend_candy",team:tArr,sim:simOut
}
}
function towerBaseLevel(F){return Math.min(100,Math.floor(50.0 + 1.5*(F - 1)))
}
function towerRankPts(F,isBoss){if(F<=35)return 0
let basePts=0
if(F<=65){basePts=Math.trunc((3*(F - 35)) / 30)
}else if(F<=85){basePts=3 + Math.trunc((3*(F - 65)) / 20)
}else{basePts=6 + Math.floor((9.0*(F - 85)) / 75.0)
}
return Math.max(0,basePts) + (isBoss?2:0)
}
const TOWER_TYPE_NAMES=["normal","fire","water","grass","electric","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"]
const TOWER_SEQ18=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]
function simulateTowerSpecs(gd,rawBoxInput,params,fullOutput=true){const allyShinyBonus=params.allyShinyBonus?? -1.0
const rawBox=rawBoxInput.map(m=>{const c=cloneMonSpec(m)
c.level=Math.min(100,c.level)
return c
})
if(!rawBox.length)throw new Error("simulate_tower requires non-empty 'box'")
const preserveFirstN=Math.max(0,Math.trunc(params.preserveFirstN??0))
const entries=[]
for(let i=0;i<rawBox.length;i++){const m=rawBox[i]
const sp=resolveSpecies(gd,m.id)
if(!sp||sp.unique)continue
const gkey=sp.singleGroup>0?sp.singleGroup:m.id
entries.push({spec:m,statSum:calcSixStatTotal(gd,m,allyShinyBonus),groupKey:gkey,isPrefix:i<preserveFirstN,origIdx:i
})
}
entries.sort((a,b)=>{if(a.isPrefix!==b.isPrefix)return a.isPrefix? -1:1
if(a.isPrefix&&b.isPrefix)return a.origIdx - b.origIdx
return b.statSum - a.statSum
})
const groupFormsMap=new Map()
for(const m of rawBox){const sp=resolveSpecies(gd,m.id)
const gkey=sp&&sp.singleGroup>0?sp.singleGroup:m.id
if(gkey===493){let set=groupFormsMap.get(gkey)
if(!set){set=new Set()
groupFormsMap.set(gkey,set)
}
set.add(m.id)
for(const fid of m.forms)set.add(fid)
}
}
const sortedFormsMap=new Map()
for(const[gk,set]of groupFormsMap){sortedFormsMap.set(gk,Array.from(set).sort((a,b)=>a - b)
)
}
const roster=[]
const rosterSums=[]
const rosterForms=[]
const seenGrp=new Set()
const seenSourceUid=new Set()
for(const e of entries){if(e.spec.sourceUid&&seenSourceUid.has(e.spec.sourceUid))continue
if(!seenGrp.has(e.groupKey)){seenGrp.add(e.groupKey)
if(e.spec.sourceUid)seenSourceUid.add(e.spec.sourceUid)
roster.push(e.spec)
rosterSums.push(e.statSum)
const gf=sortedFormsMap.get(e.groupKey)
rosterForms.push(gf&&gf.length>1?gf:null)
}
}
const maxDex=params.maxDex??721
const maxFloor=Math.min(500,Math.max(10,Math.trunc(params.maxFloor??500)))
const startFloor=Math.min(maxFloor,Math.max(1,Math.trunc(params.startFloor??1)))
const autoSwitch=params.autoSwitch!=null?Boolean(params.autoSwitch):true
const isNight=Boolean(params.isNight)
const runs=Math.max(1,Math.trunc(params.runs??100))
const seed=Math.trunc(params.seed??42)
const weekKey=params.weekKey||""
const pairPoolCache=new Array(18*18).fill(null)
const pairBossCache=new Array(18*18).fill(null)
const kFallbackDex=[151,251,386,493,649,721]
const getPairCands=(t1Idx,t2Idx,isBoss)=>{const key=t1Idx*18 + t2Idx
if(!pairPoolCache[key]){let curDex=maxDex
let vec=[]
while(true){vec=[]
for(const pid of gd.allSpeciesIds){const sp=resolveSpecies(gd,pid)
if(sp&&isFinalNonLegendInDex(gd,sp,1,curDex)&&(sp.hasType(t1Idx)||sp.hasType(t2Idx))){vec.push(pid)
}
}
if(vec.length)break
let nextDex= -1
for(const sd of kFallbackDex){if(sd>curDex){nextDex=sd
break
}
}
if(nextDex<0)break
curDex=nextDex
}
vec.sort((a,b)=>a - b)
let bossVec=vec.slice()
if(bossVec.length>8){bossVec.sort((a,b)=>speciesBst(resolveSpecies(gd,b)) - speciesBst(resolveSpecies(gd,a)))
bossVec.length=8
}
pairPoolCache[key]=vec
pairBossCache[key]=bossVec
}
return isBoss?pairBossCache[key]:pairPoolCache[key]
}
const fbTpl=parseBattleSpec(gd,{kind:"trainer",region:"",is_night:isNight,level_cap:100,auto_switch:autoSwitch,heal_before:false,ally_shiny_bonus:allyShinyBonus>=0.0?allyShinyBonus:null,enemies:[{id:1,level:50}]
})
const pbTpl=prepareBattle(gd,fbTpl)
const pb=clonePreparedBattleShallow(pbTpl)
pb.spec=cloneBattleSpecForMutation(pbTpl.spec)
const maxCycles=Math.trunc((maxFloor - 1) / 90) + 1
let cycleShuffles=new Array(maxCycles)
const buildCycleShuffles=wk=>{for(let c=0;c<maxCycles;c++){const shufRng=new ParkMillerRng(jsFnv1a(`${wk}|${c}`))
cycleShuffles[c]=pmShuffle(TOWER_SEQ18,shufRng)
}
}
const weekFloorDeck=params.weekFloorDeck||(weekKey?new Map():null)
const prepareTowerFloor=(F,wk,setId)=>{if(weekKey&&weekFloorDeck){const cached=weekFloorDeck.get(F)
if(cached){if(setId){pb.spec.id=`tower_F${F}`
}
pb.spec.enemies=cached.enemies
pb.enemyInit=cached.enemyInit
pb.initSlots=cached.initSlots
pb.initEnemyHpMult=cached.initEnemyHpMult
pb.hasEnemyCache=true
pb.allyInit=[]
pb.matchupTable=null
pb.hasTeamCache=false
return cached.theme
}
}
const cycle=Math.trunc((F - 1) / 90)
const shuffled=cycleShuffles[cycle]
const pairIdx=Math.trunc(((F - 1)%90) / 10)
const t1Idx=shuffled[2*pairIdx]
const t2Idx=shuffled[2*pairIdx + 1]
const isBoss=F%10===0
const flRng=new ParkMillerRng(jsFnv1a(`${wk}|floor|${F}`))
const cands=getPairCands(t1Idx,t2Idx,isBoss)
if(!cands.length){throw new Error(`Empty Battle Tower enemy pool for theme ${TOWER_TYPE_NAMES[t1Idx]}/${TOWER_TYPE_NAMES[t2Idx]}`)
}
const picked=pmShuffle(cands,flRng)
if(picked.length>3)picked.length=3
const flv=Math.min(100,towerBaseLevel(F) + (isBoss?3:0))
const pts=towerRankPts(F,isBoss)
const nFoes=picked.length
const capPts=Math.min(pts,nFoes*5)
const smult=1.0 + 0.1*Math.max(0,pts - nFoes*5)
if(setId)pb.spec.id=`tower_F${F}`
const enemies=new Array(nFoes)
for(let i=0;i<nFoes;i++){const e=makeBlankMonSpec(picked[i],flv)
e.rank=nFoes>0?Math.trunc(capPts / nFoes) + (i<capPts%nFoes?1:0):0
e.statMult=smult
enemies[i]=e
}
pb.spec.enemies=enemies
buildEnemyCacheForPreparedBattle(gd,pb)
pb.allyInit=[]
pb.matchupTable=null
pb.hasTeamCache=false
const theme=[TOWER_TYPE_NAMES[t1Idx],TOWER_TYPE_NAMES[t2Idx]]
if(weekKey&&weekFloorDeck&&pb.hasEnemyCache){weekFloorDeck.set(F,{enemies,enemyInit:pb.enemyInit,initSlots:pb.initSlots,initEnemyHpMult:pb.initEnemyHpMult,theme
})
}
return theme
}
const calcCumulativeBp=floorCleared=>{let bp=0
for(let f=1;f<=floorCleared;f++){bp +=5
if(f%10===0){bp +=20
const stepK=Math.trunc(f / 10)
bp +=(f>=110?20:15)*stepK
}
}
return bp
}
const partFrom=params.part?params.part[0]:params.pre?runs:0
const partTo=params.part?params.part[1]:runs
const clearedFloors=new Int32Array(runs)
let sumBp=0.0
const rosterAppearances=new Float64Array(roster.length)
const rosterDmg=new Float64Array(roster.length)
const baseBoxRt=[]
initAllyRuntimes(gd,roster,100,false,baseBoxRt,false,0,allyShinyBonus)
for(let i=0;i<baseBoxRt.length&&i<rosterForms.length;i++){const flist=rosterForms[i]
if(flist&&flist.length>1){baseBoxRt[i].towerPlateForms=flist.slice(0,20)
}
}
if(weekKey)buildCycleShuffles(weekKey)
const buildTowerFloorElig=(boxRt,F)=>{const baseLv=towerBaseLevel(F)
const minLv=baseLv - 10
const capLv=gd.cfg.towerAbove>=0?baseLv + gd.cfg.towerAbove:1e9
const onLevel=[]
const overLevel=[]
for(let i=0;i<boxRt.length;i++){const rt=boxRt[i]
if(rt.hp>0&&rt.spec.level>=minLv){if(rt.spec.level<=capLv)onLevel.push(i)
else overLevel.push(i)
}
}
if(overLevel.length>1){overLevel.sort((a,b)=>{const lvDiff=boxRt[a].spec.level - boxRt[b].spec.level
if(lvDiff!==0)return lvDiff
const sDiff=rosterSums[a] - rosterSums[b]
if(sDiff!==0)return sDiff
return a - b
})
}
return{minLv,eligIndices:onLevel.concat(overLevel)}
}
const party=[]
for(let r=partFrom;r<partTo;r++){const wk=weekKey||`sim_wk_${seed}_${r}`
if(!weekKey)buildCycleShuffles(wk)
const rng=new Rng(seed,r)
const boxRt=baseBoxRt.map(cloneRuntime)
let highest=startFloor - 1
for(let F=startFloor;F<=maxFloor;F++){const{eligIndices}=buildTowerFloorElig(boxRt,F)
if(!eligIndices.length)break
party.length=0
for(let k=0;k<eligIndices.length;k++){const rt=boxRt[eligIndices[k]]
rt.slotIdx=k
rt.cacheIdx= -1
party.push(rt)
}
prepareTowerFloor(F,wk,false)
const bo=runBattleInplace(gd,pb,party,rng,fullOutput,null,6)
for(let k=0;k<eligIndices.length;k++){const bi=eligIndices[k]
const m=party[k]
m.lost=0
m.dotByAlly= -1
if(m.hp<=0)m.missPity=false
if(fullOutput&&k<bo.monStats.length){if(bo.monStats[k].appeared)rosterAppearances[bi] +=1.0
rosterDmg[bi] +=bo.monStats[k].damageDealt
}
}
if(!bo.won)break
highest=F
}
clearedFloors[r]=highest
sumBp +=calcCumulativeBp(highest)
}
if(params.part)return{cleared:clearedFloors.slice(partFrom,partTo),bp:sumBp,app:rosterAppearances,dmg:rosterDmg}
if(params.pre){
let at=0
for(const p of params.pre){
clearedFloors.set(p.cleared,at)
at +=p.cleared.length
sumBp +=p.bp
for(let i=0;i<rosterDmg.length;i++){
rosterAppearances[i] +=p.app[i]
rosterDmg[i] +=p.dmg[i]
}
}
}
const sortedFl=Array.from(clearedFloors).sort((a,b)=>a - b)
let sumFl=0
for(let r=0;r<runs;r++)sumFl +=clearedFloors[r]
const avgFl=sumFl / runs
const p10Fl=sortedFl[Math.trunc(runs*0.1)]
const p15Fl=sortedFl[Math.trunc(runs*0.15)]
const p20Fl=sortedFl[Math.trunc(runs*0.2)]
const p50Fl=sortedFl[Math.trunc(runs*0.5)]
const p90Fl=sortedFl[Math.min(runs - 1,Math.trunc(runs*0.9))]
if(!fullOutput){return{avg_floor:avgFl,p10_floor:p10Fl,p15_floor:p15Fl,p20_floor:p20Fl,p50_floor:p50Fl,p90_floor:p90Fl,avg_bp:sumBp / runs
}
}
let repR=0
let bestD=1e9
for(let r=0;r<runs;r++){const d=Math.abs(clearedFloors[r] - avgFl)
if(d<bestD){bestD=d
repR=r
}
}
const timeline=[]
let wipeTrace=null
{const wk=weekKey||`sim_wk_${seed}_${repR}`
buildCycleShuffles(wk)
const rng=new Rng(seed,repR)
const boxRt=baseBoxRt.map(cloneRuntime)
let prevActive=[]
for(let F=startFloor;F<=maxFloor;F++){const{minLv,eligIndices}=buildTowerFloorElig(boxRt,F)
if(!eligIndices.length)break
const party=new Array(eligIndices.length)
for(let k=0;k<eligIndices.length;k++){const bi=eligIndices[k]
const m=cloneRuntime(boxRt[bi])
m.slotIdx=k
m.cacheIdx= -1
party[k]=m
}
const isWipeFloor=F===clearedFloors[repR] + 1
const theme=prepareTowerFloor(F,wk,isWipeFloor)
const bt=isWipeFloor?{healed_before:F===1&&startFloor===1}:null
const bo=runBattleInplace(gd,pb,party,rng,false,bt,6)
const koIds=[]
for(let k=0;k<eligIndices.length;k++){const bi=eligIndices[k]
if(boxRt[bi].hp>0&&party[k].hp<=0)koIds.push(roster[bi].id)
if(party[k].spec.id!==boxRt[bi].spec.id){boxRt[bi].spec={...boxRt[bi].spec,id:party[k].spec.id}
boxRt[bi].sp=party[k].sp
boxRt[bi].stats=party[k].stats
boxRt[bi].maxHp=party[k].maxHp
}
boxRt[bi].hp=party[k].hp
boxRt[bi].status=party[k].status
boxRt[bi].sleep=party[k].sleep
boxRt[bi].bit=party[k].bit
boxRt[bi].stCap=party[k].stCap
boxRt[bi].missPity=party[k].hp>0?party[k].missPity:false
}
const startParty=eligIndices.slice(0,Math.min(eligIndices.length,6))
let rosterChanged=startParty.length!==prevActive.length
if(!rosterChanged){for(let k=0;k<startParty.length;k++){if(startParty[k]!==prevActive[k]){rosterChanged=true
break
}
}
}
if(F===startFloor||F%10===0||koIds.length||!bo.won||rosterChanged){let reserveAlive=0
for(const m of boxRt)if(m.hp>0&&m.spec.level>=minLv)reserveAlive++
timeline.push({floor:F,boss:F%10===0,theme,won:bo.won,rounds:bo.rounds,party:startParty.map(bi=>roster[bi].id),enemies:pb.spec.enemies.map(e=>e.id),fainted:koIds,alive_box:reserveAlive
})
}
prevActive=startParty
if(!bo.won){if(isWipeFloor)wipeTrace=bt
break
}
}
}
const druns=runs
const milestones={}
for(const mf of[40,50,70,75,80,90,100,120,150,160,180,200,250,300,350,400,500]){if(mf<=maxFloor){let cnt=0
for(let i=0;i<runs;i++)if(clearedFloors[i]>=mf)cnt++
milestones[`F${mf}`]=cnt / druns
}
}
const topRoster=[]
const topLim=Math.min(roster.length,20)
for(let i=0;i<topLim;i++){topRoster.push({...monSpecToJson(roster[i]),order:i + 1,stat_total:rosterSums[i],avg_floors_played:rosterAppearances[i] / druns,avg_damage:rosterDmg[i] / druns
})
}
let lv90Count=0
for(const m of roster)if(m.level>=90)lv90Count++
return{mode:"simulate_tower",roster_count:roster.length,lv90_plus_count:lv90Count,start_floor:startFloor,runs,avg_floor:avgFl,p10_floor:p10Fl,p15_floor:p15Fl,p20_floor:p20Fl,p50_floor:p50Fl,p90_floor:p90Fl,avg_bp:sumBp / druns,milestones,top_roster:topRoster,timeline,wipe_replay:wipeTrace
}
}
function simulateTowerFromRequest(gd,req){const rawBox=[]
if(Array.isArray(req.box)){for(const item of req.box){const ms=parseMonSpec(gd,item,100,true)
ms.level=Math.min(100,ms.level)
if(resolveSpecies(gd,ms.id))rawBox.push(ms)
}
}
if(!rawBox.length)throw new Error("simulate_tower requires non-empty 'box'")
return simulateTowerSpecs(gd,rawBox,{allyShinyBonus:req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0,preserveFirstN:Math.max(0,Math.trunc(Number(req.preserve_first_n??0))),maxDex:req.max_dex!=null?Math.trunc(Number(req.max_dex)):721,maxFloor:Math.min(500,Math.max(10,req.max_floor!=null?Math.trunc(Number(req.max_floor)):500)),startFloor:Math.max(1,Math.trunc(Number(req.start_floor??1))),autoSwitch:req.auto_switch!=null?Boolean(req.auto_switch):true,isNight:Boolean(req.is_night),runs:Math.max(1,Math.trunc(Number(req.runs??100))),seed:Math.trunc(Number(req.seed??42)),weekKey:typeof req.week_key==="string"?req.week_key:""
},true
)
}
function recommendTowerFromRequest(gd,req,opts=null){const emitProgress=makeSideProgressEmitter(opts)
emitProgress(15,"筛选对战塔主力阵容")
const maxDex=req.max_dex!=null?Math.trunc(Number(req.max_dex)):721
const maxFloor=Math.min(500,Math.max(10,req.max_floor!=null?Math.trunc(Number(req.max_floor)):500))
const autoSwitch=req.auto_switch!=null?Boolean(req.auto_switch):true
const isNight=Boolean(req.is_night)
const allyShinyBonus=req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0
const seed=Math.trunc(Number(req.seed??42))
const weekKey=typeof req.week_key==="string"?req.week_key:""
const optimizeBans=req.optimize_bans!=null?Boolean(req.optimize_bans):true
const statusBansOnly=Boolean(req.status_bans_only)
const deep=isDeepSearch(req)
const preserveFirstN=Math.max(0,Math.trunc(Number(req.preserve_first_n??0)))
const finalRuns=readFinalRuns(req,deep?60:40)
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const rawPool=[]
if(Array.isArray(req.candidate_pool)){for(const item of req.candidate_pool){const m=parseMonSpec(gd,item,defaultLevel,true)
m.level=Math.min(100,m.level)
if(!resolveSpecies(gd,m.id))continue
rawPool.push(m)
}
}
if(!rawPool.length)throw new Error("recommend_tower requires non-empty candidate_pool")
const raw=[]
for(const m of rawPool){const sp=resolveSpecies(gd,m.id)
if(!sp||sp.unique)continue
if(useGrowth)projectMonGrowthInplace(gd,m,growth,100,0,false)
raw.push(m)
}
const arceusFormsSet=new Set()
const entries=raw.map(m=>{const sp=resolveSpecies(gd,m.id)
const gkey=sp&&sp.singleGroup>0?sp.singleGroup:m.id
if(gkey===493){arceusFormsSet.add(m.id)
for(const fid of m.forms)arceusFormsSet.add(fid)
}
return{spec:m,statSum:calcSixStatTotal(gd,m,allyShinyBonus),gkey}
})
entries.sort((a,b)=>b.statSum - a.statSum)
const sortedArceusForms=Array.from(arceusFormsSet).sort((a,b)=>a - b)
const roster=[]
const seenGrp=new Set()
const seenSourceUid=new Set()
for(const e of entries){if(e.spec.sourceUid&&seenSourceUid.has(e.spec.sourceUid))continue
if(!seenGrp.has(e.gkey)){seenGrp.add(e.gkey)
if(e.spec.sourceUid)seenSourceUid.add(e.spec.sourceUid)
if(e.gkey===493&&sortedArceusForms.length){e.spec.forms=sortedArceusForms.slice()
}
roster.push(e.spec)
}
}
const screenRuns=deep?6:5
const optRuns=deep?18:12
const optLimit=Math.min(roster.length,20)
if(useGrowth)for(let i=20;i<roster.length;i++){const m=roster[i]
if(m.origLevel>=1)m.level=m.origLevel
if(m.origRank>=0)m.rank=m.origRank
}
const weekFloorDeck=weekKey?new Map():null
const evalTowerMetrics=(box,rcnt)=>
simulateTowerSpecs(gd,box,{allyShinyBonus,preserveFirstN,maxDex,maxFloor,autoSwitch,isNight,runs:rcnt,seed:seed + 41,weekKey,weekFloorDeck
},false
)
const scoreTower=sr=>0.55*(0.5*(sr.p15_floor + sr.p20_floor)) + 0.45*sr.avg_floor
let curSc=scoreTower(evalTowerMetrics(roster,optRuns))
if(preserveFirstN>1){emitProgress(48,"优化前排固定槽位顺序")
const pLim=Math.min(preserveFirstN,roster.length)
for(let i=0;i<pLim;i++){for(let j=i + 1;j<pLim;j++){const tmp=roster[i]
roster[i]=roster[j]
roster[j]=tmp
const sc=scoreTower(evalTowerMetrics(roster,optRuns))
if(sc>curSc + 0.05){curSc=sc
}else{roster[j]=roster[i]
roster[i]=tmp
}
}
}
}
if(optimizeBans){emitProgress(62,"优化对战塔前排招式禁用")
for(let mi=0;mi<optLimit;mi++){if(roster[mi].banMoves.length||roster[mi].banKeys.length){roster[mi].banMoves=[]
roster[mi].banKeys=[]
}
}
curSc=scoreTower(evalTowerMetrics(roster,optRuns))
let curScreen=scoreTower(evalTowerMetrics(roster,screenRuns))
const banPasses=deep?2:1
for(let pass=0;pass<banPasses;pass++){let improved=false
for(let mi=0;mi<optLimit;mi++){const sp=resolveSpecies(gd,roster[mi].id)
if(!sp)continue
const lvCap=Math.min(100,roster[mi].level)
for(let i=sp.learnStatus.length - 1;i>=0;i--){if(sp.learnStatus[i].level>lvCap)continue
const bidx=sp.learnStatus[i].moveIdx
if(roster[mi].banMoves.includes(bidx))continue
roster[mi].banMoves.push(bidx)
roster[mi].banKeys.push(gd.moves[bidx].key)
const sc0=scoreTower(evalTowerMetrics(roster,screenRuns))
if(sc0<curScreen - 0.4){roster[mi].banMoves.pop()
roster[mi].banKeys.pop()
continue
}
const sc=scoreTower(evalTowerMetrics(roster,optRuns))
if(sc>=curSc + 0.25){curSc=sc
curScreen=sc0
improved=true
}else{roster[mi].banMoves.pop()
roster[mi].banKeys.pop()
}
}
if(pass===1&&deep&&!statusBansOnly&&mi<10){const dmgLearned=[]
for(const le of sp.learnDamaging){if(le.level<=lvCap&&!roster[mi].banMoves.includes(le.moveIdx))dmgLearned.push(le.moveIdx)
}
if(dmgLearned.length>=2){for(const bidx of dmgLearned){if(gd.moves[bidx].effAcc>=95.0)continue
roster[mi].banMoves.push(bidx)
roster[mi].banKeys.push(gd.moves[bidx].key)
const sc0=scoreTower(evalTowerMetrics(roster,screenRuns))
if(sc0<curScreen - 0.4){roster[mi].banMoves.pop()
roster[mi].banKeys.pop()
continue
}
const sc=scoreTower(evalTowerMetrics(roster,optRuns))
if(sc>=curSc + 0.3){curSc=sc
curScreen=sc0
improved=true
}else{roster[mi].banMoves.pop()
roster[mi].banKeys.pop()
}
}
}
}
}
if(!improved)break
}
}
if(useGrowth){emitProgress(84,"收敛对战塔最低养成投入")
const trimRuns=Math.max(optRuns,32)
const frontCount=Math.min(roster.length,20)
const front=roster.slice(0,frontCount)
const tail=roster.slice(frontCount)
trimSideModeGrowth(gd,front,growth,f=>evalTowerMetrics([...f,...tail],trimRuns),(cand,peak,stepUnits)=>{const cGuar=0.5*(cand.p15_floor + cand.p20_floor)
const pGuar=0.5*(peak.p15_floor + peak.p20_floor)
return cGuar>=pGuar - 1.0&&cand.avg_floor>=peak.avg_floor - Math.max(0.8,0.45*stepUnits)
}
)
for(let i=0;i<frontCount;i++)roster[i]=front[i]
if(preserveFirstN===0){roster.sort((a,b)=>calcSixStatTotal(gd,b,allyShinyBonus) - calcSixStatTotal(gd,a,allyShinyBonus))
}
}
emitProgress(92,"高精度对战塔层数复核")
const boxArr=roster.map(monSpecToJson)
const simOut=simulateTowerSpecs(gd,roster,{allyShinyBonus,preserveFirstN,maxDex,maxFloor,autoSwitch,isNight,runs:finalRuns,seed,weekKey,weekFloorDeck
},true
)
const topTeam=[]
for(let i=0;i<roster.length;i++){if(roster[i].level>=40||topTeam.length<6){topTeam.push(boxArr[i])
if(topTeam.length>=20)break
}
}
return{mode:"recommend_tower",team:topTeam,full_roster_count:roster.length,sim:simOut
}
}
const TYPE_NAME_LIST=["normal","fire","water","grass","electric","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"]
const UG_FIGHT_MONEY=[100,150,200,250,300,350,350]
const UG_WALL_MONEY_AMT=[150,300,450,600,800,1000,1000]
const UG_WALL_MONEY_W=[800,765,730,709.5,653,617,617]
const UG_WALL_SHARD_AMT=[1,1,1,1,2,2,2]
const UG_GUARD_SHARDS=[1,1,1,1,2,3,3]
const UG_RARE_CANDY_W=[2,2,6,6,12,12,12]
const UG_EVO_CROSS_W=[0,0,0.25,0.75,1.0,1.0,1.0]
const UG_EVO_SINNOH_W=[0,0.3,1.4,2.6,3.0,3.0,3.0]
const UG_GEODE0_W=[3.2,2.8,2.0,2.0,1.0,1.0,1.0]
const UG_GEODE1_W=[0.6,2.0,2.8,3.2,2.8,2.8,2.8]
const UG_GEODE2_W=[0,0,1.0,1.6,2.8,3.4,3.4]
const UG_GEODE3_W=[0,0,0,0,0.9,2.4,2.4]
const UG_GEODE4_W=[0,0,0,0,0,0.1,0.3]
const UG_FOSSIL_W=[0,0,0,2.0,3.0,4.0,4.0]
const UG_PLATE_W=[0,0.15,0.6,0.6,1.2,1.2,1.2]
function buildUndergroundEnemyPools(gd,themeTids,maxDex){const hasThemeType=sp=>{for(let i=0;i<themeTids.length;i++)if(sp.hasType(themeTids[i]))return true
return false
}
const wildPool=[]
let guardPool=[]
for(const pid of gd.allSpeciesIds){const sp=resolveSpecies(gd,pid)
if(!sp)continue
if(isFinalNonLegendInDex(gd,sp,1,maxDex,true)&&hasThemeType(sp))wildPool.push(pid)
if(isFinalNonLegendInDex(gd,sp,387,493,true)&&hasThemeType(sp))guardPool.push(pid)
}
wildPool.sort((a,b)=>a - b)
guardPool.sort((a,b)=>speciesBst(resolveSpecies(gd,b)) - speciesBst(resolveSpecies(gd,a)))
if(guardPool.length>10)guardPool.length=10
if(!wildPool.length)throw new Error("Empty Underground wild pool")
if(!guardPool.length)guardPool=wildPool.slice()
return{wildPool,guardPool}
}
function parseUgThemeTypes(raw){const themeTids=[]
const themeArr=[]
if(Array.isArray(raw)){for(const v of raw){const tn=String(v||"")
const tid=TYPE_NAME_LIST.indexOf(tn)
if(tid>=0){themeTids.push(tid)
themeArr.push(tn)
}
}
}
if(!themeTids.length){themeTids.push(0,11,9)
themeArr.push("normal","bug","flying")
}
return{themeTids,themeArr}
}
function quantileType7Round(sortedArr,q){const n=sortedArr.length
if(n<=0)return 0
if(n===1)return sortedArr[0]
const pos=(n - 1)*q
const lo=Math.floor(pos)
const hi=Math.min(n - 1,lo + 1)
const frac=pos - lo
return jsRound(sortedArr[lo] + (sortedArr[hi] - sortedArr[lo])*frac)
}
// ---- 地下模拟的共享记录 ----
// 每 10 层守护者之前队伍会满状态重置，之后的路段与从哪层出发无关：同一支队伍的各个出发层共用这些路段；
// 敌人数据、单只宝可梦对敌人的换人评分也跨队伍共用
const UG_SEG_TEAMS=new Map()
const UG_SEG_ENEMIES={sig:"",map:new Map(),monIds:new Map(),gd:null}
function ugMonSig(m){
return`${m.id}:${m.level}:${m.rank}:${m.shiny?1:0}:${m.shinyBonus}:${m.statMult}:${m.taste?JSON.stringify(m.taste):""}:${(m.banMoves||[]).slice().sort().join("+")}:${m.unequipMega?1:0}`
}
function ugSegStore(key){
let store=UG_SEG_TEAMS.get(key)
if(store){
UG_SEG_TEAMS.delete(key)
}else{
store=new Map()
if(UG_SEG_TEAMS.size>=400)UG_SEG_TEAMS.delete(UG_SEG_TEAMS.keys().next().value)
}
UG_SEG_TEAMS.set(key,store)
return store
}
function simulateUndergroundSpecs(gd,team,params,fullOutput=true){const cfg=gd.cfg
const themeTids=params.themeTids
const startFloor=params.startFloor
const maxFloor=Math.min(cfg.ugFloors,Math.max(startFloor,params.maxFloor))
const maxDex=params.maxDex??721
const isNight=Boolean(params.isNight)
const arceusOut=params.arceusOut!==undefined?Boolean(params.arceusOut):true
const allyShinyBonus=params.allyShinyBonus?? -1.0
const runs=Math.max(1,Math.trunc(params.runs??200))
const runOffset=Math.max(0,Math.trunc(params.runOffset??0))
const seed=Math.trunc(params.seed??42)
const officialDuration=Boolean(params.officialDuration)
const skipReplay=Boolean(params.skipReplay)
const returnRawAcc=Boolean(params.returnRawAcc)
const prevRawAcc=params.prevRawAcc&&typeof params.prevRawAcc==="object"?params.prevRawAcc:null
const trackMonStats=params.trackMonStats!==undefined?Boolean(params.trackMonStats):Boolean(fullOutput)
const regionXpMult=params.regionXpMult>0?Number(params.regionXpMult):cfg.regionXpSinnoh||1.35
const allyLevelCap=Math.max(1,Math.min(cfg.maxLevel||100,Math.trunc(Number(params.allyLevelCap)||cfg.maxLevel||100)))
let wildPool=params.wildPool
let guardPool=params.guardPool
if(!wildPool||!guardPool){const pools=buildUndergroundEnemyPools(gd,themeTids,maxDex)
wildPool=pools.wildPool
guardPool=pools.guardPool
}
let startBonus=1.0
for(const[sbFloor,sbVal]of cfg.ugStartBonus){if(startFloor>=sbFloor)startBonus=sbVal
}
let baseWallMs=cfg.ugWallMs
let officialWallMs=cfg.ugWallMs
for(const[wfFloor,wfMs]of cfg.ugWallFrom){if(startFloor>=wfFloor)baseWallMs=wfMs
if(startFloor===wfFloor)officialWallMs=wfMs
}
const officialStepMs=cfg.ugStepMs||2800.0
const ugBand=F=>{if(F>=200)return 6
if(F>=150)return 5
if(F>=100)return 4
if(F>=75)return 3
if(F>=50)return 2
if(F>=25)return 1
return 0
}
const ugCapFl=Math.ceil((100.0 - cfg.ugLv0) / cfg.ugStep) + 1
const ugWildSm=F=>{if(cfg.ugHasFoeRanks){const fullAt=cfg.ugFoeRanksFrom + cfg.rankMax*cfg.ugFoeRanksEvery
return 1.0 + Math.max(0,F - fullAt)*cfg.ugFoeRanksAfter
}
return 1.0 + cfg.ugOver*Math.max(0,Math.min(F,cfg.ugDeepFrom) - ugCapFl) + cfg.ugDeepOver*Math.max(0,F - cfg.ugDeepFrom)
}
const ugFoeRanks=F=>{if(!cfg.ugHasFoeRanks||F<cfg.ugFoeRanksFrom)return{low:0,high:0,p:1.0}
const t=(F - cfg.ugFoeRanksFrom) / cfg.ugFoeRanksEvery
const rmax=cfg.rankMax
if(t>=rmax)return{low:rmax,high:rmax,p:1.0}
const high=Math.floor(t) + 1
return{low:high - 1,high,p:t - Math.floor(t)}
}
const rollUgWildRank=(fr,rng)=>{if(fr.high<=0)return 0
if(fr.p>=1.0||fr.low===fr.high||rng.nextDouble()<fr.p)return fr.high
return fr.low
}
const effLootMult=startBonus*cfg.ugLootMult
const prevFloors=prevRawAcc?.clearedFloors||null
const prevCount=prevFloors?prevFloors.length:0
const totalRuns=prevCount + runs
const clearedFloors=new Int32Array(totalRuns)
if(prevFloors)clearedFloors.set(prevFloors,0)
let sumMs=prevRawAcc?prevRawAcc.sumMs:0.0
let expMoney=prevRawAcc?prevRawAcc.expMoney:0.0
let expShards=prevRawAcc?prevRawAcc.expShards:0.0
let expRc=prevRawAcc?prevRawAcc.expRc:0.0
let expEvoSinnoh=prevRawAcc?prevRawAcc.expEvoSinnoh:0.0
let expEvoCross=prevRawAcc?prevRawAcc.expEvoCross:0.0
const expGeode=prevRawAcc?prevRawAcc.expGeode.slice():[0.0,0.0,0.0,0.0,0.0]
let expFossil=prevRawAcc?prevRawAcc.expFossil:0.0
let expPlate=prevRawAcc?prevRawAcc.expPlate:0.0
const mDmg=trackMonStats?(prevRawAcc?.mDmg?new Float64Array(prevRawAcc.mDmg):new Float64Array(team.length)):null
const mTaken=trackMonStats&&fullOutput?(prevRawAcc?.mTaken?new Float64Array(prevRawAcc.mTaken):new Float64Array(team.length)):null
const mKo=trackMonStats?(prevRawAcc?.mKo?new Float64Array(prevRawAcc.mKo):new Float64Array(team.length)):null
let totalFights=prevRawAcc?.totalFights?Number(prevRawAcc.totalFights):0
const ugTpl=parseBattleSpec(gd,{kind:"trainer",is_night:isNight,level_cap:100,auto_switch:true,heal_before:false,ally_shiny_bonus:allyShinyBonus>=0.0?allyShinyBonus:null,enemies:[{id:wildPool[0],level:30}]
})
const ugPbTpl=prepareBattle(gd,ugTpl,team)
const wpb=clonePreparedBattleShallow(ugPbTpl)
wpb.spec=cloneBattleSpecForMutation(ugPbTpl.spec)
wpb.allyInit=ugPbTpl.allyInit
wpb.hasTeamCache=ugPbTpl.hasTeamCache
wpb.noMvCache=true
wpb.matchupTable=wpb.allyInit.length>1?Array.from({length:wpb.allyInit.length},()=>new Float64Array(1)):null
let canGainUgXp=false
for(let i=0;i<team.length;i++){if(!team[i].isLent&&team[i].level<allyLevelCap){canGainUgXp=true
break
}
}
const ugEnemyCache=params.ugEnemyCache instanceof Map?params.ugEnemyCache:new Map()
const ugCacheScopeSig=`${isNight?1:0}:${canGainUgXp?1:0}:${allyShinyBonus}:${team.map(tm=>`${tm.id}:${tm.level}:${tm.rank}:${tm.shiny?1:0}:${tm.shinyBonus}:${tm.banKeys.join("+")}`).join("|")}`
if(ugEnemyCache._ugScopeSig!==ugCacheScopeSig){ugEnemyCache.clear()
ugEnemyCache._ugScopeSig=ugCacheScopeSig
}
const levelIds=team.map(()=>new Map())
const prepareUgEnemy=(foeId,flv,sm,foeRank,suffixId,F,isGuard=false)=>{
if(canGainUgXp&&!suffixId&&wpb.matchupTable){
const E=UG_SEG_ENEMIES
const enemySig=`${isNight?1:0}:${allyShinyBonus}:${team.length}`
if(E.gd!==gd||E.sig!==enemySig||E.map.size>20000){
E.gd=gd
E.sig=enemySig
E.map=new Map()
E.monIds=new Map()
for(const ids of levelIds)ids.clear()
}
const key=foeId*32768 + F*16 + foeRank*2 + (isGuard?1:0)
let c=E.map.get(key)
if(!c){
const e=wpb.spec.enemies[0]
e.id=foeId
e.level=flv
e.rank=foeRank
e.statMult=sm
buildEnemyCacheForPreparedBattle(gd,wpb)
c={rt:wpb.enemyInit[0],mm:[]}
E.map.set(key,c)
}
wpb.enemyInit[0]=c.rt
wpb.hasEnemyCache=true
for(let i=0;i<team.length;i++){
let id=levelIds[i].get(curLv[i])
if(id===undefined){
const sig=ugMonSig({...team[i],level:curLv[i]})
id=E.monIds.get(sig)
if(id===undefined)E.monIds.set(sig,id=E.monIds.size)
levelIds[i].set(curLv[i],id)
}
let v=c.mm[id]
if(v===undefined)c.mm[id]=v=matchupXt(gd,runAllyInit[i],c.rt,wpb.weatherMults)
wpb.matchupTable[i][0]=v
}
wpb.hasTeamCache=true
return
}
if(suffixId)wpb.spec.id=`ug_F${F}${suffixId}`
const e=wpb.spec.enemies[0]
e.id=foeId
e.level=flv
e.rank=foeRank
e.statMult=sm
const cacheKey=foeId*32768 + F*16 + foeRank*2 + (isGuard?1:0)
let cached=ugEnemyCache.get(cacheKey)
if(!cached){buildEnemyCacheForPreparedBattle(gd,wpb)
const enemyRt=wpb.enemyInit[0]
let m0=0.0
let m1=0.0
let m2=0.0
if(!canGainUgXp&&ugPbTpl.allyInit.length>1&&enemyRt){m0=matchupXt(gd,ugPbTpl.allyInit[0],enemyRt,wpb.weatherMults)
m1=matchupXt(gd,ugPbTpl.allyInit[1],enemyRt,wpb.weatherMults)
if(ugPbTpl.allyInit.length>2){m2=matchupXt(gd,ugPbTpl.allyInit[2],enemyRt,wpb.weatherMults)
}
}
cached={enemyRt,m0,m1,m2}
ugEnemyCache.set(cacheKey,cached)
}
wpb.enemyInit[0]=cached.enemyRt
wpb.hasEnemyCache=true
if(canGainUgXp){wpb.hasTeamCache=false
}else if(wpb.matchupTable){wpb.matchupTable[0][0]=cached.m0
wpb.matchupTable[1][0]=cached.m1
if(wpb.allyInit.length>2)wpb.matchupTable[2][0]=cached.m2
wpb.hasTeamCache=true
}
}
const curLv=canGainUgXp?new Int32Array(team.length):null
const curXp=canGainUgXp?new Float64Array(team.length):null
const runAllyInit=canGainUgXp?new Array(team.length):null
const xpForNextUg=(lv,rank)=>{const ht=Math.floor(0.8*Math.pow(lv,2.4) + 10.0)
const g=lv>cfg.xpGrowthFrom?Math.pow(cfg.xpLevelGrowth,lv - cfg.xpGrowthFrom):1.0
const rk=Math.min(cfg.rankMax,Math.max(0,rank))
return Math.max(1,Math.trunc(Math.floor(ht*g*cfg.xpScale*regionXpMult*Math.pow(cfg.ugRankXp,rk))))
}
const awardUgBattleXp=(alliesArr,origSlotsArr,foeId,flv,activeAllyMask)=>{let anyNeed=false
for(let i=0;i<team.length;i++){if(!team[i].isLent&&curLv[i]<allyLevelCap){anyNeed=true
break
}
}
if(!anyNeed)return
const lowMult=flv<cfg.xpLowBelow?1.0 + (cfg.xpLowMax - 1.0)*Math.min(1.0,(cfg.xpLowBelow - flv) / Math.max(1.0,cfg.xpLowBelow - 2.0)):1.0
const lvlXp=Math.floor(0.8*Math.pow(flv,2.4) + 10.0)
const foeSp=resolveSpecies(gd,foeId)
const baseExp=foeSp&&foeSp.baseExp>0?foeSp.baseExp:cfg.xpBaseRef
const baseBattleXp=lowMult*(lvlXp / cfg.xpWinsPerLevel)*Math.sqrt(baseExp / cfg.xpBaseRef)*1.5
const capLv=wpb.effectiveLevelCap>0?wpb.effectiveLevelCap:100
for(let k=0;k<alliesArr.length;k++){const os=origSlotsArr[k]
if(os<0||os>=team.length||team[os].isLent||curLv[os]>=allyLevelCap)continue
const isActive=(activeAllyMask&(1<<k))!==0
const gain=Math.trunc(jsRound(baseBattleXp*(isActive?cfg.xpActiveBonus:1.0)))
curXp[os] +=gain
let leveled=false
while(curLv[os]<allyLevelCap){const need=xpForNextUg(curLv[os],team[os].rank)
if(curXp[os]<need)break
curXp[os] -=need
curLv[os] +=1
leveled=true
}
if(curLv[os]>=allyLevelCap)curXp[os]=0
if(leveled){const newLv=curLv[os]
const newFlv=Math.min(newLv,capLv)
const tplRt=runAllyInit[os]
tplRt.spec.level=newLv
const newStats=calcStats(gd,tplRt.sp,tplRt.spec,newFlv,true,0,wpb.spec.allyShinyBonus)
const newMaxHp=calcMaxHp(gd,newStats,newFlv,false,1.0)
tplRt.flv=newFlv
tplRt.stats=newStats
tplRt.maxHp=newMaxHp
tplRt.hp=newMaxHp
const al=alliesArr[k]
const oldMaxHp=al.maxHp
al.spec.level=newLv
al.flv=newFlv
al.stats=newStats
al.maxHp=newMaxHp
al.hp=al.hp>0?al.hp + (newMaxHp - oldMaxHp):0
}
}
}
const resetUgParty=(allies,origSlots,preservePity=false)=>{const prevPity=new Array(team.length).fill(false)
if(preservePity&&allies.length===team.length&&origSlots.length===team.length){for(let k=0;k<allies.length;k++){const os=origSlots[k]
if(os>=0&&os<team.length&&allies[k].hp>0){prevPity[os]=allies[k].missPity
}
}
}
if(!canGainUgXp){initAllyRuntimesFromPrepared(ugPbTpl,allies)
}else{if(!preservePity){for(let i=0;i<team.length;i++){const baseRt=cloneRuntime(ugPbTpl.allyInit[i])
baseRt.spec={...baseRt.spec,level:team[i].level}
runAllyInit[i]=baseRt
curLv[i]=team[i].level
curXp[i]=!team[i].isLent&&team[i].level<allyLevelCap?Math.max(0,team[i].xp||0):0
}
}
allies.length=team.length
for(let i=0;i<team.length;i++){const rt=cloneRuntime(runAllyInit[i])
rt.spec=runAllyInit[i].spec
allies[i]=rt
}
}
origSlots.length=team.length
for(let i=0;i<team.length;i++){origSlots[i]=i
allies[i].missPity=prevPity[i]
}
}
const shuffleAliveParty=(allies,origSlots,rng)=>{for(let i=allies.length - 1;i>0;i--){const j=rng.nextIndex(i + 1)
const tmpA=allies[i]
allies[i]=allies[j]
allies[j]=tmpA
const tmpS=origSlots[i]
origSlots[i]=origSlots[j]
origSlots[j]=tmpS
}
for(let k=0;k<allies.length;k++){allies[k].slotIdx=k
}
}
const allies=[]
const origSlots=[]
const useSegments=!trackMonStats&&(!fullOutput||(officialDuration&&skipReplay))
if(useSegments){
const monSigs=team.map(ugMonSig)
const storeHead=`${seed}|${isNight?1:0}|${allyShinyBonus}|${wildPool.join()}|${guardPool.join()}|`
const store=ugSegStore(storeHead + monSigs.join("|") + (canGainUgXp?`|xp${regionXpMult}:${allyLevelCap}:${team.map(m=>m.xp||0).join()}`:""))
const capLvOf=i=>(team[i].isLent?team[i].level:Math.max(team[i].level,allyLevelCap))
const cappedStore=canGainUgXp?ugSegStore(storeHead + team.map((m,i)=>ugMonSig({...m,level:capLvOf(i)})).join("|")):store
const segLevelIds=team.map(()=>new Map())
const resetCapped=()=>{
for(let i=0;i<team.length;i++){
const rt=cloneRuntime(ugPbTpl.allyInit[i])
rt.spec={...rt.spec,level:capLvOf(i)}
const flv=Math.min(capLvOf(i),wpb.effectiveLevelCap>0?wpb.effectiveLevelCap:100)
if(flv!==rt.flv){
rt.flv=flv
rt.stats=calcStats(gd,rt.sp,rt.spec,flv,true,0,wpb.spec.allyShinyBonus)
rt.maxHp=calcMaxHp(gd,rt.stats,flv,false,1.0)
rt.hp=rt.maxHp
}
runAllyInit[i]=rt
curLv[i]=capLvOf(i)
curXp[i]=0
}
allies.length=0
resetUgParty(allies,origSlots,true)
}
const allCapped=()=>{
for(let i=0;i<team.length;i++)if(!team[i].isLent&&curLv[i]<allyLevelCap)return false
return true
}
const E=UG_SEG_ENEMIES
const enemySig=`${isNight?1:0}:${allyShinyBonus}:${team.length}`
if(E.gd!==gd||E.sig!==enemySig||E.map.size>20000){
E.gd=gd
E.sig=enemySig
E.map=new Map()
E.monIds=new Map()
}
const monIds=monSigs.map(sig=>{
let id=E.monIds.get(sig)
if(id===undefined)E.monIds.set(sig,id=E.monIds.size)
return id
})
const loadEnemy=(foeId,flv,sm,foeRank,F,isGuard)=>{
const key=foeId*32768 + F*16 + foeRank*2 + (isGuard?1:0)
let c=E.map.get(key)
if(!c){
const e=wpb.spec.enemies[0]
e.id=foeId
e.level=flv
e.rank=foeRank
e.statMult=sm
buildEnemyCacheForPreparedBattle(gd,wpb)
c={rt:wpb.enemyInit[0],mm:[]}
E.map.set(key,c)
}
wpb.enemyInit[0]=c.rt
wpb.hasEnemyCache=true
if(wpb.matchupTable){
for(let i=0;i<team.length;i++){
let id=monIds[i]
if(canGainUgXp){
id=segLevelIds[i].get(curLv[i])
if(id===undefined){
const sig=ugMonSig({...team[i],level:curLv[i]})
id=E.monIds.get(sig)
if(id===undefined)E.monIds.set(sig,id=E.monIds.size)
segLevelIds[i].set(curLv[i],id)
}
}
let v=c.mm[id]
if(v===undefined)c.mm[id]=v=matchupXt(gd,canGainUgXp?runAllyInit[i]:ugPbTpl.allyInit[i],c.rt,wpb.weatherMults)
wpb.matchupTable[i][0]=v
}
wpb.hasTeamCache=true
}
}
// 从 from 层打到下一个守护者之前；atGuard=true 表示从 from 层的守护者战开始
// 结果依次为：失败前最高层（-1=通过）、步数、完成层的步行系数和、完成层数、最后一层待计入的步行系数
const runSegment=(from,atGuard,runIdx,out)=>{
if(canGainUgXp&&atGuard)resetCapped()
else resetUgParty(allies,origSlots,false)
let steps=0.0
let slow=0.0
let floors=0
let highest=from - 1
let pend=0.0
let F=from
let rng=null
const finish=lost=>{
out.push(lost?highest: -1,steps,slow,floors,pend,F)
}
if(atGuard){
rng=new Rng((seed + Math.imul(F,2654435761) + 97531)|0,runIdx)
const flv=Math.min(100,jsRound(cfg.ugLv0 + cfg.ugStep*(F - 1)))
steps +=1.0 + cfg.ugCamp
const gid=guardPool[rng.nextIndex(guardPool.length)]
shuffleAliveParty(allies,origSlots,rng)
loadEnemy(gid,flv,cfg.ugGuardMult*ugWildSm(F),ugFoeRanks(F).high,F,true)
const gbo=runBattleInplace(gd,wpb,allies,rng,false,null)
steps +=gbo._advSteps??gbo.rounds*2 + 1
if(!gbo.won)return finish(true)
highest=F
floors=1
F++
}
for(;F<=maxFloor;F++){
rng=new Rng((seed + Math.imul(F,2654435761))|0,runIdx)
let alive=0
for(let i=0;i<allies.length;i++)if(allies[i].hp>0)alive++
if(alive<=0)return finish(true)
const flv=Math.min(100,jsRound(cfg.ugLv0 + cfg.ugStep*(F - 1)))
const sm=ugWildSm(F)
const fr=ugFoeRanks(F)
let fights=1
for(let n=0;n<fights;n++){
const foe=wildPool[rng.nextIndex(wildPool.length)]
const rk=rollUgWildRank(fr,rng)
shuffleAliveParty(allies,origSlots,rng)
loadEnemy(foe,flv,sm,rk,F,false)
const bo=runBattleInplace(gd,wpb,allies,rng,false,null)
steps +=bo._advSteps??bo.rounds*2 + 1
if(!bo.won)return finish(true)
if(canGainUgXp)awardUgBattleXp(allies,origSlots,foe,flv,bo.activeAllyMask)
if(n===0&&cfg.ugExtraMax>0&&F>cfg.ugExtraFrom){
const span=Math.max(1,cfg.ugExtraTo - cfg.ugExtraFrom)
const ft=cfg.ugExtraMax*Math.min(1.0,(F - cfg.ugExtraFrom) / span)
const frac=ft - Math.floor(ft)
fights +=Math.floor(ft) + (frac>0.0&&rng.nextDouble()<frac?1:0)
}
}
const walk=cfg.ugWallSlow[Math.min(3,Math.max(0,alive))]
if(F%cfg.ugGuardEvery===0){
if(!canGainUgXp||allCapped()){
pend=walk
return finish(false)
}
resetUgParty(allies,origSlots,true)
steps +=1.0 + cfg.ugCamp
const gid=guardPool[rng.nextIndex(guardPool.length)]
shuffleAliveParty(allies,origSlots,rng)
loadEnemy(gid,flv,cfg.ugGuardMult*sm,fr.high,F,true)
const gbo=runBattleInplace(gd,wpb,allies,rng,false,null)
steps +=gbo._advSteps??gbo.rounds*2 + 1
if(!gbo.won)return finish(true)
awardUgBattleXp(allies,origSlots,gid,flv,gbo.activeAllyMask)
}else if(rng.nextDouble()<cfg.ugCamp){
resetUgParty(allies,origSlots,true)
steps +=1.0
}
highest=F
floors++
slow +=walk
}
finish(false)
}
const easyBelow=Math.trunc(Number(params.easyBelow)||0)
const easyRuns=Math.max(2,Math.trunc(Number(params.easyRuns)||4))
const segmentOf=(from,atGuard,runIdx)=>{
if(from<easyBelow&&(atGuard||!canGainUgXp))runIdx=runIdx%easyRuns
const key=atGuard?from: -from
const own=atGuard?cappedStore:store
let list=own.get(key)
if(!list)own.set(key,list=[])
let rec=list[runIdx]
if(!rec){
rec=[]
runSegment(from,atGuard,runIdx,rec)
list[runIdx]=rec
}
return rec
}
const doneAt=fullOutput?new Int32Array(maxFloor + 2):null
for(let r=0;r<runs;r++){
const runIdx=runOffset + r
let rec=segmentOf(startFloor,false,runIdx)
let steps=rec[1]
let slow=rec[2]
let floors=rec[3]
let highest=0
let G=rec[0]<0?rec[5]:0
for(;;){
if(rec[0]>=0||G>maxFloor){
highest=rec[0]>=0?rec[0]:maxFloor
break
}
const walk=rec[4]
rec=segmentOf(G,true,runIdx)
steps +=rec[1]
if(rec[3]>0){
slow +=walk + rec[2]
floors +=rec[3]
}
G +=cfg.ugGuardEvery
}
// 出发层第一战就输时，最高层记为出发层的前一层
if(highest<startFloor - 1)highest=startFloor - 1
clearedFloors[prevCount + r]=highest
sumMs +=(Math.round(steps + floors*cfg.ugFloorExtra + (officialWallMs*slow) / officialStepMs) + 1)*officialStepMs
if(doneAt)doneAt[highest + 1]++
}
if(fullOutput){
let left=runs
for(let F=startFloor;F<=maxFloor;F++){
left -=doneAt[F]
if(left<=0)break
const isGuard=F%cfg.ugGuardEvery===0
const b=ugBand(F)
const wTot=cfg.ugWallTotalFull[b] - (arceusOut?0.0:UG_PLATE_W[b])
const gTot=cfg.ugGuardTotalFull[b] - (arceusOut?0.0:UG_PLATE_W[b])
const wRolls=2.0*effLootMult
const gRolls=isGuard?2.0*effLootMult:0.0
const rate=w=>left*(wRolls*(w / wTot) + (gTot>0.0?gRolls*(w / gTot):0.0))
expMoney +=left*(UG_FIGHT_MONEY[b]*effLootMult + wRolls*(UG_WALL_MONEY_W[b] / wTot)*UG_WALL_MONEY_AMT[b])
expShards +=left*(wRolls*(20.0 / wTot)*UG_WALL_SHARD_AMT[b] + (isGuard?UG_GUARD_SHARDS[b]*effLootMult:0.0))
expRc +=rate(UG_RARE_CANDY_W[b])
expEvoSinnoh +=rate(UG_EVO_SINNOH_W[b])
expEvoCross +=rate(UG_EVO_CROSS_W[b])
expGeode[0] +=rate(UG_GEODE0_W[b])
expGeode[1] +=rate(UG_GEODE1_W[b])
expGeode[2] +=rate(UG_GEODE2_W[b])
expGeode[3] +=rate(UG_GEODE3_W[b])
expGeode[4] +=rate(UG_GEODE4_W[b])
expFossil +=rate(UG_FOSSIL_W[b])
if(arceusOut)expPlate +=rate(UG_PLATE_W[b])
}
}
}else for(let r=0;r<runs;r++){const seedRunIdx=runOffset + r
const runRng=new Rng(seed,seedRunIdx)
resetUgParty(allies,origSlots,false)
let highest=startFloor - 1
let runMs=0.0
let offSteps=0.0
let offExtra=0.0
let offLastAt=0
for(let F=startFloor;F<=maxFloor;F++){const rng=officialDuration?new Rng((seed + Math.imul(F,2654435761))|0,seedRunIdx):runRng
let aliveBefore=0
for(let i=0;i<allies.length;i++)if(allies[i].hp>0)aliveBefore++
if(aliveBefore<=0)break
const flv=Math.min(100,jsRound(cfg.ugLv0 + cfg.ugStep*(F - 1)))
const smWild=ugWildSm(F)
const fr=ugFoeRanks(F)
const wildId=wildPool[rng.nextIndex(wildPool.length)]
const wildRk=rollUgWildRank(fr,rng)
shuffleAliveParty(allies,origSlots,rng)
prepareUgEnemy(wildId,flv,smWild,wildRk,null,F,false)
const wbo=runBattleInplace(gd,wpb,allies,rng,trackMonStats,null)
totalFights +=1
if(officialDuration)offSteps +=wbo._advSteps??wbo.rounds*2 + 1
if(trackMonStats){for(let k=0;k<allies.length&&k<wbo.monStats.length;k++){const os=origSlots[k]
mDmg[os] +=wbo.monStats[k].damageDealt
if(mTaken)mTaken[os] +=wbo.monStats[k].damageTaken
if(wbo.monStats[k].ko)mKo[os] +=1.0
}
}
if(!wbo.won)break
if(canGainUgXp)awardUgBattleXp(allies,origSlots,wildId,flv,wbo.activeAllyMask)
let battleSteps=wbo.rounds*2
let extraLost=false
if(cfg.ugExtraMax>0&&F>cfg.ugExtraFrom){const span=Math.max(1,cfg.ugExtraTo - cfg.ugExtraFrom)
const ft=cfg.ugExtraMax*Math.min(1.0,(F - cfg.ugExtraFrom) / span)
const frac=ft - Math.floor(ft)
const extraCnt=Math.floor(ft) + (frac>0.0&&rng.nextDouble()<frac?1:0)
for(let ef=0;ef<extraCnt;ef++){const eid=wildPool[rng.nextIndex(wildPool.length)]
const erk=rollUgWildRank(fr,rng)
shuffleAliveParty(allies,origSlots,rng)
prepareUgEnemy(eid,flv,smWild,erk,null,F,false)
const ebo=runBattleInplace(gd,wpb,allies,rng,trackMonStats,null)
totalFights +=1
if(officialDuration)offSteps +=ebo._advSteps??ebo.rounds*2 + 1
if(trackMonStats){for(let k=0;k<allies.length&&k<ebo.monStats.length;k++){const os=origSlots[k]
mDmg[os] +=ebo.monStats[k].damageDealt
if(mTaken)mTaken[os] +=ebo.monStats[k].damageTaken
if(ebo.monStats[k].ko)mKo[os] +=1.0
}
}
if(!ebo.won){extraLost=true
break
}
if(canGainUgXp)awardUgBattleXp(allies,origSlots,eid,flv,ebo.activeAllyMask)
battleSteps +=ebo.rounds*2
}
}
if(extraLost)break
const isGuard=F%cfg.ugGuardEvery===0
if(isGuard){resetUgParty(allies,origSlots,true)
if(officialDuration)offSteps +=1.0 + cfg.ugCamp
const gid=guardPool[rng.nextIndex(guardPool.length)]
shuffleAliveParty(allies,origSlots,rng)
prepareUgEnemy(gid,flv,cfg.ugGuardMult*smWild,fr.high,null,F,true)
const gbo=runBattleInplace(gd,wpb,allies,rng,trackMonStats,null)
totalFights +=1
if(officialDuration)offSteps +=gbo._advSteps??gbo.rounds*2 + 1
if(trackMonStats){for(let k=0;k<allies.length&&k<gbo.monStats.length;k++){const os=origSlots[k]
mDmg[os] +=gbo.monStats[k].damageDealt
if(mTaken)mTaken[os] +=gbo.monStats[k].damageTaken
if(gbo.monStats[k].ko)mKo[os] +=1.0
}
}
if(!gbo.won)break
if(canGainUgXp)awardUgBattleXp(allies,origSlots,gid,flv,gbo.activeAllyMask)
battleSteps +=gbo.rounds*2
}else if(rng.nextDouble()<cfg.ugCamp){resetUgParty(allies,origSlots,true)
if(officialDuration)offSteps +=1.0
}
highest=F
if(officialDuration){offExtra +=cfg.ugFloorExtra + (officialWallMs*cfg.ugWallSlow[Math.min(3,Math.max(0,aliveBefore))]) / officialStepMs
offLastAt=Math.round(offSteps + offExtra)
}
if(fullOutput){if(!officialDuration){runMs +=2800.0*(battleSteps + cfg.ugFloorExtra) + baseWallMs*cfg.ugWallSlow[Math.min(3,aliveBefore)]
}
const b=ugBand(F)
const wTot=cfg.ugWallTotalFull[b] - (arceusOut?0.0:UG_PLATE_W[b])
const gTot=cfg.ugGuardTotalFull[b] - (arceusOut?0.0:UG_PLATE_W[b])
const wRolls=2.0*effLootMult
const gRolls=isGuard?2.0*effLootMult:0.0
const rate=w=>wRolls*(w / wTot) + (gTot>0.0?gRolls*(w / gTot):0.0)
expMoney +=UG_FIGHT_MONEY[b]*effLootMult + wRolls*(UG_WALL_MONEY_W[b] / wTot)*UG_WALL_MONEY_AMT[b]
expShards +=wRolls*(20.0 / wTot)*UG_WALL_SHARD_AMT[b] + (isGuard?UG_GUARD_SHARDS[b]*effLootMult:0.0)
expRc +=rate(UG_RARE_CANDY_W[b])
expEvoSinnoh +=rate(UG_EVO_SINNOH_W[b])
expEvoCross +=rate(UG_EVO_CROSS_W[b])
expGeode[0] +=rate(UG_GEODE0_W[b])
expGeode[1] +=rate(UG_GEODE1_W[b])
expGeode[2] +=rate(UG_GEODE2_W[b])
expGeode[3] +=rate(UG_GEODE3_W[b])
expGeode[4] +=rate(UG_GEODE4_W[b])
expFossil +=rate(UG_FOSSIL_W[b])
if(arceusOut)expPlate +=rate(UG_PLATE_W[b])
}
}
clearedFloors[prevCount + r]=highest
if(officialDuration){const endSteps=highest>=maxFloor?offLastAt:Math.max(offLastAt,Math.round(offSteps + offExtra))
sumMs +=(endSteps + 1)*officialStepMs
}else{sumMs +=runMs
}
}
const sortedFl=Array.from(clearedFloors).sort((a,b)=>a - b)
let sumFl=0
for(let r=0;r<totalRuns;r++)sumFl +=clearedFloors[r]
const avgFl=sumFl / totalRuns
const p10Fl=quantileType7Round(sortedFl,0.1)
const p15Fl=quantileType7Round(sortedFl,0.15)
const p20Fl=quantileType7Round(sortedFl,0.2)
const p50Fl=quantileType7Round(sortedFl,0.5)
const p90Fl=quantileType7Round(sortedFl,0.9)
if(!fullOutput){return{avg_floor:avgFl,p10_floor:p10Fl,p15_floor:p15Fl,p20_floor:p20Fl,p50_floor:p50Fl,p90_floor:p90Fl,...(returnRawAcc?{_rawAcc:{clearedFloors,sumMs,expMoney,expShards,expRc,expEvoSinnoh,expEvoCross,expGeode,expFossil,expPlate,totalFights}}:{})
}
}
let repR=0
let bestD=1e9
for(let r=0;r<totalRuns;r++){const d=Math.abs(clearedFloors[r] - avgFl)
if(d<bestD){bestD=d
repR=r
}
}
const timeline=[]
let wipeTrace=null
if(!skipReplay){const runRng=new Rng(seed,repR)
resetUgParty(allies,origSlots,false)
let justHealed=true
for(let F=startFloor;F<=maxFloor;F++){const rng=officialDuration?new Rng((seed + Math.imul(F,2654435761))|0,repR):runRng
let aliveBefore=0
for(let i=0;i<allies.length;i++)if(allies[i].hp>0)aliveBefore++
if(aliveBefore<=0)break
const flv=Math.min(100,jsRound(cfg.ugLv0 + cfg.ugStep*(F - 1)))
const smWild=ugWildSm(F)
const fr=ugFoeRanks(F)
const wildId=wildPool[rng.nextIndex(wildPool.length)]
const wildRk=rollUgWildRank(fr,rng)
const isFailFloor=F===clearedFloors[repR] + 1
shuffleAliveParty(allies,origSlots,rng)
prepareUgEnemy(wildId,flv,smWild,wildRk,isFailFloor?"_wild":null,F,false)
const wbt=isFailFloor?{healed_before:justHealed}:null
const wbo=runBattleInplace(gd,wpb,allies,rng,false,wbt)
justHealed=false
if(!wbo.won){timeline.push({floor:F,kind:"wild_wipe",foe:wildId,foe_lv:flv})
if(isFailFloor)wipeTrace=wbt
break
}
if(canGainUgXp)awardUgBattleXp(allies,origSlots,wildId,flv,wbo.activeAllyMask)
let extraLost=false
if(cfg.ugExtraMax>0&&F>cfg.ugExtraFrom){const span=Math.max(1,cfg.ugExtraTo - cfg.ugExtraFrom)
const ft=cfg.ugExtraMax*Math.min(1.0,(F - cfg.ugExtraFrom) / span)
const frac=ft - Math.floor(ft)
const extraCnt=Math.floor(ft) + (frac>0.0&&rng.nextDouble()<frac?1:0)
for(let ef=0;ef<extraCnt;ef++){const eid=wildPool[rng.nextIndex(wildPool.length)]
const erk=rollUgWildRank(fr,rng)
shuffleAliveParty(allies,origSlots,rng)
prepareUgEnemy(eid,flv,smWild,erk,isFailFloor?"_extra":null,F,false)
const ebt=isFailFloor?{healed_before:false}:null
const ebo=runBattleInplace(gd,wpb,allies,rng,false,ebt)
if(!ebo.won){timeline.push({floor:F,kind:"wild_wipe",foe:eid,foe_lv:flv})
if(isFailFloor)wipeTrace=ebt
extraLost=true
break
}
if(canGainUgXp)awardUgBattleXp(allies,origSlots,eid,flv,ebo.activeAllyMask)
}
}
if(extraLost)break
if(F%cfg.ugGuardEvery===0){resetUgParty(allies,origSlots,true)
const gid=guardPool[rng.nextIndex(guardPool.length)]
shuffleAliveParty(allies,origSlots,rng)
prepareUgEnemy(gid,flv,cfg.ugGuardMult*smWild,fr.high,isFailFloor?"_guard":null,F,true)
const gbt=isFailFloor?{healed_before:true}:null
const gbo=runBattleInplace(gd,wpb,allies,rng,false,gbt)
timeline.push({floor:F,kind:"guardian",won:gbo.won,foe:gid,foe_lv:flv,stat_mult:cfg.ugGuardMult*smWild,rounds:gbo.rounds,survivors:gbo.survivors
})
if(!gbo.won){if(isFailFloor)wipeTrace=gbt
break
}
if(canGainUgXp)awardUgBattleXp(allies,origSlots,gid,flv,gbo.activeAllyMask)
}else if(rng.nextDouble()<cfg.ugCamp){resetUgParty(allies,origSlots,true)
justHealed=true
if(F===startFloor||timeline.length<40){timeline.push({floor:F,kind:"camp"})
}
}
}
}
const druns=totalRuns
const milestones={}
for(const mf of[50,75,100,150,200,250,300,400,500,750,1000]){if(mf>=startFloor&&mf<=maxFloor){let cnt=0
for(let i=0;i<totalRuns;i++)if(clearedFloors[i]>=mf)cnt++
milestones[`F${mf}`]=cnt / druns
}
}
let sumDmg=0.0
if(trackMonStats){for(let i=0;i<team.length;i++)sumDmg +=mDmg[i]
}
const pms=trackMonStats
?team.map((m,mi)=>({...monSpecToJson(m),slot:mi,avg_damage:mDmg[mi] / druns,damage_share:sumDmg>0.0?mDmg[mi] / sumDmg:0.0,avg_taken:mTaken[mi] / druns,ko_rate:totalFights>0?mKo[mi] / totalFights:0.0
}))
:[]
return{mode:"simulate_underground",start_floor:startFloor,start_bonus:startBonus,loot_mult:effLootMult,runs:totalRuns,avg_floor:avgFl,p10_floor:p10Fl,p15_floor:p15Fl,p20_floor:p20Fl,p50_floor:p50Fl,p90_floor:p90Fl,avg_duration_min:sumMs / druns / 60000.0,milestones,expected_loot:{money:expMoney / druns,shards:expShards / druns,rare_candy:expRc / druns,evo_sinnoh:expEvoSinnoh / druns,evo_cross:expEvoCross / druns,geode_common:expGeode[0] / druns,geode_uncommon:expGeode[1] / druns,geode_rare:expGeode[2] / druns,geode_legend:expGeode[3] / druns,geode_mega:expGeode[4] / druns,fossil:expFossil / druns,plate:expPlate / druns
},per_mon_stats:pms,timeline,wipe_replay:wipeTrace,...(returnRawAcc
?{_rawAcc:{clearedFloors,sumMs,expMoney,expShards,expRc,expEvoSinnoh,expEvoCross,expGeode,expFossil,expPlate,...(mDmg?{mDmg}:{}),...(mTaken?{mTaken}:{}),...(mKo?{mKo}:{}),totalFights
}
}
:{})
}
}
function simulateUndergroundFromRequest(gd,req){const cfg=gd.cfg
const team=[]
if(Array.isArray(req.team)){if(req.team.length>MAX_BATTLE_MONS){throw new Error("Team size exceeds maximum battle limit (16)")
}
for(const item of req.team){const ms=parseMonSpec(gd,item,100,true)
if(resolveSpecies(gd,ms.id))team.push(ms)
}
}
if(!team.length)throw new Error("simulate_underground requires non-empty 'team'")
if(team.length>3)team.length=3
const{themeTids}=parseUgThemeTypes(req.theme_types)
const startFloor=req.start_floor!=null?Math.trunc(Number(req.start_floor)):1
const maxFloor=Math.min(cfg.ugFloors,Math.max(startFloor,req.max_floor!=null?Math.trunc(Number(req.max_floor)):cfg.ugFloors))
return simulateUndergroundSpecs(gd,team,{easyBelow:req.easy_below,easyRuns:req.easy_runs,themeTids,startFloor,maxFloor,maxDex:req.max_dex!=null?Math.trunc(Number(req.max_dex)):721,isNight:Boolean(req.is_night),arceusOut:req.arceus_unlocked!=null?Boolean(req.arceus_unlocked):true,allyShinyBonus:req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0,runs:Math.max(1,Math.trunc(Number(req.runs??200))),runOffset:Math.max(0,Math.trunc(Number(req.run_offset??0))),seed:Math.trunc(Number(req.seed??42)),officialDuration:Boolean(req.official_duration),skipReplay:Boolean(req.skip_replay),returnRawAcc:Boolean(req.return_raw_acc),prevRawAcc:req.prev_raw_acc||null,trackMonStats:req.track_mon_stats!=null?Boolean(req.track_mon_stats):undefined,regionXpMult:req.region_xp_mult!=null?Number(req.region_xp_mult):undefined,allyLevelCap:req.ally_level_cap!=null?Math.trunc(Number(req.ally_level_cap)):undefined,wildPool:req.wild_pool||undefined,guardPool:req.guard_pool||undefined,ugEnemyCache:req.ug_enemy_cache instanceof Map?req.ug_enemy_cache:undefined
},true
)
}
function buildUgAnalyticalRepFoes(gd,themeTids,maxDex,startFloor){const cfg=gd.cfg
const hasThemeType=sp=>{for(let i=0;i<themeTids.length;i++)if(sp.hasType(themeTids[i]))return true
return false
}
const wildRep=[]
let guardRep=[]
for(const pid of gd.allSpeciesIds){const sp=resolveSpecies(gd,pid)
if(!sp)continue
if(isFinalNonLegendInDex(gd,sp,1,maxDex,true)&&hasThemeType(sp))wildRep.push(pid)
if(isFinalNonLegendInDex(gd,sp,387,493,true)&&hasThemeType(sp))guardRep.push(pid)
}
wildRep.sort((a,b)=>speciesBst(resolveSpecies(gd,b)) - speciesBst(resolveSpecies(gd,a)))
guardRep.sort((a,b)=>speciesBst(resolveSpecies(gd,b)) - speciesBst(resolveSpecies(gd,a)))
if(wildRep.length>10)wildRep.length=10
if(guardRep.length>10)guardRep.length=10
if(!guardRep.length)guardRep=wildRep
const repFoes=[]
const refFl=Math.max(startFloor,150)
const refLv=Math.min(100,jsRound(cfg.ugLv0 + cfg.ugStep*(refFl - 1)))
for(const fid of wildRep){const spec=makeBlankMonSpec(fid,refLv)
spec.rank=2
const sp=resolveSpecies(gd,fid)
const stats=calcStats(gd,sp,spec,refLv,false)
const maxHp=calcMaxHp(gd,stats,refLv,false,1.0)
repFoes.push({rt:{spec,sp,isFoe:true,inZoneFlag:false,flv:refLv,status:StatusKind.NONE,confused:0,lockCd:0,rageMax:0,stats,maxHp,hp:maxHp},weight:1.0
})
}
for(const gid of guardRep){const spec=makeBlankMonSpec(gid,refLv)
spec.rank=3
spec.statMult=cfg.ugGuardMult
const sp=resolveSpecies(gd,gid)
const stats=calcStats(gd,sp,spec,refLv,false)
const maxHp=calcMaxHp(gd,stats,refLv,false,1.0)
repFoes.push({rt:{spec,sp,isFoe:true,inZoneFlag:false,flv:refLv,status:StatusKind.NONE,confused:0,lockCd:0,rageMax:0,stats,maxHp,hp:maxHp},weight:2.0
})
}
return repFoes
}
function scoreUgCandidates(gd,clean,repFoes,wmults,allyShinyBonus){return clean.map((m,i)=>{const sp=resolveSpecies(gd,m.id)
const flv=Math.min(100,m.level)
const stats=calcStats(gd,sp,m,flv,true,0,allyShinyBonus)
const maxHp=calcMaxHp(gd,stats,flv,false,1.0)
const ally={spec:m,sp,isFoe:false,inZoneFlag:false,flv,stats,maxHp,hp:maxHp}
let sum=0.0
let wsum=0.0
for(const rf of repFoes){const outD=analyticalRa(gd,ally,rf.rt,wmults) / Math.max(1.0,rf.rt.maxHp)
const inD=analyticalRa(gd,rf.rt,ally,wmults) / Math.max(1.0,ally.maxHp)
const spdB=ally.stats.spe>=rf.rt.stats.spe?1.1:0.94
sum +=(rf.weight*(outD*spdB)) / Math.max(0.06,inD)
wsum +=rf.weight
}
return{idx:i,val:wsum>0.0?sum / wsum:0.0}
})
}
function rankUgPoolForTheme(gd,pool,themeTypes,maxDex,isNight,fromFloor){
const{themeTids}=parseUgThemeTypes(themeTypes)
const wmults=new Float64Array(18)
wmults.fill(1.0)
if(isNight)for(let i=0;i<18;i++)wmults[i]=gd.cfg.nightDamage[i]
const specs=pool.map(m=>parseMonSpec(gd,m,100,true))
return scoreUgCandidates(gd,specs,buildUgAnalyticalRepFoes(gd,themeTids,maxDex,fromFloor),wmults,-1.0).sort((a,b)=>b.val - a.val).map(x=>pool[x.idx])
}
function recommendUndergroundFromRequest(gd,req,opts=null){const emitProgress=makeSideProgressEmitter(opts)
emitProgress(15,"筛选地下探险候选池")
const cfg=gd.cfg
const{themeTids,themeArr}=parseUgThemeTypes(req.theme_types)
const startFloor=Math.max(1,req.start_floor!=null?Math.trunc(Number(req.start_floor)):1)
const maxFloor=Math.min(cfg.ugFloors,Math.max(startFloor,req.max_floor!=null?Math.trunc(Number(req.max_floor)):cfg.ugFloors))
const maxDex=req.max_dex!=null?Math.trunc(Number(req.max_dex)):721
const isNight=Boolean(req.is_night)
const arceusOut=req.arceus_unlocked!=null?Boolean(req.arceus_unlocked):true
const allyShinyBonus=req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0
const regionXpMult=req.region_xp_mult!=null?Number(req.region_xp_mult):undefined
const allyLevelCap=req.ally_level_cap!=null?Math.trunc(Number(req.ally_level_cap)):undefined
const officialDuration=Boolean(req.official_duration)
const seed=Math.trunc(Number(req.seed??42))
const deep=isDeepSearch(req)
const optimizeBans=req.optimize_bans!=null?Boolean(req.optimize_bans):true
const finalRuns=readFinalRuns(req,deep?100:45)
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const c=parseRecommendConstraints(req,3,false)
if(req.allow_shiny_pair==null&&!(req.constraints&&typeof req.constraints==="object"&&req.constraints.allow_shiny_pair!=null)){c.allowShinyPair=true
}
c.teamSize=Math.min(3,Math.max(1,c.teamSize))
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const clean=dedupSideModePool(gd,req,c,allyShinyBonus,defaultLevel,growth)
if(!clean.length)throw new Error("recommend_underground requires non-empty candidate_pool")
const simPools=buildUndergroundEnemyPools(gd,themeTids,maxDex)
const wmults=new Float64Array(18)
wmults.fill(1.0)
if(isNight){for(let i=0;i<18;i++)wmults[i]=cfg.nightDamage[i]
}
const repFoes=buildUgAnalyticalRepFoes(gd,themeTids,maxDex,startFloor)
const scores=scoreUgCandidates(gd,clean,repFoes,wmults,allyShinyBonus)
scores.sort((a,b)=>b.val - a.val)
const shortlistCap=deep?26:18
const screenRuns=deep?10:8
const optRuns=deep?28:16
const swapPasses=deep?2:1
let team=[]
const shortlist=[]
const inShortlist=new Set()
const bestIdxById=new Map()
for(let i=0;i<clean.length;i++){const id=clean[i].id
if(!bestIdxById.has(id)||calcCombatStatScore(gd,clean[i],allyShinyBonus)>calcCombatStatScore(gd,clean[bestIdxById.get(id)],allyShinyBonus)){bestIdxById.set(id,i)
}
}
for(const rid of c.requiredIds){if(team.length>=c.teamSize)break
const ci=bestIdxById.get(rid)
if(ci!==undefined&&canAddToTeam(gd,team,clean[ci],c)){team.push(cloneMonSpec(clean[ci]))
if(!inShortlist.has(ci)){inShortlist.add(ci)
shortlist.push(ci)
}
}
}
const fixedPrefix=team.length
for(let i=0;i<scores.length;i++){const ci=scores[i].idx
if(shortlist.length<shortlistCap&&!inShortlist.has(ci)){inShortlist.add(ci)
shortlist.push(ci)
}
if(team.length<c.teamSize&&canAddToTeam(gd,team,clean[ci],c)){team.push(cloneMonSpec(clean[ci]))
}
}
if(!team.length)throw new Error("No legal Underground team could be formed")
// 当前队伍必过的低层不再反复模拟，只比较真正分胜负的楼层
let searchFrom=startFloor
const searchLvCap=Math.min(cfg.maxLevel||100,allyLevelCap||100)
const raiseSearchFrom=sr=>{
const f=Math.floor((Number(sr?.p10_floor||0) - 30) / 10)*10
if(f>searchFrom)searchFrom=f
}
const evalUgMetrics=(t,rcnt,seedOff=29)=>
simulateUndergroundSpecs(gd,t,{themeTids,startFloor:searchFrom>startFloor&&!t.some(m=>!m.isLent&&m.level<searchLvCap)?searchFrom:startFloor,maxFloor,maxDex,isNight,arceusOut,allyShinyBonus,runs:rcnt,seed:seed + seedOff,regionXpMult,allyLevelCap,officialDuration,wildPool:simPools.wildPool,guardPool:simPools.guardPool
},false
)
const scoreUgMetrics=(t,sr)=>{const guarFl=0.5*(sr.p15_floor + sr.p20_floor)
const base=0.65*guarFl + 0.45*sr.avg_floor + 0.1*sr.p50_floor
return useGrowth?base - 0.08*calcTeamGrowthUnits(gd,t,growth):base
}
const evalUgFast=(t,rcnt,seedOff=29)=>{const sr=evalUgMetrics(t,rcnt,seedOff)
return{sc:scoreUgMetrics(t,sr),sr}
}
emitProgress(30,"地下探险单人替换搜索")
let curEval=evalUgFast(team,optRuns,29)
raiseSearchFrom(curEval.sr)
let curSc=curEval.sc
let curConfirmed=deep?0.5*(curSc + evalUgFast(team,optRuns,131).sc):curSc
let curScreen=evalUgFast(team,screenRuns,29).sc
for(let pass=0;pass<swapPasses;pass++){let passImproved=false
for(let slot=fixedPrefix;slot<team.length;slot++){for(const ci of shortlist){const cand=clean[ci]
if(isSamePoolCand(cand,team[slot]))continue
if(!canAddToTeam(gd,team,cand,c,slot))continue
const trial=team.map(cloneMonSpec)
trial[slot]=cloneMonSpec(cand)
const sc0=evalUgFast(trial,screenRuns,29).sc
if(sc0<curScreen - 3.0)continue
const ev=evalUgFast(trial,optRuns,29)
if(ev.sc>curSc + 0.8){if(deep){const confSc=evalUgFast(trial,optRuns,131).sc
const combined=0.5*(ev.sc + confSc)
if(combined<=curConfirmed + 0.8)continue
curConfirmed=combined
}else{curConfirmed=ev.sc
}
curSc=ev.sc
curScreen=sc0
team=trial
passImproved=true
raiseSearchFrom(ev.sr)
}
}
}
if(!passImproved)break
}
if(deep&&team.length>=fixedPrefix + 2){emitProgress(55,"地下探险双人组合替换")
const extCands=[]
for(const ci of shortlist){const cm=clean[ci]
let inTeam=false
for(const tm of team){if(isSamePoolCand(cm,tm)){inTeam=true
break
}
}
if(!inTeam){extCands.push(ci)
if(extCands.length>=12)break
}
}
const baseScreen=evalUgFast(team,screenRuns,29).sc
let bestPairConf=curConfirmed + 0.8
let bestPairSc=curSc
let bestPairTeam=null
for(let s1=fixedPrefix;s1<team.length;s1++){for(let s2=s1 + 1;s2<team.length;s2++){const baseRem=[]
for(let idx=0;idx<team.length;idx++){if(idx!==s1&&idx!==s2)baseRem.push(team[idx])
}
for(let i=0;i<extCands.length;i++){const ca=clean[extCands[i]]
if(!canAddToTeam(gd,baseRem,ca,c))continue
const mid=[...baseRem,ca]
for(let j=i + 1;j<extCands.length;j++){const cb=clean[extCands[j]]
if(!canAddToTeam(gd,mid,cb,c))continue
const trial=team.map(cloneMonSpec)
trial[s1]=cloneMonSpec(ca)
trial[s2]=cloneMonSpec(cb)
if(evalUgFast(trial,screenRuns,29).sc<baseScreen - 3.0)continue
const ev=evalUgFast(trial,optRuns,29)
if(ev.sc>curSc + 0.8){const confSc=evalUgFast(trial,optRuns,131).sc
const combined=0.5*(ev.sc + confSc)
if(combined>bestPairConf){bestPairConf=combined
bestPairSc=ev.sc
bestPairTeam=trial
}
}
}
}
}
}
if(bestPairTeam){curSc=bestPairSc
curConfirmed=bestPairConf
team=bestPairTeam
}
}
if(optimizeBans){emitProgress(72,"优化地下探险变化技禁招")
for(let mi=0;mi<team.length;mi++){const sp=resolveSpecies(gd,team[mi].id)
if(!sp||String(team[mi]?.uid||"").startsWith("f:"))continue
const lvCap=Math.min(100,team[mi].level)
for(let i=sp.learnStatus.length - 1;i>=0;i--){if(sp.learnStatus[i].level>lvCap)continue
const bidx=sp.learnStatus[i].moveIdx
if(team[mi].banMoves.includes(bidx))continue
team[mi].banMoves.push(bidx)
team[mi].banKeys.push(gd.moves[bidx].key)
const sc=evalUgFast(team,optRuns,29).sc
if(sc>=curSc + 0.35){curSc=sc
}else{team[mi].banMoves.pop()
team[mi].banKeys.pop()
}
}
}
}
if(team.length>fixedPrefix + 1){emitProgress(80,"优化探险出战顺序")
for(let i=fixedPrefix;i<team.length;i++){for(let j=i + 1;j<team.length;j++){const tmp=team[i]
team[i]=team[j]
team[j]=tmp
const sc=evalUgFast(team,optRuns,29).sc
if(sc>curSc + 0.15){curSc=sc
}else{team[j]=team[i]
team[i]=tmp
}
}
}
}
if(useGrowth){emitProgress(86,"收敛地下探险最低养成投入")
const trimRuns=Math.max(optRuns,32)
trimSideModeGrowth(gd,team,growth,t=>evalUgMetrics(t,trimRuns,29),(cand,peak,stepUnits)=>{const cGuar=0.5*(cand.p15_floor + cand.p20_floor)
const pGuar=0.5*(peak.p15_floor + peak.p20_floor)
return cGuar>=pGuar - 3.0&&cand.avg_floor>=peak.avg_floor - Math.max(2.0,1.2*stepUnits)
}
)
pruneUnlearnedBansForTeam(gd,team)
}
emitProgress(92,"高精度地下探险复核")
const tArr=team.map(monSpecToJson)
const simOut=simulateUndergroundSpecs(gd,team,{themeTids,startFloor,maxFloor,maxDex,isNight,arceusOut,allyShinyBonus,runs:finalRuns,seed,regionXpMult,allyLevelCap,officialDuration,wildPool:simPools.wildPool,guardPool:simPools.guardPool
},true
)
return{mode:"recommend_underground",team:tArr,sim:simOut
}
}
const BLOC_FALLBACK_MOVES=new Map([[71,["power-whip","leaf-blade","sludge-bomb"]],[89,["gunk-shot","sludge-bomb","fire-blast"]],[143,["body-slam","crunch","earthquake"]],[214,["megahorn","close-combat","stone-edge"]],[217,["body-slam","crunch","close-combat"]],[279,["hurricane","hydro-pump","air-slash"]],[297,["close-combat","brick-break","stone-edge"]],[306,["head-smash","iron-tail","earthquake"]],[317,["sludge-bomb","gunk-shot","earthquake"]],[321,["hydro-pump","water-spout","earthquake"]],[450,["earthquake","stone-edge","crunch"]],[463,["body-slam","power-whip","earthquake"]],[473,["icicle-crash","earthquake","ice-shard"]],[518,["psychic","zen-headbutt","hyper-voice"]],[604,["wild-charge","thunderbolt","crunch"]],[631,["fire-blast","heat-wave","crunch"]]
])
function getBlocSteps(gd,isMulti){return isMulti?gd.cfg.bloc.multiSteps:gd.cfg.bloc.steps
}
function getBlocBossMoves(gd,bossId){const bm=gd.cfg.bloc.bossMoves.get(bossId)
if(bm&&bm.length)return bm
return BLOC_FALLBACK_MOVES.get(bossId)||["body-slam","crunch","earthquake"]
}
function prepareBlocBoss(gd,bossId,taste){const bsp=resolveSpecies(gd,bossId)
if(!bsp)throw new Error(`Unknown BlocBoss id: ${bossId}`)
const bc=gd.cfg.bloc
const isMulti=taste===bc.multiTaste
const steps=getBlocSteps(gd,isMulti)
if(!steps.length)throw new Error("BlocBoss steps configuration is empty")
const bossInterval=bc.bossS / (taste==="spe"?1.0 + bc.like:1.0)
const bst=Math.max(1.0,speciesBst(bsp))
const normScale=bc.bst / bst
const stepBosses=steps.map(st=>{const ue=Math.pow(gd.cfg.rankStat,st.r)
const calcS=(base,sname)=>{const lk=taste===sname?1.0 + bc.like:1.0
return Math.max(1,Math.floor((Math.floor((2.0*base*normScale*st.lv) / 100.0) + 5.0)*ue*lk))
}
const hpBase=Math.max(1,Math.floor((Math.floor((2.0*bsp.stats.hp*normScale*st.lv) / 100.0) + st.lv + 10.0)*ue))
return{lv:st.lv,rank:st.r,atk:calcS(bsp.stats.atk,"atk"),def:calcS(bsp.stats.def,"def"),spa:calcS(bsp.stats.spa,"spa"),spd:calcS(bsp.stats.spd,"spd"),spe:calcS(bsp.stats.spe,"spe"),hp:Math.max(1,jsRound(hpBase*bc.hpK*st.hpMult))
}
})
const bmoveKeys=getBlocBossMoves(gd,bossId)
const bossMoves=bmoveKeys.map(mk=>{const midx=gd.findMove(mk)
const spread=bc.spreadMoves.has(mk)
const bstab=midx>=0&&bsp.hasType(gd.moves[midx].type)?1.5:1.0
return{midx,key:mk,spread,bstab}
})
return{bossId,bsp,steps,bossInterval,stepBosses,bossMoves}
}
function makeBlocAllyUnit(gd,pb,m,slotIdx,teamN,allyShinyBonus= -1.0){const bc=gd.cfg.bloc
const sp=resolveSpecies(gd,m.id)
if(!sp)throw new Error(`Unknown BlocBoss ally species id: ${m.id}`)
const L=Math.min(100,m.level)
const st=calcStats(gd,sp,m,L,true,0,allyShinyBonus)
const mv=bestMoveAgainstX(gd,sp,m.level,m.banMoves,pb.bsp)
const isSpec=mv.cat===1
const stab=sp.hasType(mv.type)?1.5:1.0
const effVsBoss=Math.max(0.25,gd.effectiveness(mv.type,pb.bsp,true))
const maxHp=calcMaxHp(gd,st,L,false,1.0)
return{st,mv,isSpec,L,stab,effVsBoss,hp:maxHp,maxHp,koAt: -1.0,nextHit:0.3 + (slotIdx*bc.hitS) / Math.max(1,teamN),nextSp:bc.specialS*(0.35 + (0.65*slotIdx) / Math.max(1,teamN)),sp
}
}
function buildBlocAllyUnits(gd,pb,team,allyShinyBonus= -1.0){const N=Math.min(team.length,MAX_BATTLE_MONS)
const units=new Array(N)
for(let i=0;i<N;i++){units[i]=makeBlocAllyUnit(gd,pb,team[i],i,N,allyShinyBonus)
}
return units
}
function blocDmgKernel(L,power,A,D){const a1=Math.floor((2.0*L) / 5.0 + 2.0)
const a2=Math.floor((a1*power*A) / Math.max(1,D))
return Math.floor(a2 / 50.0) + 2
}
function runBlocSinglePrepared(gd,pb,baseUnits,pmSeed,recordEvents){const bc=gd.cfg.bloc
const steps=pb.steps
const rng=new ParkMillerRng(pmSeed)
const N=baseUnits.length
const units=baseUnits.map(u=>({...u}))
let curStep=0
let boss=pb.stepBosses[0]
let bossHp=boss.hp
let totalDmg=0
const monDmg=new Float64Array(N)
const events=[]
let nextBoss=pb.bossInterval
let mvRot=rng.nextInt(pb.bossMoves.length)
let lastT=0.0
const dealToBoss=(t,idx,mult)=>{const u=units[idx]
const A=u.isSpec?u.st.spa:u.st.atk
const D=u.isSpec?boss.spd:boss.def
const crit=rng.next()<1.0 / 16.0
const roll=0.85 + 0.15*rng.next()
const dmg=jsRound(blocDmgKernel(u.L,u.mv.power,A,D)*u.stab*u.effVsBoss*roll*(crit?1.5:1.0)*mult*bc.teamK)
totalDmg +=dmg
monDmg[idx] +=dmg
let rem=dmg
while(rem>=bossHp&&curStep<steps.length - 1){rem -=bossHp
curStep +=1
boss=pb.stepBosses[curStep]
bossHp=boss.hp
if(recordEvents&&events.length<400){events.push({t:Math.round(t*100.0) / 100.0,k:"rise",step:curStep,lv:boss.lv,r:boss.rank,hp:boss.hp
})
}
}
bossHp=Math.max(0,bossHp - rem)
return[dmg,crit]
}
const alive=[]
const targets=[]
for(let iter=0;iter<20000;iter++){alive.length=0
for(let i=0;i<N;i++){if(units[i].koAt<0.0)alive.push(i)
}
if(!alive.length)break
let tMin=nextBoss
let actor= -1
let actKind=0
for(let i=0;i<N;i++){const u=units[i]
if(u.koAt>=0.0)continue
if(u.nextSp<tMin){tMin=u.nextSp
actor=i
actKind=2
}
if(u.nextHit<tMin){tMin=u.nextHit
actor=i
actKind=1
}
}
if(tMin>=bc.riposteS)break
lastT=tMin
if(actKind===1){const[dmg,crit]=dealToBoss(tMin,actor,1.0)
const ua=units[actor]
ua.nextHit=tMin + bc.hitS*(0.92 + 0.16*rng.next())
if(recordEvents&&crit&&events.length<400){events.push({t:Math.round(tMin*100.0) / 100.0,k:"crit",a:actor,mv:ua.mv.moveIdx>=0?gd.moves[ua.mv.moveIdx].key:"struggle",dmg
})
}
}else if(actKind===2){const[dmg,crit]=dealToBoss(tMin,actor,bc.specialX)
const ua=units[actor]
ua.nextSp=tMin + bc.specialS
ua.nextHit=Math.max(ua.nextHit,tMin + 1.0)
if(recordEvents&&events.length<400){const se={t:Math.round(tMin*100.0) / 100.0,k:"sp",a:actor,mv:ua.mv.moveIdx>=0?gd.moves[ua.mv.moveIdx].key:"struggle",dmg
}
if(crit)se.crit=true
events.push(se)
}
}else{nextBoss=tMin + pb.bossInterval
if(!pb.bossMoves.length)continue
const bm=pb.bossMoves[mvRot++ %pb.bossMoves.length]
if(bm.midx<0)continue
const md=gd.moves[bm.midx]
const spread=bm.spread
const bA=md.cat===1?boss.spa:boss.atk
targets.length=0
if(spread){for(let i=0;i<alive.length;i++)targets.push(alive[i])
}else{targets.push(alive[rng.nextInt(alive.length)])
}
if(!recordEvents){for(let tiIdx=0;tiIdx<targets.length;tiIdx++){const ut=units[targets[tiIdx]]
const aD=md.cat===1?ut.st.spd:ut.st.def
const beff=gd.effectiveness(md.type,ut.sp,true)
const roll=0.85 + 0.15*rng.next()
const dmg=jsRound(blocDmgKernel(boss.lv,md.effPower,bA,aD)*bm.bstab*beff*roll*(spread?bc.spreadX:1.0)*bc.bossK)
ut.hp=Math.max(0,ut.hp - dmg)
if(ut.hp===0)ut.koAt=tMin
}
}else{const tarr=[]
for(let tiIdx=0;tiIdx<targets.length;tiIdx++){const ti=targets[tiIdx]
const ut=units[ti]
const aD=md.cat===1?ut.st.spd:ut.st.def
const beff=gd.effectiveness(md.type,ut.sp,true)
const roll=0.85 + 0.15*rng.next()
const dmg=jsRound(blocDmgKernel(boss.lv,md.effPower,bA,aD)*bm.bstab*beff*roll*(spread?bc.spreadX:1.0)*bc.bossK)
ut.hp=Math.max(0,ut.hp - dmg)
const ko=ut.hp===0
if(ko)ut.koAt=tMin
tarr.push([ti,dmg,ko?1:0])
}
if(events.length<400){events.push({t:Math.round(tMin*100.0) / 100.0,k:"boss",mv:bm.key,aoe:spread,targets:tarr
})
}
}
}
}
const allKo=units.every(u=>u.koAt>=0.0)
let gotBlocks=0
let gotRainbow=0
for(let s=1;s<=curStep;s++){gotBlocks +=steps[s].g
gotRainbow +=steps[s].rb
}
const monKoTime=units.map(u=>u.koAt)
const monMoves=recordEvents?units.map(u=>(u.mv.moveIdx>=0?gd.moves[u.mv.moveIdx].key:"struggle")):[]
return{step:curStep,bossHpLeftPct:boss.hp>0?bossHp / boss.hp:0.0,totalDmg,gotBlocks,gotRainbow,duration:allKo?lastT:bc.riposteS,allKo,monDmg:Array.from(monDmg),monKoTime,monMoves,events
}
}
function simulateBlocSpecs(gd,team,params){const bc=gd.cfg.bloc
const bossId=params.bossId??143
const taste=params.taste||"atk"
const allyShinyBonus=params.allyShinyBonus?? -1.0
const runs=Math.max(1,Math.trunc(params.runs??200))
const seed=Math.trunc(params.seed??42)
const dayKey=params.dayKey||""
const hasExplicitPmSeed=params.hasExplicitPmSeed!=null?Boolean(params.hasExplicitPmSeed):false
const explicitPmSeed=hasExplicitPmSeed?Math.trunc(params.explicitPmSeed)>>>0:0
const prepBoss=params.prepBoss||prepareBlocBoss(gd,bossId,taste)
const steps=getBlocSteps(gd,taste===bc.multiTaste)
if(!steps.length)throw new Error("BlocBoss steps configuration is empty")
let rbTarget=0
for(const s of steps)rbTarget +=s.rb
if(rbTarget<=0)rbTarget=taste===bc.multiTaste?5:3
let sumStep=0.0
let sumDmg=0.0
let sumBlocks=0.0
let sumRb=0.0
let sumDur=0.0
let fullRbRuns=0
const mDmg=new Float64Array(team.length)
const mKoCnt=new Float64Array(team.length)
const mSurvTime=new Float64Array(team.length)
let moves=[]
const simBaseUnits=buildBlocAllyUnits(gd,prepBoss,team,allyShinyBonus)
let repRun=null
for(let r=0;r<runs;r++){const pmSeed=hasExplicitPmSeed&&r===0?explicitPmSeed:dayKey&&r===0?jsFnv1a(`${dayKey}|${r}`):jsFnv1a(`bloc_mc|${seed}|${r}`)
const br=runBlocSinglePrepared(gd,prepBoss,simBaseUnits,pmSeed,r===0)
if(r===0){moves=br.monMoves
repRun=br
}
sumStep +=br.step + (1.0 - br.bossHpLeftPct)
sumDmg +=br.totalDmg
sumBlocks +=br.gotBlocks
sumRb +=br.gotRainbow
sumDur +=br.duration
if(br.gotRainbow>=rbTarget)fullRbRuns++
for(let i=0;i<team.length;i++){mDmg[i] +=br.monDmg[i]
if(br.monKoTime[i]>=0.0){mKoCnt[i] +=1.0
mSurvTime[i] +=br.monKoTime[i]
}else{mSurvTime[i] +=bc.riposteS
}
}
}
const druns=runs
const avgProgress=sumStep / druns
const maxStepIdx=steps.length - 1
const avgStepInt=Math.min(maxStepIdx,Math.max(0,Math.floor(avgProgress)))
const avgStepProgress=avgStepInt<maxStepIdx?Math.min(1.0,Math.max(0.0,avgProgress - avgStepInt)):0.0
const pms=team.map((m,i)=>({...monSpecToJson(m),slot:i,primary_move:i<moves.length?moves[i]:"",avg_damage:mDmg[i] / druns,damage_share:sumDmg>0.0?mDmg[i] / sumDmg:0.0,ko_rate:mKoCnt[i] / druns,avg_survive_s:mSurvTime[i] / druns
}))
return{mode:"simulate_bloc",boss_id:bossId,taste,runs,avg_progress_steps:avgProgress,avg_step_idx:avgStepInt,max_step_idx:maxStepIdx,avg_step_lv:steps[avgStepInt].lv,avg_step_rank:steps[avgStepInt].r,avg_step_progress:avgStepProgress,next_step_lv:avgStepInt<maxStepIdx?steps[avgStepInt + 1].lv:null,next_step_rank:avgStepInt<maxStepIdx?steps[avgStepInt + 1].r:null,avg_total_damage:sumDmg / druns,avg_blocks:sumBlocks / druns,avg_rainbow_blocks:sumRb / druns,full_rainbow_rate:fullRbRuns / druns,avg_duration_s:sumDur / druns,per_mon_stats:pms,rep_step:repRun.step,rep_boss_hp_left_pct:repRun.bossHpLeftPct,rep_total_damage:repRun.totalDmg,rep_blocks:repRun.gotBlocks,rep_rainbow_blocks:repRun.gotRainbow,rep_all_ko:repRun.allKo,timeline:repRun.events
}
}
function simulateBlocFromRequest(gd,req){const bc=gd.cfg.bloc
const bossId=req.boss_id!=null?Math.trunc(Number(req.boss_id)):143
const taste=typeof req.taste==="string"&&req.taste?req.taste:"atk"
const hasExplicitPmSeed=req.pm_seed!=null
const team=[]
if(Array.isArray(req.team)){if(req.team.length>MAX_BATTLE_MONS){throw new Error("Team size exceeds maximum battle limit (16)")
}
for(const item of req.team){const ms=parseMonSpec(gd,item,100,true)
if(resolveSpecies(gd,ms.id))team.push(ms)
}
}
if(!team.length)throw new Error("simulate_bloc requires non-empty 'team'")
const maxBlocTeam=Math.min(bc.team,MAX_BATTLE_MONS)
if(team.length>maxBlocTeam)team.length=maxBlocTeam
return simulateBlocSpecs(gd,team,{bossId,taste,allyShinyBonus:req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0,runs:Math.max(1,Math.trunc(Number(req.runs??200))),seed:Math.trunc(Number(req.seed??42)),dayKey:typeof req.day_key==="string"?req.day_key:"",hasExplicitPmSeed,explicitPmSeed:hasExplicitPmSeed?Math.trunc(Number(req.pm_seed))>>>0:0
})
}
function computeOptimalBlocBansForMon(gd,sp,level,origBanMoves,bsp,stats,prepBoss){const L=Math.min(100,level)
const refBoss=prepBoss.stepBosses[Math.min(6,prepBoss.stepBosses.length - 1)]
const trueDmgOf=midx=>{const md=gd.moves[midx]
const A=md.cat===1?stats.spa:stats.atk
const D=md.cat===1?refBoss.spd:refBoss.def
const stab=sp.hasType(md.type)?1.5:1.0
const eff=Math.max(0.25,gd.effectiveness(md.type,bsp,true))
return blocDmgKernel(L,md.effPower,A,D)*stab*eff
}
const baseMv=bestMoveAgainstX(gd,sp,level,origBanMoves,bsp)
if(baseMv.moveIdx<0)return[]
const baseTrue=trueDmgOf(baseMv.moveIdx)
let bestMoveIdx= -1
let bestTrue=baseTrue
let bestAcc= -1
for(let i=0;i<sp.learnDamaging.length;i++){const le=sp.learnDamaging[i]
if(le.level>level)continue
if(origBanMoves.includes(le.moveIdx))continue
const md=gd.moves[le.moveIdx]
if(md.blacklisted||md.effPower<=0)continue
const td=trueDmgOf(le.moveIdx)
if(td>bestTrue + 1e-6||(Math.abs(td - bestTrue)<=1e-6&&md.effAcc>bestAcc)){bestTrue=td
bestMoveIdx=le.moveIdx
bestAcc=md.effAcc
}
}
if(bestMoveIdx<0||bestMoveIdx===baseMv.moveIdx||bestTrue<=baseTrue*1.005)return[]
const curBans=origBanMoves.slice()
const added=[]
for(let step=0;step<16;step++){const picked=bestMoveAgainstX(gd,sp,level,curBans,bsp)
if(picked.moveIdx<0||picked.moveIdx===bestMoveIdx)break
if(curBans.includes(picked.moveIdx))break
curBans.push(picked.moveIdx)
added.push(picked.moveIdx)
}
const finalPicked=bestMoveAgainstX(gd,sp,level,curBans,bsp)
if(finalPicked.moveIdx!==bestMoveIdx)return[]
return added
}
function recommendBlocFromRequest(gd,req,opts=null){const emitProgress=makeSideProgressEmitter(opts)
emitProgress(12,"筛选宝可方块首领候选池与增伤禁招")
const deep=isDeepSearch(req)
const bossId=req.boss_id!=null?Math.trunc(Number(req.boss_id)):143
const taste=typeof req.taste==="string"&&req.taste?req.taste:"atk"
const allyShinyBonus=req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0
const optimizeBans=req.optimize_bans!=null?Boolean(req.optimize_bans):true
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const c=parseRecommendConstraints(req,gd.cfg.bloc.team,false)
c.teamSize=Math.min(gd.cfg.bloc.team,MAX_BATTLE_MONS,Math.max(1,c.teamSize))
const seed=Math.trunc(Number(req.seed??42))
const finalRuns=readFinalRunsExact(req,deep?120:45)
const bsp=resolveSpecies(gd,bossId)
if(!bsp)throw new Error("Unknown BlocBoss id")
const bmoves=getBlocBossMoves(gd,bossId)
const prepBoss=prepareBlocBoss(gd,bossId,taste)
const refBoss=prepBoss.stepBosses[Math.min(6,prepBoss.stepBosses.length - 1)]
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const pool=[]
if(Array.isArray(req.candidate_pool)){for(const item of req.candidate_pool){const m=parseMonSpec(gd,item,defaultLevel,true)
const sp=resolveSpecies(gd,m.id)
if(!sp)continue
if(isCandidateExcluded(m,c))continue
if(c.maxLegends===0&&sp.isLegendOrMythical())continue
if(c.maxMegas===0&&sp.isMega)continue
if(c.baseOnly){m.shiny=false
m.rank=0
m.statMult=1.0
m.taste={active:false,hatedStat: -1,up:[0,0,0,0,0]}
}else if(useGrowth){projectMonGrowthInplace(gd,m,growth,100,0,false)
}
pool.push(m)
}
}
if(!pool.length)throw new Error("recommend_bloc requires non-empty candidate_pool")
const clean=[]
const seenDedup=new Map()
const seenId=new Map()
for(const m of pool){const dk=makeCandidateDedupKey(m,c.baseOnly)
let pos=seenDedup.get(dk)
if(pos===undefined){pos=clean.length
seenDedup.set(dk,pos)
clean.push(m)
}else if(calcCombatStatScore(gd,m,allyShinyBonus)>calcCombatStatScore(gd,clean[pos],allyShinyBonus)){clean[pos]=m
}
const prevIdPos=seenId.get(m.id)
if(prevIdPos===undefined||calcCombatStatScore(gd,clean[pos],allyShinyBonus)>calcCombatStatScore(gd,clean[prevIdPos],allyShinyBonus)){seenId.set(m.id,pos)
}
}
for(let i=0;i<clean.length;i++){const m=clean[i]
m.origBanLen=m.banMoves.length
if(optimizeBans){const sp=resolveSpecies(gd,m.id)
const L=Math.min(100,m.level)
const st=calcStats(gd,sp,m,L,true,0,allyShinyBonus)
const added=computeOptimalBlocBansForMon(gd,sp,m.level,m.banMoves,bsp,st,prepBoss)
for(const bidx of added){m.banMoves.push(bidx)
m.banKeys.push(gd.moves[bidx].key)
}
}
}
const scores=clean.map((m,i)=>{const sp=resolveSpecies(gd,m.id)
const L=Math.min(100,m.level)
const st=calcStats(gd,sp,m,L,true,0,allyShinyBonus)
const mv=bestMoveAgainstX(gd,sp,m.level,m.banMoves,bsp)
const A=mv.cat===1?st.spa:st.atk
const D=mv.cat===1?refBoss.spd:refBoss.def
const stab=sp.hasType(mv.type)?1.5:1.0
const eff=Math.max(0.25,gd.effectiveness(mv.type,bsp,true))
const dps=blocDmgKernel(L,mv.power,A,D)*stab*eff
let inc=0.0
for(const bmk of bmoves){const midx=gd.findMove(bmk)
if(midx<0)continue
const bmd=gd.moves[midx]
const bd=bmd.cat===1?st.spd:st.def
const beff=gd.effectiveness(bmd.type,sp,true)
const bstab=bsp.hasType(bmd.type)?1.5:1.0
const spreadW=gd.cfg.bloc.spreadMoves.has(bmk)?gd.cfg.bloc.spreadX:0.12
inc +=(bmd.effPower / Math.max(1,bd))*bstab*beff*spreadW
}
const mhp=calcMaxHp(gd,st,L,false,1.0)
const surv=mhp / Math.max(0.05,inc)
return{idx:i,val:dps*Math.pow(surv,0.75)}
})
scores.sort((a,b)=>b.val - a.val)
let team=[]
const shortlist=[]
const inShortlist=new Set()
for(const rid of c.requiredIds){if(team.length>=c.teamSize)break
const ci=seenId.get(rid)
if(ci!==undefined&&canAddToTeam(gd,team,clean[ci],c)){team.push(cloneMonSpec(clean[ci]))
if(!inShortlist.has(ci)){inShortlist.add(ci)
shortlist.push(ci)
}
}
}
const fixedPrefix=team.length
const shortlistCap=deep?52:40
const screenRuns=deep?12:10
const optRuns=deep?36:28
const swapPasses=deep?3:2
for(let i=0;i<scores.length;i++){const ci=scores[i].idx
if(shortlist.length<shortlistCap&&!inShortlist.has(ci)){inShortlist.add(ci)
shortlist.push(ci)
}
if(team.length<c.teamSize&&canAddToTeam(gd,team,clean[ci],c)){team.push(cloneMonSpec(clean[ci]))
}
}
if(!team.length)throw new Error("No legal BlocBoss team could be formed under constraints")
let baseUnits=buildBlocAllyUnits(gd,prepBoss,team,allyShinyBonus)
const optSeeds=new Array(optRuns)
for(let r=0;r<optRuns;r++){optSeeds[r]=jsFnv1a(`bloc_opt|${seed}|${r}`)
}
const evalBlocUnits=(ulist,rcnt,outMonDmg=null)=>{let tot=0.0
if(outMonDmg)outMonDmg.fill(0.0)
for(let r=0;r<rcnt;r++){const br=runBlocSinglePrepared(gd,prepBoss,ulist,optSeeds[r],false)
tot +=br.step*1e7 + br.totalDmg
if(outMonDmg){for(let k=0;k<outMonDmg.length&&k<br.monDmg.length;k++){outMonDmg[k] +=br.monDmg[k]
}
}
}
return tot / rcnt
}
const evalBlocMetrics=(ulist,rcnt)=>{let sumStep=0.0
let sumDmg=0.0
for(let r=0;r<rcnt;r++){const br=runBlocSinglePrepared(gd,prepBoss,ulist,optSeeds[r],false)
sumStep +=br.step + (1.0 - br.bossHpLeftPct)
sumDmg +=br.totalDmg
}
return{stepAvg:sumStep / rcnt,dmgAvg:sumDmg / rcnt}
}
const scoreBlocTeam=(t,ulist,rcnt,outMonDmg=null)=>{const raw=evalBlocUnits(ulist,rcnt,outMonDmg)
if(!useGrowth)return raw
return raw*(1.0 - Math.min(0.05,0.0004*calcTeamGrowthUnits(gd,t,growth)))
}
emitProgress(30,"宝可方块首领单人替换搜索")
let curMonDmg=new Float64Array(team.length)
let curSc=scoreBlocTeam(team,baseUnits,optRuns,curMonDmg)
let curScreen=scoreBlocTeam(team,baseUnits,screenRuns)
for(let pass=0;pass<swapPasses;pass++){let passImproved=false
for(let slot=fixedPrefix;slot<team.length;slot++){for(const ci of shortlist){const cand=clean[ci]
if(isSamePoolCand(cand,team[slot]))continue
if(!canAddToTeam(gd,team,cand,c,slot))continue
const trial=team.map(cloneMonSpec)
trial[slot]=cloneMonSpec(cand)
const trialUnits=baseUnits.slice()
trialUnits[slot]=makeBlocAllyUnit(gd,prepBoss,trial[slot],slot,trial.length,allyShinyBonus)
const sc0=scoreBlocTeam(trial,trialUnits,screenRuns)
if(sc0<curScreen*0.992)continue
const trDmg=new Float64Array(team.length)
const sc=scoreBlocTeam(trial,trialUnits,optRuns,trDmg)
if(sc>curSc*1.0005){curSc=sc
curScreen=sc0
team=trial
baseUnits=trialUnits
curMonDmg=trDmg
passImproved=true
}
}
}
if(!passImproved)break
}
if(team.length>=fixedPrefix + 2){emitProgress(54,"宝可方块首领双人组合替换")
const pairRounds=deep?2:1
const weakSlotCap=deep?3:2
const extCandCap=deep?16:10
for(let round=0;round<pairRounds;round++){const mutSlots=[]
for(let s=fixedPrefix;s<team.length;s++)mutSlots.push(s)
mutSlots.sort((a,b)=>(curMonDmg[a]||0.0) - (curMonDmg[b]||0.0))
if(mutSlots.length>weakSlotCap)mutSlots.length=weakSlotCap
const extCands=[]
for(const ci of shortlist){const cm=clean[ci]
let inTeam=false
for(const tm of team){if(isSamePoolCand(cm,tm)){inTeam=true
break
}
}
if(!inTeam){extCands.push(ci)
if(extCands.length>=extCandCap)break
}
}
let bestPairSc=curSc*1.0005
let bestPairTeam=null
let bestPairUnits=null
let bestPairDmg=null
const teamN=team.length
const baseScreen=scoreBlocTeam(team,baseUnits,screenRuns)
for(let si=0;si<mutSlots.length;si++){for(let sj=si + 1;sj<mutSlots.length;sj++){const s1=mutSlots[si]
const s2=mutSlots[sj]
const baseRem=[]
for(let idx=0;idx<team.length;idx++){if(idx!==s1&&idx!==s2)baseRem.push(team[idx])
}
for(let i=0;i<extCands.length;i++){const ca=clean[extCands[i]]
if(!canAddToTeam(gd,baseRem,ca,c))continue
const mid=[...baseRem,ca]
for(let j=i + 1;j<extCands.length;j++){const cb=clean[extCands[j]]
if(!canAddToTeam(gd,mid,cb,c))continue
const trial=team.map(cloneMonSpec)
trial[s1]=cloneMonSpec(ca)
trial[s2]=cloneMonSpec(cb)
const trialUnits=baseUnits.slice()
trialUnits[s1]=makeBlocAllyUnit(gd,prepBoss,ca,s1,teamN,allyShinyBonus)
trialUnits[s2]=makeBlocAllyUnit(gd,prepBoss,cb,s2,teamN,allyShinyBonus)
if(scoreBlocTeam(trial,trialUnits,screenRuns)<baseScreen*0.992)continue
const trDmg=new Float64Array(teamN)
const sc=scoreBlocTeam(trial,trialUnits,optRuns,trDmg)
if(sc>bestPairSc){bestPairSc=sc
bestPairTeam=trial
bestPairUnits=trialUnits
bestPairDmg=trDmg
}
}
}
}
}
if(bestPairTeam){curSc=bestPairSc
team=bestPairTeam
baseUnits=bestPairUnits
curMonDmg=bestPairDmg
curScreen=scoreBlocTeam(team,baseUnits,screenRuns)
}else{break
}
}
}
const pruneRedundantBlocBans=()=>{if(!optimizeBans)return
let curRaw=evalBlocUnits(baseUnits,optRuns)
const teamN=team.length
for(let si=0;si<teamN;si++){const m=team[si]
const obl=m.origBanLen>=0?m.origBanLen:m.banMoves.length
if(m.banMoves.length<=obl)continue
for(let bi=m.banMoves.length - 1;bi>=obl;bi--){const rmMove=m.banMoves[bi]
const rmKey=m.banKeys[bi]
m.banMoves.splice(bi,1)
m.banKeys.splice(bi,1)
const oldUnit=baseUnits[si]
baseUnits[si]=makeBlocAllyUnit(gd,prepBoss,m,si,teamN,allyShinyBonus)
const sc=evalBlocUnits(baseUnits,optRuns)
if(sc>=curRaw - 1.0){curRaw=sc
}else{m.banMoves.splice(bi,0,rmMove)
m.banKeys.splice(bi,0,rmKey)
baseUnits[si]=oldUnit
}
}
}
curSc=scoreBlocTeam(team,baseUnits,optRuns)
}
if(optimizeBans){emitProgress(70,"复核增伤禁招收益")
pruneRedundantBlocBans()
}
if(team.length>fixedPrefix + 1){emitProgress(78,"优化 10 槽爆发站位顺序")
const teamN=team.length
let curRawSc=evalBlocUnits(baseUnits,optRuns)
let curRawScreen=evalBlocUnits(baseUnits,screenRuns)
const orderPasses=deep?4:2
for(let pass=0;pass<orderPasses;pass++){let improved=false
for(let i=fixedPrefix;i<teamN;i++){for(let j=i + 1;j<teamN;j++){const trialUnits=baseUnits.slice()
trialUnits[i]=makeBlocAllyUnit(gd,prepBoss,team[j],i,teamN,allyShinyBonus)
trialUnits[j]=makeBlocAllyUnit(gd,prepBoss,team[i],j,teamN,allyShinyBonus)
const sc0=evalBlocUnits(trialUnits,screenRuns)
if(sc0<curRawScreen*0.992)continue
const sc=evalBlocUnits(trialUnits,optRuns)
if(sc>curRawSc*1.0002){curRawSc=sc
curRawScreen=sc0
const tmp=team[i]
team[i]=team[j]
team[j]=tmp
baseUnits=trialUnits
improved=true
}
}
}
if(!improved)break
}
if(deep&&teamN>fixedPrefix + 2){for(let from=fixedPrefix;from<teamN;from++){for(let to=fixedPrefix;to<teamN;to++){if(Math.abs(from - to)<2)continue
const trial=team.slice()
const moved=trial.splice(from,1)[0]
trial.splice(to,0,moved)
const lo=Math.min(from,to)
const hi=Math.max(from,to)
const trialUnits=baseUnits.slice()
for(let k=lo;k<=hi;k++){trialUnits[k]=makeBlocAllyUnit(gd,prepBoss,trial[k],k,teamN,allyShinyBonus)
}
const sc0=evalBlocUnits(trialUnits,screenRuns)
if(sc0<curRawScreen*0.992)continue
const sc=evalBlocUnits(trialUnits,optRuns)
if(sc>curRawSc*1.0002){curRawSc=sc
curRawScreen=sc0
team=trial
baseUnits=trialUnits
}
}
}
}
curSc=scoreBlocTeam(team,baseUnits,optRuns)
}
if(useGrowth){emitProgress(86,"收敛宝可方块首领最低养成投入")
const resyncMonBlocBans=m=>{const obl=m.origBanLen>=0?m.origBanLen:m.banMoves.length
if(m.banMoves.length>obl){m.banMoves.length=obl
m.banKeys.length=obl
}
pruneUnlearnedBansForTeam(gd,[m])
m.origBanLen=m.banMoves.length
if(optimizeBans){const sp=resolveSpecies(gd,m.id)
if(sp){const L=Math.min(100,m.level)
const st=calcStats(gd,sp,m,L,true,0,allyShinyBonus)
const added=computeOptimalBlocBansForMon(gd,sp,m.level,m.banMoves,bsp,st,prepBoss)
for(const bidx of added){m.banMoves.push(bidx)
m.banKeys.push(gd.moves[bidx].key)
}
}
}
}
trimSideModeGrowth(gd,team,growth,t=>{for(let i=0;i<t.length;i++)resyncMonBlocBans(t[i])
const ul=buildBlocAllyUnits(gd,prepBoss,t,allyShinyBonus)
return evalBlocMetrics(ul,optRuns)
},(cand,peak,stepUnits)=>cand.stepAvg>=peak.stepAvg - 0.02&&cand.dmgAvg>=peak.dmgAvg*(1.0 - Math.min(0.015,0.003*Math.max(1.0,stepUnits)))
)
for(let i=0;i<team.length;i++)resyncMonBlocBans(team[i])
baseUnits=buildBlocAllyUnits(gd,prepBoss,team,allyShinyBonus)
pruneRedundantBlocBans()
}
emitProgress(92,"高精度宝可方块首领复核")
const tArr=team.map(monSpecToJson)
const simOut=simulateBlocSpecs(gd,team,{bossId,taste,allyShinyBonus,runs:finalRuns,seed
})
return{mode:"recommend_bloc",team:tArr,sim:simOut
}
}
function calcWorldBossMonPower(mon,gd,allyShinyBonus=0.1){const sp=resolveSpecies(gd,Number(mon.id))
if(!sp)return 0
const L=Math.min(100,Math.max(1,Number(mon.level)||100))
const sbRaw=Number(allyShinyBonus)
const shinyBonus=Number.isFinite(sbRaw)&&sbRaw>=0?sbRaw:0.1
const shinyMult=mon.shiny?1 + shinyBonus:1.0
const effRank=Math.max(0,Number(mon.rank)||0)
const rankMult=Math.pow(1.15,effRank)
const atk=Math.floor((Math.floor((2*sp.stats.atk*L) / 100) + 5)*shinyMult*rankMult)
const spa=Math.floor((Math.floor((2*sp.stats.spa*L) / 100) + 5)*shinyMult*rankMult)
return Math.max(atk,spa)
}
function evalWorldBossTeam6(team6,gd,allyShinyBonus=0.1){const perMon=(team6||[]).map(m=>({...m,wbPower:calcWorldBossMonPower(m,gd,allyShinyBonus)
}))
const sumPower=perMon.reduce((acc,x)=>acc + x.wbPower,0)
const rawDur=!perMon.length||sumPower<=0?0:60*Math.sqrt(sumPower / 1300)
const durationS=!perMon.length||sumPower<=0?0:Math.min(80,Math.max(20,rawDur))
const expectedDamage=perMon.reduce((acc,x)=>acc + Math.round(x.wbPower*durationS),0)
return{mons:perMon,sumPower,durationS:Number(durationS.toFixed(2)),capped80:durationS>0&&rawDur>=80,expectedDamage,minDamage:perMon.reduce((acc,x)=>acc + Math.round(x.wbPower*durationS*0.9),0),maxDamage:perMon.reduce((acc,x)=>acc + Math.round(x.wbPower*durationS*1.1),0)
}
}
function simulateWorldBoss18(team18,gd,allyShinyBonus=0.1){const padded=[...(team18||[])].slice(0,18)
const teams=[padded.slice(0,6),padded.slice(6,12),padded.slice(12,18)]
const evals=teams.map(t=>evalWorldBossTeam6(t,gd,allyShinyBonus))
const dailyExpected=evals.reduce((s,e)=>s + e.expectedDamage,0)
return{mode:"world_boss",teams:evals,dailyExpectedDamage:dailyExpected,threeDayExpectedDamage:dailyExpected*3,minShieldPct:Number((((dailyExpected*3) / 500000)*100).toFixed(1))
}
}
function wbMonBeingKey(mon,sp){if(sp&&(sp.isMega||sp.is_mega))return"mega"
const sg=sp?Number(sp.singleGroup||sp.single_group||0):0
if(sg>0)return`sg_${sg}`
const canonId=COSMETIC_BASE_OF.get(Number(mon.id))??Number(mon.id)
return`sp_${canonId}_${mon.shiny?1:0}`
}
function isWbTeamApart(idA,idB,gd){const a=Number(idA)
const b=Number(idB)
if(!a||!b)return false
if(typeof gd.teamApart==="function")return gd.teamApart(a,b)
const rules=gd.config?.TEAM_APART||[[643,[64602]],[644,[64601]]
]
for(const entry of rules){if(!Array.isArray(entry)||entry.length<2)continue
const primary=Number(entry[0])
const blocked=Array.isArray(entry[1])?entry[1].map(Number):[Number(entry[1])]
if((a===primary&&blocked.includes(b))||(b===primary&&blocked.includes(a)))return true
}
return false
}
function canFitInWbTeam6(teamSlice,candItem,gd,excludeIdx= -1){for(let idx=0;idx<teamSlice.length;idx++){if(idx===excludeIdx)continue
const other=teamSlice[idx]
if(!other)continue
if(other.beingKey===candItem.beingKey)return false
if(other.sourceUid&&candItem.sourceUid&&other.sourceUid===candItem.sourceUid)return false
if(isWbTeamApart(other.mon.id,candItem.mon.id,gd))return false
}
return true
}
function optimizeWorldBoss18(candidatePool,gd,maxLegends= -1,allyShinyBonus=0.1){const byId=new Map()
for(const m of candidatePool||[]){const sp=resolveSpecies(gd,Number(m.id))
if(!sp)continue
const isLeg=Boolean(sp.legendary||sp.mythical)
if(maxLegends===0&&isLeg)continue
const power=calcWorldBossMonPower(m,gd,allyShinyBonus)
const sg=Number(sp.singleGroup||sp.single_group||0)
const isSingle=sg>0
const canonId=COSMETIC_BASE_OF.get(Number(m.id))??Number(m.id)
const poolKey=m.uid?`uid_${m.uid}`:isSingle?`id_${Number(m.id)}`:`sp_${canonId}_${m.shiny?1:0}`
const beingKey=wbMonBeingKey(m,sp)
const sourceUid=typeof m.source_uid==="string"&&m.source_uid?m.source_uid:typeof m.sourceUid==="string"&&m.sourceUid?m.sourceUid:typeof m.uid==="string"?m.uid:""
const acrossKey=`${Number(m.id)}:${m.shiny?1:0}`
const prev=byId.get(poolKey)
if(!prev||power>prev.power){byId.set(poolKey,{mon:m,sp,beingKey,sourceUid,acrossKey,power})
}
}
const scored=Array.from(byId.values()).sort((a,b)=>b.power - a.power)
const teams=[[],[],[]]
const usedSourceUids=new Set()
const usedAcrossKeys=new Set()
let legCount=0
for(const item of scored){if(teams[0].length + teams[1].length + teams[2].length>=18)break
if(item.sourceUid&&usedSourceUids.has(item.sourceUid))continue
if(usedAcrossKeys.has(item.acrossKey))continue
const isLeg=Boolean(item.sp.legendary||item.sp.mythical)
if(isLeg&&maxLegends>=0&&legCount>=maxLegends)continue
let placed=false
for(let t=0;t<3;t++){if(teams[t].length<6&&canFitInWbTeam6(teams[t],item,gd)){teams[t].push(item)
placed=true
break
}
}
if(placed){if(item.sourceUid)usedSourceUids.add(item.sourceUid)
usedAcrossKeys.add(item.acrossKey)
if(isLeg)legCount++
}
}
const calcTeamsScore=ts=>{let total=0
for(let t=0;t<3;t++){const sumP=ts[t].reduce((s,x)=>s + x.power,0)
const dur=sumP>0?Math.min(80,Math.max(20,60*Math.sqrt(sumP / 1300))):0
total +=sumP*dur
}
return total
}
let bestScore=calcTeamsScore(teams)
let improved=true
let guard=0
while(improved&&guard++ <80){improved=false
for(let tA=0;tA<3;tA++){for(let tB=tA + 1;tB<3;tB++){for(let i=0;i<teams[tA].length;i++){for(let j=0;j<teams[tB].length;j++){const itemA=teams[tA][i]
const itemB=teams[tB][j]
if(!canFitInWbTeam6(teams[tA],itemB,gd,i))continue
if(!canFitInWbTeam6(teams[tB],itemA,gd,j))continue
teams[tA][i]=itemB
teams[tB][j]=itemA
const sc=calcTeamsScore(teams)
if(sc>bestScore + 0.5){bestScore=sc
improved=true
}else{teams[tA][i]=itemA
teams[tB][j]=itemB
}
}
}
}
}
}
teams.sort((a,b)=>{const sa=a.reduce((s,x)=>s + x.power,0)
const sb=b.reduce((s,x)=>s + x.power,0)
return sb - sa
})
const final18=teams.flat().map(x=>({...x.mon}))
return{team:final18,sim:simulateWorldBoss18(final18,gd,allyShinyBonus)
}
}
function simulateWorldBossFromRequest(gd,req){const allyShinyBonus=req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus):0.1
const team=[]
if(Array.isArray(req.team)){for(const item of req.team){const ms=parseMonSpec(gd,item,100,true)
if(resolveSpecies(gd,ms.id))team.push(monSpecToJson(ms))
}
}
if(!team.length)throw new Error("simulate_world_boss requires non-empty 'team'")
return simulateWorldBoss18(team,gd,allyShinyBonus)
}
function recommendWorldBossFromRequest(gd,req){const allyShinyBonus=req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus):0.1
const c=parseRecommendConstraints(req,18,false)
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const pool=[]
if(Array.isArray(req.candidate_pool)){for(const item of req.candidate_pool){const m=parseMonSpec(gd,item,defaultLevel,true)
const sp=resolveSpecies(gd,m.id)
if(!sp)continue
if(isCandidateExcluded(m,c))continue
if(c.baseOnly){m.shiny=false
m.rank=0
m.statMult=1.0
m.taste={active:false,hatedStat: -1,up:[0,0,0,0,0]}
}else if(useGrowth){projectMonGrowthInplace(gd,m,growth,100,0,false)
}
pool.push(monSpecToJson(m))
}
}
if(!pool.length)throw new Error("recommend_world_boss requires non-empty candidate_pool")
const wb=optimizeWorldBoss18(pool,gd,c.maxLegends,allyShinyBonus)
return{mode:"recommend_world_boss",team:wb.team,sim:wb.sim
}
}
const SIDE_MODE_HANDLERS={simulate_raid:simulateRaidFromRequest,recommend_raid:recommendRaidFromRequest,simulate_candy:simulateCandyFromRequest,recommend_candy:recommendCandyFromRequest,simulate_tower:simulateTowerFromRequest,recommend_tower:recommendTowerFromRequest,simulate_underground:simulateUndergroundFromRequest,recommend_underground:recommendUndergroundFromRequest,simulate_bloc:simulateBlocFromRequest,recommend_bloc:recommendBlocFromRequest,simulate_world_boss:simulateWorldBossFromRequest,recommend_world_boss:recommendWorldBossFromRequest
}
// ---- 分段计算：后台线程不可用时在页面里小段小段地算，算一会儿就让游戏先动 ----
const coop={pause:null}
async function coopPause(){
if(coop.pause)await coop.pause()
}
// 把几段场次的累计数合到一起
function mergeUgAcc(list){
const accs=list.filter(Boolean)
const out={}
for(const key of Object.keys(accs[0])){
const first=accs[0][key]
if(typeof first==="number")out[key]=accs.reduce((s,a)=>s + a[key],0)
else if(key==="clearedFloors"){
out[key]=new Int32Array(accs.reduce((s,a)=>s + a[key].length,0))
let at=0
for(const a of accs){
out[key].set(a[key],at)
at +=a[key].length
}
}else{
out[key]=Array.from(first,(_,i)=>accs.reduce((s,a)=>s + a[key][i],0))
}
}
return out
}
// 帮手线程执行分到的那几场
function runSplitPart(gd,kind,d,p){
if(kind==="tower")return simulateTowerSpecs(gd,d.box,{...d.params,part:p},d.fullOutput)
if(kind==="ugWhole")return simulateUndergroundSpecs(gd,d.team,d.params,false)
if(kind==="ugSpecs")return simulateUndergroundSpecs(gd,d.team,{...d.params,runs:p[1] - p[0],runOffset:Math.trunc(Number(d.params.runOffset)||0) + p[0],returnRawAcc:true},false)._rawAcc
return simulateUndergroundFromRequest(gd,{...d.req,runs:p[1] - p[0],run_offset:Math.trunc(Number(d.req.run_offset)||0) + p[0],return_raw_acc:true})._rawAcc
}
async function ugSpecsCo(gd,team,params,fullOutput=true){
const runs=Math.trunc(Number(params?.runs)||0)
if(coop.split&&fullOutput===false&&runs>=3){
const off=Math.trunc(Number(params.runOffset)||0)
const parts=await coop.split("ugSpecs",{team,params:{...params,prevRawAcc:null}},0,runs - 1,p=>simulateUndergroundSpecs(gd,team,{...params,runs:p[1] - p[0],runOffset:off + p[0],returnRawAcc:true,prevRawAcc:null},false)._rawAcc)
if(parts)return simulateUndergroundSpecs(gd,team,{...params,runs:1,runOffset:off + runs - 1,returnRawAcc:params.returnRawAcc,prevRawAcc:mergeUgAcc([params.prevRawAcc,...parts])},false)
}
if(!coop.pause)return simulateUndergroundSpecs(gd,team,params,fullOutput)
if(fullOutput!==false||runs<=4){
await coopPause()
return simulateUndergroundSpecs(gd,team,params,fullOutput)
}
const offset=Math.trunc(Number(params.runOffset)||0)
let acc=params.prevRawAcc||null
let done=0
let out=null
while(done<runs){
const n=Math.min(4,runs - done)
const last=done + n>=runs
await coopPause()
out=simulateUndergroundSpecs(gd,team,{...params,runs:n,runOffset:offset + done,returnRawAcc:last?params.returnRawAcc:true,prevRawAcc:acc},false)
acc=out?._rawAcc||null
done +=n
}
return out
}
async function recommendUndergroundFromRequestCo(gd,req,opts=null){const emitProgress=makeSideProgressEmitter(opts)
emitProgress(15,"筛选地下探险候选池")
const cfg=gd.cfg
const{themeTids,themeArr}=parseUgThemeTypes(req.theme_types)
const startFloor=Math.max(1,req.start_floor!=null?Math.trunc(Number(req.start_floor)):1)
const maxFloor=Math.min(cfg.ugFloors,Math.max(startFloor,req.max_floor!=null?Math.trunc(Number(req.max_floor)):cfg.ugFloors))
const maxDex=req.max_dex!=null?Math.trunc(Number(req.max_dex)):721
const isNight=Boolean(req.is_night)
const arceusOut=req.arceus_unlocked!=null?Boolean(req.arceus_unlocked):true
const allyShinyBonus=req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0
const regionXpMult=req.region_xp_mult!=null?Number(req.region_xp_mult):undefined
const allyLevelCap=req.ally_level_cap!=null?Math.trunc(Number(req.ally_level_cap)):undefined
const officialDuration=Boolean(req.official_duration)
const seed=Math.trunc(Number(req.seed??42))
const deep=isDeepSearch(req)
const optimizeBans=req.optimize_bans!=null?Boolean(req.optimize_bans):true
const finalRuns=readFinalRuns(req,deep?100:45)
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const c=parseRecommendConstraints(req,3,false)
if(req.allow_shiny_pair==null&&!(req.constraints&&typeof req.constraints==="object"&&req.constraints.allow_shiny_pair!=null)){c.allowShinyPair=true
}
c.teamSize=Math.min(3,Math.max(1,c.teamSize))
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const clean=dedupSideModePool(gd,req,c,allyShinyBonus,defaultLevel,growth)
if(!clean.length)throw new Error("recommend_underground requires non-empty candidate_pool")
const simPools=buildUndergroundEnemyPools(gd,themeTids,maxDex)
const wmults=new Float64Array(18)
wmults.fill(1.0)
if(isNight){for(let i=0;i<18;i++)wmults[i]=cfg.nightDamage[i]
}
const repFoes=buildUgAnalyticalRepFoes(gd,themeTids,maxDex,startFloor)
const scores=scoreUgCandidates(gd,clean,repFoes,wmults,allyShinyBonus)
scores.sort((a,b)=>b.val - a.val)
const shortlistCap=deep?26:18
const screenRuns=deep?10:8
const optRuns=deep?28:16
const swapPasses=deep?2:1
let team=[]
const shortlist=[]
const inShortlist=new Set()
const bestIdxById=new Map()
for(let i=0;i<clean.length;i++){const id=clean[i].id
if(!bestIdxById.has(id)||calcCombatStatScore(gd,clean[i],allyShinyBonus)>calcCombatStatScore(gd,clean[bestIdxById.get(id)],allyShinyBonus)){bestIdxById.set(id,i)
}
}
for(const rid of c.requiredIds){if(team.length>=c.teamSize)break
const ci=bestIdxById.get(rid)
if(ci!==undefined&&canAddToTeam(gd,team,clean[ci],c)){team.push(cloneMonSpec(clean[ci]))
if(!inShortlist.has(ci)){inShortlist.add(ci)
shortlist.push(ci)
}
}
}
const fixedPrefix=team.length
for(let i=0;i<scores.length;i++){const ci=scores[i].idx
if(shortlist.length<shortlistCap&&!inShortlist.has(ci)){inShortlist.add(ci)
shortlist.push(ci)
}
if(team.length<c.teamSize&&canAddToTeam(gd,team,clean[ci],c)){team.push(cloneMonSpec(clean[ci]))
}
}
if(!team.length)throw new Error("No legal Underground team could be formed")
// 当前队伍必过的低层不再反复模拟，只比较真正分胜负的楼层
let searchFrom=startFloor
const searchLvCap=Math.min(cfg.maxLevel||100,allyLevelCap||100)
const raiseSearchFrom=sr=>{
const f=Math.floor((Number(sr?.p10_floor||0) - 30) / 10)*10
if(f>searchFrom)searchFrom=f
}
const ugParams=(t,rcnt,seedOff)=>({themeTids,startFloor:searchFrom>startFloor&&!t.some(m=>!m.isLent&&m.level<searchLvCap)?searchFrom:startFloor,maxFloor,maxDex,isNight,arceusOut,allyShinyBonus,runs:rcnt,seed:seed + seedOff,regionXpMult,allyLevelCap,officialDuration,wildPool:simPools.wildPool,guardPool:simPools.guardPool
})
const ahead=new Map()
const aheadKey=(t,rcnt,seedOff)=>`${rcnt}|${seedOff}|${searchFrom}|${t.map(m=>`${ugMonSig(m)}:${m.xp||0}:${m.isLent?1:0}`).join("|")}`
const evalUgMetrics=async (t,rcnt,seedOff=29)=>ahead.get(aheadKey(t,rcnt,seedOff))||(await ugSpecsCo(gd,t,ugParams(t,rcnt,seedOff),false))
// 把接下来要比较的队伍一次分给所有线程，后面按原来的顺序取结果
const lookAhead=async(teams,rcnt,seedOff=29)=>{
const todo=teams.filter(t=>!ahead.has(aheadKey(t,rcnt,seedOff)))
if(todo.length<2)return
const got=await coop.batch("ugWhole",todo.map(t=>({team:t,params:ugParams(t,rcnt,seedOff)})))
if(got)todo.forEach((t,i)=>ahead.set(aheadKey(t,rcnt,seedOff),got[i]))
}
const lookAheadFull=async(teams,screen,floorSc)=>{
await lookAhead(teams,screen)
const pass=teams.filter(t=>{
const sr=ahead.get(aheadKey(t,screen,29))
return sr&&scoreUgMetrics(t,sr)>=floorSc
})
await lookAhead(pass,optRuns)
return pass
}
const scoreUgMetrics=(t,sr)=>{const guarFl=0.5*(sr.p15_floor + sr.p20_floor)
const base=0.65*guarFl + 0.45*sr.avg_floor + 0.1*sr.p50_floor
return useGrowth?base - 0.08*calcTeamGrowthUnits(gd,t,growth):base
}
const evalUgFast=async (t,rcnt,seedOff=29)=>{const sr=(await evalUgMetrics(t,rcnt,seedOff))
return{sc:scoreUgMetrics(t,sr),sr}
}
emitProgress(30,"地下探险单人替换搜索")
let curEval=(await evalUgFast(team,optRuns,29))
raiseSearchFrom(curEval.sr)
let curSc=curEval.sc
let curConfirmed=deep?0.5*(curSc + (await evalUgFast(team,optRuns,131)).sc):curSc
let curScreen=(await evalUgFast(team,screenRuns,29)).sc
for(let pass=0;pass<swapPasses;pass++){let passImproved=false
for(let slot=fixedPrefix;slot<team.length;slot++){for(let si=0;si<shortlist.length;si++){const cand=clean[shortlist[si]]
if(isSamePoolCand(cand,team[slot]))continue
if(!canAddToTeam(gd,team,cand,c,slot))continue
const trial=team.map(cloneMonSpec)
trial[slot]=cloneMonSpec(cand)
if(coop.batch&&!ahead.has(aheadKey(trial,screenRuns,29))){
const next=[]
for(let k=si;k<shortlist.length&&next.length<coop.batchSize;k++){
const x=clean[shortlist[k]]
if(isSamePoolCand(x,team[slot])||!canAddToTeam(gd,team,x,c,slot))continue
const t=team.map(cloneMonSpec)
t[slot]=cloneMonSpec(x)
next.push(t)
}
await lookAheadFull(next,screenRuns,curScreen - 3.0)
}
const sc0=(await evalUgFast(trial,screenRuns,29)).sc
if(sc0<curScreen - 3.0)continue
const ev=(await evalUgFast(trial,optRuns,29))
if(ev.sc>curSc + 0.8){if(deep){const confSc=(await evalUgFast(trial,optRuns,131)).sc
const combined=0.5*(ev.sc + confSc)
if(combined<=curConfirmed + 0.8)continue
curConfirmed=combined
}else{curConfirmed=ev.sc
}
curSc=ev.sc
curScreen=sc0
team=trial
passImproved=true
raiseSearchFrom(ev.sr)
}
}
}
if(!passImproved)break
}
if(deep&&team.length>=fixedPrefix + 2){emitProgress(55,"地下探险双人组合替换")
const extCands=[]
for(const ci of shortlist){const cm=clean[ci]
let inTeam=false
for(const tm of team){if(isSamePoolCand(cm,tm)){inTeam=true
break
}
}
if(!inTeam){extCands.push(ci)
if(extCands.length>=12)break
}
}
const baseScreen=(await evalUgFast(team,screenRuns,29)).sc
let bestPairConf=curConfirmed + 0.8
let bestPairSc=curSc
let bestPairTeam=null
if(coop.batch){
const all=[]
for(let s1=fixedPrefix;s1<team.length;s1++)for(let s2=s1 + 1;s2<team.length;s2++){
const baseRem=team.filter((_,idx)=>idx!==s1&&idx!==s2)
for(let i=0;i<extCands.length;i++){
const ca=clean[extCands[i]]
if(!canAddToTeam(gd,baseRem,ca,c))continue
const mid=[...baseRem,ca]
for(let j=i + 1;j<extCands.length;j++){
const cb=clean[extCands[j]]
if(!canAddToTeam(gd,mid,cb,c))continue
const t=team.map(cloneMonSpec)
t[s1]=cloneMonSpec(ca)
t[s2]=cloneMonSpec(cb)
all.push(t)
}
}
}
const pass=await lookAheadFull(all,screenRuns,baseScreen - 3.0)
await lookAhead(pass.filter(t=>{
const sr=ahead.get(aheadKey(t,optRuns,29))
return sr&&scoreUgMetrics(t,sr)>curSc + 0.8
}),optRuns,131)
}
for(let s1=fixedPrefix;s1<team.length;s1++){for(let s2=s1 + 1;s2<team.length;s2++){const baseRem=[]
for(let idx=0;idx<team.length;idx++){if(idx!==s1&&idx!==s2)baseRem.push(team[idx])
}
for(let i=0;i<extCands.length;i++){const ca=clean[extCands[i]]
if(!canAddToTeam(gd,baseRem,ca,c))continue
const mid=[...baseRem,ca]
for(let j=i + 1;j<extCands.length;j++){const cb=clean[extCands[j]]
if(!canAddToTeam(gd,mid,cb,c))continue
const trial=team.map(cloneMonSpec)
trial[s1]=cloneMonSpec(ca)
trial[s2]=cloneMonSpec(cb)
if((await evalUgFast(trial,screenRuns,29)).sc<baseScreen - 3.0)continue
const ev=(await evalUgFast(trial,optRuns,29))
if(ev.sc>curSc + 0.8){const confSc=(await evalUgFast(trial,optRuns,131)).sc
const combined=0.5*(ev.sc + confSc)
if(combined>bestPairConf){bestPairConf=combined
bestPairSc=ev.sc
bestPairTeam=trial
}
}
}
}
}
}
if(bestPairTeam){curSc=bestPairSc
curConfirmed=bestPairConf
team=bestPairTeam
}
}
if(optimizeBans){emitProgress(72,"优化地下探险变化技禁招")
for(let mi=0;mi<team.length;mi++){const sp=resolveSpecies(gd,team[mi].id)
if(!sp||String(team[mi]?.uid||"").startsWith("f:"))continue
const lvCap=Math.min(100,team[mi].level)
for(let i=sp.learnStatus.length - 1;i>=0;i--){if(sp.learnStatus[i].level>lvCap)continue
const bidx=sp.learnStatus[i].moveIdx
if(team[mi].banMoves.includes(bidx))continue
if(coop.batch){
const withBan=x=>{
const t=team.map(cloneMonSpec)
t[mi].banMoves=[...team[mi].banMoves,x]
t[mi].banKeys=[...team[mi].banKeys,gd.moves[x].key]
return t
}
if(!ahead.has(aheadKey(withBan(bidx),optRuns,29))){
const next=[]
for(let k=i;k>=0&&next.length<coop.batchSize;k--){
const x=sp.learnStatus[k].moveIdx
if(sp.learnStatus[k].level<=lvCap&&!team[mi].banMoves.includes(x))next.push(withBan(x))
}
await lookAhead(next,optRuns)
}
}
team[mi].banMoves.push(bidx)
team[mi].banKeys.push(gd.moves[bidx].key)
const sc=(await evalUgFast(team,optRuns,29)).sc
if(sc>=curSc + 0.35){curSc=sc
}else{team[mi].banMoves.pop()
team[mi].banKeys.pop()
}
}
}
}
if(team.length>fixedPrefix + 1){emitProgress(80,"优化探险出战顺序")
for(let i=fixedPrefix;i<team.length;i++){for(let j=i + 1;j<team.length;j++){const tmp=team[i]
team[i]=team[j]
team[j]=tmp
const sc=(await evalUgFast(team,optRuns,29)).sc
if(sc>curSc + 0.15){curSc=sc
}else{team[j]=team[i]
team[i]=tmp
}
}
}
}
if(useGrowth){emitProgress(86,"收敛地下探险最低养成投入")
const trimRuns=Math.max(optRuns,32)
;(await trimSideModeGrowthCo(gd,team,growth,async t=>(await evalUgMetrics(t,trimRuns,29)),(cand,peak,stepUnits)=>{const cGuar=0.5*(cand.p15_floor + cand.p20_floor)
const pGuar=0.5*(peak.p15_floor + peak.p20_floor)
return cGuar>=pGuar - 3.0&&cand.avg_floor>=peak.avg_floor - Math.max(2.0,1.2*stepUnits)
}
))
pruneUnlearnedBansForTeam(gd,team)
}
emitProgress(92,"高精度地下探险复核")
const tArr=team.map(monSpecToJson)
const simOut=(await ugSpecsCo(gd,team,{themeTids,startFloor,maxFloor,maxDex,isNight,arceusOut,allyShinyBonus,runs:finalRuns,seed,regionXpMult,allyLevelCap,officialDuration,wildPool:simPools.wildPool,guardPool:simPools.guardPool
},true
))
return{mode:"recommend_underground",team:tArr,sim:simOut
}
}
async function trimSideModeGrowthCo(gd,team,growth,evalFn,passesFn){if(!growth||(!growth.allowLevelUp&&!growth.allowRankUp))return
const peak=(await evalFn(team))
if(growth.allowRankUp){const locked=new Uint8Array(team.length)
for(let step=0;step<team.length*5;step++){let bestIdx= -1
let bestMarg= -1.0
for(let i=0;i<team.length;i++){if(locked[i])continue
const origRk=team[i].origRank>=0?team[i].origRank:team[i].rank
if(team[i].rank<=origRk)continue
const marg=calcMonRankStepMarginalUnits(gd,team[i],growth.regionXpMult)
if(marg>bestMarg){bestMarg=marg
bestIdx=i
}
}
if(bestIdx<0)break
const savedRk=team[bestIdx].rank
const stepUnits=bestMarg
team[bestIdx].rank=savedRk - 1
const cand=(await evalFn(team))
if(passesFn(cand,peak,stepUnits)){continue
}
team[bestIdx].rank=savedRk
locked[bestIdx]=1
}
}
if(growth.allowLevelUp){for(let i=0;i<team.length;i++){const origRk=team[i].origRank>=0?team[i].origRank:team[i].rank
const origLv=team[i].origLevel>=1?team[i].origLevel:team[i].level
if(team[i].rank>origRk||team[i].level<=origLv)continue
const sp=resolveSpecies(gd,team[i].id)
const bps=buildLevelBreakpoints(sp,origLv,team[i].level)
let lo=0
let hi=bps.length - 1
let bestLv=team[i].level
const savedLv=team[i].level
while(lo<=hi){const mid=(lo + hi)>>1
team[i].level=bps[mid]
const cand=(await evalFn(team))
if(passesFn(cand,peak,0.0)){bestLv=bps[mid]
hi=mid - 1
}else{lo=mid + 1
}
}
team[i].level=bestLv<=savedLv?bestLv:savedLv
}
}
}
async function twSpecsCo(gd,rawBoxInput,params,fullOutput=true){
if(coop.split&&!params.part&&!params.pre){
const n=Math.max(1,Math.trunc(params.runs??100))
const parts=await coop.split("tower",{box:rawBoxInput,params:{...params,weekFloorDeck:null},fullOutput},0,n,p=>simulateTowerSpecs(gd,rawBoxInput,{...params,part:p},fullOutput))
if(parts)return simulateTowerSpecs(gd,rawBoxInput,{...params,pre:parts},fullOutput)
}
const allyShinyBonus=params.allyShinyBonus?? -1.0
const rawBox=rawBoxInput.map(m=>{const c=cloneMonSpec(m)
c.level=Math.min(100,c.level)
return c
})
if(!rawBox.length)throw new Error("simulate_tower requires non-empty 'box'")
const preserveFirstN=Math.max(0,Math.trunc(params.preserveFirstN??0))
const entries=[]
for(let i=0;i<rawBox.length;i++){const m=rawBox[i]
const sp=resolveSpecies(gd,m.id)
if(!sp||sp.unique)continue
const gkey=sp.singleGroup>0?sp.singleGroup:m.id
entries.push({spec:m,statSum:calcSixStatTotal(gd,m,allyShinyBonus),groupKey:gkey,isPrefix:i<preserveFirstN,origIdx:i
})
}
entries.sort((a,b)=>{if(a.isPrefix!==b.isPrefix)return a.isPrefix? -1:1
if(a.isPrefix&&b.isPrefix)return a.origIdx - b.origIdx
return b.statSum - a.statSum
})
const groupFormsMap=new Map()
for(const m of rawBox){const sp=resolveSpecies(gd,m.id)
const gkey=sp&&sp.singleGroup>0?sp.singleGroup:m.id
if(gkey===493){let set=groupFormsMap.get(gkey)
if(!set){set=new Set()
groupFormsMap.set(gkey,set)
}
set.add(m.id)
for(const fid of m.forms)set.add(fid)
}
}
const sortedFormsMap=new Map()
for(const[gk,set]of groupFormsMap){sortedFormsMap.set(gk,Array.from(set).sort((a,b)=>a - b)
)
}
const roster=[]
const rosterSums=[]
const rosterForms=[]
const seenGrp=new Set()
const seenSourceUid=new Set()
for(const e of entries){if(e.spec.sourceUid&&seenSourceUid.has(e.spec.sourceUid))continue
if(!seenGrp.has(e.groupKey)){seenGrp.add(e.groupKey)
if(e.spec.sourceUid)seenSourceUid.add(e.spec.sourceUid)
roster.push(e.spec)
rosterSums.push(e.statSum)
const gf=sortedFormsMap.get(e.groupKey)
rosterForms.push(gf&&gf.length>1?gf:null)
}
}
const maxDex=params.maxDex??721
const maxFloor=Math.min(500,Math.max(10,Math.trunc(params.maxFloor??500)))
const startFloor=Math.min(maxFloor,Math.max(1,Math.trunc(params.startFloor??1)))
const autoSwitch=params.autoSwitch!=null?Boolean(params.autoSwitch):true
const isNight=Boolean(params.isNight)
const runs=Math.max(1,Math.trunc(params.runs??100))
const seed=Math.trunc(params.seed??42)
const weekKey=params.weekKey||""
const pairPoolCache=new Array(18*18).fill(null)
const pairBossCache=new Array(18*18).fill(null)
const kFallbackDex=[151,251,386,493,649,721]
const getPairCands=(t1Idx,t2Idx,isBoss)=>{const key=t1Idx*18 + t2Idx
if(!pairPoolCache[key]){let curDex=maxDex
let vec=[]
while(true){vec=[]
for(const pid of gd.allSpeciesIds){const sp=resolveSpecies(gd,pid)
if(sp&&isFinalNonLegendInDex(gd,sp,1,curDex)&&(sp.hasType(t1Idx)||sp.hasType(t2Idx))){vec.push(pid)
}
}
if(vec.length)break
let nextDex= -1
for(const sd of kFallbackDex){if(sd>curDex){nextDex=sd
break
}
}
if(nextDex<0)break
curDex=nextDex
}
vec.sort((a,b)=>a - b)
let bossVec=vec.slice()
if(bossVec.length>8){bossVec.sort((a,b)=>speciesBst(resolveSpecies(gd,b)) - speciesBst(resolveSpecies(gd,a)))
bossVec.length=8
}
pairPoolCache[key]=vec
pairBossCache[key]=bossVec
}
return isBoss?pairBossCache[key]:pairPoolCache[key]
}
const fbTpl=parseBattleSpec(gd,{kind:"trainer",region:"",is_night:isNight,level_cap:100,auto_switch:autoSwitch,heal_before:false,ally_shiny_bonus:allyShinyBonus>=0.0?allyShinyBonus:null,enemies:[{id:1,level:50}]
})
const pbTpl=prepareBattle(gd,fbTpl)
const pb=clonePreparedBattleShallow(pbTpl)
pb.spec=cloneBattleSpecForMutation(pbTpl.spec)
const maxCycles=Math.trunc((maxFloor - 1) / 90) + 1
let cycleShuffles=new Array(maxCycles)
const buildCycleShuffles=wk=>{for(let c=0;c<maxCycles;c++){const shufRng=new ParkMillerRng(jsFnv1a(`${wk}|${c}`))
cycleShuffles[c]=pmShuffle(TOWER_SEQ18,shufRng)
}
}
const weekFloorDeck=params.weekFloorDeck||(weekKey?new Map():null)
const prepareTowerFloor=(F,wk,setId)=>{if(weekKey&&weekFloorDeck){const cached=weekFloorDeck.get(F)
if(cached){if(setId){pb.spec.id=`tower_F${F}`
}
pb.spec.enemies=cached.enemies
pb.enemyInit=cached.enemyInit
pb.initSlots=cached.initSlots
pb.initEnemyHpMult=cached.initEnemyHpMult
pb.hasEnemyCache=true
pb.allyInit=[]
pb.matchupTable=null
pb.hasTeamCache=false
return cached.theme
}
}
const cycle=Math.trunc((F - 1) / 90)
const shuffled=cycleShuffles[cycle]
const pairIdx=Math.trunc(((F - 1)%90) / 10)
const t1Idx=shuffled[2*pairIdx]
const t2Idx=shuffled[2*pairIdx + 1]
const isBoss=F%10===0
const flRng=new ParkMillerRng(jsFnv1a(`${wk}|floor|${F}`))
const cands=getPairCands(t1Idx,t2Idx,isBoss)
if(!cands.length){throw new Error(`Empty Battle Tower enemy pool for theme ${TOWER_TYPE_NAMES[t1Idx]}/${TOWER_TYPE_NAMES[t2Idx]}`)
}
const picked=pmShuffle(cands,flRng)
if(picked.length>3)picked.length=3
const flv=Math.min(100,towerBaseLevel(F) + (isBoss?3:0))
const pts=towerRankPts(F,isBoss)
const nFoes=picked.length
const capPts=Math.min(pts,nFoes*5)
const smult=1.0 + 0.1*Math.max(0,pts - nFoes*5)
if(setId)pb.spec.id=`tower_F${F}`
const enemies=new Array(nFoes)
for(let i=0;i<nFoes;i++){const e=makeBlankMonSpec(picked[i],flv)
e.rank=nFoes>0?Math.trunc(capPts / nFoes) + (i<capPts%nFoes?1:0):0
e.statMult=smult
enemies[i]=e
}
pb.spec.enemies=enemies
buildEnemyCacheForPreparedBattle(gd,pb)
pb.allyInit=[]
pb.matchupTable=null
pb.hasTeamCache=false
const theme=[TOWER_TYPE_NAMES[t1Idx],TOWER_TYPE_NAMES[t2Idx]]
if(weekKey&&weekFloorDeck&&pb.hasEnemyCache){weekFloorDeck.set(F,{enemies,enemyInit:pb.enemyInit,initSlots:pb.initSlots,initEnemyHpMult:pb.initEnemyHpMult,theme
})
}
return theme
}
const calcCumulativeBp=floorCleared=>{let bp=0
for(let f=1;f<=floorCleared;f++){bp +=5
if(f%10===0){bp +=20
const stepK=Math.trunc(f / 10)
bp +=(f>=110?20:15)*stepK
}
}
return bp
}
const partFrom=params.part?params.part[0]:params.pre?runs:0
const partTo=params.part?params.part[1]:runs
const clearedFloors=new Int32Array(runs)
let sumBp=0.0
const rosterAppearances=new Float64Array(roster.length)
const rosterDmg=new Float64Array(roster.length)
const baseBoxRt=[]
initAllyRuntimes(gd,roster,100,false,baseBoxRt,false,0,allyShinyBonus)
for(let i=0;i<baseBoxRt.length&&i<rosterForms.length;i++){const flist=rosterForms[i]
if(flist&&flist.length>1){baseBoxRt[i].towerPlateForms=flist.slice(0,20)
}
}
if(weekKey)buildCycleShuffles(weekKey)
const buildTowerFloorElig=(boxRt,F)=>{const baseLv=towerBaseLevel(F)
const minLv=baseLv - 10
const capLv=gd.cfg.towerAbove>=0?baseLv + gd.cfg.towerAbove:1e9
const onLevel=[]
const overLevel=[]
for(let i=0;i<boxRt.length;i++){const rt=boxRt[i]
if(rt.hp>0&&rt.spec.level>=minLv){if(rt.spec.level<=capLv)onLevel.push(i)
else overLevel.push(i)
}
}
if(overLevel.length>1){overLevel.sort((a,b)=>{const lvDiff=boxRt[a].spec.level - boxRt[b].spec.level
if(lvDiff!==0)return lvDiff
const sDiff=rosterSums[a] - rosterSums[b]
if(sDiff!==0)return sDiff
return a - b
})
}
return{minLv,eligIndices:onLevel.concat(overLevel)}
}
const party=[]
for(let r=partFrom;r<partTo;r++){
await coopPause()
const wk=weekKey||`sim_wk_${seed}_${r}`
if(!weekKey)buildCycleShuffles(wk)
const rng=new Rng(seed,r)
const boxRt=baseBoxRt.map(cloneRuntime)
let highest=startFloor - 1
for(let F=startFloor;F<=maxFloor;F++){const{eligIndices}=buildTowerFloorElig(boxRt,F)
if(!eligIndices.length)break
party.length=0
for(let k=0;k<eligIndices.length;k++){const rt=boxRt[eligIndices[k]]
rt.slotIdx=k
rt.cacheIdx= -1
party.push(rt)
}
prepareTowerFloor(F,wk,false)
const bo=runBattleInplace(gd,pb,party,rng,fullOutput,null,6)
for(let k=0;k<eligIndices.length;k++){const bi=eligIndices[k]
const m=party[k]
m.lost=0
m.dotByAlly= -1
if(m.hp<=0)m.missPity=false
if(fullOutput&&k<bo.monStats.length){if(bo.monStats[k].appeared)rosterAppearances[bi] +=1.0
rosterDmg[bi] +=bo.monStats[k].damageDealt
}
}
if(!bo.won)break
highest=F
}
clearedFloors[r]=highest
sumBp +=calcCumulativeBp(highest)
}
if(params.part)return{cleared:clearedFloors.slice(partFrom,partTo),bp:sumBp,app:rosterAppearances,dmg:rosterDmg}
if(params.pre){
let at=0
for(const p of params.pre){
clearedFloors.set(p.cleared,at)
at +=p.cleared.length
sumBp +=p.bp
for(let i=0;i<rosterDmg.length;i++){
rosterAppearances[i] +=p.app[i]
rosterDmg[i] +=p.dmg[i]
}
}
}
const sortedFl=Array.from(clearedFloors).sort((a,b)=>a - b)
let sumFl=0
for(let r=0;r<runs;r++)sumFl +=clearedFloors[r]
const avgFl=sumFl / runs
const p10Fl=sortedFl[Math.trunc(runs*0.1)]
const p15Fl=sortedFl[Math.trunc(runs*0.15)]
const p20Fl=sortedFl[Math.trunc(runs*0.2)]
const p50Fl=sortedFl[Math.trunc(runs*0.5)]
const p90Fl=sortedFl[Math.min(runs - 1,Math.trunc(runs*0.9))]
if(!fullOutput){return{avg_floor:avgFl,p10_floor:p10Fl,p15_floor:p15Fl,p20_floor:p20Fl,p50_floor:p50Fl,p90_floor:p90Fl,avg_bp:sumBp / runs
}
}
let repR=0
let bestD=1e9
for(let r=0;r<runs;r++){const d=Math.abs(clearedFloors[r] - avgFl)
if(d<bestD){bestD=d
repR=r
}
}
const timeline=[]
let wipeTrace=null
{const wk=weekKey||`sim_wk_${seed}_${repR}`
buildCycleShuffles(wk)
const rng=new Rng(seed,repR)
const boxRt=baseBoxRt.map(cloneRuntime)
let prevActive=[]
for(let F=startFloor;F<=maxFloor;F++){const{minLv,eligIndices}=buildTowerFloorElig(boxRt,F)
if(!eligIndices.length)break
const party=new Array(eligIndices.length)
for(let k=0;k<eligIndices.length;k++){const bi=eligIndices[k]
const m=cloneRuntime(boxRt[bi])
m.slotIdx=k
m.cacheIdx= -1
party[k]=m
}
const isWipeFloor=F===clearedFloors[repR] + 1
const theme=prepareTowerFloor(F,wk,isWipeFloor)
const bt=isWipeFloor?{healed_before:F===1&&startFloor===1}:null
const bo=runBattleInplace(gd,pb,party,rng,false,bt,6)
const koIds=[]
for(let k=0;k<eligIndices.length;k++){const bi=eligIndices[k]
if(boxRt[bi].hp>0&&party[k].hp<=0)koIds.push(roster[bi].id)
if(party[k].spec.id!==boxRt[bi].spec.id){boxRt[bi].spec={...boxRt[bi].spec,id:party[k].spec.id}
boxRt[bi].sp=party[k].sp
boxRt[bi].stats=party[k].stats
boxRt[bi].maxHp=party[k].maxHp
}
boxRt[bi].hp=party[k].hp
boxRt[bi].status=party[k].status
boxRt[bi].sleep=party[k].sleep
boxRt[bi].bit=party[k].bit
boxRt[bi].stCap=party[k].stCap
boxRt[bi].missPity=party[k].hp>0?party[k].missPity:false
}
const startParty=eligIndices.slice(0,Math.min(eligIndices.length,6))
let rosterChanged=startParty.length!==prevActive.length
if(!rosterChanged){for(let k=0;k<startParty.length;k++){if(startParty[k]!==prevActive[k]){rosterChanged=true
break
}
}
}
if(F===startFloor||F%10===0||koIds.length||!bo.won||rosterChanged){let reserveAlive=0
for(const m of boxRt)if(m.hp>0&&m.spec.level>=minLv)reserveAlive++
timeline.push({floor:F,boss:F%10===0,theme,won:bo.won,rounds:bo.rounds,party:startParty.map(bi=>roster[bi].id),enemies:pb.spec.enemies.map(e=>e.id),fainted:koIds,alive_box:reserveAlive
})
}
prevActive=startParty
if(!bo.won){if(isWipeFloor)wipeTrace=bt
break
}
}
}
const druns=runs
const milestones={}
for(const mf of[40,50,70,75,80,90,100,120,150,160,180,200,250,300,350,400,500]){if(mf<=maxFloor){let cnt=0
for(let i=0;i<runs;i++)if(clearedFloors[i]>=mf)cnt++
milestones[`F${mf}`]=cnt / druns
}
}
const topRoster=[]
const topLim=Math.min(roster.length,20)
for(let i=0;i<topLim;i++){topRoster.push({...monSpecToJson(roster[i]),order:i + 1,stat_total:rosterSums[i],avg_floors_played:rosterAppearances[i] / druns,avg_damage:rosterDmg[i] / druns
})
}
let lv90Count=0
for(const m of roster)if(m.level>=90)lv90Count++
return{mode:"simulate_tower",roster_count:roster.length,lv90_plus_count:lv90Count,start_floor:startFloor,runs,avg_floor:avgFl,p10_floor:p10Fl,p15_floor:p15Fl,p20_floor:p20Fl,p50_floor:p50Fl,p90_floor:p90Fl,avg_bp:sumBp / druns,milestones,top_roster:topRoster,timeline,wipe_replay:wipeTrace
}
}
async function twReqCo(gd,req){const rawBox=[]
if(Array.isArray(req.box)){for(const item of req.box){const ms=parseMonSpec(gd,item,100,true)
ms.level=Math.min(100,ms.level)
if(resolveSpecies(gd,ms.id))rawBox.push(ms)
}
}
if(!rawBox.length)throw new Error("simulate_tower requires non-empty 'box'")
return twSpecsCo(gd,rawBox,{allyShinyBonus:req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0,preserveFirstN:Math.max(0,Math.trunc(Number(req.preserve_first_n??0))),maxDex:req.max_dex!=null?Math.trunc(Number(req.max_dex)):721,maxFloor:Math.min(500,Math.max(10,req.max_floor!=null?Math.trunc(Number(req.max_floor)):500)),startFloor:Math.max(1,Math.trunc(Number(req.start_floor??1))),autoSwitch:req.auto_switch!=null?Boolean(req.auto_switch):true,isNight:Boolean(req.is_night),runs:Math.max(1,Math.trunc(Number(req.runs??100))),seed:Math.trunc(Number(req.seed??42)),weekKey:typeof req.week_key==="string"?req.week_key:""
},true
)
}
async function recommendTowerFromRequestCo(gd,req,opts=null){const emitProgress=makeSideProgressEmitter(opts)
emitProgress(15,"筛选对战塔主力阵容")
const maxDex=req.max_dex!=null?Math.trunc(Number(req.max_dex)):721
const maxFloor=Math.min(500,Math.max(10,req.max_floor!=null?Math.trunc(Number(req.max_floor)):500))
const autoSwitch=req.auto_switch!=null?Boolean(req.auto_switch):true
const isNight=Boolean(req.is_night)
const allyShinyBonus=req.ally_shiny_bonus!=null?Number(req.ally_shiny_bonus): -1.0
const seed=Math.trunc(Number(req.seed??42))
const weekKey=typeof req.week_key==="string"?req.week_key:""
const optimizeBans=req.optimize_bans!=null?Boolean(req.optimize_bans):true
const statusBansOnly=Boolean(req.status_bans_only)
const deep=isDeepSearch(req)
const preserveFirstN=Math.max(0,Math.trunc(Number(req.preserve_first_n??0)))
const finalRuns=readFinalRuns(req,deep?60:40)
const defaultLevel=req.default_level!=null?Math.trunc(Number(req.default_level)):100
const growth=parseGrowthOptions(req)
const useGrowth=growth.allowLevelUp||growth.allowRankUp
const rawPool=[]
if(Array.isArray(req.candidate_pool)){for(const item of req.candidate_pool){const m=parseMonSpec(gd,item,defaultLevel,true)
m.level=Math.min(100,m.level)
if(!resolveSpecies(gd,m.id))continue
rawPool.push(m)
}
}
if(!rawPool.length)throw new Error("recommend_tower requires non-empty candidate_pool")
const raw=[]
for(const m of rawPool){const sp=resolveSpecies(gd,m.id)
if(!sp||sp.unique)continue
if(useGrowth)projectMonGrowthInplace(gd,m,growth,100,0,false)
raw.push(m)
}
const arceusFormsSet=new Set()
const entries=raw.map(m=>{const sp=resolveSpecies(gd,m.id)
const gkey=sp&&sp.singleGroup>0?sp.singleGroup:m.id
if(gkey===493){arceusFormsSet.add(m.id)
for(const fid of m.forms)arceusFormsSet.add(fid)
}
return{spec:m,statSum:calcSixStatTotal(gd,m,allyShinyBonus),gkey}
})
entries.sort((a,b)=>b.statSum - a.statSum)
const sortedArceusForms=Array.from(arceusFormsSet).sort((a,b)=>a - b)
const roster=[]
const seenGrp=new Set()
const seenSourceUid=new Set()
for(const e of entries){if(e.spec.sourceUid&&seenSourceUid.has(e.spec.sourceUid))continue
if(!seenGrp.has(e.gkey)){seenGrp.add(e.gkey)
if(e.spec.sourceUid)seenSourceUid.add(e.spec.sourceUid)
if(e.gkey===493&&sortedArceusForms.length){e.spec.forms=sortedArceusForms.slice()
}
roster.push(e.spec)
}
}
const screenRuns=deep?6:5
const optRuns=deep?18:12
const optLimit=Math.min(roster.length,20)
if(useGrowth)for(let i=20;i<roster.length;i++){const m=roster[i]
if(m.origLevel>=1)m.level=m.origLevel
if(m.origRank>=0)m.rank=m.origRank
}
const weekFloorDeck=weekKey?new Map():null
const evalTowerMetrics=async (box,rcnt)=>
(await twSpecsCo(gd,box,{allyShinyBonus,preserveFirstN,maxDex,maxFloor,autoSwitch,isNight,runs:rcnt,seed:seed + 41,weekKey,weekFloorDeck
},false
))
const scoreTower=sr=>0.55*(0.5*(sr.p15_floor + sr.p20_floor)) + 0.45*sr.avg_floor
let curSc=scoreTower((await evalTowerMetrics(roster,optRuns)))
if(preserveFirstN>1){emitProgress(48,"优化前排固定槽位顺序")
const pLim=Math.min(preserveFirstN,roster.length)
for(let i=0;i<pLim;i++){for(let j=i + 1;j<pLim;j++){const tmp=roster[i]
roster[i]=roster[j]
roster[j]=tmp
const sc=scoreTower((await evalTowerMetrics(roster,optRuns)))
if(sc>curSc + 0.05){curSc=sc
}else{roster[j]=roster[i]
roster[i]=tmp
}
}
}
}
if(optimizeBans){emitProgress(62,"优化对战塔前排招式禁用")
for(let mi=0;mi<optLimit;mi++){if(roster[mi].banMoves.length||roster[mi].banKeys.length){roster[mi].banMoves=[]
roster[mi].banKeys=[]
}
}
curSc=scoreTower((await evalTowerMetrics(roster,optRuns)))
let curScreen=scoreTower((await evalTowerMetrics(roster,screenRuns)))
const banPasses=deep?2:1
for(let pass=0;pass<banPasses;pass++){let improved=false
for(let mi=0;mi<optLimit;mi++){const sp=resolveSpecies(gd,roster[mi].id)
if(!sp)continue
const lvCap=Math.min(100,roster[mi].level)
for(let i=sp.learnStatus.length - 1;i>=0;i--){if(sp.learnStatus[i].level>lvCap)continue
const bidx=sp.learnStatus[i].moveIdx
if(roster[mi].banMoves.includes(bidx))continue
roster[mi].banMoves.push(bidx)
roster[mi].banKeys.push(gd.moves[bidx].key)
const sc0=scoreTower((await evalTowerMetrics(roster,screenRuns)))
if(sc0<curScreen - 0.4){roster[mi].banMoves.pop()
roster[mi].banKeys.pop()
continue
}
const sc=scoreTower((await evalTowerMetrics(roster,optRuns)))
if(sc>=curSc + 0.25){curSc=sc
curScreen=sc0
improved=true
}else{roster[mi].banMoves.pop()
roster[mi].banKeys.pop()
}
}
if(pass===1&&deep&&!statusBansOnly&&mi<10){const dmgLearned=[]
for(const le of sp.learnDamaging){if(le.level<=lvCap&&!roster[mi].banMoves.includes(le.moveIdx))dmgLearned.push(le.moveIdx)
}
if(dmgLearned.length>=2){for(const bidx of dmgLearned){if(gd.moves[bidx].effAcc>=95.0)continue
roster[mi].banMoves.push(bidx)
roster[mi].banKeys.push(gd.moves[bidx].key)
const sc0=scoreTower((await evalTowerMetrics(roster,screenRuns)))
if(sc0<curScreen - 0.4){roster[mi].banMoves.pop()
roster[mi].banKeys.pop()
continue
}
const sc=scoreTower((await evalTowerMetrics(roster,optRuns)))
if(sc>=curSc + 0.3){curSc=sc
curScreen=sc0
improved=true
}else{roster[mi].banMoves.pop()
roster[mi].banKeys.pop()
}
}
}
}
}
if(!improved)break
}
}
if(useGrowth){emitProgress(84,"收敛对战塔最低养成投入")
const trimRuns=Math.max(optRuns,32)
const frontCount=Math.min(roster.length,20)
const front=roster.slice(0,frontCount)
const tail=roster.slice(frontCount)
;(await trimSideModeGrowthCo(gd,front,growth,async f=>(await evalTowerMetrics([...f,...tail],trimRuns)),(cand,peak,stepUnits)=>{const cGuar=0.5*(cand.p15_floor + cand.p20_floor)
const pGuar=0.5*(peak.p15_floor + peak.p20_floor)
return cGuar>=pGuar - 1.0&&cand.avg_floor>=peak.avg_floor - Math.max(0.8,0.45*stepUnits)
}
))
for(let i=0;i<frontCount;i++)roster[i]=front[i]
if(preserveFirstN===0){roster.sort((a,b)=>calcSixStatTotal(gd,b,allyShinyBonus) - calcSixStatTotal(gd,a,allyShinyBonus))
}
}
emitProgress(92,"高精度对战塔层数复核")
const boxArr=roster.map(monSpecToJson)
const simOut=(await twSpecsCo(gd,roster,{allyShinyBonus,preserveFirstN,maxDex,maxFloor,autoSwitch,isNight,runs:finalRuns,seed,weekKey,weekFloorDeck
},true
))
const topTeam=[]
for(let i=0;i<roster.length;i++){if(roster[i].level>=40||topTeam.length<6){topTeam.push(boxArr[i])
if(topTeam.length>=20)break
}
}
return{mode:"recommend_tower",team:topTeam,full_roster_count:roster.length,sim:simOut
}
}
function clearUgCaches(){
UG_SEG_TEAMS.clear()
UG_SEG_ENEMIES.map=new Map()
UG_SEG_ENEMIES.monIds=new Map()
UG_SEG_ENEMIES.sig=""
}
function dispatchSideModeRequest(gd,req,opts=null){if(!req||typeof req!=="object"){throw new Error("Request must be a JSON object")
}
const mode=String(req.mode||"")
const fn=SIDE_MODE_HANDLERS[mode]
if(!fn){throw new Error(`Unknown side mode: ${mode}`)
}
return fn(gd,req,opts)
}
function dispatchEngineRequest(gd,req,opts=null){if(!req||typeof req!=="object"){throw new Error("Request must be a JSON object")
}
const mode=String(req.mode||"simulate")
if(mode==="simulate")return simulateFromRequest(gd,req)
if(mode==="recommend")return recommendFromRequest(gd,req,opts)
const fn=SIDE_MODE_HANDLERS[mode]
if(fn)return fn(gd,req,opts)
throw new Error(`Unknown engine mode: ${mode}`)
}
return{COSMETIC_BASE_OF,ParkMillerRng,pmShuffle,speciesBst,isFinalNonLegendInDex,calcSixStatTotal,calcCombatStatScore,countCandyRareNodes,isDeepSearch,buildRaidBotPool,simulateRaidSpecs,simulateRaidFromRequest,recommendRaidFromRequest,candyXpForNext,simulateCandyFromRequest,recommendCandyFromRequest,towerBaseLevel,towerRankPts,simulateTowerFromRequest,recommendTowerFromRequest,buildUndergroundEnemyPools,parseUgThemeTypes,simulateUndergroundFromRequest,rankUgPoolForTheme,coop,mergeUgAcc,runSplitPart,recommendRaidFromRequestCo,clearUgCaches,twReqCo,recommendTowerFromRequestCo,coopPause,recommendUndergroundFromRequestCo,recommendUndergroundFromRequest,prepareBlocBoss,buildBlocAllyUnits,runBlocSinglePrepared,simulateBlocFromRequest,computeOptimalBlocBansForMon,recommendBlocFromRequest,calcWorldBossMonPower,evalWorldBossTeam6,simulateWorldBoss18,optimizeWorldBoss18,simulateWorldBossFromRequest,recommendWorldBossFromRequest,dispatchSideModeRequest,dispatchEngineRequest}
})()
__mods["team_rec_core"]=(()=>{const{TYPE_NAMES,canUnequipMegaMon,getUnequippedBaseId}=__mods.data_loader
const{simulateFromRequest}=__mods.battle_sim
const{SPEED_FARM_MIN_WIN_RATE,computeTeamObjective}=__mods.teambuilder
const{coop,mergeUgAcc,twReqCo,coopPause,recommendUndergroundFromRequestCo,rankUgPoolForTheme,towerBaseLevel,buildUndergroundEnemyPools,parseUgThemeTypes,simulateRaidFromRequest,simulateCandyFromRequest,simulateTowerFromRequest,simulateUndergroundFromRequest,recommendUndergroundFromRequest,simulateBlocFromRequest}=__mods.side_modes
const VALID_REGIONS=new Set(["kanto","johto","hoenn","sinnoh","unova","kalos"])
const SHINY_DEX_QUEST_EXCL=new Set([442,479,610,611,612,636,637])
const SHINY_DEX_LEGEND_EXCL=new Set([144,145,146,150,151,243,244,245,249,250,251,377,378,379,380,381,382,383,384,385,386,480,481,482,483,484,485,486,487,488,489,490,491,492,493,494,638,639,640,641,642,643,644,645,646,647,648,649,716,717,718,719,720,721])
const NON_MEGA_70K_FORMS=new Set([71001,71002,71003,71101,71102,71103,72001])
const REGION_ZH={kanto:"关都",johto:"城都",hoenn:"丰缘",sinnoh:"神奥",unova:"合众",kalos:"卡洛斯"
}
const RANK_ROMAN=["","I","II","III","IV","V","✦"]
const BLOC_ROMAN=["","I","II","III","IV","V","VI","VII","VIII","IX","X"]
const MIN_BAN_GAIN=0.015
const LOW_WIN_RATE_THRESHOLD=0.05
const TASTE_LABELS_ZH={atk:"辣味（攻击+20%）",def:"酸味（防御+20%）",spa:"涩味（特攻+20%）",spd:"苦味（特防+20%）",spe:"甜味（速度+20%）",all:"全口味（周末多彩）"
}
const TYPE_ZH={normal:"一般",fire:"火",water:"水",grass:"草",electric:"电",ice:"冰",fighting:"格斗",poison:"毒",ground:"地面",flying:"飞行",psychic:"超能力",bug:"虫",rock:"岩石",ghost:"幽灵",dragon:"龙",dark:"恶",steel:"钢",fairy:"妖精"
}
const REGION_RANGES=[["kanto",1,151],["johto",152,251],["hoenn",252,386],["sinnoh",387,493],["unova",494,649],["kalos",650,721]
]
const REGION_DEX_CAPS=[["kanto","Maître",151],["johto","Maître Johto",251],["hoenn","Maître Hoenn",386],["sinnoh","Maître Sinnoh",493],["unova","Maître Unys",649],["kalos","Maître Kalos",721]
]
function createMapControlMutex(){let megaFarmEnabled=false
let trimCount=0
const listeners=new Set()
const emitChange=()=>{const snapshot={megaFarmEnabled,trimN:trimCount,trimLocked:megaFarmEnabled}
for(const listener of listeners){try{listener(megaFarmEnabled,snapshot)
}catch{}
}
}
return{isMegaFarmEnabled(){return megaFarmEnabled
},getTrimN(){return trimCount
},isTrimLocked(){return megaFarmEnabled
},setMegaFarmEnabled(nextValue){const enabled=Boolean(nextValue)
const changed=enabled!==megaFarmEnabled||(enabled&&trimCount>0)
megaFarmEnabled=enabled
if(enabled)trimCount=0
if(changed)emitChange()
return{megaFarmEnabled,trimN:trimCount,trimLocked:megaFarmEnabled}
},setTrimN(nextValue){if(megaFarmEnabled){trimCount=0
return 0
}
const parsedCount=Math.trunc(Number(nextValue)||0)
trimCount=parsedCount>0?Math.min(99,parsedCount):0
return trimCount
},onMegaFarmChange(listener){if(typeof listener!=="function")return()=>{}
listeners.add(listener)
return()=>listeners.delete(listener)
},getState(){return{megaFarmEnabled,trimN:trimCount,trimLocked:megaFarmEnabled}
}
}
}
function normRegionKey(regionKey){const normalized=regionKey==="kanto2"?"johto":regionKey
return VALID_REGIONS.has(normalized)?normalized:"kanto"
}
function baseSpeciesId(speciesId,gameData=null){const numericId=Math.trunc(Number(speciesId)||0)
if(numericId<=0)return 0
const species=gameData?(typeof gameData.getSpecies==="function"?gameData.getSpecies(numericId):gameData.speciesById?.get(numericId)):null
if(species&&species.num>0)return species.num
if(numericId===90025||numericId===90125||numericId===90225)return 25
if(numericId>=70000&&numericId<80000&&!NON_MEGA_70K_FORMS.has(numericId))return Math.floor((numericId - 70000) / 10)
if(numericId>=10000&&numericId<90000)return Math.floor(numericId / 100)
return numericId
}
function speciesRegion(baseId){const numericBaseId=Math.trunc(Number(baseId)||0)
if(numericBaseId<=151)return"kanto"
if(numericBaseId<=251)return"johto"
if(numericBaseId<=386)return"hoenn"
if(numericBaseId<=493)return"sinnoh"
if(numericBaseId<=649)return"unova"
return"kalos"
}
function formatDexBadge(speciesId,gameData=null){const rawId=Math.trunc(Number(speciesId)||0)
const baseId=baseSpeciesId(rawId,gameData)
const dexCode=`#${String(baseId>0?baseId:rawId).padStart(3,"0")}`
const species=gameData?(typeof gameData.getSpecies==="function"?gameData.getSpecies(rawId):gameData.speciesById?.get(rawId)):null
if(species?.isMega){if(rawId===70061||rawId===71501)return`${dexCode}-MX`
if(rawId===70062||rawId===71502)return`${dexCode}-MY`
if(rawId===73821||rawId===73831)return`${dexCode}-P`
return`${dexCode}-M`
}
return dexCode
}
function computeRegionShinyBonuses(saveState,gameData=null){const result={}
const shinyBaseSet=new Set()
const dexMap=saveState?.dex&&typeof saveState.dex==="object"?saveState.dex:{}
for(const[dexKey,record]of Object.entries(dexMap)){if(!record?.shiny)continue
const speciesId=Number(dexKey)
if(!Number.isInteger(speciesId)||speciesId<=0||speciesId>=90000)continue
shinyBaseSet.add(baseSpeciesId(speciesId,gameData))
}
for(const[regionKey,minId,maxId]of REGION_RANGES){let shinyCount=0
let totalCount=0
for(let speciesId=minId;speciesId<=maxId;speciesId++){if(SHINY_DEX_QUEST_EXCL.has(speciesId))continue
const species=gameData?(typeof gameData.getSpecies==="function"?gameData.getSpecies(speciesId):gameData.speciesById?.get(speciesId)):null
if(species?species.legendary||species.mythical:SHINY_DEX_LEGEND_EXCL.has(speciesId))continue
totalCount++
if(shinyBaseSet.has(speciesId))shinyCount++
}
const tierStep=Math.min(10,Math.floor((shinyCount*10) / Math.max(1,totalCount)))
result[regionKey]=Math.round(tierStep*2) / 100
}
return result
}
function collectBusyUids(saveState){const busySet=new Set()
if(!saveState||typeof saveState!=="object")return busySet
if(Array.isArray(saveState.pension?.mons)){for(const entry of saveState.pension.mons){if(entry?.mon?.uid)busySet.add(String(entry.mon.uid))
}
}
if(Array.isArray(saveState.under?.slots)){for(const slot of saveState.under.slots){if(!Array.isArray(slot?.mons))continue
for(const mon of slot.mons){if(mon?.uid)busySet.add(String(mon.uid))
}
}
}
if(saveState.tradeOut?.mon?.uid)busySet.add(String(saveState.tradeOut.mon.uid))
if(Array.isArray(saveState.worldOuts)){for(const entry of saveState.worldOuts){if(entry?.mon?.uid)busySet.add(String(entry.mon.uid))
}
}
if(Array.isArray(saveState.mktOut)){for(const entry of saveState.mktOut){if(entry?.mon?.uid)busySet.add(String(entry.mon.uid))
}
}
return busySet
}
function parisDateKey(nowMs=Date.now()){try{const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Paris",year:"numeric",month:"2-digit",day:"2-digit"
}).formatToParts(new Date(nowMs))
const partMap=Object.fromEntries(parts.map(part=>[part.type,part.value]))
if(partMap.year&&partMap.month&&partMap.day)return`${partMap.year}-${partMap.month}-${partMap.day}`
}catch{}
return new Date(nowMs).toISOString().slice(0,10)
}
function parisWeekday(nowMs=Date.now()){try{return new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Paris",weekday:"short"}).format(new Date(nowMs))
}catch{return["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][new Date(nowMs).getUTCDay()]||"Mon"
}
}
function towerWeekKey(nowMs=Date.now()){const date=new Date(nowMs)
const dayOffset=(date.getUTCDay() + 6)%7
return new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate() - dayOffset)).toISOString().slice(0,10)
}
function computePlayerMaxDex(saveState,catalog=null){const badges=new Set(Array.isArray(saveState?.adv?.badges)?saveState.adv.badges:[])
const unlockedChapter=Number(saveState?.adv?.unlocked?? -1)
let maxDex=151
for(const[regionKey,badgeName,dexCap]of REGION_DEX_CAPS){const leagueLastChapter=Number(catalog?.regions?.[regionKey]?.league_last_chapter?? -1)
if(badges.has(badgeName)||(leagueLastChapter>=0&&unlockedChapter>leagueLastChapter)){maxDex=Math.max(maxDex,dexCap)
}
}
return maxDex
}
function isArceusUnlocked(saveState){if(!saveState||typeof saveState!=="object")return false
if(saveState.dex?.[493]?.seen||saveState.dex?.[493]?.caught||saveState.wb?.caught)return true
return Array.isArray(saveState.mons)&&saveState.mons.some(mon=>baseSpeciesId(mon?.id)===493)
}
function formatBlocProgress(simResult,gameData=null){if(!simResult||typeof simResult!=="object")return"—"
const rankRaw=Number(simResult.avg_step_rank)||0
const levelRaw=Math.round(Number(simResult.avg_step_lv)||50)
let baseLabel
if(rankRaw>0){const floorRank=Math.floor(rankRaw)
const romanLabel=(BLOC_ROMAN[floorRank]||String(floorRank)) + (rankRaw%1?"+":"")
baseLabel=`等阶 ${romanLabel}`
}else{baseLabel=`Lv.${levelRaw}`
}
let maxStepIndex=simResult.max_step_idx
if(maxStepIndex==null){const stepList=simResult.taste==="all"?gameData?.cfg?.bloc?.multiSteps:gameData?.cfg?.bloc?.steps
maxStepIndex=Array.isArray(stepList)&&stepList.length?stepList.length - 1:13
}
if(Number(simResult.avg_step_idx)>=Number(maxStepIndex))return baseLabel
const progressRatio=Number(simResult.avg_step_progress)||0
const remainingPercent=Math.max(1,Math.min(100,Math.ceil((1 - progressRatio)*100)))
return`${baseLabel}（剩 ${remainingPercent}%）`
}
function collectUndergroundExclusions(saveState,currentBay=0,nowMs=Date.now()){const todayKey=parisDateKey(nowMs)
const usedSet=new Set()
const expeditionSet=new Set()
const candySet=new Set()
const otherBaysSet=new Set()
const underground=saveState?.under
if(underground&&typeof underground==="object"){if(underground.used&&typeof underground.used==="object"&&(!underground.day||underground.day===todayKey)){for(const[uid,isUsed]of Object.entries(underground.used)){if(isUsed&&uid)usedSet.add(String(uid))
}
}
if(Array.isArray(underground.slots)){for(const slot of underground.slots){if(!Array.isArray(slot?.mons))continue
for(const mon of slot.mons){if(mon?.uid)expeditionSet.add(String(mon.uid))
}
}
}
}
if(Array.isArray(saveState?.candy?.run?.mons)){for(const mon of saveState.candy.run.mons){const uid=mon?.src||mon?.uid
if(uid)candySet.add(String(uid))
}
}
const activeBays=new Set()
if(Array.isArray(underground?.slots)){for(const slot of underground.slots){if(Number.isInteger(slot?.bay))activeBays.add(slot.bay)
}
}
if(saveState?.eventTeams&&typeof saveState.eventTeams==="object"){const normalizedBay=Math.max(0,Math.trunc(Number(currentBay)||0))
for(const[teamKey,uidList]of Object.entries(saveState.eventTeams)){const bayMatch= /^under:(\d+)$/.exec(teamKey)
if(!bayMatch)continue
const bayIndex=Number(bayMatch[1])
if(bayIndex===normalizedBay||activeBays.has(bayIndex)||!Array.isArray(uidList))continue
for(const uid of uidList){if(uid)otherBaysSet.add(String(uid))
}
}
}
const allExcludedSet=new Set([...usedSet,...expeditionSet,...candySet,...otherBaysSet])
return{excludedUids:[...allExcludedSet],counts:{usedToday:usedSet.size,inExpedition:expeditionSet.size,inCandyRun:candySet.size,inOtherBays:otherBaysSet.size
}
}
}
function collectWorldBossExclusions(saveState,options={}){const attackIndex=Math.trunc(Number(options.attackIndex)||0)
const domLockedUids=Array.isArray(options.lockedUids)?options.lockedUids.map(String).filter(Boolean):[]
const allExcludedSet=new Set(domLockedUids)
const shouldUseSaveWorldBoss=attackIndex>1||(attackIndex===0&&Number(saveState?.wb?.n||0)>0&&domLockedUids.length>0)
if(shouldUseSaveWorldBoss&&saveState?.wb?.used&&typeof saveState.wb.used==="object"){for(const[uid,isUsed]of Object.entries(saveState.wb.used)){if(isUsed&&uid)allExcludedSet.add(String(uid))
}
}
return{excludedUids:[...allExcludedSet],restingCount:allExcludedSet.size
}
}
function buildTowerCandidatePoolFromSave(saveState,gameData){const shinyBonuses=computeRegionShinyBonuses(saveState,gameData)
const candidatePool=[]
const liveBansByUid=Object.create(null)
const liveMonMeta=Object.create(null)
const rawMonList=[]
const seenRawUids=new Set()
const pushRawMon=mon=>{if(!mon||!Number.isInteger(mon.id)||mon.id<=0||!mon.uid)return
const uid=String(mon.uid)
if(mon.lent||uid.startsWith("f:"))return
if(seenRawUids.has(uid))return
seenRawUids.add(uid)
rawMonList.push(mon)
}
for(const mon of Array.isArray(saveState?.mons)?saveState.mons:[])pushRawMon(mon)
for(const slot of Array.isArray(saveState?.under?.slots)?saveState.under.slots:[]){for(const mon of Array.isArray(slot?.mons)?slot.mons:[])pushRawMon(mon)
}
const arceusSet=new Set()
for(const mon of rawMonList){if(!isMonAllowedByLink(mon,saveState,"tower"))continue
const species=gameData.getSpecies(mon.id)
if(!species||species.unique)continue
if(species.singleGroup===493||mon.id===493)arceusSet.add(mon.id)
}
const arceusForms=[...arceusSet].sort((a,b)=>a - b)
let candidateIndex=0
for(const mon of rawMonList){if(!isMonAllowedByLink(mon,saveState,"tower"))continue
const species=gameData.getSpecies(mon.id)
if(!species||species.unique)continue
const uid=String(mon.uid)
const effectiveLevel=Math.max(1,Math.min(100,Math.floor(+mon.level||1)))
const rank=Math.max(0,Math.min(5,Math.floor(+mon.rank||0)))
const shiny=Boolean(mon.shiny)
const baseId=baseSpeciesId(mon.id,gameData)
const monRegion=speciesRegion(baseId)
const shinyBonus=shinyBonuses[monRegion]??0
const taste=
mon.taste&&typeof mon.taste==="object"&&mon.taste.h
?{h:String(mon.taste.h),up:mon.taste.up&&typeof mon.taste.up==="object"?{...mon.taste.up}:{}
}
:undefined
const rawBans=Array.isArray(mon.ban)?Array.from(new Set(mon.ban.filter(moveKey=>typeof moveKey==="string"&&moveKey))):[]
liveBansByUid[uid]=rawBans
liveMonMeta[uid]={uid,id:mon.id,level:effectiveLevel,rank,shiny,isMega:Boolean(species.isMega),reg:normRegionKey(mon.reg),ban:rawBans
}
const candidate={id:mon.id,level:effectiveLevel,shiny,shiny_bonus:shinyBonus,rank,taste,ban:rawBans.slice(),uid,source_uid:uid,cand_idx:candidateIndex++
}
if((species.singleGroup===493||mon.id===493)&&arceusForms.length>0){candidate.forms=arceusForms.slice()
}
candidatePool.push(candidate)
}
return{candidatePool,liveBansByUid,liveMonMeta,shinyBonuses,arceusForms}
}
function buildPausedTowerRunSpecFromSave(saveState,gameData,weekKey,shinyBonuses=null,arceusForms=[]){const run=saveState?.tower?.run
if(!run||run.week!==weekKey||!Array.isArray(run.mons)||!run.mons.length)return null
const startFloor=Math.max(1,Math.trunc(+run.floor||1))
if(startFloor<=1&&!run.mons.some(mon=>mon&&(mon.hp!=null||mon.status)))return null
const bonuses=shinyBonuses||computeRegionShinyBonuses(saveState,gameData)
const seenGroups=new Set()
const box=[]
for(const mon of run.mons){const speciesId= +mon?.id
const species=Number.isInteger(speciesId)&&speciesId>0?gameData.getSpecies(speciesId):null
if(!species||species.unique)continue
const groupKey=species.singleGroup>0?species.singleGroup:speciesId
if(seenGroups.has(groupKey))continue
seenGroups.add(groupKey)
const boxEntry={id:speciesId,level:Math.min(100,Math.max(1,Math.trunc(+mon.level||1))),rank:Math.max(0,Math.min(5,Math.trunc(+mon.rank||0))),shiny:!!mon.shiny,shiny_bonus:bonuses[speciesRegion(baseSpeciesId(speciesId,gameData))]??0,taste:mon.taste?.h?{h:"" + mon.taste.h,up:mon.taste.up?{...mon.taste.up}:{}}:null,ban:Array.isArray(mon.ban)?mon.ban.map(String).filter(Boolean):[],uid:"" + (mon.uid||""),source_uid:"" + (mon.src||mon.uid||"")
}
if(groupKey===493){const formList=Array.isArray(mon.forms)&&mon.forms.length>1?mon.forms:arceusForms
if(formList.length>1)boxEntry.forms=formList.slice()
}
if(mon.hp!=null)boxEntry.hp=Math.max(0,Math.trunc(+mon.hp))
if(typeof mon.status==="string"&&mon.status){boxEntry.status=mon.status
const sleepTurns=Math.trunc(+mon.sleep||0)
const bitValue=Math.trunc(+mon.bit||0)
const statusCap=Math.trunc(+(mon.stCap??mon.st_cap)||0)
if(sleepTurns>0)boxEntry.sleep=sleepTurns
if(bitValue>0)boxEntry.bit=bitValue
if(statusCap>0)boxEntry.st_cap=statusCap
}
box.push(boxEntry)
}
if(!box.length)return null
const minLevel=towerBaseLevel(startFloor) - 10
return{startFloor,preserveFirstN:box.length,aliveCount:box.filter(entry=>(entry.hp==null||entry.hp>0)&&entry.level>=minLevel).length,totalCount:box.length,box
}
}
function makeRaidBattleSpec(catalog,gameData,bossId,isNight=false,subMode="shiny"){const species=gameData.getSpecies(bossId)
if(!species)throw new Error(`Unknown raid boss id: ${bossId}`)
const raidConfig=catalog?.raid||{}
const bossConfig=raidConfig.boss||{HP:3.3,POWER:0.7,BST_REF:500,HP_EXP:1.8,POWER_EXP:1.0,ADJ:{}}
const stats=species.stats||{}
const rawBst=(stats.hp||0) + (stats.atk||0) + (stats.def||0) + (stats.spa||0) + (stats.spd||0) + (stats.spe||0)
const baseStatTotal=Math.max(180,rawBst||500)
const statAdjustment=Number(bossConfig.ADJ?.[String(species.id)]??1.0)
const hpPower=(Number(bossConfig.HP)||3.3)*Math.pow((Number(bossConfig.BST_REF)||500) / baseStatTotal,Number(bossConfig.HP_EXP)||1.8)*statAdjustment
const attackPower=(Number(bossConfig.POWER)||0.7)*Math.pow((Number(bossConfig.BST_REF)||500) / baseStatTotal,Number(bossConfig.POWER_EXP)||1.0)*statAdjustment
const bossTypes=[]
const typeCount=Math.max(1,Math.min(2,species.numTypes||1))
for(let i=0;i<typeCount;i++){const typeName=TYPE_NAMES[species.types[i]]
if(typeName&&!bossTypes.includes(typeName))bossTypes.push(typeName)
}
const places=raidConfig.places||{}
const placeWeather=bossTypes.map(typeName=>places[typeName]?.weather).find(Boolean)||null
const weatherDamage={}
if(placeWeather){const baseDamage=raidConfig.weather_types?.[placeWeather]||{}
Object.assign(weatherDamage,baseDamage)
const weatherBoost=Number(raidConfig.weather_boost)||1.2
for(const bossType of bossTypes){weatherDamage[bossType]=Number(((weatherDamage[bossType]??1)*weatherBoost).toFixed(4))
}
}
return{id:`raid_${subMode==="fete15"?"fete15":bossTypes[0]||"normal"}_${species.id}`,kind:"static",enemies:[{id:species.id,level:100,shiny:true}],is_boss:true,in_zone:false,slots:6,hp_power:Number(hpPower.toFixed(4)),power:Number(attackPower.toFixed(4)),weather:placeWeather,weather_damage:Object.keys(weatherDamage).length?weatherDamage:undefined,is_night:Boolean(isNight),level_cap:100,heal_before:true
}
}
function isMonAllowedByLink(mon,saveState,mode="story",targetRegion=null){const linkState=saveState?.link
if(!linkState||!linkState.to||!linkState.side)return true
if(mode==="world_boss"||mode==="raid")return true
const monRegion=normRegionKey(mon?.reg)
if(mode==="candy"||mode==="bloc"||mode==="tower"){return monRegion!==linkState.to
}
if(targetRegion&&mode!=="story"){const target=normRegionKey(targetRegion)
return(target===linkState.to)===(monRegion===linkState.to)
}
return linkState.side==="from"?monRegion!==linkState.to:monRegion===linkState.to
}
function makeOptimalTaste(species){if(!species?.stats)return undefined
const usePhysical=(species.stats.atk||0)>=(species.stats.spa||0)
return usePhysical?{h:"spa",up:{atk:25}}:{h:"atk",up:{spa:25}}
}
function isCosmeticAltForm(species,gameData){if(!species||species.id<10000||species.isMega)return false
const baseSpecies=gameData.getSpecies(species.num)
if(!baseSpecies||baseSpecies.id===species.id)return false
if(species.types[0]!==baseSpecies.types[0]||species.types[1]!==baseSpecies.types[1])return false
for(const statKey of["hp","atk","def","spa","spd","spe"]){if(species.stats[statKey]!==baseSpecies.stats[statKey])return false
}
return(species.learnDamaging?.length||0)===(baseSpecies.learnDamaging?.length||0)
}
function buildGlobalCandidatePool(gameData,saveState,options={}){const mode=options.mode||"story_chapter"
const region=normRegionKey(options.region||"kanto")
const capLevel=Math.max(1,Math.min(100,Math.trunc(Number(options.capLevel)||100)))
const tier=Math.max(0,Math.min(6,Math.trunc(Number(options.tier)||0)))
const chapterIndex=Math.trunc(Number(options.chapterIndex)||0)
const excludeBaseId=Math.trunc(Number(options.excludeBaseId)||0)
const shinyBonuses=options.shinyBonuses||computeRegionShinyBonuses(saveState,gameData)
const isStory=mode==="story_chapter"||mode==="story_league"
const hasRankAura=isStory||mode==="legend"||mode==="mega_chapter"
const effectiveMaxLegends=isStory?0:mode==="legend"||mode==="mega_chapter"||mode==="raid"? -1:(gameData?.cfg?.eliteLegends??1)
const kalosMegaUnlocked=region==="kalos"||Number(saveState?.adv?.unlocked||0)>=84
const effectiveMaxMegas=isStory&&!kalosMegaUnlocked?0:1
const rank=hasRankAura?0:Math.min(5,Math.max(1,tier||1))
const useTaste=isStory?chapterIndex>=66||mode==="story_league":true
const ownedBaseIds=new Set()
if(mode==="legend"&&excludeBaseId>0){for(const mon of Array.isArray(saveState?.mons)?saveState.mons:[]){if(mon?.id>0)ownedBaseIds.add(baseSpeciesId(mon.id,gameData))
}
}
const candidatePool=[]
let candidateIndex=0
for(const species of gameData?.speciesById?.values?.()||[]){if(!species||species.id<=0||species.id>=90000)continue
if(isCosmeticAltForm(species,gameData))continue
if(effectiveMaxLegends===0&&(species.legendary||species.mythical))continue
if(effectiveMaxMegas===0&&species.isMega)continue
const baseId=baseSpeciesId(species.id,gameData)
if(mode==="legend"&&excludeBaseId>0&&baseId===excludeBaseId&&!ownedBaseIds.has(excludeBaseId))continue
const monRegion=speciesRegion(baseId)
if(!isMonAllowedByLink({reg:monRegion},saveState,isStory?"story":mode,region))continue
const uid=`global:${species.id}`
candidatePool.push({id:species.id,level:capLevel,shiny:false,shiny_bonus:shinyBonuses[monRegion]??0,rank,taste:useTaste?makeOptimalTaste(species):undefined,ban:[],uid,source_uid:uid,cand_idx:candidateIndex++
})
}
let scopePrefix="全图鉴"
if(saveState?.link?.to&&saveState?.link?.side&&mode!=="raid"&&mode!=="world_boss"){const linkToName=REGION_ZH[saveState.link.to]||saveState.link.to
const targetIsLinkTo=isStory?saveState.link.side==="to":normRegionKey(region)===saveState.link.to
scopePrefix=targetIsLinkTo?`${linkToName}图鉴`:`全图鉴（不含${linkToName}）`
}
const label=`${scopePrefix} · Lv.${capLevel} · ${rank>0?`${RANK_ROMAN[rank]||rank}阶`:"0阶"}${useTaste?" · 满方块":""}`
return{candidatePool,constraints:{team_size:Math.min(6,candidatePool.length),max_legends:effectiveMaxLegends,max_megas:effectiveMaxMegas,respect_team_apart:true,respect_single_form:true,base_only:false,allow_shiny_pair:false
},meta:{label,capLevel,rank,useTaste}
}
}
const LENT_BORROW_MODES=new Set(["underground","legend","legend_elite","mega_zone","league_elite"])

function buildCandidatePoolFromSave(saveState,gameData,options={}){const capLevel=Math.max(1,Math.min(100,Math.trunc(Number(options.capLevel)||100)))
const mode=options.mode||"story_chapter"
const targetRegion=options.targetRegion||null
const allowUnequipMega=Boolean(options.allowUnequipMega)
const busyUids=collectBusyUids(saveState)
const shinyBonuses=computeRegionShinyBonuses(saveState,gameData)
const candidatePool=[]
const liveBansByUid=Object.create(null)
const liveMonMeta=Object.create(null)
const mons=Array.isArray(saveState?.mons)?saveState.mons:[]
let candidateIndex=0
for(let i=0;i<mons.length;i++){const mon=mons[i]
if(!mon||!Number.isInteger(mon.id)||mon.id<=0||!mon.uid)continue
const uid=String(mon.uid)
if(busyUids.has(uid))continue
if(!isMonAllowedByLink(mon,saveState,mode==="story_chapter"||mode==="story_league"?"story":mode,targetRegion))continue
const species=gameData.getSpecies(mon.id)
if(!species)continue
const rawLevel=Math.max(1,Math.min(100,Math.floor(+mon.level||1)))
const effectiveLevel=Math.min(capLevel,rawLevel)
const curXp=rawLevel<100&&effectiveLevel===rawLevel&&!mon.lent?Math.max(0,Math.floor(+mon.xp||0)):0
const rank=Math.max(0,Math.min(5,Math.floor(+mon.rank||0)))
const shiny=Boolean(mon.shiny)
const baseId=baseSpeciesId(mon.id,gameData)
const monRegion=speciesRegion(baseId)
const shinyBonus=shinyBonuses[monRegion]??0
const taste=
mon.taste&&typeof mon.taste==="object"&&mon.taste.h
?{h:String(mon.taste.h),up:mon.taste.up&&typeof mon.taste.up==="object"?{...mon.taste.up}:{}
}
:undefined
const rawBans=Array.isArray(mon.ban)?Array.from(new Set(mon.ban.filter(moveKey=>typeof moveKey==="string"&&moveKey))):[]
liveBansByUid[uid]=rawBans
liveMonMeta[uid]={uid,id:mon.id,level:rawLevel,...(curXp>0?{xp:curXp}:{}),rank,shiny,isMega:Boolean(species.isMega),reg:normRegionKey(mon.reg),ban:rawBans
}
const currentCandidateIndex=candidateIndex++
candidatePool.push({id:mon.id,level:effectiveLevel,...(curXp>0?{xp:curXp}:{}),shiny,shiny_bonus:shinyBonus,rank,taste,ban:[],uid,source_uid:uid,cand_idx:currentCandidateIndex
})
if(allowUnequipMega&&canUnequipMegaMon(mon.id,gameData)){const unequippedId=getUnequippedBaseId(mon.id,gameData)
if(unequippedId){candidatePool.push({id:unequippedId,level:effectiveLevel,...(curXp>0?{xp:curXp}:{}),shiny,shiny_bonus:shinyBonus,rank,taste,ban:[],uid:`${uid}:unequip`,source_uid:uid,unequip_mega:true,cand_idx:currentCandidateIndex
})
}
}
}
// 好友借出：游戏允许借用的玩法里，每队最多 1 只，不含传说
if(LENT_BORROW_MODES.has(mode)&&Array.isArray(options.friendOffers)&&options.friendOffers.length&&(!targetRegion||isRegionClearedBySave(saveState,targetRegion,options.catalog))){
const lentShinyBonus=Number(gameData?.cfg?.shinyStatBonus)||0.1
const seenLent=new Set()
for(const offer of options.friendOffers){
const uid=String(offer?.uid||"")
if(!uid.startsWith("f:")||seenLent.has(uid)||busyUids.has(uid)||!Number.isInteger(offer.id)||offer.id<=0)continue
const species=gameData.getSpecies(offer.id)
if(!species||species.isLegendOrMythical())continue
const baseId=baseSpeciesId(offer.id,gameData)
if(SHINY_DEX_LEGEND_EXCL.has(baseId)||!isRegionClearedBySave(saveState,speciesRegion(baseId),options.catalog))continue
seenLent.add(uid)
const lentMult=Number(offer.stat_mult??offer.statMult)
const lentName=String(offer.friend_name||offer.lent?.name||"").trim()
const lentLevel=Math.max(1,Math.min(100,Math.floor(+offer.level||1)))
const lentRank=Math.max(0,Math.min(5,Math.floor(+offer.rank||0)))
liveBansByUid[uid]=[]
liveMonMeta[uid]={uid,id:offer.id,level:lentLevel,rank:lentRank,shiny:Boolean(offer.shiny),isMega:Boolean(species.isMega),reg:null,ban:[],lent:true,lentName}
candidatePool.push({
id:offer.id,
level:Math.min(capLevel,lentLevel),
shiny:Boolean(offer.shiny),
shiny_bonus:lentShinyBonus,
rank:lentRank,
...(lentMult>0&&Math.abs(lentMult - 1)>1e-6?{stat_mult:lentMult}:{}),
...(offer.taste&&offer.taste.h?{taste:{h:String(offer.taste.h),up:{...(offer.taste.up||{})}}}:{}),
ban:[],
uid,
source_uid:uid,
cand_idx:candidateIndex++
})
}
}

return{candidatePool,liveBansByUid,liveMonMeta,shinyBonuses}
}

function resolveChapterStarterKey(saveState,region,starterBattleMap){if(!starterBattleMap||typeof starterBattleMap!=="object")return null
const gifts=saveState?.adv?.gifts
if(!gifts||typeof gifts!=="object")return null
const candidateKeys=[gifts["starter-kanto-kalos"],gifts[`starter-${region}`],gifts["starter-kanto2"],gifts["starter-kanto"]]
for(const rawValue of candidateKeys){const speciesId=Math.trunc(Number(rawValue)||0)
if(speciesId<=0)continue
if(Array.isArray(starterBattleMap[String(speciesId)]))return String(speciesId)
const baseId=baseSpeciesId(speciesId)
if(Array.isArray(starterBattleMap[String(baseId)]))return String(baseId)
}
return null
}
const SLIM_BATTLE_KINDS=["wild","trainer","gym","static","legend","roam","league_elite","mega_chapter"]
const SLIM_BATTLE_OPT_KEYS=[["gym_power","gp"],["power","pw"],["hp_power","hp"],["weather","wx"],["is_night","ni"],["is_boss","bs"],["is_roam","rm"],["in_zone","iz"],["zone_id","zi"],["slots","sl"],["elite","el"],["counter_move","cm"],["burst_move","bm"],["is_mega_chapter","imc"],["mega_chapter","mc"],["weight","w"]
]
function expandSlimBattle(battleEntry,overrideLevelCap=null,overrides=null,defaultRegion=""){let enemies=[]
if(Array.isArray(battleEntry.e)){for(let i=0;i + 1<battleEntry.e.length;i +=2){enemies.push({id:Number(battleEntry.e[i]),level:Number(battleEntry.e[i + 1])})
}
}else if(Array.isArray(battleEntry.enemies)){enemies=battleEntry.enemies.map(pair=>(Array.isArray(pair)?{id:Number(pair[0]),level:Number(pair[1])}:{id:Number(pair.id),level:Number(pair.level)}))
}
const kind=typeof battleEntry.k==="number"?SLIM_BATTLE_KINDS[battleEntry.k]||"wild":(battleEntry.k??battleEntry.kind??"wild")
const rawLevelCap=battleEntry.c!==undefined?battleEntry.c:battleEntry.level_cap!==undefined?battleEntry.level_cap:100
const expanded={id:battleEntry.i!==undefined?battleEntry.i:battleEntry.id||"",kind,enemies,region:battleEntry.r!==undefined?battleEntry.r:battleEntry.region!==undefined?battleEntry.region:defaultRegion,level_cap:overrideLevelCap!=null?overrideLevelCap:rawLevelCap,heal_before:battleEntry.h!==undefined?battleEntry.h!==0:battleEntry.heal_before!==false
}
for(const[longKey,shortKey]of SLIM_BATTLE_OPT_KEYS){const fieldValue=battleEntry[longKey]!==undefined&&battleEntry[longKey]!==null?battleEntry[longKey]:battleEntry[shortKey]
if(fieldValue!==undefined&&fieldValue!==null)expanded[longKey]=fieldValue
}
if(overrides&&typeof overrides==="object")Object.assign(expanded,overrides)
return expanded
}
function detectStoryContextFromSave(saveState,catalog){const chapters=catalog?.chapters||[]
if(saveState?.adv?.league?.reg){const regionKey=normRegionKey(saveState.adv.league.reg)
return{mode:"story_league",region:regionKey,variant:"healed",chapterIndex:Math.trunc(Number(saveState.adv?.chapter)||0)}
}
const rawChapterIndex=Number.isInteger(saveState?.adv?.chapter)?saveState.adv.chapter:0
const chapterIndex=Math.max(0,Math.min(chapters.length - 1,rawChapterIndex))
const chapter=chapters[chapterIndex]||chapters[0]
if(!chapter)return{mode:"story_chapter",chapterIndex:0}
if(chapter.lg){return{mode:"story_league",region:chapter.r,variant:"healed",chapterIndex:chapter.i}
}
return{mode:"story_chapter",chapterIndex:chapter.i
}
}
const ROMAN_TIER_RE= /(?:Élite|精英)\s*(I{1,3}|IV|V)(?!\w)/i
function parseTierFromHeadText(headText){const normalizedText=String(headText||"")
if(normalizedText.includes("✨")||normalizedText.includes("Capture")||normalizedText.includes("异色"))return 6
const tierMatch=ROMAN_TIER_RE.exec(normalizedText)
if(!tierMatch)return 0
const romanToTierMap={I:1,II:2,III:3,IV:4,V:5}
return romanToTierMap[tierMatch[1].toUpperCase()]||1
}
function parseSpriteSpeciesId(spriteUrl){const speciesMatch= /(\d+)(?:\.(?:png|webp|gif|jpg))?(?:[?#].*)?$/i.exec(String(spriteUrl||""))
return speciesMatch?Number(speciesMatch[1]):0
}
const TASTE_ICON_MAP={"taste-spicy":"atk","taste-sour":"def","taste-dry":"spa","taste-bitter":"spd","taste-sweet":"spe","mystery-candy":"all"
}
function parseBlocTasteFromImgSrc(imgSrc,nowMs=Date.now()){const sourceText=String(imgSrc||"")
for(const[token,taste]of Object.entries(TASTE_ICON_MAP)){if(sourceText.includes(token))return taste
}
const weekday=parisWeekday(nowMs)
return weekday==="Sat"||weekday==="Sun"?"all":"atk"
}
function resolveUndergroundTheme(catalog,saveState,bay,domSnapshot){const themes=Array.isArray(catalog?.underground_themes)?catalog.underground_themes:[]
const nextThemeKey=saveState?.under?.next?.[bay]
if(nextThemeKey){const matchedTheme=themes.find(theme=>theme.key===nextThemeKey)
if(matchedTheme){return{themeKey:matchedTheme.key,themeTypes:Array.isArray(matchedTheme.types)?matchedTheme.types.slice():["normal","bug","flying"]}
}
}
const headTypeKeys=Array.isArray(domSnapshot?.headTypeKeys)?domSnapshot.headTypeKeys.filter(Boolean):[]
if(headTypeKeys.length){const exactTheme=themes.find(theme=>Array.isArray(theme.types)&&headTypeKeys.every(typeKey=>theme.types.includes(typeKey)))
if(exactTheme)return{themeKey:exactTheme.key,themeTypes:exactTheme.types.slice()}
return{themeKey:"custom",themeTypes:headTypeKeys.slice()}
}
const themeText=String(domSnapshot?.ugThemeText||"").trim()
if(themeText){const matchedByText=themes.find(theme=>(theme.name_zh&&themeText.includes(theme.name_zh))||(theme.name_fr&&themeText.includes(theme.name_fr))||(theme.name&&themeText.includes(theme.name)))
if(matchedByText){return{themeKey:matchedByText.key,themeTypes:Array.isArray(matchedByText.types)?matchedByText.types.slice():["normal","bug","flying"]}
}
}
const fallbackTheme=themes.find(theme=>theme.key==="galleries")||themes[0]
return{themeKey:fallbackTheme?.key||"galleries",themeTypes:Array.isArray(fallbackTheme?.types)?fallbackTheme.types.slice():["normal","bug","flying"]
}
}
function detectEvtContextFromTrigger(trigger,domSnapshot={},saveState=null,catalog=null){const slotCount=Math.trunc(Number(domSnapshot?.teamSlotCount)||0)
const nowMs=Number(domSnapshot?.nowMs||Date.now())
const activeTrigger=trigger&&nowMs - (trigger.at||0)<=5000?trigger:null
if(activeTrigger?.kind==="other"){return{mode:"unsupported_11c",reason:"non_supported_trigger"}
}
if(activeTrigger?.kind==="wbz"){return{mode:"legend",zoneId:493}
}
const headText=String(domSnapshot?.headText||"")
const headImgSrc=String(domSnapshot?.headImgSrc||domSnapshot?.spriteSrc||"")
const headTypeKeys=Array.isArray(domSnapshot?.headTypeKeys)?domSnapshot.headTypeKeys.filter(Boolean):[]
if(activeTrigger?.kind==="non_combat"||domSnapshot?.isTcOver||domSnapshot?.isCompactEvt||domSnapshot?.hasEvtFace||(domSnapshot?.isFriendsScreenActive&&slotCount===3&&!domSnapshot?.hasUgLeg)|| /friend-ball\.png/i.test(headImgSrc)||headText.includes("我借出的宝可梦")||headText.includes("Mes Pokémon prêtés")||headText.includes("My lent Pokémon")||headText.includes("展示队伍")||headText.includes("展示的宝可梦")||headText.includes("Pokémon affiché")||headText.includes("Équipe affichée")){return{mode:"unsupported_11c",reason:"non_combat_picker"}
}
if(activeTrigger?.kind==="ug"||domSnapshot?.hasUgLeg||(slotCount===3&&(domSnapshot?.isUgScreenActive|| /(?:队伍|Équipe|Team)\s*\d+/i.test(headText)||!headImgSrc))){let bay=0
if(activeTrigger?.kind==="ug"){bay=Math.max(0,Math.trunc(Number(activeTrigger.bay)||0))
}else if(domSnapshot?.ugBayFromHead!=null&&Number.isFinite(Number(domSnapshot.ugBayFromHead))){bay=Math.max(0,Math.trunc(Number(domSnapshot.ugBayFromHead)))
}else{const bayMatch= /(?:队伍|Équipe|Team)\s*(\d+)/i.exec(headText)
if(bayMatch)bay=Math.max(0,Number(bayMatch[1]) - 1)
}
const{themeKey,themeTypes}=resolveUndergroundTheme(catalog,saveState,bay,domSnapshot)
const startFloor=Math.max(1,Math.trunc(Number(domSnapshot?.ugStartFloor)||1))
return{mode:"underground",bay,themeKey,themeTypes,startFloor,isNight:Boolean(domSnapshot?.isNight)}
}
if(activeTrigger?.kind==="bloc"||slotCount===10|| /taste-(?:spicy|sour|dry|bitter|sweet)|mystery-candy/i.test(headImgSrc)||headText.includes("宝可方块首领")||headText.includes("Pokéblocs")){const taste=parseBlocTasteFromImgSrc(headImgSrc,nowMs)
const bossId=parseSpriteSpeciesId(domSnapshot?.blocBossImgSrc)||Math.trunc(Number(saveState?.bloc?.last?.boss)||0)||143
return{mode:"bloc",bossId,taste}
}
if(activeTrigger?.kind==="candy"|| /rare-candy/i.test(headImgSrc)||headText.includes("糖果工厂")||headText.includes("Fabrique de Bonbons")){const themeType=headTypeKeys[0]||domSnapshot?.candyThemeType||saveState?.candy?.run?.type||"normal"
const startFloor=Math.max(1,Math.trunc(Number(domSnapshot?.candyStartFloor)||1))
return{mode:"candy",themeType,startFloor,isNight:Boolean(domSnapshot?.isNight)}
}
if(activeTrigger?.kind==="wb"||domSnapshot?.hasWbLeg|| /shiny-charm/i.test(headImgSrc)||headText.includes("攻击队伍")||headText.includes("Équipe de l'attaque")){const attackMatch= /(\d+)\s*\/\s*(\d+)/.exec(String(domSnapshot?.wbAttackText||headText||""))
const maxAttacks=attackMatch?Math.max(1,Number(attackMatch[2])):3
const attackIndex=attackMatch?Math.max(1,Math.min(maxAttacks,Number(attackMatch[1]))):Math.min(maxAttacks,(Number(saveState?.wb?.n)||0) + 1)
const lockedUids=Array.isArray(domSnapshot?.lockedUids)?domSnapshot.lockedUids.map(String).filter(Boolean):[]
return{mode:"world_boss",attackIndex,maxAttacks,lockedUids}
}
if(activeTrigger?.kind==="raid"||slotCount===2||domSnapshot?.isSplitRaid){const bossId=Math.trunc(Number(domSnapshot?.spriteId)||parseSpriteSpeciesId(headImgSrc))
if(bossId<=0){return{mode:"unsupported_11c",reason:"raid_missing_boss"}
}
const subMode=activeTrigger?.subMode||(domSnapshot?.isFeteRaid||headText.includes("15 000")||headText.includes("一万五千")||headText.includes("庆典")?"fete15":"shiny")
const region=normRegionKey(activeTrigger?.reg||domSnapshot?.activeRaidRegion||"kanto")
const lentAllies=subMode==="shiny"&&Array.isArray(domSnapshot?.lentAllies)?domSnapshot.lentAllies.slice(0,4):[]
return{mode:"raid",subMode,region,bossId,isNight:Boolean(domSnapshot?.isNight),...(lentAllies.length?{lentAllies}:{})}
}
if(slotCount>0&&slotCount!==6&&!activeTrigger){return{mode:"unsupported_11c",reason:`slot_count_${slotCount}`}
}
if(activeTrigger?.kind==="lg"&&activeTrigger.lgTeam){const regionKey=normRegionKey(activeTrigger.lgTeam)
const beatenTier=Math.max(0,Math.min(5,Math.floor(+saveState?.eliteLeague?.[regionKey]?.t||0)))
const defaultTier=Math.max(1,Math.min(5,Number(activeTrigger.mapLeagueTier)||(beatenTier<5?beatenTier + 1:5)))
return{mode:"league_elite",region:regionKey,tier:defaultTier}
}
if(activeTrigger?.kind==="mr"&&activeTrigger.mrTeam){const zoneId=Math.trunc(Number(activeTrigger.mrTeam)||0)
const rawTier=Math.trunc(Number(activeTrigger.mrTier)||1)
const isMcap=rawTier===7
const tier=isMcap?1:Math.max(1,Math.min(6,rawTier))
return{mode:"mega_zone",zoneId,tier,...(isMcap?{isMcap:true}:{})}
}
const hasLegendsBadge=Boolean(domSnapshot?.hasLegendsBadge)
const spriteId=Math.trunc(Number(domSnapshot?.spriteId)||parseSpriteSpeciesId(domSnapshot?.spriteSrc||headImgSrc))
if(activeTrigger?.kind==="lz"&&activeTrigger.lzTeam){const rawZone=Math.trunc(Number(activeTrigger.lzTeam)||0)
if(rawZone>=9000000){return{mode:"mega_chapter",megaId:rawZone - 9000000}
}
const deoxysFoePatch=rawZone===386&&[386,38601,38602,38603].includes(spriteId)?{foeId:spriteId}:{}
const legendTier=Math.trunc(Number(activeTrigger.lzTier)||0)
if(legendTier>0||activeTrigger.lzChroma){const tier=activeTrigger.lzChroma?6:Math.max(1,Math.min(5,legendTier))
return{mode:"legend_elite",zoneId:rawZone,tier,...deoxysFoePatch}
}
return{mode:"legend",zoneId:rawZone,...deoxysFoePatch}
}
if(headText.includes("Ligue Élite")||headText.includes("精英联盟")){const regionKey=normRegionKey(domSnapshot?.activeMapRegion||saveState?.adv?.league?.reg||"kanto")
const beatenTier=Math.max(0,Math.min(5,Math.floor(+saveState?.eliteLeague?.[regionKey]?.t||0)))
const defaultTier=Math.max(1,Math.min(5,Number(domSnapshot?.activeMapLeagueTier)||(beatenTier<5?beatenTier + 1:5)))
return{mode:"league_elite",region:regionKey,tier:defaultTier}
}
if(spriteId>0&&catalog&&domSnapshot?.hasMovesBtn!==false){const megaChapterMatch=(catalog.mc||[]).find(entry=>entry.m===spriteId)
if(megaChapterMatch&&!hasLegendsBadge){return{mode:"mega_chapter",megaId:megaChapterMatch.m,stoneKey:megaChapterMatch.k}
}
const megaZoneMatch=(catalog.mz||[]).find(entry=>entry.m===spriteId||entry.z===spriteId)
if(megaZoneMatch&&hasLegendsBadge){const tier=parseTierFromHeadText(headText)||1
return{mode:"mega_zone",zoneId:megaZoneMatch.z,tier}
}
const legendMatch=(catalog.legend||[]).find(entry=>entry.f===spriteId||entry.z===spriteId)
if(legendMatch){const deoxysFoePatch=legendMatch.z===386?{foeId:legendMatch.f}:{}
if(hasLegendsBadge){const isChromaHead= /✦|chromatique|chroma|异色/i.test(headText)||(!legendMatch.e&&legendMatch.hc)
const tier=isChromaHead?6:parseTierFromHeadText(headText)||1
return{mode:"legend_elite",zoneId:legendMatch.z,tier,...deoxysFoePatch}
}
return{mode:"legend",zoneId:legendMatch.z,...deoxysFoePatch}
}
}
return{mode:"unsupported_11c",reason:"unrecognized_evt"}
}
function buildFastSearchParams(battles,searchDepth="standard"){const battleList=Array.isArray(battles)?battles:[battles]
const battleCount=battleList.length
const totalEnemies=battleList.reduce((acc,battle)=>acc + (battle.enemies?.length||1),0)
const isDeep=searchDepth==="deep"
const searchDepthValue=isDeep?"deep":"standard"
const refineParams=isDeep?{enabled:true,extraStarts:true,climbs:3,confirmRuns:120,verifyRuns:800}:{enabled:true,extraStarts:true,climbs:1,confirmRuns:100,verifyRuns:600}
if(battleCount<=1&&totalEnemies<=2){return{search_depth:searchDepthValue,...(isDeep
?{shortlist_size:40,top_k:1,eval_runs:48,final_runs:isDeep?1000:600,swap_rounds:2,two_swap:true,two_swap_rounds:1,beam_width:3,prescore_ban_aware:true,optimize_bans:true,optimize_bans_all:true,capture_replay:false,seed:42,
refine:refineParams
}
:{shortlist_size:32,top_k:1,eval_runs:28,final_runs:isDeep?1000:600,swap_rounds:2,two_swap:true,two_swap_rounds:1,beam_width:2,prescore_ban_aware:true,optimize_bans:true,optimize_bans_all:true,capture_replay:false,seed:42,
refine:refineParams
})
}
}
if(battleCount<=1&&totalEnemies<=6){return{search_depth:searchDepthValue,...(isDeep
?{shortlist_size:42,top_k:1,eval_runs:40,final_runs:isDeep?1000:600,swap_rounds:2,two_swap:true,two_swap_rounds:1,beam_width:3,prescore_ban_aware:true,optimize_bans:true,optimize_bans_all:true,capture_replay:false,seed:42,
refine:refineParams
}
:{shortlist_size:30,top_k:1,eval_runs:24,final_runs:isDeep?1000:600,swap_rounds:2,two_swap:true,two_swap_rounds:1,beam_width:2,prescore_ban_aware:true,optimize_bans:true,optimize_bans_all:true,capture_replay:false,seed:42,
refine:refineParams
})
}
}
return{search_depth:searchDepthValue,...(isDeep
?{shortlist_size:36,top_k:1,eval_runs:32,final_runs:isDeep?1000:600,swap_rounds:2,two_swap:true,two_swap_rounds:1,beam_width:3,prescore_ban_aware:true,optimize_bans:true,optimize_bans_all:true,capture_replay:false,seed:42,
refine:refineParams
}
:{shortlist_size:26,top_k:1,eval_runs:20,final_runs:isDeep?1000:600,swap_rounds:1,two_swap:true,two_swap_rounds:1,beam_width:2,prescore_ban_aware:true,optimize_bans:true,optimize_bans_all:true,capture_replay:false,seed:42,
refine:refineParams
})
}
}
function stageSupportsSpeedFarm(mode){return mode==="story_chapter"||mode==="story_league"||mode==="league_elite"||mode==="legend"||mode==="legend_elite"||mode==="mega_zone"||mode==="mega_chapter"||mode==="raid"
}
function evaluateSpeedStrategyState({supportsSpeedFarm=false}={}){if(!supportsSpeedFarm){return{allowed:false,reason:"该模式以层数/伤害为目标，不适用胜率速杀策略"
}
}
return{allowed:true,reason:"在保证高胜率的前提下优先压低通关回合数"
}
}
const REGION_XP_MULT={kanto:1.0,johto:1.25,hoenn:1.25,sinnoh:1.35,unova:1.35,kalos:1.35
}
const REGION_FIRST_CHAPTERS={kanto:0,johto:14,hoenn:31,sinnoh:48,unova:66,kalos:84
}
function resolveRegionXpMult(saveState,targetRegion=null,catalog=null){if(typeof targetRegion==="string"&&targetRegion){const normalizedRegion=targetRegion==="kanto2"?"johto":targetRegion
if(VALID_REGIONS.has(normalizedRegion))return REGION_XP_MULT[normalizedRegion]??1.0
}
if(saveState?.link?.side==="from"&&typeof saveState.link.from==="string"&&saveState.link.from){const fromReg=saveState.link.from==="kanto2"?"johto":saveState.link.from
if(VALID_REGIONS.has(fromReg))return REGION_XP_MULT[fromReg]??1.0
}
const travelList=Array.isArray(saveState?.travel?.to)?saveState.travel.to:[]
const openRegs=new Set(travelList.map(r=>(r==="kanto2"?"johto":String(r||""))))
if(typeof saveState?.link?.to==="string"&&saveState.link.to){openRegs.add(saveState.link.to==="kanto2"?"johto":saveState.link.to)
}
if(saveState?.adv?.badges&&Array.isArray(saveState.adv.badges)&&saveState.adv.badges.includes("Forêt")){openRegs.add("sinnoh")
}
const unlocked=Number(saveState?.adv?.unlocked?? -1)
const sinnohFirst=Number(catalog?.regions?.sinnoh?.first_chapter??REGION_FIRST_CHAPTERS.sinnoh)
const johtoFirst=Number(catalog?.regions?.johto?.first_chapter??REGION_FIRST_CHAPTERS.johto)
if(openRegs.has("kalos")||openRegs.has("unova")||openRegs.has("sinnoh")||unlocked>=sinnohFirst){return 1.35
}
if(openRegs.has("hoenn")||openRegs.has("johto")||unlocked>=johtoFirst){return 1.25
}
const maxDex=computePlayerMaxDex(saveState,catalog)
if(maxDex>=387)return 1.35
if(maxDex>=152)return 1.25
return 1.0
}
function computeUndergroundAllyLevelCap(saveState,catalog=null){if(!saveState||typeof saveState!=="object")return 100
if(isRegionClearedBySave(saveState,"sinnoh",catalog))return 100
if(saveState?.link?.side==="from")return 100
const chapters=Array.isArray(catalog?.chapters)?catalog.chapters:[]
const sinnohChs=chapters.filter(ch=>(ch?.r||ch?.region)==="sinnoh")
if(!sinnohChs.length)return 100
const unlocked=Math.max(0,Math.trunc(Number(saveState?.adv?.unlocked)||0))
for(const ch of sinnohChs){const idx=Math.trunc(Number(ch.i??ch.index?? -1))
if(idx<unlocked)continue
const cap=Math.max(1,Math.min(100,Math.trunc(Number(ch.cap??ch.level_cap)||100)))
const preBattles=Array.isArray(ch.p)?ch.p:[]
const hasGym=Boolean(ch.lg||ch.league||preBattles.some(b=>b&&(b.k===2||b.kind==="gym")))
if(hasGym||preBattles.length===0){return cap
}
}
return 100
}
function summarizeTeamGrowthDiffs(team,gameData=null,monNameFn=null){const items=[]
let totalGems=0
for(const mon of Array.isArray(team)?team:[]){if(!mon||typeof mon!=="object")continue
const level=Math.max(1,Math.min(100,Math.trunc(Number(mon.level)||1)))
const rank=Math.max(0,Math.min(5,Math.trunc(Number(mon.rank)||0)))
const origLevel=Math.trunc(Number(mon.orig_level??mon.origLevel??0))
const origRank=Math.trunc(Number(mon.orig_rank??mon.origRank?? -1))
const levelUpNeeded=origLevel>0&&level>origLevel
const rankUpNeeded=origRank>=0&&rank>origRank
if(!levelUpNeeded&&!rankUpNeeded)continue
const gems=rankUpNeeded?(rank*(rank + 1)) / 2 - (origRank*(origRank + 1)) / 2:0
totalGems +=gems
const parts=[]
if(levelUpNeeded)parts.push(`Lv.${origLevel}→${level}`)
if(rankUpNeeded){const fromLabel=origRank>0?`${RANK_ROMAN[origRank]||origRank}阶`:"0阶"
const toLabel=`${RANK_ROMAN[rank]||rank}阶`
parts.push(`${fromLabel}→${toLabel}`)
}
const species=gameData&&typeof gameData.getSpecies==="function"?gameData.getSpecies(mon.id):null
const dexBadge=formatDexBadge(mon.id,gameData)
const nameZh=typeof monNameFn==="function"?monNameFn(mon.id):species?.nameZh||species?.name_zh||species?.name||`#${mon.id}`
const uid=String(mon.source_uid||String(mon.uid||"").replace(/:unequip$/,""))
const text=`${dexBadge} ${nameZh} ${parts.join("、")}${gems>0?`（${gems}颗宝石）`:""}`
items.push({uid,id:mon.id,nameZh,dex:dexBadge,origLevel:origLevel>0?origLevel:level,level,origRank:origRank>=0?origRank:rank,rank,lvUp:levelUpNeeded,rkUp:rankUpNeeded,gems,shortTags:parts,text
})
}
const hasGrowth=items.length>0
const summaryText=hasGrowth?`需补：${items.map(item=>item.text).join("；")}${totalGems>0?`（共需 ${totalGems} 颗对应属性宝石）`:""}`:""
return{hasGrowth,totalGems,items,summaryText}
}
function isBlocZoneHpPenaltyActive(_saveState){return false
}
function buildTeamBanSyncTasks({gd:gameData,team,banAlert=null,liveBansByUid={},liveMonByUid=null,isBloc=false,isWorldBoss=false,editableUids=null,skippedAwayUids=null}){if(isWorldBoss||!gameData||!Array.isArray(team)||!team.length)return[]
const getLiveMon=uid=>{if(!liveMonByUid)return null
if(typeof liveMonByUid.get==="function")return liveMonByUid.get(uid)||null
return liveMonByUid[uid]||null
}
const blocNukeByUid=new Map()
const nukeItems=banAlert?.blocNukeAlert?.items
if(isBloc&&Array.isArray(nukeItems)){for(const item of nukeItems){const uid=String(item?.uid||"")
if(!uid)continue
let moveKeySet=blocNukeByUid.get(uid)
if(!moveKeySet){moveKeySet=new Set()
blocNukeByUid.set(uid,moveKeySet)
}
for(const move of Array.isArray(item.moves)?item.moves:[]){if(move?.key)moveKeySet.add(String(move.key))
}
}
}
const alertByUid=new Map()
if(banAlert?.showAlert&&Array.isArray(banAlert.items)){for(const item of banAlert.items){const uid=String(item?.uid||"")
if(uid)alertByUid.set(uid,item)
}
}
const seenUids=new Set()
const tasks=[]
for(const teamMon of team){if(!teamMon)continue
const uid=String(teamMon.source_uid||String(teamMon.uid||"").replace(/:unequip$/,""))
if(!uid||uid.startsWith("f:")||teamMon.is_lent||seenUids.has(uid))continue
seenUids.add(uid)
const liveMon=getLiveMon(uid)
const speciesId=Number(liveMon?.id??teamMon.id)||0
const species=gameData.getSpecies(speciesId)
if(!species)continue
const liveLevel=Math.min(100,Math.max(1,Math.floor(Number(liveMon?.level??teamMon.level)||1)))
const learnedAll=new Set()
if(Array.isArray(species.learnAll)){for(const learnEntry of species.learnAll){if(learnEntry.level<=liveLevel&&gameData.moves[learnEntry.moveIdx]?.key){learnedAll.add(gameData.moves[learnEntry.moveIdx].key)
}
}
}
const learnedDamaging=new Set()
if(Array.isArray(species.learnDamaging)){for(const learnEntry of species.learnDamaging){if(learnEntry.level<=liveLevel&&gameData.moves[learnEntry.moveIdx]?.key){const moveKey=gameData.moves[learnEntry.moveIdx].key
learnedDamaging.add(moveKey)
learnedAll.add(moveKey)
}
}
}
const rawLiveBans=Array.isArray(liveBansByUid?.[uid])?liveBansByUid[uid]:Array.isArray(liveMon?.ban)?liveMon.ban:[]
const liveBanSet=new Set(rawLiveBans)
const unbanKeys=new Set()
const banKeys=new Set()
if(isBloc){const targetDamaging=new Set()
for(const moveKey of Array.isArray(teamMon.ban)?teamMon.ban:[]){if(learnedDamaging.has(moveKey))targetDamaging.add(moveKey)
}
const nukeSet=blocNukeByUid.get(uid)
if(nukeSet){for(const moveKey of nukeSet){if(learnedDamaging.has(moveKey))targetDamaging.add(moveKey)
}
}
for(const moveKey of learnedDamaging){if(targetDamaging.has(moveKey)&&!liveBanSet.has(moveKey))banKeys.add(moveKey)
else if(!targetDamaging.has(moveKey)&&liveBanSet.has(moveKey))unbanKeys.add(moveKey)
}
}else{for(const moveKey of learnedDamaging){if(liveBanSet.has(moveKey))unbanKeys.add(moveKey)
}
}
const alertItem=alertByUid.get(uid)
if(alertItem){for(const move of Array.isArray(alertItem.toUnban)?alertItem.toUnban:[]){const moveKey=move?.key
if(moveKey&&learnedAll.has(moveKey)&&!learnedDamaging.has(moveKey)&&liveBanSet.has(moveKey))unbanKeys.add(moveKey)
}
for(const move of Array.isArray(alertItem.toBan)?alertItem.toBan:[]){const moveKey=move?.key
if(moveKey&&learnedAll.has(moveKey)&&!learnedDamaging.has(moveKey)&&!liveBanSet.has(moveKey))banKeys.add(moveKey)
}
}
const operations=[...[...unbanKeys].sort().map(moveKey=>[moveKey,false]),...[...banKeys].sort().map(moveKey=>[moveKey,true])]
if(operations.length){if(editableUids instanceof Set&&!editableUids.has(uid)){if(skippedAwayUids instanceof Set)skippedAwayUids.add(uid)
continue
}
tasks.push([uid,operations])
}
}
return tasks
}
const RESOURCE_GROWTH_MODES=new Set(["story_chapter","story_league","league_elite","legend","legend_elite","mega_zone","mega_chapter"])
const GYM_BADGE_CHAPTERS={kanto:[0,1,2,3,4,5,6,7],johto:[14,15,16,17,18,19,21,23],hoenn:[31,32,33,34,36,37,39,41],sinnoh:[48,49,50,51,52,53,55,58],unova:[66,67,68,70,71,72,73,75],kalos:[84,87,88,89,90,91,92,94]}

// 读背包：糖果、宝石、钱，以及每只宝可梦当前经验和能不能继续升
function buildGrowthResources(saveState,catalog,shopRegion="kanto",mode=""){
const items=saveState?.items&&typeof saveState.items==="object"?saveState.items:{}
const count=k=>Math.max(0,Math.floor(+items[k]||0))
const unlocked=Math.max(0,Math.floor(+saveState?.adv?.unlocked||0))
const badges=(GYM_BADGE_CHAPTERS[shopRegion]||GYM_BADGE_CHAPTERS.kanto).filter(ch=>ch<unlocked).length
const gems={}
for(const[k,v]of Object.entries(saveState?.under?.gems||{})){
const n=Math.floor(+v||0)
if(n>0)gems[k]=n
}
const mult=REGION_XP_MULT[shopRegion]||1
const mons={}
for(const m of Array.isArray(saveState?.mons)?saveState.mons:[]){
if(!m?.uid)continue
const reg=m.reg||speciesRegion(baseSpeciesId(m.id))
mons[m.uid]={xp:Math.max(0,+m.xp||0) / mult,ok:mode==="story_chapter"||mode==="story_league"||isRegionClearedBySave(saveState,reg,catalog)}
}
return{
candies:{"exp-candy-s":count("exp-candy-s"),"exp-candy-m":count("exp-candy-m"),"exp-candy-xl":count("exp-candy-xl"),"exp-candy-big":count("exp-candy-big")},
rare:count("rare-candy"),
money:Math.max(0,Math.floor(+saveState?.money||0)),
shop:[["exp-candy-s",600,1200,0],["exp-candy-m",9000,7200,3],["exp-candy-xl",150000,48000,6],["exp-candy-big",600000,96000,8]].filter(x=>badges>=x[3]).map(([id,xp,price])=>({id,xp,price})),
gems,
mons
}
}

const OWN_MAX_MODES=new Set(["legend","mega_chapter","legend_elite","mega_zone","league_elite"])
// 方块只能提升它不讨厌的能力：已经知道口味、而且不讨厌主攻能力的，按喂满算；其余保持原样
function trainedTaste(species,taste){
if(!species?.stats||!taste?.h)return taste
const main=(species.stats.atk||0)>=(species.stats.spa||0)?"atk":"spa"
return taste.h===main?taste:{h:taste.h,up:{[main]:25}}
}
function buildOwnMaxRequest(recommendReq,gameData,regionMult){
return{
...recommendReq,
speed_farm:false,
candidate_pool:recommendReq.candidate_pool.map(m=>(String(m.uid).startsWith("f:")?m:{...m,taste:trainedTaste(gameData.getSpecies(m.id),m.taste)})),
search:{...buildFastSearchParams(recommendReq.battles,"deep"),speed_farm:false},
growth:{allow_level_up:true,allow_rank_up:true,region_xp_mult:regionMult,peak:true}
}
}

function buildTheoryRequest(recommendReq,gameData,saveState,region,capLevel,tier,shinyBonuses){
const build=buildGlobalCandidatePool(gameData,saveState,{mode:"mega_zone",region,capLevel,tier,shinyBonuses})
const ownedShiny=new Set((Array.isArray(saveState?.mons)?saveState.mons:[]).filter(m=>m?.shiny).map(m=>m.id))
return{
...recommendReq,
speed_farm:false,
growth:undefined,
candidate_pool:build.candidatePool.map(m=>{
const sp=gameData.getSpecies(m.id)
const rare=Boolean(sp?.legendary||sp?.mythical)
return{...m,shiny:!gameData.isShinyLocked?.(m.id)&&(!rare||ownedShiny.has(m.id))}
}),
constraints:build.constraints,
search:{...buildFastSearchParams(recommendReq.battles,"deep"),speed_farm:false}
}
}

function buildStageRequest(catalog,gameData,saveState,stageSpec,searchDepth="standard",strategy="stable",options={}){const mode=stageSpec?.mode||"story_chapter"
const isDeep=searchDepth==="deep"
const normalizedStrategy=strategy==="speed"?"speed":"stable"
const allowUnequipMega=Boolean(options?.allowUnequipMega??stageSpec?.allowUnequipMega)
const allowLevelUp=Boolean(options?.allowLevelUp??stageSpec?.allowLevelUp)
const allowRankUp=Boolean(options?.allowRankUp??stageSpec?.allowRankUp)
const makeGrowthOption=regionKey=>
allowLevelUp||allowRankUp
?{allow_level_up:allowLevelUp,allow_rank_up:allowRankUp,region_xp_mult:resolveRegionXpMult(saveState,regionKey),
...(options?.useResources&&RESOURCE_GROWTH_MODES.has(mode)?{resources:buildGrowthResources(saveState,catalog,options.shopRegion,mode)}:{})
}
:null
const playerMaxDex=computePlayerMaxDex(saveState,catalog)
const nowMs=Date.now()
if(mode==="raid"){const RAID_REGION_DEX_MAX={kanto:151,johto:251,hoenn:386,sinnoh:493,unova:649,kalos:721}
const region=normRegionKey(stageSpec.region||"kanto")
const raidBotDexMax=catalog?.regions?.[region]?.dex?.[1]||RAID_REGION_DEX_MAX[region]||721
const bossId=Math.trunc(Number(stageSpec.bossId)||0)
const subMode=stageSpec.subMode==="fete15"?"fete15":"shiny"
const isNight=Boolean(stageSpec.isNight)
const battle=makeRaidBattleSpec(catalog,gameData,bossId,isNight,subMode)
const species=gameData.getSpecies(bossId)
const bossName=species?.nameZh||species?.name||`#${bossId}`
const title=`${subMode==="fete15"?"庆典团体战":"异色团体战"} · #${String(baseSpeciesId(bossId,gameData)).padStart(3,"0")} ${bossName}`
const speedFarm=normalizedStrategy==="speed"
const{candidatePool:rawCandidatePool,liveBansByUid,liveMonMeta,shinyBonuses
}=buildCandidatePoolFromSave(saveState,gameData,{capLevel:100,mode:"raid",targetRegion:region,allowUnequipMega
})
const rawBorrowMode=String(options?.raidBorrowMode??stageSpec?.raidBorrowMode??"").toLowerCase()
const raidBorrowMode=rawBorrowMode==="max"?"max":rawBorrowMode==="off"?"off":rawBorrowMode==="smart"?"smart":null
const raidRegionDone=subMode==="shiny"?isRegionClearedBySave(saveState,region,catalog):false
const hasAutoBorrowConfig=subMode==="shiny"&&(raidBorrowMode!=null||Array.isArray(options?.friendOffers))
const effectiveBorrowMode=!raidRegionDone?"off":raidBorrowMode||"smart"
const sourceLentAllies=Array.isArray(options?.manualLentAllies)?options.manualLentAllies:Array.isArray(stageSpec.lentAllies)?stageSpec.lentAllies:[]
const rawLentAllies=subMode==="shiny"&&(effectiveBorrowMode==="off"||!hasAutoBorrowConfig)?sourceLentAllies.slice(0,4):[]
const fixedAllies=[]
const lentBaseIds=new Set()
let lentLegendCount=0
let lentHasMega=false
for(const lm of rawLentAllies){const lid=Math.trunc(Number(lm?.id)||0)
if(lid<=0)continue
const lsp=gameData.getSpecies(lid)
if(!lsp)continue
const lBaseId=baseSpeciesId(lid,gameData)
const lMult=Number(lm?.stat_mult??lm?.statMult)>0?Number(lm.stat_mult??lm.statMult):1
const lTaste=lm?.taste&&typeof lm.taste==="object"&&lm.taste.h?{h:String(lm.taste.h),up:lm.taste.up&&typeof lm.taste.up==="object"?{...lm.taste.up}:{}}:undefined
fixedAllies.push({id:lid,level:Math.max(1,Math.min(100,Math.floor(+lm.level||1))),rank:Math.max(0,Math.min(5,Math.floor(+lm.rank||0))),shiny:Boolean(lm.shiny),...(lTaste?{taste:lTaste}:{}),...(Math.abs(lMult - 1)>1e-6?{stat_mult:lMult}:{})
})
if(lBaseId>0)lentBaseIds.add(lBaseId)
if(typeof lsp.isLegendOrMythical==="function"?lsp.isLegendOrMythical():lsp.legendary||lsp.mythical)lentLegendCount++
if(lsp.isMega)lentHasMega=true
}
const friendPool=[]
const friendRemainingQuota=Object.create(null)
if(subMode==="shiny"&&effectiveBorrowMode!=="off"&&raidRegionDone){const todayKey=parisDateKey(nowMs)
const flSameDay=!saveState?.fl?.day||saveState.fl.day===todayKey
const flUsed=flSameDay&&saveState?.fl?.used&&typeof saveState.fl.used==="object"?saveState.fl.used:{}
const baseFriendUsed=Object.create(null)
for(const[usedUid,usedFlag]of Object.entries(flUsed)){if(!usedFlag||!String(usedUid).startsWith("f:"))continue
const fid=extractLentFriendId(usedUid,null)
if(fid)baseFriendUsed[fid]=(baseFriendUsed[fid]||0) + 1
}
const fixedNonOwnedShinyBonus=Number(gameData?.cfg?.shinyStatBonus)||0.1
const rawFriendOffers=Array.isArray(options?.friendOffers)?options.friendOffers:[]
const seenFriendUids=new Set()
for(const offer of rawFriendOffers){if(!offer||!offer.uid||!Number.isInteger(offer.id)||offer.id<=0)continue
const uid=String(offer.uid)
if(!uid.startsWith("f:")||seenFriendUids.has(uid)||flUsed[uid])continue
const fsp=gameData.getSpecies(offer.id)
if(!fsp)continue
if(typeof fsp.isLegendOrMythical==="function"?fsp.isLegendOrMythical():fsp.legendary||fsp.mythical)continue
const baseId=baseSpeciesId(offer.id,gameData)
if(SHINY_DEX_LEGEND_EXCL.has(baseId))continue
if(!isRegionClearedBySave(saveState,speciesRegion(baseId),catalog))continue
const fid=extractLentFriendId(uid,offer)
if(fid){const rem=Math.max(0,UG_FRIEND_DAILY_BORROW_MAX - (baseFriendUsed[fid]||0))
friendRemainingQuota[fid]=rem
if(rem<=0)continue
}
seenFriendUids.add(uid)
const fMult=Number(offer.stat_mult??offer.statMult)>0?Number(offer.stat_mult??offer.statMult):1
const fTaste=offer.taste&&typeof offer.taste==="object"&&offer.taste.h?{h:String(offer.taste.h),up:offer.taste.up&&typeof offer.taste.up==="object"?{...offer.taste.up}:{}}:undefined
const friendName=String(offer.friend_name||offer.lent?.name||"").trim()
friendPool.push({uid,source_uid:uid,id:offer.id,level:Math.max(1,Math.min(100,Math.floor(+offer.level||1))),rank:Math.max(0,Math.min(5,Math.floor(+offer.rank||0))),shiny:Boolean(offer.shiny),shiny_bonus:fixedNonOwnedShinyBonus,...(Math.abs(fMult - 1)>1e-6?{stat_mult:fMult}:{}),...(fTaste?{taste:fTaste}:{}),...(fid?{from:fid}:{}),...(friendName?{friend_name:friendName}:{}),is_lent:true,ban:[]
})
liveBansByUid[uid]=[]
}
}
const keepWithLent=cand=>{const sp=gameData.getSpecies(cand.id)
if(lentHasMega&&sp?.isMega)return false
const bId=baseSpeciesId(cand.id,gameData)
if(bId>0&&lentBaseIds.has(bId))return false
return true
}
const candidatePool=fixedAllies.length?rawCandidatePool.filter(keepWithLent):rawCandidatePool
const distinctPhysicalCount=new Set(candidatePool.map(candidate=>candidate.source_uid||candidate.uid)).size
const teamSize=Math.max(0,Math.min(2,distinctPhysicalCount))
const cfgRaidLegends=gameData?.cfg?.raidLegends!=null?Math.trunc(Number(gameData.cfg.raidLegends)):1
const maxLegends=subMode==="fete15"? -1:Math.max(0,cfgRaidLegends - lentLegendCount)
const maxMegas=lentHasMega?0:1
const growth=makeGrowthOption(region)
const recommendReq={mode:"recommend_raid",battle,candidate_pool:candidatePool,...(fixedAllies.length?{fixed_allies:fixedAllies}:{}),...(friendPool.length
?{friend_pool:friendPool,friend_borrow_mode:effectiveBorrowMode,friend_remaining_quota:friendRemainingQuota
}
:{}),bot_dex_max:raidBotDexMax,default_level:100,speed_farm:speedFarm,constraints:{team_size:teamSize,max_legends:maxLegends,max_megas:maxMegas,respect_team_apart:true,respect_single_form:true,base_only:false,allow_shiny_pair:true
},search_depth:isDeep?"deep":"standard",top_k:1,final_runs:isDeep?240:160,seed:42,...(growth?{growth}:{})
}
const globalBuild=buildGlobalCandidatePool(gameData,saveState,{mode:"raid",region,capLevel:100,tier:1,shinyBonuses
})
const globalCandidates=fixedAllies.length?globalBuild.candidatePool.filter(keepWithLent):globalBuild.candidatePool
const globalRecommendReq=globalCandidates.length
?{mode:"recommend_raid",battle,candidate_pool:globalCandidates,...(fixedAllies.length?{fixed_allies:fixedAllies}:{}),bot_dex_max:raidBotDexMax,default_level:100,speed_farm:speedFarm,constraints:{...globalBuild.constraints,max_legends:maxLegends,max_megas:maxMegas,team_size:Math.min(2,globalCandidates.length),allow_shiny_pair:true
},search_depth:"standard",top_k:1,final_runs:160,seed:42
}
:null
return{title,region,capLevel:100,mode,teamSize,supportsSpeedFarm:true,strategy:speedFarm?"speed":"stable",speedFarm,recommendReq,globalRecommendReq,globalMeta:globalBuild.meta,liveBansByUid,liveMonMeta,shinyBonuses,exclusionSummary:null,modeMeta:{subMode,bossId,botDexMax:raidBotDexMax,fixedAlliesCount:fixedAllies.length,manualLentUids:rawLentAllies.map(m=>String(m?.uid||"")).filter(Boolean),raidBorrowMode:effectiveBorrowMode,raidRegionDone,friendPoolCount:friendPool.length
}
}
}
if(mode==="underground"){const bay=Math.max(0,Math.trunc(Number(stageSpec.bay)||0))
const themeKey=String(stageSpec.themeKey||"galleries")
const themeObj=(catalog?.underground_themes||[]).find(theme=>theme.key===themeKey)
const themeTypes=Array.isArray(stageSpec.themeTypes)&&stageSpec.themeTypes.length?stageSpec.themeTypes.slice():themeObj?.types||["normal","bug","flying"]
const themeZh=themeObj?.name_zh||themeObj?.name||themeKey
const startFloor=Math.max(1,Math.trunc(Number(stageSpec.startFloor)||1))
const undergroundFloors=Number(gameData?.cfg?.ugFloors)||1000
const maxFloor=Math.min(1000,undergroundFloors)
const isNight=Boolean(stageSpec.isNight)
const arceusUnlocked=isArceusUnlocked(saveState)
const exclusions=collectUndergroundExclusions(saveState,bay,nowMs)
const excludedSet=new Set(exclusions.excludedUids)
const{candidatePool,liveBansByUid,liveMonMeta,shinyBonuses}=buildCandidatePoolFromSave(saveState,gameData,{capLevel:100,
mode:"underground",
targetRegion:"sinnoh",
allowUnequipMega,
friendOffers:options?.lendOffers,
catalog
})
const eligiblePhysicalCount=new Set(candidatePool.map(candidate=>candidate.source_uid||candidate.uid).filter(uid=>!excludedSet.has(uid))).size
const teamSize=Math.max(0,Math.min(3,eligiblePhysicalCount))
const bestFloor=Math.max(0,Math.trunc(Number(saveState?.under?.best)||0))
const candidateFloors=getUnlockedUndergroundStartFloors(saveState)
const kalosUnlocked=isKalosUnlocked(saveState,catalog)
const undergroundNeeds=detectUndergroundCollectionNeeds(saveState,catalog,arceusUnlocked)
const ugRegionXpMult=resolveRegionXpMult(saveState,saveState?.link?.side==="from"?saveState.link.from:null,catalog)
const ugAllyLevelCap=computeUndergroundAllyLevelCap(saveState,catalog)
const title=`神奥地下通道 · 队伍${bay + 1}（${themeZh}）`
const growth=makeGrowthOption("sinnoh")
const recommendReq={mode:"recommend_underground",candidate_pool:candidatePool,excluded_uids:exclusions.excludedUids,theme_types:themeTypes,start_floor:startFloor,max_floor:maxFloor,max_dex:playerMaxDex,is_night:isNight,arceus_unlocked:arceusUnlocked,region_xp_mult:ugRegionXpMult,ally_level_cap:ugAllyLevelCap,default_level:100,constraints:{team_size:teamSize,max_legends: -1,max_megas:1,respect_team_apart:true,respect_single_form:true,base_only:false,allow_shiny_pair:true
},optimize_bans:true,search_depth:isDeep?"deep":"standard",final_runs:isDeep?100:45,seed:42,ug_start_meta:{bay,best:bestFloor,themeKey,themeTypes,candidateFloors,maxDex:playerMaxDex,isNight,kalosUnlocked,arceusUnlocked,hasUncollectedPlates:undergroundNeeds.hasUncollectedPlates,uncollectedEvoSinnohRatio:undergroundNeeds.uncollectedEvoSinnohRatio,uncollectedEvoCrossRatio:undergroundNeeds.uncollectedEvoCrossRatio,regionXpMult:ugRegionXpMult,allyLevelCap:ugAllyLevelCap,objective:stageSpec.ugObjective==="depth"?"depth":"value"
},...(growth?{growth}:{})
}
return{title,region:"sinnoh",capLevel:ugAllyLevelCap,mode,teamSize,supportsSpeedFarm:false,strategy:"stable",speedFarm:false,recommendReq,globalRecommendReq:null,globalMeta:null,liveBansByUid,liveMonMeta,shinyBonuses,exclusionSummary:exclusions.counts,modeMeta:{bay,themeKey,themeTypes,themeZh,startFloor,maxFloor}
}
}
if(mode==="candy"){const themeType=String(stageSpec.themeType||"normal")
const typeZh=TYPE_ZH[themeType]||themeType
const startFloor=Math.max(1,Math.trunc(Number(stageSpec.startFloor)||1))
const maxFloor=Math.min(2000,Math.max(300,Math.trunc(Number(saveState?.candy?.best||0)) + 120))
const isNight=Boolean(stageSpec.isNight)
const{candidatePool,liveBansByUid,liveMonMeta,shinyBonuses}=buildCandidatePoolFromSave(saveState,gameData,{capLevel:100,mode:"candy",allowUnequipMega
})
const distinctPhysicalCount=new Set(candidatePool.map(candidate=>candidate.source_uid||candidate.uid)).size
const teamSize=Math.max(0,Math.min(6,distinctPhysicalCount))
const title=`糖果工厂 · 今日属性「${typeZh}」${startFloor>1?` · ${startFloor}F 起`:""}`
const growth=makeGrowthOption("hoenn")
const recommendReq={mode:"recommend_candy",candidate_pool:candidatePool,type:themeType,max_dex:playerMaxDex,start_floor:startFloor,max_floor:maxFloor,is_night:isNight,day_key:parisDateKey(nowMs),default_level:100,constraints:{team_size:teamSize,max_legends: -1,max_megas:1,respect_team_apart:true,respect_single_form:true,base_only:false,allow_shiny_pair:true
},optimize_bans:true,search_depth:isDeep?"deep":"standard",final_runs:isDeep?80:35,seed:42,...(growth?{growth}:{})
}
return{title,region:"hoenn",capLevel:100,mode,teamSize,supportsSpeedFarm:false,strategy:"stable",speedFarm:false,recommendReq,globalRecommendReq:null,globalMeta:null,liveBansByUid,liveMonMeta,shinyBonuses,exclusionSummary:null,modeMeta:{themeType,typeZh,startFloor,maxFloor}
}
}
if(mode==="bloc"){const bossId=Math.trunc(Number(stageSpec.bossId)||143)
const taste=String(stageSpec.taste||"atk")
const tasteZh=TASTE_LABELS_ZH[taste]||taste
const species=gameData.getSpecies(bossId)
const bossName=species?.nameZh||species?.name||`#${bossId}`
const{candidatePool,liveBansByUid,liveMonMeta,shinyBonuses}=buildCandidatePoolFromSave(saveState,gameData,{capLevel:100,mode:"bloc",allowUnequipMega
})
const distinctPhysicalCount=new Set(candidatePool.map(candidate=>candidate.source_uid||candidate.uid)).size
const teamSize=Math.max(0,Math.min(10,distinctPhysicalCount))
const title=`宝可方块首领 · #${String(baseSpeciesId(bossId,gameData)).padStart(3,"0")} ${bossName} · ${tasteZh}`
const growth=makeGrowthOption("unova")
const recommendReq={mode:"recommend_bloc",boss_id:bossId,taste,candidate_pool:candidatePool,default_level:100,constraints:{team_size:teamSize,max_legends: -1,max_megas:1,respect_team_apart:true,respect_single_form:true,base_only:false,allow_shiny_pair:true
},optimize_bans:true,search_depth:isDeep?"deep":"standard",final_runs:isDeep?120:45,seed:42,...(growth?{growth}:{})
}
return{title,region:"unova",capLevel:100,mode,teamSize,supportsSpeedFarm:false,strategy:"stable",speedFarm:false,recommendReq,globalRecommendReq:null,globalMeta:null,liveBansByUid,liveMonMeta,shinyBonuses,exclusionSummary:null,modeMeta:{bossId,taste,tasteZh,zoneHpPenalty:isBlocZoneHpPenaltyActive(saveState)}
}
}
if(mode==="world_boss"){const maxAttacks=Math.max(1,Math.trunc(Number(stageSpec.maxAttacks)||3))
const attackIndex=Math.max(1,Math.min(maxAttacks,Math.trunc(Number(stageSpec.attackIndex)||1)))
const remainingWaves=Math.max(1,maxAttacks - (attackIndex - 1))
const worldBossExclusions=collectWorldBossExclusions(saveState,{attackIndex,lockedUids:stageSpec.lockedUids})
const excludedSet=new Set(worldBossExclusions.excludedUids)
const{candidatePool,liveBansByUid,liveMonMeta,shinyBonuses}=buildCandidatePoolFromSave(saveState,gameData,{capLevel:100,mode:"world_boss",allowUnequipMega
})
const eligiblePhysicalCount=new Set(candidatePool.map(candidate=>candidate.source_uid||candidate.uid).filter(uid=>!excludedSet.has(uid))).size
const teamSize=Math.max(0,Math.min(6,eligiblePhysicalCount))
const title=`世界首领破盾 · 今日第 ${attackIndex}/${maxAttacks} 次攻击`
const growth=makeGrowthOption("sinnoh")
const recommendReq={mode:"recommend_world_boss",candidate_pool:candidatePool,excluded_uids:worldBossExclusions.excludedUids,default_level:100,ally_shiny_bonus:0.1,constraints:{team_size:18,max_legends: -1,respect_team_apart:true,respect_single_form:true,base_only:false
},...(growth?{growth}:{})
}
return{title,region:"sinnoh",capLevel:100,mode,teamSize,supportsSpeedFarm:false,strategy:"stable",speedFarm:false,recommendReq,globalRecommendReq:null,globalMeta:null,liveBansByUid,liveMonMeta,shinyBonuses,exclusionSummary:{resting:worldBossExclusions.restingCount},modeMeta:{attackIndex,maxAttacks,remainingWaves}
}
}
if(mode==="tower"){const weekKey=String(stageSpec.weekKey||towerWeekKey(nowMs))
const towerMaxDex=Number(gameData?.cfg?.towerMaxDex)||721
const maxFloor=500
const isNight=Boolean(stageSpec.isNight)
const autoSwitch=stageSpec.autoSwitch!=null?Boolean(stageSpec.autoSwitch):saveState?.autoSwitch!==false
const{candidatePool,liveBansByUid,liveMonMeta,shinyBonuses,arceusForms}=buildTowerCandidatePoolFromSave(saveState,gameData)
const pausedRun=buildPausedTowerRunSpecFromSave(saveState,gameData,weekKey,shinyBonuses,arceusForms)
const distinctPhysicalCount=new Set(candidatePool.map(candidate=>candidate.source_uid||candidate.uid)).size
const teamSize=Math.max(0,distinctPhysicalCount)
const title=`对战塔接力推层 · 本周（${weekKey}）`
const growth=makeGrowthOption("hoenn")
const recommendReq={mode:"recommend_tower",candidate_pool:candidatePool,max_dex:towerMaxDex,max_floor:maxFloor,auto_switch:autoSwitch,is_night:isNight,week_key:weekKey,default_level:100,optimize_bans:true,status_bans_only:true,search_depth:isDeep?"deep":"standard",final_runs:isDeep?60:40,seed:42,...(pausedRun?{paused_run:pausedRun}:{}),...(growth?{growth}:{})
}
return{title,region:"hoenn",capLevel:100,mode,teamSize,supportsSpeedFarm:false,strategy:"stable",speedFarm:false,recommendReq,globalRecommendReq:null,globalMeta:null,liveBansByUid,liveMonMeta,shinyBonuses,exclusionSummary:null,modeMeta:{weekKey,maxFloor,playerMaxDex:towerMaxDex,arceusForms,autoSwitch,hasPausedRun:Boolean(pausedRun),pausedStartFloor:pausedRun?.startFloor||0
}
}
}
let title=""
let region="kanto"
let capLevel=100
let gauntlet=false
let maxLegends= -1
let allowShinyPair=true
let chapterIndex=0
let stageTier=0
let excludeBaseId=0
let growthLevelCap=0
const supportsSpeedFarm=stageSupportsSpeedFarm(mode)
const speedFarm=supportsSpeedFarm&&normalizedStrategy==="speed"
let battles=[]
if(mode==="story_chapter"){const chapters=catalog.chapters||[]
const resolvedChapterIndex=Math.max(0,Math.min(chapters.length - 1,Math.trunc(Number(stageSpec.chapterIndex)||0)))
const chapter=chapters[resolvedChapterIndex]||chapters[0]
chapterIndex=chapter.i
region=chapter.r
capLevel=chapter.cap
let rawList=chapter.p?.length?chapter.p:chapter.s||[]
const starterMap=chapter.p?.length?chapter.bp:chapter.bs
const starterKey=resolveChapterStarterKey(saveState,region,starterMap)
if(starterKey&&starterMap?.[starterKey]?.length)rawList=starterMap[starterKey]
gauntlet=rawList.length>1
battles=rawList.map(battleEntry=>expandSlimBattle(battleEntry,100,null,region))
const countSuffix=battles.length>1?`（连续 ${battles.length} 战 · 上限 Lv.${capLevel}）`:`（上限 Lv.${capLevel}）`
title=`${chapter.t}${countSuffix}`
growthLevelCap=capLevel
capLevel=100
}else if(mode==="story_league"){region=normRegionKey(stageSpec.region||"kanto")
const regionData=catalog.regions?.[region]||catalog.regions?.kanto
chapterIndex=Math.trunc(Number(regionData.league_first_chapter||0))
const variant=stageSpec.variant==="unhealed"?"unhealed":"healed"
const rawList=variant==="unhealed"?regionData.unhealed:regionData.healed
gauntlet=true
capLevel=100
battles=rawList.map(battleEntry=>expandSlimBattle(battleEntry,null,null,region))
const label=variant==="unhealed"?"联盟连战（无回血极限）":"联盟挑战（每战回血）"
title=`${regionData.name_zh||REGION_ZH[region]} · ${label}`
}else if(mode==="league_elite"){region=normRegionKey(stageSpec.region||"kanto")
const regionData=catalog.regions?.[region]||catalog.regions?.kanto
const tier=Math.max(1,Math.min(5,Math.trunc(Number(stageSpec.tier)||1)))
stageTier=tier
gauntlet=true
capLevel=100
maxLegends=gameData?.cfg?.eliteLegends??1
allowShinyPair=false
battles=(regionData.elite||[]).map(eliteMember=>
expandSlimBattle(eliteMember.battle,100,{kind:"league_elite",elite:tier,level_cap:100
},region
)
)
title=`${regionData.name_zh||REGION_ZH[region]} · 精英联盟 ${RANK_ROMAN[tier]} 阶（限 1 传说）`
}else if(mode==="legend"){const zoneId=Math.trunc(Number(stageSpec.zoneId)||0)
const foeId=Math.trunc(Number(stageSpec.foeId)||0)
const list=catalog.legend||[]
let legendEntry=foeId>0?list.find(entry=>entry.z===zoneId&&entry.f===foeId)||list.find(entry=>entry.f===foeId):null
if(!legendEntry&&zoneId===386){const wk=towerWeekKey(nowMs)
const auroraId=saveState?.aurora?.week===wk?Math.trunc(Number(saveState?.aurora?.id)||0):0
if(auroraId>0)legendEntry=list.find(entry=>entry.z===386&&entry.f===auroraId)
}
if(!legendEntry)legendEntry=list.find(entry=>entry.z===zoneId||entry.f===zoneId)
if(!legendEntry)throw new Error(`Unknown legend zoneId: ${zoneId}`)
region=legendEntry.r||"kanto"
excludeBaseId=baseSpeciesId(legendEntry.f||legendEntry.z,gameData)
const battle=expandSlimBattle(legendEntry.b,null,null,region)
capLevel=battle.level_cap||100
battles=[battle]
title=`传说宝可梦 · ${legendEntry.d}`
}else if(mode==="legend_elite"){const zoneId=Math.trunc(Number(stageSpec.zoneId)||0)
const foeId=Math.trunc(Number(stageSpec.foeId)||0)
const list=catalog.legend||[]
let legendEntry=foeId>0?list.find(entry=>entry.z===zoneId&&entry.f===foeId)||list.find(entry=>entry.f===foeId):null
if(!legendEntry&&zoneId===386){const DEOXYS_WEEKLY_FORMS=[386,38601,38602,38603]
const wk=towerWeekKey(nowMs)
const idx=((Math.floor(Date.parse(wk) / (7*86400000))%DEOXYS_WEEKLY_FORMS.length) + DEOXYS_WEEKLY_FORMS.length)%DEOXYS_WEEKLY_FORMS.length
const weeklyFoe=DEOXYS_WEEKLY_FORMS[idx]
legendEntry=list.find(entry=>entry.z===386&&entry.f===weeklyFoe)
}
if(!legendEntry)legendEntry=list.find(entry=>entry.z===zoneId||entry.f===zoneId)
const maxTier=legendEntry?.hc?6:5
const tier=Math.max(1,Math.min(maxTier,Math.trunc(Number(stageSpec.tier)||1)))
if(!legendEntry||(!legendEntry.e&&!(legendEntry.hc&&tier===6))){throw new Error(`Legend zone ${zoneId} has no elite template`)
}
region=legendEntry.r||"kanto"
stageTier=tier
const rawTemplate=!legendEntry.e||legendEntry.e===1?legendEntry.b:legendEntry.e
const{power:_power,hp_power:_hpPower,pw:_pw,hp:_hp,...template}=rawTemplate
battles=[expandSlimBattle(template,100,{elite:tier,level_cap:100},region)]
maxLegends=gameData?.cfg?.eliteLegends??1
allowShinyPair=false
title=`传说精英战 · ${legendEntry.d} · ${tier===6?"✦ 异色":`${RANK_ROMAN[tier]} 阶`}（限 1 传说）`
}else if(mode==="mega_zone"){const zoneId=Math.trunc(Number(stageSpec.zoneId)||0)
const megaZoneEntry=(catalog.mz||[]).find(entry=>entry.z===zoneId||entry.m===zoneId)
if(!megaZoneEntry)throw new Error(`Unknown mega_zone id: ${zoneId}`)
region=megaZoneEntry.r||"kalos"
const isMcap=Boolean(stageSpec.isMcap)||Math.trunc(Number(stageSpec.tier)||0)===7
const tier=isMcap?1:Math.max(1,Math.min(6,Math.trunc(Number(stageSpec.tier)||1)))
stageTier=tier
const baseTemplate=megaZoneEntry.e===1||!megaZoneEntry.e?megaZoneEntry.b:megaZoneEntry.e
const{power:_power,hp_power:_hpPower,pw:_pw,hp:_hp,...template}=baseTemplate
battles=[expandSlimBattle(template,100,{elite:tier,level_cap:100},region)]
maxLegends=gameData?.cfg?.eliteLegends??1
allowShinyPair=false
title=isMcap?`周二传说超级团体战 · ${megaZoneEntry.d} · 普通捕获（I 阶难度 · 限 1 传说）`:`周二传说超级团体战 · ${megaZoneEntry.d} · ${tier===6?"✦ 异色":`${RANK_ROMAN[tier]} 阶`}（限 1 传说）`
}else if(mode==="mega_chapter"){const megaId=Math.trunc(Number(stageSpec.megaId)||0)
const megaChapterEntry=(catalog.mc||[]).find(entry=>entry.m===megaId||entry.k===stageSpec.stoneKey)
if(!megaChapterEntry)throw new Error(`Unknown mega_chapter megaId: ${megaId}`)
region=megaChapterEntry.r||"kalos"
battles=[expandSlimBattle(megaChapterEntry.b,100,{level_cap:100},region)]
title=`道路天气超级战 · ${megaChapterEntry.n}`
}else{throw new Error(`Unsupported stage mode for Step 11B: ${mode}`)
}
// 与游戏一致：关掉自动换人时按队伍顺序出战；夜间幽灵/恶属性招式 ×1.1
for(const battle of battles){
if(saveState?.autoSwitch===false&&battle.auto_switch===undefined)battle.auto_switch=false
if(options?.isNight&&battle.is_night===undefined){
const zone=gameData?.legendZones?.get?.(Number(battle.zone_id)||0)
if(!zone||zone.when!=="day")battle.is_night=true
}
}

const{candidatePool,liveBansByUid,liveMonMeta,shinyBonuses}=buildCandidatePoolFromSave(saveState,gameData,{
capLevel,
mode,
targetRegion:region,
allowUnequipMega,
friendOffers:options?.lendOffers,
catalog
})
const distinctPhysicalCount=new Set(candidatePool.map(candidate=>candidate.source_uid||candidate.uid)).size
const teamSize=Math.max(0,Math.min(6,distinctPhysicalCount))
const search={...buildFastSearchParams(battles,searchDepth),speed_farm:speedFarm}
if(Array.isArray(options?.seedTeams)&&options.seedTeams.length)search.seed_teams=options.seedTeams
const growth=makeGrowthOption(region)
if(growth&&growthLevelCap>0)growth.level_cap=growthLevelCap
const recommendReq={
mode:"recommend",battles,gauntlet,default_level:capLevel,speed_farm:speedFarm,candidate_pool:candidatePool,constraints:{team_size:teamSize,max_legends:maxLegends,max_megas:1,respect_team_apart:true,respect_single_form:true,base_only:false,allow_shiny_pair:allowShinyPair
},search,capture_replay:false,...(growth?{growth}:{})
}
const useOwnMax=OWN_MAX_MODES.has(mode)&&candidatePool.length>0
const globalBuild=useOwnMax?{candidatePool:[],constraints:null,meta:{own:true,label:"现有宝可梦练满"}}:buildGlobalCandidatePool(gameData,saveState,{
mode,
region,
capLevel:growthLevelCap||capLevel,
tier:stageTier,
chapterIndex,excludeBaseId,shinyBonuses
})
const globalRecommendReq=useOwnMax
?buildOwnMaxRequest(recommendReq,gameData,resolveRegionXpMult(saveState,region))
:globalBuild.candidatePool.length
?{
mode:"recommend",
battles,gauntlet,default_level:capLevel,speed_farm:speedFarm,candidate_pool:globalBuild.candidatePool,constraints:globalBuild.constraints,search:{...buildFastSearchParams(battles,"standard"),speed_farm:speedFarm,refine:null,final_runs:160},capture_replay:false
}
:null
return{title,region,capLevel,mode,teamSize,supportsSpeedFarm,
strategy:speedFarm?"speed":"stable",
speedFarm,
recommendReq,
globalRecommendReq,
theoryRecommendReq:mode==="mega_zone"&&options?.theory?buildTheoryRequest(recommendReq,gameData,saveState,region,capLevel,stageTier,shinyBonuses):null,
globalMeta:globalBuild.meta,
liveBansByUid,liveMonMeta,shinyBonuses,exclusionSummary:null,modeMeta:null
}
}
function resolveEffectiveLearnLevel(teamMon,rawBattles=null){if(Array.isArray(rawBattles)&&rawBattles.length){let maxLearnLevel=1
for(const battle of rawBattles){if(!battle||typeof battle!=="object")continue
const inZone=Boolean(battle.in_zone||battle.kind==="legend"||(battle.kind==="roam"&&Number(battle.elite||0)>0))
const levelCap=Number(battle.level_cap)||0
const battleLevel=!inZone&&levelCap>0?Math.min(teamMon.level||100,levelCap):teamMon.level||100
if(battleLevel>maxLearnLevel)maxLearnLevel=battleLevel
}
return maxLearnLevel
}
return teamMon.level||100
}
function diffTeamStatusBans(gameData,team,liveBansByUid={},moveNamesZh={},rawBattles=null,options={}){const isBloc=Boolean(options?.isBloc)
const items=[]
const liveTeamSpecs=[]
const optTeamSpecs=[]
const liveByUid=Object.create(null)
const optByUid=Object.create(null)
const liveCleanByUid=Object.create(null)
for(const teamMon of team){const species=gameData.getSpecies(teamMon.id)
const effectiveLearnLevel=resolveEffectiveLearnLevel(teamMon,rawBattles)
const learnedStatusKeys=new Set()
if(species&&Array.isArray(species.learnStatus)){for(const entry of species.learnStatus){if(entry.level>effectiveLearnLevel)continue
const move=gameData.moves[entry.moveIdx]
if(move?.key)learnedStatusKeys.add(move.key)
}
}
const learnedDamagingKeys=new Set()
if(species&&Array.isArray(species.learnDamaging)){for(const entry of species.learnDamaging){if(entry.level>effectiveLearnLevel)continue
const move=gameData.moves[entry.moveIdx]
if(move?.key)learnedDamagingKeys.add(move.key)
}
}
const physicalUid=String(teamMon.source_uid||String(teamMon.uid||"").replace(/:unequip$/,""))
const isLentMon=Boolean(teamMon.is_lent||physicalUid.startsWith("f:"))
if(isLentMon){liveByUid[physicalUid]=[]
optByUid[physicalUid]=[]
liveCleanByUid[physicalUid]=[]
const lentStatMult=Number(teamMon.stat_mult??teamMon.statMult)
const lentSpec={id:teamMon.id,level:teamMon.level,shiny:Boolean(teamMon.shiny),shiny_bonus:teamMon.shiny_bonus,rank:teamMon.rank||0,...(lentStatMult>0&&Math.abs(lentStatMult - 1)>1e-6?{stat_mult:lentStatMult}:{}),taste:teamMon.taste,uid:teamMon.uid,source_uid:physicalUid,is_lent:true,ban:[]
}
liveTeamSpecs.push(lentSpec)
optTeamSpecs.push({...lentSpec,ban:[]})
continue
}
const rawLiveBans=Array.isArray(liveBansByUid[physicalUid])?liveBansByUid[physicalUid]:[]
const rawLiveSet=new Set(rawLiveBans)
const recommendedBans=Array.isArray(teamMon.ban)?teamMon.ban:[]
const liveStatusSet=new Set(rawLiveBans.filter(moveKey=>learnedStatusKeys.has(moveKey)))
const optStatusSet=new Set(recommendedBans.filter(moveKey=>learnedStatusKeys.has(moveKey)))
const optDamagingSet=isBloc?new Set(recommendedBans.filter(moveKey=>learnedDamagingKeys.has(moveKey))):new Set()
const toBan=[...optStatusSet].filter(moveKey=>!liveStatusSet.has(moveKey)).sort()
const toUnban=[...liveStatusSet].filter(moveKey=>!optStatusSet.has(moveKey)).sort()
const toBanDamagingBloc=isBloc?[...optDamagingSet].filter(moveKey=>!rawLiveSet.has(moveKey)).sort():[]
const activeDamagingBloc=isBloc?[...optDamagingSet].filter(moveKey=>rawLiveSet.has(moveKey)).sort():[]
const toUnbanDamaging=[...new Set(rawLiveBans.filter(moveKey=>learnedDamagingKeys.has(moveKey)&&!optStatusSet.has(moveKey)&&!optDamagingSet.has(moveKey)))].sort()
if(toBan.length||toUnban.length||toUnbanDamaging.length||toBanDamagingBloc.length){const labelMove=moveKey=>({key:moveKey,nameZh:moveNamesZh[moveKey]||moveKey})
items.push({uid:physicalUid,id:teamMon.id,nameZh:species?.nameZh||species?.name_zh||species?.name||`#${teamMon.id}`,toBan:toBan.map(labelMove),toUnban:toUnban.map(labelMove),toUnbanDamaging:toUnbanDamaging.map(labelMove),toBanDamagingBloc:toBanDamagingBloc.map(labelMove),activeDamagingBloc:activeDamagingBloc.map(labelMove)
})
}
const liveBanArray=Array.from(new Set(rawLiveBans))
const optBanArray=[...optStatusSet,...optDamagingSet]
const liveCleanArray=isBloc?[...liveStatusSet,...optDamagingSet]:[...liveStatusSet]
liveByUid[physicalUid]=liveBanArray
optByUid[physicalUid]=optBanArray
liveCleanByUid[physicalUid]=liveCleanArray
const baseSpec={id:teamMon.id,level:teamMon.level,shiny:Boolean(teamMon.shiny),shiny_bonus:teamMon.shiny_bonus,rank:teamMon.rank||0,taste:teamMon.taste,uid:teamMon.uid,source_uid:physicalUid,unequip_mega:Boolean(teamMon.unequip_mega),...(Array.isArray(teamMon.forms)&&teamMon.forms.length?{forms:teamMon.forms.slice()}:{})
}
liveTeamSpecs.push({...baseSpec,ban:liveBanArray})
optTeamSpecs.push({...baseSpec,ban:optBanArray})
}
return{items,liveTeamSpecs,optTeamSpecs,liveByUid,optByUid,liveCleanByUid}
}
function filterUnbanDamagingOnlyItems(diffItems){return(Array.isArray(diffItems)?diffItems:[]).filter(item=>item.toUnbanDamaging?.length>0).map(item=>({...item,toBan:[],toUnban:[],toBanDamagingBloc:[]}))
}
function applyPrunedStatusItems(diffItems,prunedUids,isBloc=false){return(Array.isArray(diffItems)?diffItems:[])
.map(item=>{const dropStatus=prunedUids.has(String(item.uid))
const nextToBan=dropStatus?[]:item.toBan||[]
const nextToUnban=dropStatus?[]:item.toUnban||[]
const nextToUnbanDamaging=item.toUnbanDamaging||[]
const nextToBanDamagingBloc=isBloc?[]:item.toBanDamagingBloc||[]
if(!nextToBan.length&&!nextToUnban.length&&!nextToUnbanDamaging.length&&!nextToBanDamagingBloc.length)return null
return{...item,toBan:nextToBan,toUnban:nextToUnban,toUnbanDamaging:nextToUnbanDamaging,toBanDamagingBloc:nextToBanDamagingBloc
}
})
.filter(Boolean)
}
function formatDamageZh(damageValue){const numericValue=Number(damageValue)||0
if(Math.abs(numericValue)>=10000)return`${(numericValue / 10000).toFixed(1)} 万`
return String(Math.round(numericValue))
}
function compareWinOrSpeedBanGain(liveSim,optSim,options={}){const liveWinRate=Number(liveSim?.win_rate||0)
const optWinRate=Number(optSim?.win_rate||0)
const deltaWinRate=optWinRate - liveWinRate
const minGain=options.minGain!=null?Number(options.minGain):MIN_BAN_GAIN
if(deltaWinRate>=minGain){return{showAlert:true,reason:"gain",metricKind:"win_rate",metricLabel:"胜率",liveText:`${(liveWinRate*100).toFixed(1)}%`,optText:`${(optWinRate*100).toFixed(1)}%`,deltaText:`+${(deltaWinRate*100).toFixed(1)}%`,liveWinRate,optWinRate,deltaWinRate,liveVal:liveWinRate,optVal:optWinRate,deltaVal:deltaWinRate
}
}
if(options.speedFarm){const liveStallRate=Number(liveSim?.stall_rate||0)
const optStallRate=Number(optSim?.stall_rate||0)
const liveRounds=Number(liveSim?.avg_rounds||0)
const optRounds=Number(optSim?.avg_rounds||0)
if(liveWinRate>=SPEED_FARM_MIN_WIN_RATE - 1e-9&&optWinRate>=SPEED_FARM_MIN_WIN_RATE - 1e-9&&liveStallRate<=1e-9&&optStallRate<=1e-9&&Number.isFinite(liveRounds)&&Number.isFinite(optRounds)){const roundsSaved=liveRounds - optRounds
const relativeSaved=liveRounds>0?roundsSaved / liveRounds:0
const teamSize=Math.max(1,Number(options.teamSize)||6)
const multiNonGauntlet=Boolean(options.multiNonGauntlet)
const liveObjective=computeTeamObjective(liveSim,teamSize,multiNonGauntlet,true)
const optObjective=computeTeamObjective(optSim,teamSize,multiNonGauntlet,true)
if(roundsSaved>=1.0&&relativeSaved>=0.1&&optObjective>liveObjective + 0.35){const winRateNote=Math.abs(deltaWinRate)>=0.005?`，胜率 ${(liveWinRate*100).toFixed(1)}% → ${(optWinRate*100).toFixed(1)}%`:""
return{showAlert:true,reason:"speed_gain",metricKind:"avg_rounds",metricLabel:"平均回合",liveText:`${liveRounds.toFixed(1)} 回合`,optText:`${optRounds.toFixed(1)} 回合`,deltaText:`-${roundsSaved.toFixed(1)} 回合${winRateNote}`,liveWinRate,optWinRate,deltaWinRate,liveVal:liveRounds,optVal:optRounds,deltaVal: -roundsSaved
}
}
}
}
return{showAlert:false,reason:"no_substantial_gain",metricKind:"win_rate",metricLabel:"胜率",liveText:`${(liveWinRate*100).toFixed(1)}%`,optText:`${(optWinRate*100).toFixed(1)}%`,deltaText:`${deltaWinRate>=0?"+":""}${(deltaWinRate*100).toFixed(1)}%`,liveWinRate,optWinRate,deltaWinRate,liveVal:liveWinRate,optVal:optWinRate,deltaVal:deltaWinRate
}
}
function evaluateBanOptimizationAlert(gameData,rawBattles,gauntlet,recommendedTeam,liveBansByUid={},moveNamesZh={},options={}){const team=Array.isArray(recommendedTeam)?recommendedTeam:[]
if(!team.length||!Array.isArray(rawBattles)||!rawBattles.length){return{showAlert:false,hasDiff:false,reason:"empty",metricKind:"win_rate",metricLabel:"胜率",liveText:"",optText:"",deltaText:"",liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal:null,optVal:null,deltaVal:0,items:[],diffItems:[]
}
}
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh,rawBattles)
if(!diff.items.length){return{showAlert:false,hasDiff:false,reason:"already_optimal",metricKind:"win_rate",metricLabel:"胜率",liveText:"",optText:"",deltaText:"",liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal:null,optVal:null,deltaVal:0,items:[],diffItems:[]
}
}
const hasOptSim=Boolean(options.optSim&&typeof options.optSim==="object"&&Number(options.optSim.runs)>0)
const runs=hasOptSim?Math.max(1,Math.trunc(Number(options.optSim.runs))):Math.max(40,Math.trunc(Number(options.runs)||120))
const seed=hasOptSim?Math.trunc(Number(options.optSim.seed??options.seed??42)):Math.trunc(Number(options.seed)||42)
const liveSim=simulateFromRequest(gameData,{mode:"simulate",team:diff.liveTeamSpecs,battles:rawBattles,gauntlet:Boolean(gauntlet),runs,seed,capture_replay:false,track_mon_stats:false
})
const optSim=hasOptSim
?options.optSim
:simulateFromRequest(gameData,{mode:"simulate",team:diff.optTeamSpecs,battles:rawBattles,gauntlet:Boolean(gauntlet),runs,seed,capture_replay:false,track_mon_stats:false
})
const compareOptions={minGain:options.minGain,speedFarm:Boolean(options.speedFarm),teamSize:team.length||6,multiNonGauntlet:!gauntlet&&rawBattles.length>1
}
let comparison=compareWinOrSpeedBanGain(liveSim,optSim,compareOptions)
let items=[]
if(comparison.showAlert){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){const optWinRate=Number(optSim.win_rate||0)
const optStallRate=Number(optSim.stall_rate||0)
const optRounds=Number(optSim.avg_rounds||0)
let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
let currentSim=optSim
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateFromRequest(gameData,{mode:"simulate",team:trialSpecs,battles:rawBattles,gauntlet:Boolean(gauntlet),runs,seed,capture_replay:false,track_mon_stats:false
})
const canDropBanChange=!compareWinOrSpeedBanGain(trialSim,optSim,compareOptions).showAlert&&Number(trialSim.win_rate||0)>=optWinRate - 0.005 - 1e-9&&Number(trialSim.stall_rate||0)<=optStallRate + 1e-9&&(!compareOptions.speedFarm||optWinRate<SPEED_FARM_MIN_WIN_RATE - 1e-9||Number(trialSim.avg_rounds||0)<=optRounds + 0.35)&&compareWinOrSpeedBanGain(liveSim,trialSim,compareOptions).showAlert
if(canDropBanChange){currentSpecs=trialSpecs
currentSim=trialSim
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){comparison=compareWinOrSpeedBanGain(liveSim,currentSim,compareOptions)
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
if(!comparison.showAlert&&hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=rawBattles.length>0&&(comparison.showAlert||hasUnbanDamaging)
return{...comparison,reason:comparison.showAlert?comparison.reason:hasUnbanDamaging?"unban_damaging":comparison.reason,showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,items:showAlert?items:[],diffItems:diff.items
}
}
async function evaluateBanOptimizationAlertCo(gameData,rawBattles,gauntlet,recommendedTeam,liveBansByUid={},moveNamesZh={},options={}){
const simPaused=(gd,req)=>simulateFromRequest.co(gd,req,options.pause||null)
const team=Array.isArray(recommendedTeam)?recommendedTeam:[]
if(!team.length||!Array.isArray(rawBattles)||!rawBattles.length){return{showAlert:false,hasDiff:false,reason:"empty",metricKind:"win_rate",metricLabel:"胜率",liveText:"",optText:"",deltaText:"",liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal:null,optVal:null,deltaVal:0,items:[],diffItems:[]
}
}
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh,rawBattles)
if(!diff.items.length){return{showAlert:false,hasDiff:false,reason:"already_optimal",metricKind:"win_rate",metricLabel:"胜率",liveText:"",optText:"",deltaText:"",liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal:null,optVal:null,deltaVal:0,items:[],diffItems:[]
}
}
const hasOptSim=Boolean(options.optSim&&typeof options.optSim==="object"&&Number(options.optSim.runs)>0)
const runs=hasOptSim?Math.max(1,Math.trunc(Number(options.optSim.runs))):Math.max(40,Math.trunc(Number(options.runs)||120))
const seed=hasOptSim?Math.trunc(Number(options.optSim.seed??options.seed??42)):Math.trunc(Number(options.seed)||42)
const liveSim=(await simPaused(gameData,{mode:"simulate",team:diff.liveTeamSpecs,battles:rawBattles,gauntlet:Boolean(gauntlet),runs,seed,capture_replay:false,track_mon_stats:false
}))
const optSim=hasOptSim
?options.optSim
:(await simPaused(gameData,{mode:"simulate",team:diff.optTeamSpecs,battles:rawBattles,gauntlet:Boolean(gauntlet),runs,seed,capture_replay:false,track_mon_stats:false
}))
const compareOptions={minGain:options.minGain,speedFarm:Boolean(options.speedFarm),teamSize:team.length||6,multiNonGauntlet:!gauntlet&&rawBattles.length>1
}
let comparison=compareWinOrSpeedBanGain(liveSim,optSim,compareOptions)
let items=[]
if(comparison.showAlert){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){const optWinRate=Number(optSim.win_rate||0)
const optStallRate=Number(optSim.stall_rate||0)
const optRounds=Number(optSim.avg_rounds||0)
let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
let currentSim=optSim
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=(await simPaused(gameData,{mode:"simulate",team:trialSpecs,battles:rawBattles,gauntlet:Boolean(gauntlet),runs,seed,capture_replay:false,track_mon_stats:false
}))
const canDropBanChange=!compareWinOrSpeedBanGain(trialSim,optSim,compareOptions).showAlert&&Number(trialSim.win_rate||0)>=optWinRate - 0.005 - 1e-9&&Number(trialSim.stall_rate||0)<=optStallRate + 1e-9&&(!compareOptions.speedFarm||optWinRate<SPEED_FARM_MIN_WIN_RATE - 1e-9||Number(trialSim.avg_rounds||0)<=optRounds + 0.35)&&compareWinOrSpeedBanGain(liveSim,trialSim,compareOptions).showAlert
if(canDropBanChange){currentSpecs=trialSpecs
currentSim=trialSim
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){comparison=compareWinOrSpeedBanGain(liveSim,currentSim,compareOptions)
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
if(!comparison.showAlert&&hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=rawBattles.length>0&&(comparison.showAlert||hasUnbanDamaging)
return{...comparison,reason:comparison.showAlert?comparison.reason:hasUnbanDamaging?"unban_damaging":comparison.reason,showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,items:showAlert?items:[],diffItems:diff.items
}
}
evaluateBanOptimizationAlert.co=evaluateBanOptimizationAlertCo
function evaluateSideModeBanOptimizationAlert(gameData,recommendReq,recResult,liveBansByUid={},moveNamesZh={},options={}){const reqMode=String(recommendReq?.mode||"")
const buildSilentResult=(reason,metricKind="none",metricLabel="")=>({showAlert:false,hasDiff:false,reason,metricKind,metricLabel,liveText:"",optText:"",deltaText:"",liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal:null,optVal:null,deltaVal:0,items:[],diffItems:[]
})
if(reqMode==="recommend_world_boss"){return buildSilentResult("exempt_world_boss","none","")
}
if(!recommendReq||!recResult){return buildSilentResult("empty")
}
const runs=Math.max(20,Math.trunc(Number(options.runs)||60))
const seed=Math.trunc(Number(options.seed??recommendReq.seed??42))
if(reqMode==="recommend_raid"){const topRec=recResult.recommendations?.[0]
const fullTeam=Array.isArray(topRec?.team)?topRec.team:[]
const ownTeam=fullTeam.filter(m=>m&&!m.is_lent&&!String(m.source_uid||m.uid||"").startsWith("f:"))
const recLentAllies=Array.isArray(topRec?.lent_team)?topRec.lent_team:fullTeam.filter(m=>m&&(m.is_lent||String(m.source_uid||m.uid||"").startsWith("f:")))
const effectiveFixedAllies=recLentAllies.length?recLentAllies:Array.isArray(recommendReq.fixed_allies)?recommendReq.fixed_allies:[]
if(!ownTeam.length||!(Number(topRec?.win_rate)>0))return buildSilentResult("no_win","win_rate","胜率")
const raidBattles=recommendReq.battle?[recommendReq.battle]:null
const diff=diffTeamStatusBans(gameData,ownTeam,liveBansByUid,moveNamesZh,raidBattles)
if(!diff.items.length)return buildSilentResult("already_optimal","win_rate","胜率")
const reuseTopSim=Boolean(topRec?.sim&&Number(topRec.sim.runs)>0&&options.runs==null)
const effectiveRuns=reuseTopSim?Math.trunc(Number(topRec.sim.runs)):Math.max(40,runs)
const effectiveSeed=reuseTopSim?Math.trunc(Number(topRec.sim.seed??seed)):seed
const baseSimReq={battle:recommendReq.battle,bot_dex_max:recommendReq.bot_dex_max,...(effectiveFixedAllies.length?{fixed_allies:effectiveFixedAllies}:{}),...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed:effectiveSeed,capture_replay:false
}
const liveSim=simulateRaidFromRequest(gameData,{...baseSimReq,mine:diff.liveTeamSpecs})
const optSim=reuseTopSim?topRec.sim:simulateRaidFromRequest(gameData,{...baseSimReq,mine:diff.optTeamSpecs})
const speedFarm=options.speedFarm!=null?Boolean(options.speedFarm):Boolean(recommendReq.speed_farm)
const compareOptions={minGain:options.minGain,speedFarm,teamSize:6,multiNonGauntlet:false
}
let comparison=compareWinOrSpeedBanGain(liveSim,optSim,compareOptions)
let items=[]
if(comparison.showAlert){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){const optWinRate=Number(optSim.win_rate||0)
const optStallRate=Number(optSim.stall_rate||0)
const optRounds=Number(optSim.avg_rounds||0)
let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
let currentSim=optSim
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateRaidFromRequest(gameData,{...baseSimReq,mine:trialSpecs})
const canDropBanChange=!compareWinOrSpeedBanGain(trialSim,optSim,compareOptions).showAlert&&Number(trialSim.win_rate||0)>=optWinRate - 0.005 - 1e-9&&Number(trialSim.stall_rate||0)<=optStallRate + 1e-9&&(!compareOptions.speedFarm||optWinRate<SPEED_FARM_MIN_WIN_RATE - 1e-9||Number(trialSim.avg_rounds||0)<=optRounds + 0.35)&&compareWinOrSpeedBanGain(liveSim,trialSim,compareOptions).showAlert
if(canDropBanChange){currentSpecs=trialSpecs
currentSim=trialSim
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){comparison=compareWinOrSpeedBanGain(liveSim,currentSim,compareOptions)
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
if(!comparison.showAlert&&hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=comparison.showAlert||hasUnbanDamaging
return{...comparison,showAlert,hasUnbanDamaging,reason:comparison.showAlert?comparison.reason:hasUnbanDamaging?"unban_damaging":comparison.reason,hasDiff:diff.items.length>0,items:showAlert?items:[],diffItems:diff.items
}
}
if(reqMode==="recommend_candy"){const team=Array.isArray(recResult.team)?recResult.team:[]
if(!team.length)return buildSilentResult("empty","avg_floor","期望层数")
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh)
if(!diff.items.length)return buildSilentResult("already_optimal","avg_floor","期望层数")
const reuseRecSim=Boolean(recResult?.sim&&Number(recResult.sim.runs)>0&&options.runs==null)
const effectiveRuns=reuseRecSim?Math.trunc(Number(recResult.sim.runs)):runs
const effectiveSeed=reuseRecSim?Math.trunc(Number(recResult.sim.seed??seed)):seed
const baseSimReq={type:recommendReq.type,max_dex:recommendReq.max_dex,start_floor:recommendReq.start_floor||1,max_floor:recommendReq.max_floor,is_night:Boolean(recommendReq.is_night),...(recommendReq.day_key?{day_key:recommendReq.day_key}:{}),...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed:effectiveSeed
}
const liveSim=simulateCandyFromRequest(gameData,{...baseSimReq,team:diff.liveTeamSpecs})
const optSim=reuseRecSim?recResult.sim:simulateCandyFromRequest(gameData,{...baseSimReq,team:diff.optTeamSpecs})
const liveVal=Number(liveSim.avg_floor||0)
let optVal=Number(optSim.avg_floor||0)
const originalOptVal=optVal
let deltaVal=optVal - liveVal
const minGain=options.minGain!=null?Number(options.minGain):Math.max(0.8,liveVal*0.015)
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
const gainOk=deltaVal>=minGain
let items=[]
if(gainOk){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateCandyFromRequest(gameData,{...baseSimReq,team:trialSpecs})
const trialVal=Number(trialSim.avg_floor||0)
if(trialVal>=originalOptVal - 0.3 - 1e-9&&trialVal - liveVal>=minGain){currentSpecs=trialSpecs
optVal=trialVal
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){deltaVal=optVal - liveVal
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}else if(hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=gainOk||hasUnbanDamaging
return{showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,reason:gainOk?"gain":hasUnbanDamaging?"unban_damaging":"no_substantial_gain",metricKind:"avg_floor",metricLabel:"期望层数",liveText:`${liveVal.toFixed(1)} 层`,optText:`${optVal.toFixed(1)} 层`,deltaText:`${deltaVal>=0?"+":""}${deltaVal.toFixed(1)} 层`,liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal,optVal,deltaVal,items:showAlert?items:[],diffItems:diff.items
}
}
if(reqMode==="recommend_underground"){const team=Array.isArray(recResult.team)?recResult.team:[]
if(!team.length)return buildSilentResult("empty","avg_floor","期望层数")
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh)
if(!diff.items.length)return buildSilentResult("already_optimal","avg_floor","期望层数")
const reuseRecSim=Boolean(recResult?.sim&&Number(recResult.sim.runs)>0&&options.runs==null)
const effectiveRuns=reuseRecSim?Math.trunc(Number(recResult.sim.runs)):runs
const effectiveSeed=reuseRecSim?Math.trunc(Number(recResult.sim.seed??seed)):seed
const baseSimReq={theme_types:recommendReq.theme_types,start_floor:recommendReq.start_floor,max_floor:recommendReq.max_floor,max_dex:recommendReq.max_dex,is_night:Boolean(recommendReq.is_night),arceus_unlocked:Boolean(recommendReq.arceus_unlocked),...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed:effectiveSeed
}
const liveSim=simulateUndergroundFromRequest(gameData,{...baseSimReq,team:diff.liveTeamSpecs})
const optSim=reuseRecSim?recResult.sim:simulateUndergroundFromRequest(gameData,{...baseSimReq,team:diff.optTeamSpecs})
const liveVal=Number(liveSim.avg_floor||0)
let optVal=Number(optSim.avg_floor||0)
const originalOptVal=optVal
let deltaVal=optVal - liveVal
const minGain=options.minGain!=null?Number(options.minGain):Math.max(1.5,liveVal*0.012)
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
const gainOk=deltaVal>=minGain
let items=[]
if(gainOk){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateUndergroundFromRequest(gameData,{...baseSimReq,team:trialSpecs})
const trialVal=Number(trialSim.avg_floor||0)
if(trialVal>=originalOptVal - 0.3 - 1e-9&&trialVal - liveVal>=minGain){currentSpecs=trialSpecs
optVal=trialVal
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){deltaVal=optVal - liveVal
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}else if(hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=gainOk||hasUnbanDamaging
return{showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,reason:gainOk?"gain":hasUnbanDamaging?"unban_damaging":"no_substantial_gain",metricKind:"avg_floor",metricLabel:"期望层数",liveText:`${liveVal.toFixed(1)} 层`,optText:`${optVal.toFixed(1)} 层`,deltaText:`${deltaVal>=0?"+":""}${deltaVal.toFixed(1)} 层`,liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal,optVal,deltaVal,items:showAlert?items:[],diffItems:diff.items
}
}
if(reqMode==="recommend_tower"){const team=Array.isArray(recResult.team)?recResult.team:[]
const pool=Array.isArray(recommendReq.candidate_pool)?recommendReq.candidate_pool:[]
if(!team.length||!pool.length)return buildSilentResult("empty","avg_floor","期望层数")
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh)
const autoSwitch=recommendReq.auto_switch!==false
const recByUid=new Map(team.map(teamMon=>[String(teamMon.source_uid||String(teamMon.uid||"").replace(/:unequip$/,"")),teamMon]))
const liveBox=[]
const optBox=[]
for(const candidate of pool){const uid=String(candidate.source_uid||String(candidate.uid||"").replace(/:unequip$/,""))
const fallbackBans=Array.isArray(liveBansByUid[uid])?liveBansByUid[uid]:Array.isArray(candidate.ban)?candidate.ban:[]
const teamMon=recByUid.get(uid)
if(teamMon){const updatedCandidate={...candidate,id:teamMon.id,level:teamMon.level??candidate.level,rank:teamMon.rank??candidate.rank,...(Array.isArray(candidate.forms)?{forms:candidate.forms}:{})
}
liveBox.push({...updatedCandidate,ban:diff.liveByUid?.[uid]??fallbackBans})
optBox.push({...updatedCandidate,ban:diff.optByUid?.[uid]??(Array.isArray(teamMon.ban)?teamMon.ban:[])})
}else{const unchangedCandidate={...candidate,ban:fallbackBans}
liveBox.push(unchangedCandidate)
optBox.push(unchangedCandidate)
}
}
const effectiveRuns=options.runs!=null?Math.min(runs,60):Math.min(Number(recResult?.sim?.runs||recommendReq.final_runs||40),80)
const baseSimReq={max_dex:recommendReq.max_dex,max_floor:recommendReq.max_floor,auto_switch:autoSwitch,is_night:!!recommendReq.is_night,...(recommendReq.week_key?{week_key:recommendReq.week_key}:{}),...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed
}
const liveSim=!diff.items.length&&autoSwitch&&recResult?.sim?.mode==="simulate_tower"?recResult.sim:simulateTowerFromRequest(gameData,{...baseSimReq,box:liveBox})
let autoSwitchAlert=null
if(!autoSwitch){const onSim=simulateTowerFromRequest(gameData,{...baseSimReq,box:liveBox,auto_switch:true})
const liveAvgFloor= +liveSim.avg_floor||0
const onAvgFloor= +onSim.avg_floor||0
if(onAvgFloor>liveAvgFloor + 0.3)autoSwitchAlert={liveAvg:liveAvgFloor,onAvg:onAvgFloor,deltaAvg:onAvgFloor - liveAvgFloor}
}
let pausedRunInfo=null
const pausedRun=recommendReq.paused_run
if(pausedRun?.box?.length){const pausedSim=simulateTowerFromRequest(gameData,{...baseSimReq,start_floor:pausedRun.startFloor,preserve_first_n:pausedRun.preserveFirstN,box:pausedRun.box
})
pausedRunInfo={startFloor:pausedRun.startFloor,aliveCount:pausedRun.aliveCount,totalCount:pausedRun.totalCount,avgFloor: +pausedSim.avg_floor||0,p10Floor:pausedSim.p10_floor??0,p90Floor:pausedSim.p90_floor??0,avgBp: +pausedSim.avg_bp||0
}
}
if(!diff.items.length)return{...buildSilentResult("already_optimal","avg_floor","期望层数"),liveSim,autoSwitchAlert,pausedRunInfo}
const optSim=simulateTowerFromRequest(gameData,{...baseSimReq,box:optBox})
const liveVal=Number(liveSim.avg_floor||0)
let optVal=Number(optSim.avg_floor||0)
const originalOptVal=optVal
let deltaVal=optVal - liveVal
const minGain=options.minGain!=null?Number(options.minGain):Math.max(1.0,liveVal*0.012)
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
const gainOk=deltaVal>=minGain
let items=[]
if(gainOk){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){let currentBox=optBox.map(entry=>({...entry,ban:[...(entry.ban||[])]}))
for(let i=0;i<currentBox.length;i++){const physicalUid=String(currentBox[i].source_uid||String(currentBox[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialBox=currentBox.slice()
trialBox[i]={...currentBox[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateTowerFromRequest(gameData,{...baseSimReq,box:trialBox})
const trialVal=Number(trialSim.avg_floor||0)
if(trialVal>=originalOptVal - 0.3 - 1e-9&&trialVal - liveVal>=minGain){currentBox=trialBox
optVal=trialVal
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){deltaVal=optVal - liveVal
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}else if(hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=gainOk||hasUnbanDamaging
return{showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,reason:gainOk?"gain":hasUnbanDamaging?"unban_damaging":"no_substantial_gain",metricKind:"avg_floor",metricLabel:"期望层数",liveText:`${liveVal.toFixed(1)} 层`,optText:`${optVal.toFixed(1)} 层`,deltaText:`${deltaVal>=0?"+":""}${deltaVal.toFixed(1)} 层`,liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal,optVal,deltaVal,items:showAlert?items:[],diffItems:diff.items,liveSim,autoSwitchAlert,pausedRunInfo
}
}
if(reqMode==="recommend_bloc"){const team=Array.isArray(recResult.team)?recResult.team:[]
if(!team.length)return buildSilentResult("empty","avg_total_damage","期望伤害")
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh,null,{isBloc:true})
const reuseRecSim=Boolean(recResult?.sim&&Number(recResult.sim.runs)>0&&options.runs==null)
const effectiveRuns=reuseRecSim?Math.trunc(Number(recResult.sim.runs)):runs
const effectiveSeed=reuseRecSim?Math.trunc(Number(recResult.sim.seed??seed)):seed
const baseSimReq={boss_id:recommendReq.boss_id,taste:recommendReq.taste,...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed:effectiveSeed
}
const blocNukeItems=[]
const damagingBanKeysByIndex=team.map(teamMon=>{const species=gameData.getSpecies(teamMon.id)
const damagingKeys=new Set()
if(species&&Array.isArray(species.learnDamaging)){for(const learnEntry of species.learnDamaging){const move=gameData.moves[learnEntry.moveIdx]
if(move?.key)damagingKeys.add(move.key)
}
}
const recommendedDamaging=(Array.isArray(teamMon.ban)?teamMon.ban:[]).filter(moveKey=>damagingKeys.has(moveKey))
if(recommendedDamaging.length){const physicalUid=String(teamMon.source_uid||String(teamMon.uid||"").replace(/:unequip$/,""))
const liveBanSet=new Set(Array.isArray(liveBansByUid[physicalUid])?liveBansByUid[physicalUid]:[])
blocNukeItems.push({uid:physicalUid,id:teamMon.id,nameZh:species?.nameZh||species?.name_zh||species?.name||`#${teamMon.id}`,moves:recommendedDamaging.sort().map(moveKey=>({key:moveKey,nameZh:moveNamesZh[moveKey]||moveKey,active:liveBanSet.has(moveKey)}))
})
}
return new Set(recommendedDamaging)
})
const optSim=blocNukeItems.length||diff.items.length?(reuseRecSim?recResult.sim:simulateBlocFromRequest(gameData,{...baseSimReq,team:diff.optTeamSpecs})):null
let blocNukeAlert=null
if(blocNukeItems.length){const noNukeTeamSpecs=diff.optTeamSpecs.map((spec,idx)=>({...spec,ban:(spec.ban||[]).filter(moveKey=>!damagingBanKeysByIndex[idx].has(moveKey))
}))
const noNukeSim=simulateBlocFromRequest(gameData,{...baseSimReq,team:noNukeTeamSpecs})
const noNukeDamage=Number(noNukeSim.avg_total_damage||0)
const optDamage=Number(optSim.avg_total_damage||0)
blocNukeAlert={title:"首领专属增伤禁招（打其他玩法记得解禁）",items:blocNukeItems,noNukeDmg:noNukeDamage,optDmg:optDamage,deltaDmg:optDamage - noNukeDamage,noNukeStep:formatBlocProgress(noNukeSim,gameData),optStep:formatBlocProgress(optSim,gameData)
}
}
const nonNukeDiffs=diff.items.filter(item=>item.toBan?.length||item.toUnban?.length||item.toUnbanDamaging?.length)
if(!nonNukeDiffs.length){return{...buildSilentResult("already_optimal","avg_total_damage","期望伤害"),hasDiff:diff.items.length>0,diffItems:diff.items,blocNukeAlert
}
}
const liveStatusSpecs=diff.liveTeamSpecs.map((spec,idx)=>({...spec,ban:Array.from(new Set([...(spec.ban||[]).filter(moveKey=>!damagingBanKeysByIndex[idx].has(moveKey)),...damagingBanKeysByIndex[idx]]))
}))
const liveSim=simulateBlocFromRequest(gameData,{...baseSimReq,team:liveStatusSpecs})
const liveVal=Number(liveSim.avg_total_damage||0)
let optVal=Number(optSim.avg_total_damage||0)
const originalOptVal=optVal
let deltaVal=optVal - liveVal
const minGain=options.minGain!=null?Number(options.minGain):Math.max(5000,liveVal*0.015)
const hasUnbanDamaging=nonNukeDiffs.some(item=>item.toUnbanDamaging?.length>0)
const gainOk=deltaVal>=minGain
let items=[]
if(gainOk){const statusDiffUids=new Set(nonNukeDiffs.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){const tolerance=Math.max(1500,originalOptVal*0.003)
let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateBlocFromRequest(gameData,{...baseSimReq,team:trialSpecs})
const trialVal=Number(trialSim.avg_total_damage||0)
if(trialVal>=originalOptVal - tolerance&&trialVal - liveVal>=minGain){currentSpecs=trialSpecs
optVal=trialVal
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){deltaVal=optVal - liveVal
}
}
items=applyPrunedStatusItems(nonNukeDiffs,prunedStatusUids,true)
}else if(hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(nonNukeDiffs)
}
const showAlert=gainOk||hasUnbanDamaging
return{showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,reason:gainOk?"gain":hasUnbanDamaging?"unban_damaging":"no_substantial_gain",metricKind:"avg_total_damage",metricLabel:"期望伤害",liveText:formatDamageZh(liveVal),optText:formatDamageZh(optVal),deltaText:`${deltaVal>=0?"+":""}${formatDamageZh(deltaVal)}`,liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal,optVal,deltaVal,items:showAlert?items:[],diffItems:diff.items,blocNukeAlert
}
}
return buildSilentResult("unsupported_mode")
}
const UG_START_FLOOR_UNLOCKS=[25,50,75,100,150]
const UG_GEM_SHARD_PRICES=[100,170,340,1000,5000]
const UG_RARE_CANDY_SHARD_VALUE=10
const UG_UNCOLLECTED_PLATE_SHARD_VALUE=1000
const UG_UNCOLLECTED_EVO_SHARD_VALUE=340
const UG_PLATE_TYPES=["fire","water","grass","electric","ice","fighting","poison","ground","flying","psychic","bug","rock","ghost","dragon","dark","steel","fairy"]
const UG_SINNOH_EVO_TARGETS=[["oval-stone",[113]],["protector",[464]],["electirizer",[466]],["magmarizer",[467]],["reaper-cloth",[477]],["razor-claw",[461]],["razor-fang",[472]]
]
const UG_CROSS_EVO_TARGETS=[["kings-rock",[186,199],"johto"],["metal-coat",[208,212],"johto"],["dragon-scale",[230],"johto"],["prism-scale",[350],"hoenn"],["deep-sea-tooth",[367],"hoenn"],["deep-sea-scale",[368],"hoenn"]
]
const UG_FRIEND_LOOT_BONUSES=[0.03,0.06,0.1,0.15]
const UG_PER_BOUGHT_RUNS=[1,1,0]
const UG_BASE_PER_DAY=8
const UG_BASE_SLOTS=1
function readUndergroundQuotaState(saveState,nowMs=Date.now()){const ug=saveState?.under&&typeof saveState.under==="object"?saveState.under:{}
const todayKey=parisDateKey(nowMs)
const extra=Math.max(0,Math.min(3,Math.trunc(Number(ug.extra)||0)))
const slotsMax=UG_BASE_SLOTS + extra
let perDay=UG_BASE_PER_DAY
for(let i=0;i<extra;i++)perDay +=UG_PER_BOUGHT_RUNS[i]||0
const isSameDay=!ug.day||ug.day===todayKey
const sentToday=isSameDay?Math.max(0,Math.trunc(Number(ug.sent)||0)):0
const remainingRuns=Math.max(0,perDay - sentToday)
return{todayKey,extra,slotsMax,perDay,sentToday,remainingRuns}
}
function isRegionClearedBySave(saveState,regionKey,catalog=null){const norm=normRegionKey(regionKey)
const badges=new Set(Array.isArray(saveState?.adv?.badges)?saveState.adv.badges:[])
const entry=REGION_DEX_CAPS.find(([k])=>k===norm)
if(entry&&badges.has(entry[1]))return true
const leagueLast=Number(catalog?.regions?.[norm]?.league_last_chapter?? -1)
if(leagueLast>=0&&Number(saveState?.adv?.unlocked?? -1)>leagueLast)return true
return false
}
const UG_FRIEND_DAILY_BORROW_MAX=3
function extractLentFriendId(uid,mon=null){const explicit=String(mon?.from||mon?.lent?.from||"").trim()
if(explicit)return explicit
const uidStr=String(uid||"")
if(uidStr.startsWith("f:")){const parts=uidStr.slice(2).split(":")
return String(parts[0]||"").trim()
}
return""
}
function getUgLootBonusFromFriend(mon){if(!mon)return 0
const direct=Number(mon.lootBonus??mon.loot_bonus??mon.fb)
if(Number.isFinite(direct)&&direct>0)return Math.min(0.25,direct)
return 0
}
function checkUgTeamApartOrDup(team,cand,gameData){const candPhys=String(cand.source_uid||cand.uid||"").replace(/:unequip$/,"")
const candSp=gameData.getSpecies(cand.id)
const candKey=candSp?.isMega?"mega":candSp?.singleGroup>0?candSp.singleGroup:`${cand.shiny?"s":"n"}:${cand.id}`
for(const m of team){const phys=String(m.source_uid||m.uid||"").replace(/:unequip$/,"")
if(phys===candPhys)return false
const sp=gameData.getSpecies(m.id)
const key=sp?.isMega?"mega":sp?.singleGroup>0?sp.singleGroup:`${m.shiny?"s":"n"}:${m.id}`
if(key===candKey)return false
if((cand.id===643&&m.id===64602)||(cand.id===64602&&m.id===643)||(cand.id===644&&m.id===64601)||(cand.id===64601&&m.id===644)){return false
}
}
return true
}
function maxTeamLootBonus(team){let best=0
for(const m of team||[]){if(!m?.is_lent&&!m?.lent&&!String(m?.uid||"").startsWith("f:"))continue
const fb=getUgLootBonusFromFriend(m)
if(fb>best)best=fb
}
return best
}
function ugTeamIsLegal(team,gameData){if(!Array.isArray(team)||team.length!==3)return false
const checked=[]
let lentCnt=0
for(const m of team){if(!m||!Number.isInteger(m.id)||m.id<=0)return false
if(m.is_lent||m.lent||String(m.uid||"").startsWith("f:"))lentCnt++
if(lentCnt>1)return false
if(!checkUgTeamApartOrDup(checked,m,gameData))return false
checked.push(m)
}
return true
}
function getUnlockedUndergroundStartFloors(saveState){const bestFloor=Math.max(0,Math.trunc(Number(saveState?.under?.best)||0))
return[1,...UG_START_FLOOR_UNLOCKS.filter(floor=>bestFloor>=floor)]
}
function isKalosUnlocked(saveState,catalog=null){if(!saveState||typeof saveState!=="object")return false
const kalosFirstChapter=Number(catalog?.regions?.kalos?.first_chapter)||84
const badges=Array.isArray(saveState?.adv?.badges)?saveState.adv.badges:[]
return badges.includes("Maître Kalos")||badges.includes("Maître Unys")||Number(saveState?.adv?.unlocked||0)>=kalosFirstChapter||Number(saveState?.adv?.chapter||0)>=kalosFirstChapter
}
function detectUndergroundCollectionNeeds(saveState,catalog=null,arceusUnlocked=false){if(!saveState||typeof saveState!=="object"){return{hasUncollectedPlates:Boolean(arceusUnlocked),uncollectedEvoSinnohRatio:0,uncollectedEvoCrossRatio:0
}
}
const mons=Array.isArray(saveState.mons)?saveState.mons:[]
const ownedIds=new Set(mons.map(mon=>Math.trunc(Number(mon?.id)||0)).filter(speciesId=>speciesId>0))
const dex=saveState.dex&&typeof saveState.dex==="object"?saveState.dex:{}
const items=saveState.items&&typeof saveState.items==="object"?saveState.items:{}
let hasUncollectedPlates=false
if(arceusUnlocked){const underPlates=saveState.under?.plates&&typeof saveState.under.plates==="object"?saveState.under.plates:{}
const inFlightPlates=new Set()
for(const slot of Array.isArray(saveState.under?.slots)?saveState.under.slots:[]){for(const floorLoot of Array.isArray(slot?.res?.loot)?slot.res.loot:[]){for(const drop of Array.isArray(floorLoot)?floorLoot:[]){if(drop?.k==="plate"&&drop.type)inFlightPlates.add(String(drop.type))
}
}
}
for(let plateIndex=0;plateIndex<UG_PLATE_TYPES.length;plateIndex++){const plateType=UG_PLATE_TYPES[plateIndex]
const formId=49301 + plateIndex
const collected=Boolean(underPlates[plateType])||Boolean(dex[formId]?.caught)||ownedIds.has(formId)||inFlightPlates.has(plateType)
if(!collected){hasUncollectedPlates=true
break
}
}
}
let missingSinnohCount=0
for(const[itemId,targets]of UG_SINNOH_EVO_TARGETS){const hasItem=Number(items[itemId]||0)>0
const allCaught=targets.every(targetId=>Boolean(dex[targetId]?.caught)||ownedIds.has(targetId))
if(!hasItem&&!allCaught)missingSinnohCount++
}
const uncollectedEvoSinnohRatio=UG_SINNOH_EVO_TARGETS.length?missingSinnohCount / UG_SINNOH_EVO_TARGETS.length:0
const maxDex=computePlayerMaxDex(saveState,catalog)
let availableCrossCount=0
let missingCrossCount=0
for(const[itemId,targets,regionKey]of UG_CROSS_EVO_TARGETS){if(regionKey==="johto"&&maxDex<251&&Number(saveState?.adv?.unlocked||0)<(Number(catalog?.regions?.johto?.first_chapter)||15)){continue
}
if(regionKey==="hoenn"&&maxDex<386&&Number(saveState?.adv?.unlocked||0)<(Number(catalog?.regions?.hoenn?.first_chapter)||30)){continue
}
availableCrossCount++
const hasItem=Number(items[itemId]||0)>0
const allCaught=targets.every(targetId=>Boolean(dex[targetId]?.caught)||ownedIds.has(targetId))
if(!hasItem&&!allCaught)missingCrossCount++
}
const uncollectedEvoCrossRatio=availableCrossCount>0?missingCrossCount / availableCrossCount:0
return{hasUncollectedPlates,uncollectedEvoSinnohRatio,uncollectedEvoCrossRatio
}
}
function computeUndergroundTripValue(expectedLoot,saveState=null,options={}){const loot=expectedLoot&&typeof expectedLoot==="object"?expectedLoot:{}
const kalosUnlocked=options.kalosUnlocked!=null?Boolean(options.kalosUnlocked):isKalosUnlocked(saveState,options.catalog)
const arceusUnlocked=options.arceusUnlocked!=null?Boolean(options.arceusUnlocked):saveState?isArceusUnlocked(saveState):false
let hasUncollectedPlates=options.hasUncollectedPlates
let evoSinnohRatio=options.uncollectedEvoSinnohRatio
let evoCrossRatio=options.uncollectedEvoCrossRatio
if(hasUncollectedPlates==null||evoSinnohRatio==null||evoCrossRatio==null){const collectionNeeds=detectUndergroundCollectionNeeds(saveState,options.catalog,arceusUnlocked)
if(hasUncollectedPlates==null)hasUncollectedPlates=collectionNeeds.hasUncollectedPlates
if(evoSinnohRatio==null)evoSinnohRatio=collectionNeeds.uncollectedEvoSinnohRatio
if(evoCrossRatio==null)evoCrossRatio=collectionNeeds.uncollectedEvoCrossRatio
}
const shardsValue=Number(loot.shards)||0
const lowTierGeodesValue=UG_GEM_SHARD_PRICES[0]*(Number(loot.geode_common)||0) + UG_GEM_SHARD_PRICES[1]*(Number(loot.geode_uncommon)||0) + UG_GEM_SHARD_PRICES[2]*(Number(loot.geode_rare)||0) + UG_GEM_SHARD_PRICES[3]*(Number(loot.geode_legend)||0)
const megaGeodeValue=kalosUnlocked?UG_GEM_SHARD_PRICES[4]*(Number(loot.geode_mega)||0):0
const rareCandyValue=UG_RARE_CANDY_SHARD_VALUE*(Number(loot.rare_candy)||0)
const plateValue=hasUncollectedPlates?UG_UNCOLLECTED_PLATE_SHARD_VALUE*(Number(loot.plate)||0):0
const evoValue=UG_UNCOLLECTED_EVO_SHARD_VALUE*Math.max(0,Math.min(1,Number(evoSinnohRatio)||0))*(Number(loot.evo_sinnoh)||0) + UG_UNCOLLECTED_EVO_SHARD_VALUE*Math.max(0,Math.min(1,Number(evoCrossRatio)||0))*(Number(loot.evo_cross)||0)
const lootBonus=Math.max(0,Number(options.lootBonus)||0)
const bonusMult=1 + lootBonus
return(shardsValue + rareCandyValue + evoValue)*bonusMult + lowTierGeodesValue + megaGeodeValue + plateValue
}
function formatUndergroundDurationZh(durationMin){const totalMinutes=Math.max(1,Math.round(Number(durationMin)||0))
if(totalMinutes<60)return`约 ${totalMinutes} 分钟`
const hours=Math.floor(totalMinutes / 60)
const minutes=totalMinutes%60
return`约 ${hours} 小时 ${minutes} 分钟`
}
function formatUndergroundStartAdviceZh(startFloor,durationMin){const floor=Math.max(1,Math.trunc(Number(startFloor)||1))
return`建议从 ${floor} 层出发 · 预计耗时${formatUndergroundDurationZh(durationMin)}`
}
function selectOptimalUndergroundStartFloor(floorEvals,options={}){const list=Array.isArray(floorEvals)
?floorEvals
.map(entry=>({...entry,startFloor:Math.max(1,Math.trunc(Number(entry?.startFloor??entry?.start_floor)||1)),value:Math.max(0,Number(entry?.value)||0),durationMin:Math.max(0,Number(entry?.durationMin??entry?.avg_duration_min)||0),avgFloor:Number(entry?.avgFloor??entry?.avg_floor)||0
}))
.sort((a,b)=>a.startFloor - b.startFloor)
:[]
if(!list.length)return null
const objective=options.objective==="depth"?"depth":"value"
const minRatio=options.minValueRatio!=null?Number(options.minValueRatio):0.95
const nearMin=options.nearDurationMin!=null?Number(options.nearDurationMin):0.5
let maxAvgFloor=0
for(const item of list){if(item.avgFloor>maxAvgFloor)maxAvgFloor=item.avgFloor
}
const workingList=objective==="depth"&&maxAvgFloor>0?list.filter(entry=>entry.avgFloor>=maxAvgFloor - 0.5 - 1e-9):list
let maxValue=0
for(const item of workingList){if(item.value>maxValue)maxValue=item.value
}
if(!(maxValue>0)){const fallback=workingList[0]||list[0]
return{recommendedFloor:fallback.startFloor,durationMin:fallback.durationMin,durationText:formatUndergroundDurationZh(fallback.durationMin),summaryText:formatUndergroundStartAdviceZh(fallback.startFloor,fallback.durationMin),value:fallback.value,maxValue:0,thresholdValue:0,qualifiedFloors:[fallback.startFloor],evaluations:list
}
}
const thresholdValue=maxValue*minRatio - 1e-9
const qualified=workingList.filter(entry=>entry.value>=thresholdValue)
let best=qualified[0]
for(let i=1;i<qualified.length;i++){const candidate=qualified[i]
const bestRounded=Math.max(1,Math.round(best.durationMin))
const candidateRounded=Math.max(1,Math.round(candidate.durationMin))
const isNearDuration=bestRounded===candidateRounded||Math.abs(candidate.durationMin - best.durationMin)<=nearMin
if(isNearDuration){if(candidate.startFloor>best.startFloor)best=candidate
}else if(candidate.durationMin<best.durationMin){best=candidate
}
}
return{recommendedFloor:best.startFloor,durationMin:best.durationMin,durationText:formatUndergroundDurationZh(best.durationMin),summaryText:formatUndergroundStartAdviceZh(best.startFloor,best.durationMin),value:best.value,maxValue,thresholdValue:maxValue*minRatio,qualifiedFloors:qualified.map(entry=>entry.startFloor),evaluations:list
}
}
function buildUndergroundStartEvalRequest(catalog,saveState,options={}){if(!saveState||typeof saveState!=="object")return null
const bay=Math.max(0,Math.trunc(Number(options.bay)||0))
const rawMonsInput=Array.isArray(options.rawMons)&&options.rawMons.length===3?options.rawMons:null
const rawUids=rawMonsInput?rawMonsInput.map(m=>String(m?.uid||"")):Array.isArray(options.teamUids)?options.teamUids:saveState?.eventTeams?.[`under:${bay}`]
if(!Array.isArray(rawUids))return null
const cleanUids=[]
const seenUids=new Set()
for(const rawUid of rawUids){const normalizedUid=rawUid!=null?String(rawUid).trim():""
if(!normalizedUid||seenUids.has(normalizedUid))continue
seenUids.add(normalizedUid)
cleanUids.push(normalizedUid)
}
if(cleanUids.length!==3)return null
const mons=Array.isArray(saveState.mons)?saveState.mons:[]
const monByUid=new Map()
for(const mon of mons){if(mon&&mon.uid!=null&&Number.isInteger(mon.id)&&mon.id>0){monByUid.set(String(mon.uid),mon)
}
}
const friendMonsByUid=options.friendMonsByUid instanceof Map?options.friendMonsByUid:options.friendMonsByUid&&typeof options.friendMonsByUid==="object"?options.friendMonsByUid:null
const rawMonByUid=rawMonsInput?new Map(rawMonsInput.map(m=>[String(m?.uid||""),m])):null
const gameData=options?.gd||null
const shinyBonuses=computeRegionShinyBonuses(saveState,gameData)
const fixedNonOwnedShinyBonus=Number(gameData?.cfg?.shinyStatBonus)||0.1
const regionXpMult=resolveRegionXpMult(saveState,saveState?.link?.side==="from"?saveState.link.from:null,catalog)
const allyLevelCap=computeUndergroundAllyLevelCap(saveState,catalog)
const team=[]
let lootBonus=Number(options.lootBonus)>0?Number(options.lootBonus):0
for(const uid of cleanUids){const isFriendUid=uid.startsWith("f:")
const rawEntry=rawMonByUid?.get(uid)||null
const mon=rawEntry||monByUid.get(uid)||(friendMonsByUid?(friendMonsByUid instanceof Map?friendMonsByUid.get(uid):friendMonsByUid[uid]):null)||saveState?.fl?.copies?.[uid]||null
if(!mon||!Number.isInteger(mon.id)||mon.id<=0)return null
const isLent=Boolean(mon.lent||mon.is_lent||isFriendUid)
const baseId=baseSpeciesId(mon.id,gameData)
const monRegion=speciesRegion(baseId)
const shinyBonus=isLent?fixedNonOwnedShinyBonus:(shinyBonuses[monRegion]??0)
if(isLent){const fb=getUgLootBonusFromFriend(mon)
if(fb>lootBonus)lootBonus=fb
}
const taste=
mon.taste&&typeof mon.taste==="object"&&mon.taste.h
?{h:String(mon.taste.h),up:mon.taste.up&&typeof mon.taste.up==="object"?{...mon.taste.up}:{}
}
:undefined
const ban=Array.isArray(mon.ban)?Array.from(new Set(mon.ban.filter(moveKey=>typeof moveKey==="string"&&moveKey))).sort():[]
const curXp=isLent?0:Math.max(0,Math.floor(+mon.xp||0))
team.push({uid,source_uid:uid,id:mon.id,level:Math.max(1,Math.min(100,Math.floor(+mon.level||1))),rank:Math.max(0,Math.min(5,Math.floor(+mon.rank||0))),...(curXp>0?{xp:curXp}:{}),shiny:Boolean(mon.shiny),shiny_bonus:shinyBonus,...(isLent?{is_lent:true}:{}),taste,ban
})
}
const resolvedTheme=options.themeKey&&Array.isArray(options.themeTypes)&&options.themeTypes.length?{themeKey:String(options.themeKey),themeTypes:options.themeTypes.slice()}:resolveUndergroundTheme(catalog,saveState,bay,options.domSnap||null)
const bestFloor=Math.max(0,Math.trunc(Number(saveState?.under?.best)||0))
const candidateFloors=getUnlockedUndergroundStartFloors(saveState)
const maxDex=computePlayerMaxDex(saveState,catalog)
const isNight=Boolean(options.isNight)
const kalosUnlocked=isKalosUnlocked(saveState,catalog)
const arceusUnlocked=isArceusUnlocked(saveState)
const collectionNeeds=detectUndergroundCollectionNeeds(saveState,catalog,arceusUnlocked)
const runs=Math.max(1,Math.trunc(Number(options.runs)||200))
const seed=Math.trunc(Number(options.seed)||42)
const objective=options.objective==="depth"?"depth":"value"
const focusFloors=Array.isArray(options.focusFloors)?options.focusFloors.map(f=>Math.max(1,Math.trunc(Number(f)||1))).filter((f,idx,arr)=>arr.indexOf(f)===idx):[]
const teamSig=team
.map(mon=>{const tasteSig=mon.taste?.h
?`${mon.taste.h}:${Object.entries(mon.taste.up||{})
.sort(([keyA],[keyB])=>keyA.localeCompare(keyB))
.map(([statKey,statValue])=>`${statKey}${statValue}`)
.join("")}`
:""
const xpPart=!mon.is_lent&&mon.level<allyLevelCap&&mon.xp>0?`@${mon.xp}`:""
return`${mon.uid}:${mon.id}:${mon.level}${xpPart}:${mon.rank}:${mon.shiny?1:0}:${Number(mon.shiny_bonus||0).toFixed(4)}:${mon.is_lent?1:0}:${tasteSig}:[${mon.ban.join("+")}]`
})
.join("|")
const capPart=allyLevelCap<100?`:cap${allyLevelCap}`:""
const envSig=`dx${maxDex}:ni${isNight?1:0}:kl${kalosUnlocked?1:0}:ar${arceusUnlocked?1:0}:pl${collectionNeeds.hasUncollectedPlates?1:0}:ev${collectionNeeds.uncollectedEvoSinnohRatio.toFixed(2)},${collectionNeeds.uncollectedEvoCrossRatio.toFixed(2)}:fb${lootBonus.toFixed(2)}:ob${objective}${capPart}`
const cacheTag=options.cacheTag?`::tag=${String(options.cacheTag)}`:""
const cacheKey=`bay=${bay}${cacheTag}::theme=${resolvedTheme.themeKey}(${resolvedTheme.themeTypes.join(",")}) ::best=${bestFloor}::team=${teamSig}::${envSig}`.replace(/\s+/g,"")
return{cacheKey,bay,best:bestFloor,themeKey:resolvedTheme.themeKey,themeTypes:resolvedTheme.themeTypes,candidateFloors,...(focusFloors.length?{focusFloors}:{}),team,maxDex,isNight,kalosUnlocked,arceusUnlocked,hasUncollectedPlates:collectionNeeds.hasUncollectedPlates,uncollectedEvoSinnohRatio:collectionNeeds.uncollectedEvoSinnohRatio,uncollectedEvoCrossRatio:collectionNeeds.uncollectedEvoCrossRatio,lootBonus,regionXpMult,allyLevelCap,objective,runs,seed
}
}
function evaluateUndergroundStartFloors(gameData,evalReq){if(!evalReq||!Array.isArray(evalReq.team)||evalReq.team.length!==3){throw new Error("evaluateUndergroundStartFloors requires a 3-mon team")
}
const floors=Array.isArray(evalReq.candidateFloors)&&evalReq.candidateFloors.length?evalReq.candidateFloors:[1]
const runs=Math.max(1,Math.trunc(Number(evalReq.runs)||200))
const seed=Math.trunc(Number(evalReq.seed)||42)
const maxFloor=Math.min(1000,Number(gameData?.cfg?.ugFloors)||1000)
const maxDex=evalReq.maxDex??721
const objective=evalReq.objective==="depth"?"depth":"value"
const lootBonus=Number(evalReq.lootBonus)>0?Number(evalReq.lootBonus):maxTeamLootBonus(evalReq.team)
const{themeTids}=parseUgThemeTypes(evalReq.themeTypes)
const pools=buildUndergroundEnemyPools(gameData,themeTids,maxDex)
const ugEnemyCache=new Map()
const evalAtFloor=(startFloor,floorRuns,{runOffset=0,returnRawAcc=false,prevRawAcc=null}={})=>{const sim=simulateUndergroundFromRequest(gameData,{team:evalReq.team,theme_types:evalReq.themeTypes,start_floor:startFloor,max_floor:maxFloor,max_dex:maxDex,is_night:Boolean(evalReq.isNight),arceus_unlocked:Boolean(evalReq.arceusUnlocked),official_duration:true,skip_replay:true,track_mon_stats:false,return_raw_acc:returnRawAcc,prev_raw_acc:prevRawAcc,run_offset:runOffset,region_xp_mult:evalReq.regionXpMult,ally_level_cap:evalReq.allyLevelCap,wild_pool:pools.wildPool,guard_pool:pools.guardPool,ug_enemy_cache:ugEnemyCache,easy_below:evalReq.easyBelow,easy_runs:evalReq.easyRuns,runs:floorRuns,seed
})
const value=computeUndergroundTripValue(sim.expected_loot,null,{kalosUnlocked:Boolean(evalReq.kalosUnlocked),arceusUnlocked:Boolean(evalReq.arceusUnlocked),hasUncollectedPlates:Boolean(evalReq.hasUncollectedPlates),uncollectedEvoSinnohRatio:evalReq.uncollectedEvoSinnohRatio??0,uncollectedEvoCrossRatio:evalReq.uncollectedEvoCrossRatio??0,lootBonus
})
const entry={startFloor,runs:Number(sim.runs)||floorRuns,value,durationMin:Number(sim.avg_duration_min)||0,avgFloor:Number(sim.avg_floor)||0,p10Floor:Number(sim.p10_floor)||0,p15Floor:Number(sim.p15_floor??sim.p10_floor)||0,p20Floor:Number(sim.p20_floor??sim.p10_floor)||0,p50Floor:Number(sim.p50_floor??sim.p20_floor??sim.p10_floor)||0,p90Floor:Number(sim.p90_floor)||0,expectedLoot:sim.expected_loot
}
if(returnRawAcc&&sim._rawAcc)entry._rawAcc=sim._rawAcc
return entry
}
const focusList=Array.isArray(evalReq.focusFloors)?evalReq.focusFloors:[]
const useTwoStageScreen=runs>48&&floors.length>2&&!evalReq.fullAllFloors
let evaluations
let chosen
if(useTwoStageScreen){const screenRuns=32
const remRuns=runs - screenRuns
const coarseEvals=floors.map(f=>evalAtFloor(f,screenRuns,{returnRawAcc:true}))
const rawAccByFloor=new Map()
for(const ev of coarseEvals){if(ev._rawAcc){rawAccByFloor.set(ev.startFloor,ev._rawAcc)
delete ev._rawAcc
}
}
const coarseChoice=selectOptimalUndergroundStartFloor(coarseEvals,{objective})
const refinedFloors=new Set()
evaluations=coarseEvals.slice()
const refineFloorToTarget=floorNum=>{if(remRuns<=0||refinedFloors.has(floorNum)||!floors.includes(floorNum))return
refinedFloors.add(floorNum)
const idx=evaluations.findIndex(item=>item.startFloor===floorNum)
if(idx<0)return
const rawAcc=rawAccByFloor.get(floorNum)||null
rawAccByFloor.delete(floorNum)
evaluations[idx]=evalAtFloor(floorNum,remRuns,{runOffset:screenRuns,prevRawAcc:rawAcc})
}
if(coarseChoice?.recommendedFloor)refineFloorToTarget(coarseChoice.recommendedFloor)
for(const ff of focusList)refineFloorToTarget(ff)
chosen=selectOptimalUndergroundStartFloor(evaluations,{objective})
while(chosen&&!refinedFloors.has(chosen.recommendedFloor)&&floors.includes(chosen.recommendedFloor)&&remRuns>0){refineFloorToTarget(chosen.recommendedFloor)
chosen=selectOptimalUndergroundStartFloor(evaluations,{objective})
}
rawAccByFloor.clear()
}else{evaluations=floors.map(f=>evalAtFloor(f,runs))
chosen=selectOptimalUndergroundStartFloor(evaluations,{objective})
}
if(chosen){chosen.runs=runs
}
return chosen
}
function summarizeUndergroundExpectedLoot(expectedLoot,options={}){const loot=expectedLoot&&typeof expectedLoot==="object"?expectedLoot:{}
const kalosUnlocked=options.kalosUnlocked!=null?Boolean(options.kalosUnlocked):true
const lootBonus=Math.max(0,Number(options.lootBonus)||0)
const bonusMult=1 + lootBonus
const shards=(Number(loot.shards)||0)*bonusMult
const rareCandy=(Number(loot.rare_candy)||0)*bonusMult
const g0=Number(loot.geode_common)||0
const g1=Number(loot.geode_uncommon)||0
const g2=Number(loot.geode_rare)||0
const g3=Number(loot.geode_legend)||0
const g4=kalosUnlocked?Number(loot.geode_mega)||0:0
const totalGeodes=g0 + g1 + g2 + g3 + g4
return{shards,rareCandy,geodes:[g0,g1,g2,g3,g4],totalGeodes,legendGeodes:g3,megaGeodes:g4,highGeodes:g3 + g4,lootBonus
}
}
function formatUndergroundGeodeBreakdownZh(summary){if(!summary)return"0.0"
const totalText=Number(summary.totalGeodes||0).toFixed(1)
const parts=[]
if(Number(summary.legendGeodes||0)>=0.05)parts.push(`传说 ${Number(summary.legendGeodes).toFixed(1)}`)
if(Number(summary.megaGeodes||0)>=0.05)parts.push(`至尊 ${Number(summary.megaGeodes).toFixed(2)}`)
return parts.length?`${totalText}（${parts.join(" / ")}）`:totalText
}
function ugTeamsMatchForAdvice(expectedTeam,actualTeam,gameData=null){if(!Array.isArray(expectedTeam)||!Array.isArray(actualTeam)||expectedTeam.length!==3||actualTeam.length!==3){return false
}
const normalizeLearnedBans=mon=>{if(!mon||mon.is_lent||String(mon.source_uid||mon.uid||"").startsWith("f:"))return""
const rawBans=Array.isArray(mon.ban)?mon.ban.filter(k=>typeof k==="string"&&k):[]
if(!rawBans.length)return""
const sp=gameData&&typeof gameData.getSpecies==="function"?gameData.getSpecies(mon.id):null
if(!sp||!Array.isArray(sp.learnAll)){return Array.from(new Set(rawBans)).sort().join("+")
}
const lvCap=Math.min(100,Math.max(1,Math.floor(+mon.level||1)))
const learned=new Set()
for(const entry of sp.learnAll){if(entry.level<=lvCap&&gameData.moves?.[entry.moveIdx]?.key){learned.add(gameData.moves[entry.moveIdx].key)
}
}
return Array.from(new Set(rawBans.filter(k=>learned.has(k))))
.sort()
.join("+")
}
for(let i=0;i<3;i++){const a=expectedTeam[i]
const b=actualTeam[i]
if(!a||!b)return false
const uidA=String(a.source_uid||a.uid||"").replace(/:unequip$/,"")
const uidB=String(b.source_uid||b.uid||"").replace(/:unequip$/,"")
if(!uidA||uidA!==uidB)return false
if(Math.trunc(Number(a.id)||0)!==Math.trunc(Number(b.id)||0))return false
if(Math.trunc(Number(a.level)||1)!==Math.trunc(Number(b.level)||1))return false
const isLentA=Boolean(a.is_lent||a.lent||String(a.source_uid||a.uid||"").startsWith("f:"))
const isLentB=Boolean(b.is_lent||b.lent||String(b.source_uid||b.uid||"").startsWith("f:"))
const xpA=!isLentA&&Math.trunc(Number(a.level)||1)<100?Math.max(0,Math.trunc(Number(a.xp)||0)):0
const xpB=!isLentB&&Math.trunc(Number(b.level)||1)<100?Math.max(0,Math.trunc(Number(b.xp)||0)):0
if(xpA!==xpB)return false
if(Math.trunc(Number(a.rank)||0)!==Math.trunc(Number(b.rank)||0))return false
if(Boolean(a.shiny)!==Boolean(b.shiny))return false
if(normalizeLearnedBans(a)!==normalizeLearnedBans(b))return false
}
return true
}
function attachUndergroundAdviceToResult(gameData,recommendReq,result,options=null){if(!result||String(recommendReq?.mode||"")!=="recommend_underground")return result
const recommendedTeam=Array.isArray(result.team)?result.team:[]
if(recommendedTeam.length!==3)return result
let effectiveTeam=recommendedTeam
const hasPostSyncContext=Boolean(options&&typeof options==="object"&&(options.banAlert||options.liveBansByUid))
if(hasPostSyncContext){const liveBansByUid=options.liveBansByUid&&typeof options.liveBansByUid==="object"?options.liveBansByUid:{}
const banAlert=options.banAlert||null
const ownMons=recommendedTeam.filter(tm=>tm&&!tm.is_lent&&!String(tm.source_uid||tm.uid||"").startsWith("f:"))
const liveMonMap=new Map(ownMons.map(tm=>[String(tm.source_uid||tm.uid||"").replace(/:unequip$/,""),tm]))
const syncTasks=buildTeamBanSyncTasks({gd:gameData,team:ownMons,banAlert,liveBansByUid,liveMonByUid:liveMonMap,isBloc:false,isWorldBoss:false
})
const opsByUid=new Map(syncTasks)
effectiveTeam=recommendedTeam.map(m=>{if(!m||m.is_lent||String(m.source_uid||m.uid||"").startsWith("f:"))return{...m,ban:[]}
const uid=String(m.source_uid||m.uid||"").replace(/:unequip$/,"")
const banSet=new Set(Array.isArray(liveBansByUid[uid])?liveBansByUid[uid]:Array.isArray(m.ban)?m.ban:[])
for(const[moveKey,shouldBan]of opsByUid.get(uid)||[]){if(shouldBan)banSet.add(moveKey)
else banSet.delete(moveKey)
}
return{...m,ban:[...banSet].sort()}
})
}
const meta=recommendReq.ug_start_meta||{}
const candidateFloors=Array.isArray(meta.candidateFloors)&&meta.candidateFloors.length?meta.candidateFloors:[1]
const ugAdvice=evaluateUndergroundStartFloors(gameData,{team:effectiveTeam,themeTypes:Array.isArray(recommendReq.theme_types)?recommendReq.theme_types:meta.themeTypes||["normal","bug","flying"],candidateFloors,maxDex:recommendReq.max_dex??meta.maxDex??721,isNight:Boolean(recommendReq.is_night??meta.isNight),kalosUnlocked:meta.kalosUnlocked!=null?Boolean(meta.kalosUnlocked):true,arceusUnlocked:recommendReq.arceus_unlocked!=null?Boolean(recommendReq.arceus_unlocked):Boolean(meta.arceusUnlocked),hasUncollectedPlates:Boolean(meta.hasUncollectedPlates),uncollectedEvoSinnohRatio:meta.uncollectedEvoSinnohRatio??0,uncollectedEvoCrossRatio:meta.uncollectedEvoCrossRatio??0,regionXpMult:recommendReq.region_xp_mult??meta.regionXpMult,allyLevelCap:recommendReq.ally_level_cap??meta.allyLevelCap,objective:meta.objective==="depth"?"depth":"value",runs:200,seed:recommendReq.seed||42
})
if(ugAdvice){result.ug_advice=ugAdvice
result.ug_effective_team=effectiveTeam
}
return result
}
function buildUndergroundPlannerRequest(catalog,saveState,options={}){if(!saveState||typeof saveState!=="object")return null
const nowMs=Number(options.nowMs||Date.now())
const quota=readUndergroundQuotaState(saveState,nowMs)
const strategy=options.strategy==="max_depth"?"max_depth":"total_value"
const searchDepth=options.searchDepth==="deep"?"deep":"standard"
const includeFriendLent=Boolean(options.includeFriendLent)
const sinnohDone=isRegionClearedBySave(saveState,"sinnoh",catalog)
const ignoredBaySet=new Set(Array.isArray(options.ignoredBays)?options.ignoredBays.map(b=>Math.trunc(Number(b))).filter(b=>Number.isInteger(b)&&b>=0&&b<=3):[])
const lockedBaySet=new Set(Array.isArray(options.lockedBays)?options.lockedBays.map(b=>Math.trunc(Number(b))):[])
const rawIdleBays=Array.isArray(options.idleBays)?options.idleBays:[]
const gameData=options.gd||null
const shinyBonuses=computeRegionShinyBonuses(saveState,gameData)
const fixedNonOwnedShinyBonus=Number(gameData?.cfg?.shinyStatBonus)||0.1
const regionXpMult=resolveRegionXpMult(saveState,saveState?.link?.side==="from"?saveState.link.from:null,catalog)
const allyLevelCap=computeUndergroundAllyLevelCap(saveState,catalog)
const baseExcl=collectUndergroundExclusions(saveState, -1,nowMs)
const unavailableSet=new Set()
const underground=saveState?.under&&typeof saveState.under==="object"?saveState.under:{}
if(underground.used&&typeof underground.used==="object"&&(!underground.day||underground.day===quota.todayKey)){for(const[uid,isUsed]of Object.entries(underground.used)){if(isUsed&&uid)unavailableSet.add(String(uid))
}
}
if(Array.isArray(underground.slots)){for(const slot of underground.slots){if(!Array.isArray(slot?.mons))continue
for(const mon of slot.mons){if(mon?.uid)unavailableSet.add(String(mon.uid))
}
}
}
if(Array.isArray(saveState?.candy?.run?.mons)){for(const mon of saveState.candy.run.mons){const uid=mon?.src||mon?.uid
if(uid)unavailableSet.add(String(uid))
}
}
if(Array.isArray(saveState?.pension?.mons)){for(const entry of saveState.pension.mons){if(entry?.mon?.uid)unavailableSet.add(String(entry.mon.uid))
}
}
const ownMonByUid=new Map()
const liveBansByUid=Object.create(null)
for(const mon of Array.isArray(saveState.mons)?saveState.mons:[]){if(!mon||!Number.isInteger(mon.id)||mon.id<=0||!mon.uid||mon.lent)continue
const uid=String(mon.uid)
ownMonByUid.set(uid,mon)
liveBansByUid[uid]=Array.isArray(mon.ban)?Array.from(new Set(mon.ban.filter(k=>typeof k==="string"&&k))):[]
}
const friendOffersList=Array.isArray(options.friendOffers)?options.friendOffers:[]
const liveFriendByUid=new Map()
for(const offer of friendOffersList){if(!offer||!offer.uid||!Number.isInteger(offer.id)||offer.id<=0)continue
const uid=String(offer.uid)
if(!uid.startsWith("f:"))continue
liveFriendByUid.set(uid,offer)
liveBansByUid[uid]=[]
}
const lockedFriendByUid=new Map(liveFriendByUid)
if(saveState?.fl?.copies&&typeof saveState.fl.copies==="object"){for(const[uid,cp]of Object.entries(saveState.fl.copies)){if(cp&&!lockedFriendByUid.has(uid)&&Number.isInteger(cp.id)&&cp.id>0){lockedFriendByUid.set(uid,{...cp,uid,is_lent:true})
}
}
}
const makeSpec=(mon,isLent=false)=>{const uid=String(mon.uid)
const baseId=baseSpeciesId(mon.id,gameData)
const monRegion=speciesRegion(baseId)
const taste=mon.taste&&typeof mon.taste==="object"&&mon.taste.h?{h:String(mon.taste.h),up:mon.taste.up&&typeof mon.taste.up==="object"?{...mon.taste.up}:{}}:undefined
const curXp=isLent?0:Math.max(0,Math.floor(+mon.xp||0))
return{uid,source_uid:uid,id:mon.id,level:Math.max(1,Math.min(100,Math.floor(+mon.level||1))),rank:Math.max(0,Math.min(5,Math.floor(+mon.rank||0))),...(curXp>0?{xp:curXp}:{}),shiny:Boolean(mon.shiny),shiny_bonus:isLent?fixedNonOwnedShinyBonus:(shinyBonuses[monRegion]??0),...(isLent?{is_lent:true,loot_bonus:getUgLootBonusFromFriend(mon),from:extractLentFriendId(uid,mon)}:{}),taste,ban:isLent?[]:[...(liveBansByUid[uid]||[])]
}
}
const flSameDay=!saveState?.fl?.day||saveState.fl.day===quota.todayKey
const flUsed=flSameDay&&saveState?.fl?.used&&typeof saveState.fl.used==="object"?saveState.fl.used:{}
const baseFriendUsedCounts=Object.create(null)
for(const[usedUid,usedFlag]of Object.entries(flUsed)){if(!usedFlag||!String(usedUid).startsWith("f:"))continue
const fid=extractLentFriendId(usedUid,null)
if(fid)baseFriendUsedCounts[fid]=(baseFriendUsedCounts[fid]||0) + 1
}
const idleBays=[]
const lockedUsedUids=new Set()
const runningLockedFriendCounts={...baseFriendUsedCounts}
for(const rawBay of rawIdleBays){const bay=Math.max(0,Math.trunc(Number(rawBay?.bay)||0))
const theme=rawBay?.themeKey&&Array.isArray(rawBay?.themeTypes)&&rawBay.themeTypes.length?{themeKey:String(rawBay.themeKey),themeTypes:rawBay.themeTypes.slice()}:resolveUndergroundTheme(catalog,saveState,bay,rawBay?.domSnap||null)
const themeMeta=(catalog?.underground_themes||[]).find(t=>t.key===theme.themeKey)
const themeNameZh=String(rawBay?.themeNameZh||themeMeta?.name_zh||theme.themeKey)
const currentUids=Array.isArray(rawBay?.currentUids)?rawBay.currentUids.map(String).filter(Boolean):Array.isArray(saveState?.eventTeams?.[`under:${bay}`])?saveState.eventTeams[`under:${bay}`].map(String).filter(Boolean):[]
const isIgnored=ignoredBaySet.has(bay)
const isLocked=!isIgnored&&lockedBaySet.has(bay)
const lockedTeam=[]
const tentativeFriendAdds=[]
if(isLocked&&currentUids.length===3){for(const uid of currentUids){const isLent=uid.startsWith("f:")
const mon=isLent?lockedFriendByUid.get(uid):ownMonByUid.get(uid)
if(!mon)continue
if(unavailableSet.has(uid)||lockedUsedUids.has(uid))continue
if(isLent){if(flUsed[uid])continue
const fid=extractLentFriendId(uid,mon)
const extraCnt=tentativeFriendAdds.filter(x=>x===fid).length
if(fid&&(runningLockedFriendCounts[fid]||0) + extraCnt>=UG_FRIEND_DAILY_BORROW_MAX)continue
if(fid)tentativeFriendAdds.push(fid)
}
lockedTeam.push(makeSpec(mon,isLent))
}
}
const validLocked=isLocked&&lockedTeam.length===3&&(!gameData||ugTeamIsLegal(lockedTeam,gameData))
if(validLocked){for(const m of lockedTeam)lockedUsedUids.add(m.uid)
for(const fid of tentativeFriendAdds)runningLockedFriendCounts[fid]=(runningLockedFriendCounts[fid]||0) + 1
}
idleBays.push({bay,themeKey:theme.themeKey,themeTypes:theme.themeTypes,themeNameZh,ignored:isIgnored,locked:validLocked,lockedRequested:isLocked,currentUids,...(validLocked?{lockedTeam}:{})
})
}
const candidatePool=[]
for(const[uid,mon]of ownMonByUid){if(unavailableSet.has(uid)||lockedUsedUids.has(uid))continue
if(!isMonAllowedByLink(mon,saveState,"underground"))continue
candidatePool.push(makeSpec(mon,false))
}
const friendCandidates=[]
if(includeFriendLent&&sinnohDone){for(const[uid,offer]of liveFriendByUid){if(unavailableSet.has(uid)||lockedUsedUids.has(uid)||flUsed[uid])continue
const fid=extractLentFriendId(uid,offer)
if(fid&&(baseFriendUsedCounts[fid]||0)>=UG_FRIEND_DAILY_BORROW_MAX)continue
const baseId=baseSpeciesId(offer.id,gameData)
if(SHINY_DEX_LEGEND_EXCL.has(baseId))continue
if(!isRegionClearedBySave(saveState,speciesRegion(baseId),catalog))continue
friendCandidates.push(makeSpec(offer,true))
}
}
const arceusUnlocked=isArceusUnlocked(saveState)
const kalosUnlocked=isKalosUnlocked(saveState,catalog)
const collectionNeeds=detectUndergroundCollectionNeeds(saveState,catalog,arceusUnlocked)
const candidateFloors=getUnlockedUndergroundStartFloors(saveState)
return{mode:"plan_underground",strategy,searchDepth,includeFriendLent:includeFriendLent&&sinnohDone,sinnohDone,remainingRuns:quota.remainingRuns,perDay:quota.perDay,sentToday:quota.sentToday,ignoredBays:[...ignoredBaySet].sort((a,b)=>a - b),idleBays,candidatePool,friendCandidates,friendUsedCounts:baseFriendUsedCounts,liveBansByUid,candidateFloors,maxDex:computePlayerMaxDex(saveState,catalog),isNight:Boolean(options.isNight),kalosUnlocked,arceusUnlocked,hasUncollectedPlates:collectionNeeds.hasUncollectedPlates,uncollectedEvoSinnohRatio:collectionNeeds.uncollectedEvoSinnohRatio,uncollectedEvoCrossRatio:collectionNeeds.uncollectedEvoCrossRatio,regionXpMult,allyLevelCap,exclusionCounts:baseExcl.counts,seed:Math.trunc(Number(options.seed)||42)
}
}
function evalUgTeamAtFloors(gameData,team,themeTypes,ugPlanReq,runs,objective){const lootBonus=maxTeamLootBonus(team)
return evaluateUndergroundStartFloors(gameData,{easyBelow:ugPlanReq.easyBelow,easyRuns:Math.max(4,Math.ceil(runs / 6)),team,themeTypes,candidateFloors:ugPlanReq.candidateFloors,maxDex:ugPlanReq.maxDex,isNight:ugPlanReq.isNight,kalosUnlocked:ugPlanReq.kalosUnlocked,arceusUnlocked:ugPlanReq.arceusUnlocked,hasUncollectedPlates:ugPlanReq.hasUncollectedPlates,uncollectedEvoSinnohRatio:ugPlanReq.uncollectedEvoSinnohRatio,uncollectedEvoCrossRatio:ugPlanReq.uncollectedEvoCrossRatio,regionXpMult:ugPlanReq.regionXpMult,allyLevelCap:ugPlanReq.allyLevelCap,lootBonus,objective,runs,seed:ugPlanReq.seed
})
}
function scoreOwnPoolForBay(gameData,pool,bayInfo,ugPlanReq,objective,recRuns,adviceRuns){const uniquePhysical=new Set(pool.map(m=>String(m.source_uid||m.uid)))
if(uniquePhysical.size<3)return null
const rec=recommendUndergroundFromRequest(gameData,{mode:"recommend_underground",candidate_pool:pool.map(m=>({...m,ban:[]})),theme_types:bayInfo.themeTypes,start_floor:ugPlanReq.candidateFloors[0]||1,max_floor:Math.min(1000,Number(gameData?.cfg?.ugFloors)||1000),max_dex:ugPlanReq.maxDex,is_night:Boolean(ugPlanReq.isNight),arceus_unlocked:Boolean(ugPlanReq.arceusUnlocked),region_xp_mult:ugPlanReq.regionXpMult,ally_level_cap:ugPlanReq.allyLevelCap,default_level:100,optimize_bans:true,search_depth:ugPlanReq.searchDepth==="deep"?"deep":"standard",final_runs:recRuns,seed:ugPlanReq.seed + bayInfo.bay*31
})
const team=Array.isArray(rec?.team)?rec.team.slice(0,3):[]
if(team.length!==3)return null
const advice=evalUgTeamAtFloors(gameData,team,bayInfo.themeTypes,ugPlanReq,adviceRuns,objective)
const pickedEval=advice?.evaluations?.find(e=>e.startFloor===advice.recommendedFloor)||advice?.evaluations?.[0]||null
return{team,rec,advice,value:Number(pickedEval?.value??advice?.value??0),avgFloor:Number(pickedEval?.avgFloor??rec?.sim?.avg_floor??0)}
}
function monPowerScore(gameData,mon){const sp=gameData.getSpecies(mon.id)
if(!sp?.stats)return 0
const b=sp.stats
const lv=Math.max(1,Math.min(100,Math.floor(+mon.level||1)))
const rk=Math.max(0,Math.min(5,Math.floor(+mon.rank||0)))
const sm=(mon.shiny?1 + (Number(mon.shiny_bonus)||0.1):1)*Math.pow(1.15,rk)
return(b.hp + b.atk + b.def + b.spa + b.spd + b.spe)*(lv / 100)*sm
}
function maybeInjectBestFriendMon(gameData,baseResult,friendPool,bayInfo,ugPlanReq,objective,evalRuns){if(!baseResult?.team?.length||!friendPool.length)return baseResult
const sortedFriends=friendPool.slice().sort((a,b)=>(Number(b.loot_bonus)||0) - (Number(a.loot_bonus)||0)||monPowerScore(gameData,b) - monPowerScore(gameData,a))
const byBonus=new Map()
const shortlist=[]
for(const f of sortedFriends){const key=String(Math.round((Number(f.loot_bonus)||0)*100))
const list=byBonus.get(key)||[]
if(list.length<3&&shortlist.length<6){list.push(f)
byBonus.set(key,list)
shortlist.push(f)
}
}
let best=baseResult
for(const f of shortlist){for(let slotIdx=0;slotIdx<3;slotIdx++){const trialTeam=baseResult.team.slice()
trialTeam[slotIdx]=f
if(!ugTeamIsLegal(trialTeam,gameData))continue
const advice=evalUgTeamAtFloors(gameData,trialTeam,bayInfo.themeTypes,ugPlanReq,evalRuns,objective)
const pickedEval=advice?.evaluations?.find(e=>e.startFloor===advice.recommendedFloor)||advice?.evaluations?.[0]||null
const candVal=Number(pickedEval?.value??advice?.value??0)
const candFloor=Number(pickedEval?.avgFloor??0)
const better=objective==="depth"?candFloor>best.avgFloor + 0.5||(Math.abs(candFloor - best.avgFloor)<=0.5&&candVal>best.value + 1e-6):candVal>best.value + 1e-6
if(better){best={...baseResult,team:trialTeam,advice,value:candVal,avgFloor:candFloor}
}
}
}
return best
}
// 场次多的模拟拆成每段 8 场接着算（结果和一次算完相同），中间让游戏先动
async function ugReqCo(gd,req,...rest){
const runs=Math.trunc(Number(req?.runs)||0)
if(coop.split&&req&&req.skip_replay&&runs>=3){
const off=Math.trunc(Number(req.run_offset)||0)
const parts=await coop.split("ugReq",{req:{...req,prev_raw_acc:null,ug_enemy_cache:null}},0,runs - 1,p=>simulateUndergroundFromRequest(gd,{...req,runs:p[1] - p[0],run_offset:off + p[0],return_raw_acc:true,prev_raw_acc:null},...rest)._rawAcc)
if(parts)return simulateUndergroundFromRequest(gd,{...req,runs:1,run_offset:off + runs - 1,return_raw_acc:req.return_raw_acc,prev_raw_acc:mergeUgAcc([req.prev_raw_acc,...parts])},...rest)
}
if(!coop.pause)return simulateUndergroundFromRequest(gd,req,...rest)
if(!req||!req.skip_replay||runs<=4){
await coopPause()
return simulateUndergroundFromRequest(gd,req,...rest)
}
const offset=Math.trunc(Number(req.run_offset)||0)
let acc=req.prev_raw_acc||null
let done=0
let out=null
while(done<runs){
const n=Math.min(4,runs - done)
const last=done + n>=runs
await coopPause()
out=simulateUndergroundFromRequest(gd,{...req,runs:n,run_offset:offset + done,return_raw_acc:last?req.return_raw_acc:true,prev_raw_acc:acc},...rest)
acc=out?._rawAcc||null
done +=n
}
return out
}
async function planUndergroundExpeditionsCo(gameData,ugPlanReq,opts=null){const emitProgress=(pct,label)=>{if(typeof opts?.onProgress==="function")opts.onProgress({pct,label})
}
if(!ugPlanReq||!Array.isArray(ugPlanReq.idleBays)){return{strategy:"total_value",remainingRuns:0,totalExpectedValue:0,reservedCarryCount:0,bays:[]}
}
const strategy=ugPlanReq.strategy==="max_depth"?"max_depth":"total_value"
const objective=strategy==="max_depth"?"depth":"value"
const isDeep=ugPlanReq.searchDepth==="deep"
const recRuns=isDeep?40:20
const adviceRuns=isDeep?32:16
const swapRuns=isDeep?24:12
const remainingRuns=Math.max(0,Math.trunc(Number(ugPlanReq.remainingRuns)||0))
const liveBansByUid=ugPlanReq.liveBansByUid||{}
const moveNamesZh=opts?.moveNamesZh||{}
const bayResultsMap=new Map()
const lockedValidBays=[]
const unlockedBays=[]
for(const bayInfo of ugPlanReq.idleBays){if(bayInfo.ignored){bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,ignored:true,locked:false,status:"ignored",reason:"已忽略",currentUids:Array.isArray(bayInfo.currentUids)?bayInfo.currentUids.slice():[],team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
}else if(bayInfo.locked&&Array.isArray(bayInfo.lockedTeam)&&bayInfo.lockedTeam.length===3){lockedValidBays.push(bayInfo)
}else{unlockedBays.push(bayInfo)
}
}
emitProgress(8,"评估锁定槽位与剩余次数")
const liveFriendCounts={...(ugPlanReq.friendUsedCounts||{})}
let runsLeftForLocked=remainingRuns
let lockedCountUsed=0
for(const bayInfo of lockedValidBays){if(runsLeftForLocked<=0){bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,locked:true,status:"skipped_no_runs",reason:"今日剩余次数不足，本轮无需派发",team:bayInfo.lockedTeam,advice:null,value:0,avgFloor:0,lootBonus:maxTeamLootBonus(bayInfo.lockedTeam),banAlert:null
})
continue
}
runsLeftForLocked--
lockedCountUsed++
for(const m of bayInfo.lockedTeam){if(!m||(!m.is_lent&&!m.lent&&!String(m.source_uid||m.uid||"").startsWith("f:")))continue
const fid=extractLentFriendId(m.source_uid||m.uid,m)
if(fid)liveFriendCounts[fid]=(liveFriendCounts[fid]||0) + 1
}
const advice=(await evalUgTeamAtFloorsCo(gameData,bayInfo.lockedTeam,bayInfo.themeTypes,ugPlanReq,200,objective))
const pickedEval=advice?.evaluations?.find(e=>e.startFloor===advice.recommendedFloor)||advice?.evaluations?.[0]||null
bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,locked:true,status:"locked",team:bayInfo.lockedTeam,advice,value:Number(pickedEval?.value??advice?.value??0),avgFloor:Number(pickedEval?.avgFloor??0),lootBonus:maxTeamLootBonus(bayInfo.lockedTeam),banAlert:null
})
}
const effectiveRuns=Math.max(0,remainingRuns - lockedCountUsed)
const dispatchCap=Math.min(unlockedBays.length,effectiveRuns)
if(dispatchCap===0){for(const bayInfo of unlockedBays){bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,locked:false,status:"skipped_no_runs",reason:"今日剩余次数不足，本轮无需派发",team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
}
}else{let availOwn=Array.isArray(ugPlanReq.candidatePool)?ugPlanReq.candidatePool.slice():[]
let availFriends=(Array.isArray(ugPlanReq.friendCandidates)?ugPlanReq.friendCandidates:[]).filter(m=>{const fid=extractLentFriendId(m.source_uid||m.uid,m)
return!fid||(liveFriendCounts[fid]||0)<UG_FRIEND_DAILY_BORROW_MAX
})
let reservedCarryCount=0
const removeUsed=team=>{const usedSet=new Set(team.map(m=>String(m.source_uid||m.uid)))
for(const m of team){if(!m||(!m.is_lent&&!m.lent&&!String(m.source_uid||m.uid||"").startsWith("f:")))continue
const fid=extractLentFriendId(m.source_uid||m.uid,m)
if(fid)liveFriendCounts[fid]=(liveFriendCounts[fid]||0) + 1
}
availOwn=availOwn.filter(m=>!usedSet.has(String(m.source_uid||m.uid)))
availFriends=availFriends.filter(m=>{const uid=String(m.source_uid||m.uid)
if(usedSet.has(uid))return false
const fid=extractLentFriendId(uid,m)
return!fid||(liveFriendCounts[fid]||0)<UG_FRIEND_DAILY_BORROW_MAX
})
}
const plannedEntries=[]
if(strategy==="max_depth"){const pending=unlockedBays.slice()
for(let step=0;step<dispatchCap&&pending.length>0;step++){emitProgress(15 + Math.round((step / Math.max(1,dispatchCap))*65),`极限冲层求解第 ${step + 1}/${dispatchCap} 槽`)
let bestIdx= -1
let bestPack=null
for(let i=0;i<pending.length;i++){const bayInfo=pending[i]
const ownScored=(await scoreOwnPoolForBayCo(gameData,availOwn,bayInfo,ugPlanReq,"depth",recRuns,adviceRuns))
if(!ownScored)continue
const fullScored=(await maybeInjectBestFriendMonCo(gameData,ownScored,availFriends,bayInfo,ugPlanReq,"depth",swapRuns))
if(!bestPack||fullScored.avgFloor>bestPack.avgFloor + 0.05||(Math.abs(fullScored.avgFloor - bestPack.avgFloor)<=0.05&&fullScored.value>bestPack.value)){bestIdx=i
bestPack=fullScored
}
}
if(bestIdx<0||!bestPack)break
const chosenBay=pending.splice(bestIdx,1)[0]
removeUsed(bestPack.team)
plannedEntries.push({bayInfo:chosenBay,...bestPack})
}
for(const skippedBay of pending){bayResultsMap.set(skippedBay.bay,{bay:skippedBay.bay,themeKey:skippedBay.themeKey,themeNameZh:skippedBay.themeNameZh,themeTypes:skippedBay.themeTypes,locked:false,status:unlockedBays.length>dispatchCap?"skipped_no_runs":"skipped_no_mons",reason:unlockedBays.length>dispatchCap?"今日剩余次数不足，本轮无需派发":"可用未占用宝可梦不足 3 只",team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
}
}else{const totalTeamsPossible=Math.min(effectiveRuns,Math.floor(availOwn.length / 3))
const futureBatches=effectiveRuns>dispatchCap?Math.max(0,Math.min(totalTeamsPossible - dispatchCap,6)):0
let workingOwn=availOwn.slice()
const reservedCarries=[]
if(futureBatches>0&&availOwn.length>=(dispatchCap + futureBatches)*3){const rankedByPower=availOwn.slice().sort((a,b)=>monPowerScore(gameData,b) - monPowerScore(gameData,a))
const reserveSet=new Set()
for(let i=0;i<futureBatches;i++){const pick=rankedByPower[dispatchCap + i]
if(pick){reserveSet.add(String(pick.source_uid||pick.uid))
reservedCarries.push(pick)
}
}
if(reserveSet.size>0&&availOwn.length - reserveSet.size>=dispatchCap*3){workingOwn=availOwn.filter(m=>!reserveSet.has(String(m.source_uid||m.uid)))
reservedCarryCount=reserveSet.size
}
}
const pending=unlockedBays.slice()
if(pending.length>dispatchCap){emitProgress(16,"剩余次数少于空闲槽，优选高收益主题槽")
const rankedBays=[]
for(const bayInfo of pending){const preview=(await scoreOwnPoolForBayCo(gameData,workingOwn,bayInfo,ugPlanReq,"value",Math.max(12,Math.floor(recRuns*0.7)),Math.max(10,Math.floor(adviceRuns*0.7))))
rankedBays.push({bayInfo,score:preview?.value||0})
}
rankedBays.sort((a,b)=>b.score - a.score)
const keepSet=new Set(rankedBays.slice(0,dispatchCap).map(x=>x.bayInfo.bay))
for(const item of rankedBays.slice(dispatchCap)){bayResultsMap.set(item.bayInfo.bay,{bay:item.bayInfo.bay,themeKey:item.bayInfo.themeKey,themeNameZh:item.bayInfo.themeNameZh,themeTypes:item.bayInfo.themeTypes,locked:false,status:"skipped_no_runs",reason:"今日剩余次数不足，本轮无需派发",team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
}
pending.length=0
for(const item of rankedBays){if(keepSet.has(item.bayInfo.bay))pending.push(item.bayInfo)
}
}
const poolForAssign=workingOwn.slice()
const dropFromWorking=team=>{const usedSet=new Set(team.map(m=>String(m.source_uid||m.uid)))
for(let i=poolForAssign.length - 1;i>=0;i--){if(usedSet.has(String(poolForAssign[i].source_uid||poolForAssign[i].uid)))poolForAssign.splice(i,1)
}
removeUsed(team)
}
const usedSeedIds=new Set()
const rankedCurrentPool=poolForAssign.slice().sort((a,b)=>monPowerScore(gameData,b) - monPowerScore(gameData,a))
const carrySeeds=reservedCarryCount>0?rankedCurrentPool.slice(0,pending.length):[]
for(let step=0;step<pending.length;step++){emitProgress(25 + Math.round((step / Math.max(1,pending.length))*45),`总收益优化第 ${step + 1}/${pending.length} 槽`)
const bayInfo=pending[step]
let subPool=poolForAssign
if(reservedCarryCount>0&&carrySeeds.length===pending.length){const otherSeeds=new Set(carrySeeds.filter((m,idx)=>idx!==step&&!usedSeedIds.has(String(m.source_uid||m.uid))).map(m=>String(m.source_uid||m.uid)))
const filtered=poolForAssign.filter(m=>!otherSeeds.has(String(m.source_uid||m.uid)))
if(filtered.length>=3)subPool=filtered
}
const ownScored=(await scoreOwnPoolForBayCo(gameData,subPool,bayInfo,ugPlanReq,"value",recRuns,adviceRuns))
if(!ownScored){bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,locked:false,status:"skipped_no_mons",reason:"可用未占用宝可梦不足 3 只",team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
continue
}
const fullScored=(await maybeInjectBestFriendMonCo(gameData,ownScored,availFriends,bayInfo,ugPlanReq,"value",swapRuns))
for(const m of fullScored.team)usedSeedIds.add(String(m.source_uid||m.uid))
dropFromWorking(fullScored.team)
plannedEntries.push({bayInfo,...fullScored})
}
const nearFloors=(...advs)=>{
const all=ugPlanReq.candidateFloors
const keep=new Set()
for(const adv of advs){
const i=all.indexOf(Number(adv?.recommendedFloor))
if(i<0)return ugPlanReq
for(let k=i - 1;k<=i + 1;k++)if(k>=0&&k<all.length)keep.add(all[k])
}
const reach=Math.min(...advs.map(adv=>{
const ev=adv?.evaluations?.find(e=>e.startFloor===adv.recommendedFloor)
return Number(ev?.p10Floor)||0
}))
return{...ugPlanReq,candidateFloors:all.filter(f=>keep.has(f)),easyBelow:Math.max(0,reach - 20)}
}
if(plannedEntries.length>=2){emitProgress(74,"执行跨槽位交换局部调优")
for(const entry of plannedEntries){const baseAdv=(await evalUgTeamAtFloorsCo(gameData,entry.team,entry.bayInfo.themeTypes,ugPlanReq,swapRuns,"value"))
const baseEv=baseAdv?.evaluations?.find(e=>e.startFloor===baseAdv.recommendedFloor)||baseAdv?.evaluations?.[0]
entry.advice=baseAdv
entry.value=Number(baseEv?.value??baseAdv?.value??entry.value??0)
entry.avgFloor=Number(baseEv?.avgFloor??entry.avgFloor??0)
}
for(let a=0;a<plannedEntries.length;a++){for(let b=a + 1;b<plannedEntries.length;b++){let improved=true
let guard=0
while(improved&&guard<4){guard++
improved=false
const ea=plannedEntries[a]
const eb=plannedEntries[b]
const baseSum=ea.value + eb.value
let bestSwap=null
const options=[]
const valueOf=adv=>Number((adv?.evaluations?.find(e=>e.startFloor===adv.recommendedFloor)||adv?.evaluations?.[0])?.value||0)
if(coop.batch){
const list=[]
for(let ia=0;ia<3;ia++){for(let ib=0;ib<3;ib++){const ta=ea.team.slice()
const tb=eb.team.slice()
const tmp=ta[ia]
ta[ia]=tb[ib]
tb[ib]=tmp
if(ugTeamIsLegal(ta,gameData)&&ugTeamIsLegal(tb,gameData))list.push([ta,ea.bayInfo.themeTypes,nearFloors(ea.advice),4,"value"],[tb,eb.bayInfo.themeTypes,nearFloors(eb.advice),4,"value"])
}
}
await planAhead(list)
}
for(let ia=0;ia<3;ia++){for(let ib=0;ib<3;ib++){const ta=ea.team.slice()
const tb=eb.team.slice()
const tmp=ta[ia]
ta[ia]=tb[ib]
tb[ib]=tmp
if(!ugTeamIsLegal(ta,gameData)||!ugTeamIsLegal(tb,gameData))continue
const quickA=(await evalUgTeamAtFloorsCo(gameData,ta,ea.bayInfo.themeTypes,nearFloors(ea.advice),4,"value"))
const quickB=(await evalUgTeamAtFloorsCo(gameData,tb,eb.bayInfo.themeTypes,nearFloors(eb.advice),4,"value"))
options.push({ta,tb,quick:valueOf(quickA) + valueOf(quickB)})
}
}
options.sort((x,y)=>y.quick - x.quick)
{
await planAhead(options.slice(0,isDeep?5:3).flatMap(({ta,tb})=>[[ta,ea.bayInfo.themeTypes,nearFloors(ea.advice),swapRuns,"value"],[tb,eb.bayInfo.themeTypes,nearFloors(eb.advice),swapRuns,"value"]]))
for(const{ta,tb}of options.slice(0,isDeep?5:3)){
const advA=(await evalUgTeamAtFloorsCo(gameData,ta,ea.bayInfo.themeTypes,nearFloors(ea.advice),swapRuns,"value"))
const advB=(await evalUgTeamAtFloorsCo(gameData,tb,eb.bayInfo.themeTypes,nearFloors(eb.advice),swapRuns,"value"))
const evA=advA?.evaluations?.find(e=>e.startFloor===advA.recommendedFloor)||advA?.evaluations?.[0]
const evB=advB?.evaluations?.find(e=>e.startFloor===advB.recommendedFloor)||advB?.evaluations?.[0]
const sumVal=Number(evA?.value??advA?.value??0) + Number(evB?.value??advB?.value??0)
if(sumVal>baseSum + 1e-3&&(!bestSwap||sumVal>bestSwap.sumVal)){bestSwap={sumVal,ta,tb,advA,advB,valA:Number(evA?.value??advA?.value??0),valB:Number(evB?.value??advB?.value??0),floorA:Number(evA?.avgFloor??0),floorB:Number(evB?.avgFloor??0)
}
}
}
}
if(bestSwap){ea.team=bestSwap.ta
ea.advice=bestSwap.advA
ea.value=bestSwap.valA
ea.avgFloor=bestSwap.floorA
eb.team=bestSwap.tb
eb.advice=bestSwap.advB
eb.value=bestSwap.valB
eb.avgFloor=bestSwap.floorB
improved=true
}
}
}
}
}
// 每个槽位逐格试换还没用上的宝可梦：先少量场次筛，再加场次确认，确实更好才换
if(plannedEntries.length&&poolForAssign.length){
emitProgress(80,"逐格试换更合适的宝可梦")
const uidOf=m=>String(m.source_uid||m.uid)
const isLentMon=m=>Boolean(m.is_lent||m.lent||String(m.uid||"").startsWith("f:"))
const pick=adv=>adv?.evaluations?.find(e=>e.startFloor===adv.recommendedFloor)||adv?.evaluations?.[0]||null
const confirmRuns=isDeep?96:48
const width=isDeep?14:8
for(const entry of plannedEntries){
const themeTypes=entry.bayInfo.themeTypes
for(let round=0;round<(isDeep?3:2);round++){
const ranked=rankUgPoolForTheme(gameData,poolForAssign,themeTypes,ugPlanReq.maxDex,Boolean(ugPlanReq.isNight),Math.max(1,Math.round(entry.avgFloor||1))).slice(0,width)
const near=nearFloors(entry.advice)
const baseAdv=(await evalUgTeamAtFloorsCo(gameData,entry.team,themeTypes,near,swapRuns,"value"))
const baseVal=Number(pick(baseAdv)?.value||0)
const tries=[]
const quick=[]
if(coop.batch){
const list=[]
for(const cand of ranked)for(let slot=0;slot<3;slot++){
if(isLentMon(entry.team[slot]))continue
const t=entry.team.slice()
t[slot]={...cand,ban:[]}
if(ugTeamIsLegal(t,gameData))list.push([t,themeTypes,near,4,"value"])
}
await planAhead(list)
}
for(const cand of ranked){
for(let slot=0;slot<3;slot++){
if(isLentMon(entry.team[slot]))continue
const trial=entry.team.slice()
trial[slot]={...cand,ban:[]}
if(!ugTeamIsLegal(trial,gameData))continue
const adv=(await evalUgTeamAtFloorsCo(gameData,trial,themeTypes,near,4,"value"))
quick.push({trial,slot,cand,val:Number(pick(adv)?.value||0)})
}
}
quick.sort((x,y)=>y.val - x.val)
await planAhead(quick.slice(0,isDeep?12:7).map(item=>[item.trial,themeTypes,near,swapRuns,"value"]))
for(const item of quick.slice(0,isDeep?12:7)){
const adv=(await evalUgTeamAtFloorsCo(gameData,item.trial,themeTypes,near,swapRuns,"value"))
item.val=Number(pick(adv)?.value||0)
if(item.val>baseVal)tries.push(item)
}
if(!tries.length)break
tries.sort((x,y)=>y.val - x.val)
await planAhead([entry.team,...tries.slice(0,4).map(x=>x.trial)].map(t=>[t,themeTypes,near,confirmRuns,"value"]))
const sureBase=(await evalUgTeamAtFloorsCo(gameData,entry.team,themeTypes,near,confirmRuns,"value"))
let best={adv:sureBase,val:Number(pick(sureBase)?.value||0)*1.01,item:null}
for(const item of tries.slice(0,4)){
const adv=(await evalUgTeamAtFloorsCo(gameData,item.trial,themeTypes,near,confirmRuns,"value"))
const val=Number(pick(adv)?.value||0)
if(val>best.val)best={adv,val,item}
}
if(!best.item)break
const dropped=entry.team[best.item.slot]
const at=poolForAssign.findIndex(m=>uidOf(m)===uidOf(best.item.cand))
const back=(ugPlanReq.candidatePool||[]).find(m=>uidOf(m)===uidOf(dropped))
if(at>=0)poolForAssign.splice(at,1)
if(back)poolForAssign.push(back)
entry.team=best.item.trial
entry.advice=best.adv
entry.value=best.val
entry.avgFloor=Number(pick(best.adv)?.avgFloor||0)
}
}
}
}
emitProgress(90,"校验各槽位最优出发层与变化技")
for(const entry of plannedEntries){const banAlert=(await evaluateSideModeBanOptimizationAlertCo(gameData,{mode:"recommend_underground",theme_types:entry.bayInfo.themeTypes,start_floor:entry.advice?.recommendedFloor||1,max_floor:Math.min(1000,Number(gameData?.cfg?.ugFloors)||1000),max_dex:ugPlanReq.maxDex,is_night:Boolean(ugPlanReq.isNight),arceus_unlocked:Boolean(ugPlanReq.arceusUnlocked),seed:ugPlanReq.seed + entry.bayInfo.bay*31
},{team:entry.team,sim:null},liveBansByUid,moveNamesZh,{runs:Math.max(20,adviceRuns),seed:ugPlanReq.seed + entry.bayInfo.bay*31}
))
const opsByUid=new Map()
if(banAlert?.showAlert){const liveMonMap=new Map(entry.team.filter(tm=>tm&&!tm.is_lent&&!String(tm.uid||"").startsWith("f:")).map(tm=>[String(tm.source_uid||tm.uid||""),tm]))
const syncTasks=buildTeamBanSyncTasks({gd:gameData,team:entry.team.filter(tm=>tm&&!tm.is_lent&&!String(tm.uid||"").startsWith("f:")),banAlert,liveBansByUid,liveMonByUid:liveMonMap,isBloc:false,isWorldBoss:false
})
for(const[uid,ops]of syncTasks)opsByUid.set(uid,ops)
}
const effectiveTeam=entry.team.map(m=>{if(!m||m.is_lent||String(m.uid||"").startsWith("f:"))return{...m,ban:[]}
const uid=String(m.source_uid||m.uid||"")
const banSet=new Set(Array.isArray(liveBansByUid[uid])?liveBansByUid[uid]:[])
for(const[moveKey,shouldBan]of opsByUid.get(uid)||[]){if(shouldBan)banSet.add(moveKey)
else banSet.delete(moveKey)
}
return{...m,ban:[...banSet].sort()}
})
const advice=(await evalUgTeamAtFloorsCo(gameData,effectiveTeam,entry.bayInfo.themeTypes,ugPlanReq,200,objective))
const pickedEval=advice?.evaluations?.find(e=>e.startFloor===advice.recommendedFloor)||advice?.evaluations?.[0]||null
bayResultsMap.set(entry.bayInfo.bay,{bay:entry.bayInfo.bay,themeKey:entry.bayInfo.themeKey,themeNameZh:entry.bayInfo.themeNameZh,themeTypes:entry.bayInfo.themeTypes,locked:false,status:"planned",team:effectiveTeam,advice,value:Number(pickedEval?.value??advice?.value??entry.value??0),avgFloor:Number(pickedEval?.avgFloor??entry.avgFloor??0),lootBonus:maxTeamLootBonus(effectiveTeam),banAlert
})
}
ugPlanReq._reservedCarryCount=reservedCarryCount
}
const orderedBays=ugPlanReq.idleBays.map(b=>bayResultsMap.get(b.bay)).filter(Boolean)
const totalExpectedValue=orderedBays.reduce((acc,b)=>acc + (b.status==="planned"||b.status==="locked"?Number(b.value)||0:0),0)
emitProgress(99,"地下通道规划完成")
return{strategy,remainingRuns,perDay:ugPlanReq.perDay||remainingRuns,sentToday:ugPlanReq.sentToday||0,reservedCarryCount:ugPlanReq._reservedCarryCount||0,totalExpectedValue,bays:orderedBays
}
}
// 规划里互不影响的队伍评估，一次分给所有线程
const teamsAhead=new Map()
function teamAheadKey(team,themeTypes,req,runs,objective){
return JSON.stringify([team,themeTypes,req.candidateFloors,req.easyBelow||0,runs,objective,req.seed,req.isNight])
}
async function planAhead(list){
if(!coop.batch)return
const todo=list.filter(x=>!teamsAhead.has(teamAheadKey(...x)))
if(todo.length<2)return
if(teamsAhead.size>3000)teamsAhead.clear()
const got=await coop.batch("ugTeam",todo.map(([team,themeTypes,req,runs,objective])=>({team,themeTypes,req:{...req,candidatePool:null,friendCandidates:null,idleBays:null},runs,objective})))
if(got)todo.forEach((x,i)=>teamsAhead.set(teamAheadKey(...x),got[i]))
}
async function evalUgTeamAtFloorsCo(gameData,team,themeTypes,ugPlanReq,runs,objective){
const known=teamsAhead.get(teamAheadKey(team,themeTypes,ugPlanReq,runs,objective))
if(known)return known
const lootBonus=maxTeamLootBonus(team)
return (await evaluateUndergroundStartFloorsCo(gameData,{easyBelow:ugPlanReq.easyBelow,easyRuns:Math.max(4,Math.ceil(runs / 6)),team,themeTypes,candidateFloors:ugPlanReq.candidateFloors,maxDex:ugPlanReq.maxDex,isNight:ugPlanReq.isNight,kalosUnlocked:ugPlanReq.kalosUnlocked,arceusUnlocked:ugPlanReq.arceusUnlocked,hasUncollectedPlates:ugPlanReq.hasUncollectedPlates,uncollectedEvoSinnohRatio:ugPlanReq.uncollectedEvoSinnohRatio,uncollectedEvoCrossRatio:ugPlanReq.uncollectedEvoCrossRatio,regionXpMult:ugPlanReq.regionXpMult,allyLevelCap:ugPlanReq.allyLevelCap,lootBonus,objective,runs,seed:ugPlanReq.seed
}))
}
async function scoreOwnPoolForBayCo(gameData,pool,bayInfo,ugPlanReq,objective,recRuns,adviceRuns){const uniquePhysical=new Set(pool.map(m=>String(m.source_uid||m.uid)))
if(uniquePhysical.size<3)return null
const rec=(await recommendUndergroundFromRequestCo(gameData,{mode:"recommend_underground",candidate_pool:pool.map(m=>({...m,ban:[]})),theme_types:bayInfo.themeTypes,start_floor:ugPlanReq.candidateFloors[0]||1,max_floor:Math.min(1000,Number(gameData?.cfg?.ugFloors)||1000),max_dex:ugPlanReq.maxDex,is_night:Boolean(ugPlanReq.isNight),arceus_unlocked:Boolean(ugPlanReq.arceusUnlocked),region_xp_mult:ugPlanReq.regionXpMult,ally_level_cap:ugPlanReq.allyLevelCap,default_level:100,optimize_bans:true,search_depth:ugPlanReq.searchDepth==="deep"?"deep":"standard",final_runs:recRuns,seed:ugPlanReq.seed + bayInfo.bay*31
}))
const team=Array.isArray(rec?.team)?rec.team.slice(0,3):[]
if(team.length!==3)return null
const advice=(await evalUgTeamAtFloorsCo(gameData,team,bayInfo.themeTypes,ugPlanReq,adviceRuns,objective))
const pickedEval=advice?.evaluations?.find(e=>e.startFloor===advice.recommendedFloor)||advice?.evaluations?.[0]||null
return{team,rec,advice,value:Number(pickedEval?.value??advice?.value??0),avgFloor:Number(pickedEval?.avgFloor??rec?.sim?.avg_floor??0)}
}
async function maybeInjectBestFriendMonCo(gameData,baseResult,friendPool,bayInfo,ugPlanReq,objective,evalRuns){if(!baseResult?.team?.length||!friendPool.length)return baseResult
const sortedFriends=friendPool.slice().sort((a,b)=>(Number(b.loot_bonus)||0) - (Number(a.loot_bonus)||0)||monPowerScore(gameData,b) - monPowerScore(gameData,a))
const byBonus=new Map()
const shortlist=[]
for(const f of sortedFriends){const key=String(Math.round((Number(f.loot_bonus)||0)*100))
const list=byBonus.get(key)||[]
if(list.length<3&&shortlist.length<6){list.push(f)
byBonus.set(key,list)
shortlist.push(f)
}
}
let best=baseResult
await planAhead(shortlist.flatMap(f=>[0,1,2].map(slotIdx=>{
const t=baseResult.team.slice()
t[slotIdx]=f
return t
})).filter(t=>ugTeamIsLegal(t,gameData)).map(t=>[t,bayInfo.themeTypes,ugPlanReq,evalRuns,objective]))
for(const f of shortlist){for(let slotIdx=0;slotIdx<3;slotIdx++){const trialTeam=baseResult.team.slice()
trialTeam[slotIdx]=f
if(!ugTeamIsLegal(trialTeam,gameData))continue
const advice=(await evalUgTeamAtFloorsCo(gameData,trialTeam,bayInfo.themeTypes,ugPlanReq,evalRuns,objective))
const pickedEval=advice?.evaluations?.find(e=>e.startFloor===advice.recommendedFloor)||advice?.evaluations?.[0]||null
const candVal=Number(pickedEval?.value??advice?.value??0)
const candFloor=Number(pickedEval?.avgFloor??0)
const better=objective==="depth"?candFloor>best.avgFloor + 0.5||(Math.abs(candFloor - best.avgFloor)<=0.5&&candVal>best.value + 1e-6):candVal>best.value + 1e-6
if(better){best={...baseResult,team:trialTeam,advice,value:candVal,avgFloor:candFloor}
}
}
}
return best
}
async function evaluateUndergroundStartFloorsCo(gameData,evalReq){if(!evalReq||!Array.isArray(evalReq.team)||evalReq.team.length!==3){throw new Error("evaluateUndergroundStartFloors requires a 3-mon team")
}
const floors=Array.isArray(evalReq.candidateFloors)&&evalReq.candidateFloors.length?evalReq.candidateFloors:[1]
const runs=Math.max(1,Math.trunc(Number(evalReq.runs)||200))
const seed=Math.trunc(Number(evalReq.seed)||42)
const maxFloor=Math.min(1000,Number(gameData?.cfg?.ugFloors)||1000)
const maxDex=evalReq.maxDex??721
const objective=evalReq.objective==="depth"?"depth":"value"
const lootBonus=Number(evalReq.lootBonus)>0?Number(evalReq.lootBonus):maxTeamLootBonus(evalReq.team)
const{themeTids}=parseUgThemeTypes(evalReq.themeTypes)
const pools=buildUndergroundEnemyPools(gameData,themeTids,maxDex)
const ugEnemyCache=new Map()
const evalAtFloor=async (startFloor,floorRuns,{runOffset=0,returnRawAcc=false,prevRawAcc=null}={})=>{const sim=(await ugReqCo(gameData,{team:evalReq.team,theme_types:evalReq.themeTypes,start_floor:startFloor,max_floor:maxFloor,max_dex:maxDex,is_night:Boolean(evalReq.isNight),arceus_unlocked:Boolean(evalReq.arceusUnlocked),official_duration:true,skip_replay:true,track_mon_stats:false,return_raw_acc:returnRawAcc,prev_raw_acc:prevRawAcc,run_offset:runOffset,region_xp_mult:evalReq.regionXpMult,ally_level_cap:evalReq.allyLevelCap,wild_pool:pools.wildPool,guard_pool:pools.guardPool,ug_enemy_cache:ugEnemyCache,easy_below:evalReq.easyBelow,easy_runs:evalReq.easyRuns,runs:floorRuns,seed
}))
const value=computeUndergroundTripValue(sim.expected_loot,null,{kalosUnlocked:Boolean(evalReq.kalosUnlocked),arceusUnlocked:Boolean(evalReq.arceusUnlocked),hasUncollectedPlates:Boolean(evalReq.hasUncollectedPlates),uncollectedEvoSinnohRatio:evalReq.uncollectedEvoSinnohRatio??0,uncollectedEvoCrossRatio:evalReq.uncollectedEvoCrossRatio??0,lootBonus
})
const entry={startFloor,runs:Number(sim.runs)||floorRuns,value,durationMin:Number(sim.avg_duration_min)||0,avgFloor:Number(sim.avg_floor)||0,p10Floor:Number(sim.p10_floor)||0,p15Floor:Number(sim.p15_floor??sim.p10_floor)||0,p20Floor:Number(sim.p20_floor??sim.p10_floor)||0,p50Floor:Number(sim.p50_floor??sim.p20_floor??sim.p10_floor)||0,p90Floor:Number(sim.p90_floor)||0,expectedLoot:sim.expected_loot
}
if(returnRawAcc&&sim._rawAcc)entry._rawAcc=sim._rawAcc
return entry
}
const focusList=Array.isArray(evalReq.focusFloors)?evalReq.focusFloors:[]
const useTwoStageScreen=runs>48&&floors.length>2&&!evalReq.fullAllFloors
let evaluations
let chosen
if(useTwoStageScreen){const screenRuns=32
const remRuns=runs - screenRuns
const coarseEvals=(await (async()=>{const out=[]
for(const f of floors)out.push(await evalAtFloor(f,screenRuns,{returnRawAcc:true}))
return out
})())
const rawAccByFloor=new Map()
for(const ev of coarseEvals){if(ev._rawAcc){rawAccByFloor.set(ev.startFloor,ev._rawAcc)
delete ev._rawAcc
}
}
const coarseChoice=selectOptimalUndergroundStartFloor(coarseEvals,{objective})
const refinedFloors=new Set()
evaluations=coarseEvals.slice()
const refineFloorToTarget=async floorNum=>{if(remRuns<=0||refinedFloors.has(floorNum)||!floors.includes(floorNum))return
refinedFloors.add(floorNum)
const idx=evaluations.findIndex(item=>item.startFloor===floorNum)
if(idx<0)return
const rawAcc=rawAccByFloor.get(floorNum)||null
rawAccByFloor.delete(floorNum)
evaluations[idx]=(await evalAtFloor(floorNum,remRuns,{runOffset:screenRuns,prevRawAcc:rawAcc}))
}
if(coarseChoice?.recommendedFloor)(await refineFloorToTarget(coarseChoice.recommendedFloor))
for(const ff of focusList)(await refineFloorToTarget(ff))
chosen=selectOptimalUndergroundStartFloor(evaluations,{objective})
while(chosen&&!refinedFloors.has(chosen.recommendedFloor)&&floors.includes(chosen.recommendedFloor)&&remRuns>0){(await refineFloorToTarget(chosen.recommendedFloor))
chosen=selectOptimalUndergroundStartFloor(evaluations,{objective})
}
rawAccByFloor.clear()
}else{evaluations=(await (async()=>{const out=[]
for(const f of floors)out.push(await evalAtFloor(f,runs))
return out
})())
chosen=selectOptimalUndergroundStartFloor(evaluations,{objective})
}
if(chosen){chosen.runs=runs
}
return chosen
}
async function evaluateSideModeBanOptimizationAlertCo(gameData,recommendReq,recResult,liveBansByUid={},moveNamesZh={},options={}){const reqMode=String(recommendReq?.mode||"")
const buildSilentResult=(reason,metricKind="none",metricLabel="")=>({showAlert:false,hasDiff:false,reason,metricKind,metricLabel,liveText:"",optText:"",deltaText:"",liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal:null,optVal:null,deltaVal:0,items:[],diffItems:[]
})
if(reqMode==="recommend_world_boss"){return buildSilentResult("exempt_world_boss","none","")
}
if(!recommendReq||!recResult){return buildSilentResult("empty")
}
const runs=Math.max(20,Math.trunc(Number(options.runs)||60))
const seed=Math.trunc(Number(options.seed??recommendReq.seed??42))
if(reqMode==="recommend_raid"){const topRec=recResult.recommendations?.[0]
const fullTeam=Array.isArray(topRec?.team)?topRec.team:[]
const ownTeam=fullTeam.filter(m=>m&&!m.is_lent&&!String(m.source_uid||m.uid||"").startsWith("f:"))
const recLentAllies=Array.isArray(topRec?.lent_team)?topRec.lent_team:fullTeam.filter(m=>m&&(m.is_lent||String(m.source_uid||m.uid||"").startsWith("f:")))
const effectiveFixedAllies=recLentAllies.length?recLentAllies:Array.isArray(recommendReq.fixed_allies)?recommendReq.fixed_allies:[]
if(!ownTeam.length||!(Number(topRec?.win_rate)>0))return buildSilentResult("no_win","win_rate","胜率")
const raidBattles=recommendReq.battle?[recommendReq.battle]:null
const diff=diffTeamStatusBans(gameData,ownTeam,liveBansByUid,moveNamesZh,raidBattles)
if(!diff.items.length)return buildSilentResult("already_optimal","win_rate","胜率")
const reuseTopSim=Boolean(topRec?.sim&&Number(topRec.sim.runs)>0&&options.runs==null)
const effectiveRuns=reuseTopSim?Math.trunc(Number(topRec.sim.runs)):Math.max(40,runs)
const effectiveSeed=reuseTopSim?Math.trunc(Number(topRec.sim.seed??seed)):seed
const baseSimReq={battle:recommendReq.battle,bot_dex_max:recommendReq.bot_dex_max,...(effectiveFixedAllies.length?{fixed_allies:effectiveFixedAllies}:{}),...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed:effectiveSeed,capture_replay:false
}
const liveSim=simulateRaidFromRequest(gameData,{...baseSimReq,mine:diff.liveTeamSpecs})
const optSim=reuseTopSim?topRec.sim:simulateRaidFromRequest(gameData,{...baseSimReq,mine:diff.optTeamSpecs})
const speedFarm=options.speedFarm!=null?Boolean(options.speedFarm):Boolean(recommendReq.speed_farm)
const compareOptions={minGain:options.minGain,speedFarm,teamSize:6,multiNonGauntlet:false
}
let comparison=compareWinOrSpeedBanGain(liveSim,optSim,compareOptions)
let items=[]
if(comparison.showAlert){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){const optWinRate=Number(optSim.win_rate||0)
const optStallRate=Number(optSim.stall_rate||0)
const optRounds=Number(optSim.avg_rounds||0)
let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
let currentSim=optSim
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateRaidFromRequest(gameData,{...baseSimReq,mine:trialSpecs})
const canDropBanChange=!compareWinOrSpeedBanGain(trialSim,optSim,compareOptions).showAlert&&Number(trialSim.win_rate||0)>=optWinRate - 0.005 - 1e-9&&Number(trialSim.stall_rate||0)<=optStallRate + 1e-9&&(!compareOptions.speedFarm||optWinRate<SPEED_FARM_MIN_WIN_RATE - 1e-9||Number(trialSim.avg_rounds||0)<=optRounds + 0.35)&&compareWinOrSpeedBanGain(liveSim,trialSim,compareOptions).showAlert
if(canDropBanChange){currentSpecs=trialSpecs
currentSim=trialSim
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){comparison=compareWinOrSpeedBanGain(liveSim,currentSim,compareOptions)
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
if(!comparison.showAlert&&hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=comparison.showAlert||hasUnbanDamaging
return{...comparison,showAlert,hasUnbanDamaging,reason:comparison.showAlert?comparison.reason:hasUnbanDamaging?"unban_damaging":comparison.reason,hasDiff:diff.items.length>0,items:showAlert?items:[],diffItems:diff.items
}
}
if(reqMode==="recommend_candy"){const team=Array.isArray(recResult.team)?recResult.team:[]
if(!team.length)return buildSilentResult("empty","avg_floor","期望层数")
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh)
if(!diff.items.length)return buildSilentResult("already_optimal","avg_floor","期望层数")
const reuseRecSim=Boolean(recResult?.sim&&Number(recResult.sim.runs)>0&&options.runs==null)
const effectiveRuns=reuseRecSim?Math.trunc(Number(recResult.sim.runs)):runs
const effectiveSeed=reuseRecSim?Math.trunc(Number(recResult.sim.seed??seed)):seed
const baseSimReq={type:recommendReq.type,max_dex:recommendReq.max_dex,start_floor:recommendReq.start_floor||1,max_floor:recommendReq.max_floor,is_night:Boolean(recommendReq.is_night),...(recommendReq.day_key?{day_key:recommendReq.day_key}:{}),...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed:effectiveSeed
}
const liveSim=simulateCandyFromRequest(gameData,{...baseSimReq,team:diff.liveTeamSpecs})
const optSim=reuseRecSim?recResult.sim:simulateCandyFromRequest(gameData,{...baseSimReq,team:diff.optTeamSpecs})
const liveVal=Number(liveSim.avg_floor||0)
let optVal=Number(optSim.avg_floor||0)
const originalOptVal=optVal
let deltaVal=optVal - liveVal
const minGain=options.minGain!=null?Number(options.minGain):Math.max(0.8,liveVal*0.015)
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
const gainOk=deltaVal>=minGain
let items=[]
if(gainOk){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateCandyFromRequest(gameData,{...baseSimReq,team:trialSpecs})
const trialVal=Number(trialSim.avg_floor||0)
if(trialVal>=originalOptVal - 0.3 - 1e-9&&trialVal - liveVal>=minGain){currentSpecs=trialSpecs
optVal=trialVal
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){deltaVal=optVal - liveVal
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}else if(hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=gainOk||hasUnbanDamaging
return{showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,reason:gainOk?"gain":hasUnbanDamaging?"unban_damaging":"no_substantial_gain",metricKind:"avg_floor",metricLabel:"期望层数",liveText:`${liveVal.toFixed(1)} 层`,optText:`${optVal.toFixed(1)} 层`,deltaText:`${deltaVal>=0?"+":""}${deltaVal.toFixed(1)} 层`,liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal,optVal,deltaVal,items:showAlert?items:[],diffItems:diff.items
}
}
if(reqMode==="recommend_underground"){const team=Array.isArray(recResult.team)?recResult.team:[]
if(!team.length)return buildSilentResult("empty","avg_floor","期望层数")
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh)
if(!diff.items.length)return buildSilentResult("already_optimal","avg_floor","期望层数")
const reuseRecSim=Boolean(recResult?.sim&&Number(recResult.sim.runs)>0&&options.runs==null)
const effectiveRuns=reuseRecSim?Math.trunc(Number(recResult.sim.runs)):runs
const effectiveSeed=reuseRecSim?Math.trunc(Number(recResult.sim.seed??seed)):seed
const baseSimReq={theme_types:recommendReq.theme_types,start_floor:recommendReq.start_floor,max_floor:recommendReq.max_floor,max_dex:recommendReq.max_dex,is_night:Boolean(recommendReq.is_night),arceus_unlocked:Boolean(recommendReq.arceus_unlocked),...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed:effectiveSeed
}
const liveSim=(await ugReqCo(gameData,{...baseSimReq,team:diff.liveTeamSpecs}))
const optSim=reuseRecSim?recResult.sim:(await ugReqCo(gameData,{...baseSimReq,team:diff.optTeamSpecs}))
const liveVal=Number(liveSim.avg_floor||0)
let optVal=Number(optSim.avg_floor||0)
const originalOptVal=optVal
let deltaVal=optVal - liveVal
const minGain=options.minGain!=null?Number(options.minGain):Math.max(1.5,liveVal*0.012)
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
const gainOk=deltaVal>=minGain
let items=[]
if(gainOk){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=(await ugReqCo(gameData,{...baseSimReq,team:trialSpecs}))
const trialVal=Number(trialSim.avg_floor||0)
if(trialVal>=originalOptVal - 0.3 - 1e-9&&trialVal - liveVal>=minGain){currentSpecs=trialSpecs
optVal=trialVal
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){deltaVal=optVal - liveVal
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}else if(hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=gainOk||hasUnbanDamaging
return{showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,reason:gainOk?"gain":hasUnbanDamaging?"unban_damaging":"no_substantial_gain",metricKind:"avg_floor",metricLabel:"期望层数",liveText:`${liveVal.toFixed(1)} 层`,optText:`${optVal.toFixed(1)} 层`,deltaText:`${deltaVal>=0?"+":""}${deltaVal.toFixed(1)} 层`,liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal,optVal,deltaVal,items:showAlert?items:[],diffItems:diff.items
}
}
if(reqMode==="recommend_tower"){const team=Array.isArray(recResult.team)?recResult.team:[]
const pool=Array.isArray(recommendReq.candidate_pool)?recommendReq.candidate_pool:[]
if(!team.length||!pool.length)return buildSilentResult("empty","avg_floor","期望层数")
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh)
const autoSwitch=recommendReq.auto_switch!==false
const recByUid=new Map(team.map(teamMon=>[String(teamMon.source_uid||String(teamMon.uid||"").replace(/:unequip$/,"")),teamMon]))
const liveBox=[]
const optBox=[]
for(const candidate of pool){const uid=String(candidate.source_uid||String(candidate.uid||"").replace(/:unequip$/,""))
const fallbackBans=Array.isArray(liveBansByUid[uid])?liveBansByUid[uid]:Array.isArray(candidate.ban)?candidate.ban:[]
const teamMon=recByUid.get(uid)
if(teamMon){const updatedCandidate={...candidate,id:teamMon.id,level:teamMon.level??candidate.level,rank:teamMon.rank??candidate.rank,...(Array.isArray(candidate.forms)?{forms:candidate.forms}:{})
}
liveBox.push({...updatedCandidate,ban:diff.liveByUid?.[uid]??fallbackBans})
optBox.push({...updatedCandidate,ban:diff.optByUid?.[uid]??(Array.isArray(teamMon.ban)?teamMon.ban:[])})
}else{const unchangedCandidate={...candidate,ban:fallbackBans}
liveBox.push(unchangedCandidate)
optBox.push(unchangedCandidate)
}
}
const effectiveRuns=options.runs!=null?Math.min(runs,60):Math.min(Number(recResult?.sim?.runs||recommendReq.final_runs||40),80)
const baseSimReq={max_dex:recommendReq.max_dex,max_floor:recommendReq.max_floor,auto_switch:autoSwitch,is_night:!!recommendReq.is_night,...(recommendReq.week_key?{week_key:recommendReq.week_key}:{}),...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed
}
const liveSim=!diff.items.length&&autoSwitch&&recResult?.sim?.mode==="simulate_tower"?recResult.sim:(await twReqCo(gameData,{...baseSimReq,box:liveBox}))
let autoSwitchAlert=null
if(!autoSwitch){const onSim=(await twReqCo(gameData,{...baseSimReq,box:liveBox,auto_switch:true}))
const liveAvgFloor= +liveSim.avg_floor||0
const onAvgFloor= +onSim.avg_floor||0
if(onAvgFloor>liveAvgFloor + 0.3)autoSwitchAlert={liveAvg:liveAvgFloor,onAvg:onAvgFloor,deltaAvg:onAvgFloor - liveAvgFloor}
}
let pausedRunInfo=null
const pausedRun=recommendReq.paused_run
if(pausedRun?.box?.length){const pausedSim=(await twReqCo(gameData,{...baseSimReq,start_floor:pausedRun.startFloor,preserve_first_n:pausedRun.preserveFirstN,box:pausedRun.box
}))
pausedRunInfo={startFloor:pausedRun.startFloor,aliveCount:pausedRun.aliveCount,totalCount:pausedRun.totalCount,avgFloor: +pausedSim.avg_floor||0,p10Floor:pausedSim.p10_floor??0,p90Floor:pausedSim.p90_floor??0,avgBp: +pausedSim.avg_bp||0
}
}
if(!diff.items.length)return{...buildSilentResult("already_optimal","avg_floor","期望层数"),liveSim,autoSwitchAlert,pausedRunInfo}
const optSim=(await twReqCo(gameData,{...baseSimReq,box:optBox}))
const liveVal=Number(liveSim.avg_floor||0)
let optVal=Number(optSim.avg_floor||0)
const originalOptVal=optVal
let deltaVal=optVal - liveVal
const minGain=options.minGain!=null?Number(options.minGain):Math.max(1.0,liveVal*0.012)
const hasUnbanDamaging=diff.items.some(item=>item.toUnbanDamaging?.length>0)
const gainOk=deltaVal>=minGain
let items=[]
if(gainOk){const statusDiffUids=new Set(diff.items.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){let currentBox=optBox.map(entry=>({...entry,ban:[...(entry.ban||[])]}))
for(let i=0;i<currentBox.length;i++){const physicalUid=String(currentBox[i].source_uid||String(currentBox[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialBox=currentBox.slice()
trialBox[i]={...currentBox[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=(await twReqCo(gameData,{...baseSimReq,box:trialBox}))
const trialVal=Number(trialSim.avg_floor||0)
if(trialVal>=originalOptVal - 0.3 - 1e-9&&trialVal - liveVal>=minGain){currentBox=trialBox
optVal=trialVal
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){deltaVal=optVal - liveVal
}
}
items=applyPrunedStatusItems(diff.items,prunedStatusUids,false)
}else if(hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(diff.items)
}
const showAlert=gainOk||hasUnbanDamaging
return{showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,reason:gainOk?"gain":hasUnbanDamaging?"unban_damaging":"no_substantial_gain",metricKind:"avg_floor",metricLabel:"期望层数",liveText:`${liveVal.toFixed(1)} 层`,optText:`${optVal.toFixed(1)} 层`,deltaText:`${deltaVal>=0?"+":""}${deltaVal.toFixed(1)} 层`,liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal,optVal,deltaVal,items:showAlert?items:[],diffItems:diff.items,liveSim,autoSwitchAlert,pausedRunInfo
}
}
if(reqMode==="recommend_bloc"){const team=Array.isArray(recResult.team)?recResult.team:[]
if(!team.length)return buildSilentResult("empty","avg_total_damage","期望伤害")
const diff=diffTeamStatusBans(gameData,team,liveBansByUid,moveNamesZh,null,{isBloc:true})
const reuseRecSim=Boolean(recResult?.sim&&Number(recResult.sim.runs)>0&&options.runs==null)
const effectiveRuns=reuseRecSim?Math.trunc(Number(recResult.sim.runs)):runs
const effectiveSeed=reuseRecSim?Math.trunc(Number(recResult.sim.seed??seed)):seed
const baseSimReq={boss_id:recommendReq.boss_id,taste:recommendReq.taste,...(recommendReq.ally_shiny_bonus!=null?{ally_shiny_bonus:recommendReq.ally_shiny_bonus}:{}),runs:effectiveRuns,seed:effectiveSeed
}
const blocNukeItems=[]
const damagingBanKeysByIndex=team.map(teamMon=>{const species=gameData.getSpecies(teamMon.id)
const damagingKeys=new Set()
if(species&&Array.isArray(species.learnDamaging)){for(const learnEntry of species.learnDamaging){const move=gameData.moves[learnEntry.moveIdx]
if(move?.key)damagingKeys.add(move.key)
}
}
const recommendedDamaging=(Array.isArray(teamMon.ban)?teamMon.ban:[]).filter(moveKey=>damagingKeys.has(moveKey))
if(recommendedDamaging.length){const physicalUid=String(teamMon.source_uid||String(teamMon.uid||"").replace(/:unequip$/,""))
const liveBanSet=new Set(Array.isArray(liveBansByUid[physicalUid])?liveBansByUid[physicalUid]:[])
blocNukeItems.push({uid:physicalUid,id:teamMon.id,nameZh:species?.nameZh||species?.name_zh||species?.name||`#${teamMon.id}`,moves:recommendedDamaging.sort().map(moveKey=>({key:moveKey,nameZh:moveNamesZh[moveKey]||moveKey,active:liveBanSet.has(moveKey)}))
})
}
return new Set(recommendedDamaging)
})
const optSim=blocNukeItems.length||diff.items.length?(reuseRecSim?recResult.sim:simulateBlocFromRequest(gameData,{...baseSimReq,team:diff.optTeamSpecs})):null
let blocNukeAlert=null
if(blocNukeItems.length){const noNukeTeamSpecs=diff.optTeamSpecs.map((spec,idx)=>({...spec,ban:(spec.ban||[]).filter(moveKey=>!damagingBanKeysByIndex[idx].has(moveKey))
}))
const noNukeSim=simulateBlocFromRequest(gameData,{...baseSimReq,team:noNukeTeamSpecs})
const noNukeDamage=Number(noNukeSim.avg_total_damage||0)
const optDamage=Number(optSim.avg_total_damage||0)
blocNukeAlert={title:"首领专属增伤禁招（打其他玩法记得解禁）",items:blocNukeItems,noNukeDmg:noNukeDamage,optDmg:optDamage,deltaDmg:optDamage - noNukeDamage,noNukeStep:formatBlocProgress(noNukeSim,gameData),optStep:formatBlocProgress(optSim,gameData)
}
}
const nonNukeDiffs=diff.items.filter(item=>item.toBan?.length||item.toUnban?.length||item.toUnbanDamaging?.length)
if(!nonNukeDiffs.length){return{...buildSilentResult("already_optimal","avg_total_damage","期望伤害"),hasDiff:diff.items.length>0,diffItems:diff.items,blocNukeAlert
}
}
const liveStatusSpecs=diff.liveTeamSpecs.map((spec,idx)=>({...spec,ban:Array.from(new Set([...(spec.ban||[]).filter(moveKey=>!damagingBanKeysByIndex[idx].has(moveKey)),...damagingBanKeysByIndex[idx]]))
}))
const liveSim=simulateBlocFromRequest(gameData,{...baseSimReq,team:liveStatusSpecs})
const liveVal=Number(liveSim.avg_total_damage||0)
let optVal=Number(optSim.avg_total_damage||0)
const originalOptVal=optVal
let deltaVal=optVal - liveVal
const minGain=options.minGain!=null?Number(options.minGain):Math.max(5000,liveVal*0.015)
const hasUnbanDamaging=nonNukeDiffs.some(item=>item.toUnbanDamaging?.length>0)
const gainOk=deltaVal>=minGain
let items=[]
if(gainOk){const statusDiffUids=new Set(nonNukeDiffs.filter(item=>item.toBan?.length||item.toUnban?.length).map(item=>String(item.uid)))
const prunedStatusUids=new Set()
if(statusDiffUids.size>=2){const tolerance=Math.max(1500,originalOptVal*0.003)
let currentSpecs=diff.optTeamSpecs.map(spec=>({...spec,ban:[...(spec.ban||[])]}))
for(let i=0;i<currentSpecs.length;i++){const physicalUid=String(currentSpecs[i].source_uid||String(currentSpecs[i].uid||"").replace(/:unequip$/,""))
if(!statusDiffUids.has(physicalUid))continue
const trialSpecs=currentSpecs.slice()
trialSpecs[i]={...currentSpecs[i],ban:diff.liveCleanByUid[physicalUid]||[]}
const trialSim=simulateBlocFromRequest(gameData,{...baseSimReq,team:trialSpecs})
const trialVal=Number(trialSim.avg_total_damage||0)
if(trialVal>=originalOptVal - tolerance&&trialVal - liveVal>=minGain){currentSpecs=trialSpecs
optVal=trialVal
prunedStatusUids.add(physicalUid)
}
}
if(prunedStatusUids.size>0){deltaVal=optVal - liveVal
}
}
items=applyPrunedStatusItems(nonNukeDiffs,prunedStatusUids,true)
}else if(hasUnbanDamaging){items=filterUnbanDamagingOnlyItems(nonNukeDiffs)
}
const showAlert=gainOk||hasUnbanDamaging
return{showAlert,hasUnbanDamaging,hasDiff:diff.items.length>0,reason:gainOk?"gain":hasUnbanDamaging?"unban_damaging":"no_substantial_gain",metricKind:"avg_total_damage",metricLabel:"期望伤害",liveText:formatDamageZh(liveVal),optText:formatDamageZh(optVal),deltaText:`${deltaVal>=0?"+":""}${formatDamageZh(deltaVal)}`,liveWinRate:null,optWinRate:null,deltaWinRate:0,liveVal,optVal,deltaVal,items:showAlert?items:[],diffItems:diff.items,blocNukeAlert
}
}
return buildSilentResult("unsupported_mode")
}
async function attachUndergroundAdviceToResultCo(gameData,recommendReq,result,options=null){if(!result||String(recommendReq?.mode||"")!=="recommend_underground")return result
const recommendedTeam=Array.isArray(result.team)?result.team:[]
if(recommendedTeam.length!==3)return result
let effectiveTeam=recommendedTeam
const hasPostSyncContext=Boolean(options&&typeof options==="object"&&(options.banAlert||options.liveBansByUid))
if(hasPostSyncContext){const liveBansByUid=options.liveBansByUid&&typeof options.liveBansByUid==="object"?options.liveBansByUid:{}
const banAlert=options.banAlert||null
const ownMons=recommendedTeam.filter(tm=>tm&&!tm.is_lent&&!String(tm.source_uid||tm.uid||"").startsWith("f:"))
const liveMonMap=new Map(ownMons.map(tm=>[String(tm.source_uid||tm.uid||"").replace(/:unequip$/,""),tm]))
const syncTasks=buildTeamBanSyncTasks({gd:gameData,team:ownMons,banAlert,liveBansByUid,liveMonByUid:liveMonMap,isBloc:false,isWorldBoss:false
})
const opsByUid=new Map(syncTasks)
effectiveTeam=recommendedTeam.map(m=>{if(!m||m.is_lent||String(m.source_uid||m.uid||"").startsWith("f:"))return{...m,ban:[]}
const uid=String(m.source_uid||m.uid||"").replace(/:unequip$/,"")
const banSet=new Set(Array.isArray(liveBansByUid[uid])?liveBansByUid[uid]:Array.isArray(m.ban)?m.ban:[])
for(const[moveKey,shouldBan]of opsByUid.get(uid)||[]){if(shouldBan)banSet.add(moveKey)
else banSet.delete(moveKey)
}
return{...m,ban:[...banSet].sort()}
})
}
const meta=recommendReq.ug_start_meta||{}
const candidateFloors=Array.isArray(meta.candidateFloors)&&meta.candidateFloors.length?meta.candidateFloors:[1]
const ugAdvice=(await evaluateUndergroundStartFloorsCo(gameData,{team:effectiveTeam,themeTypes:Array.isArray(recommendReq.theme_types)?recommendReq.theme_types:meta.themeTypes||["normal","bug","flying"],candidateFloors,maxDex:recommendReq.max_dex??meta.maxDex??721,isNight:Boolean(recommendReq.is_night??meta.isNight),kalosUnlocked:meta.kalosUnlocked!=null?Boolean(meta.kalosUnlocked):true,arceusUnlocked:recommendReq.arceus_unlocked!=null?Boolean(recommendReq.arceus_unlocked):Boolean(meta.arceusUnlocked),hasUncollectedPlates:Boolean(meta.hasUncollectedPlates),uncollectedEvoSinnohRatio:meta.uncollectedEvoSinnohRatio??0,uncollectedEvoCrossRatio:meta.uncollectedEvoCrossRatio??0,regionXpMult:recommendReq.region_xp_mult??meta.regionXpMult,allyLevelCap:recommendReq.ally_level_cap??meta.allyLevelCap,objective:meta.objective==="depth"?"depth":"value",runs:200,seed:recommendReq.seed||42
}))
if(ugAdvice){result.ug_advice=ugAdvice
result.ug_effective_team=effectiveTeam
}
return result
}
function planUndergroundExpeditions(gameData,ugPlanReq,opts=null){const emitProgress=(pct,label)=>{if(typeof opts?.onProgress==="function")opts.onProgress({pct,label})
}
if(!ugPlanReq||!Array.isArray(ugPlanReq.idleBays)){return{strategy:"total_value",remainingRuns:0,totalExpectedValue:0,reservedCarryCount:0,bays:[]}
}
const strategy=ugPlanReq.strategy==="max_depth"?"max_depth":"total_value"
const objective=strategy==="max_depth"?"depth":"value"
const isDeep=ugPlanReq.searchDepth==="deep"
const recRuns=isDeep?40:20
const adviceRuns=isDeep?32:16
const swapRuns=isDeep?24:12
const remainingRuns=Math.max(0,Math.trunc(Number(ugPlanReq.remainingRuns)||0))
const liveBansByUid=ugPlanReq.liveBansByUid||{}
const moveNamesZh=opts?.moveNamesZh||{}
const bayResultsMap=new Map()
const lockedValidBays=[]
const unlockedBays=[]
for(const bayInfo of ugPlanReq.idleBays){if(bayInfo.ignored){bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,ignored:true,locked:false,status:"ignored",reason:"已忽略",currentUids:Array.isArray(bayInfo.currentUids)?bayInfo.currentUids.slice():[],team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
}else if(bayInfo.locked&&Array.isArray(bayInfo.lockedTeam)&&bayInfo.lockedTeam.length===3){lockedValidBays.push(bayInfo)
}else{unlockedBays.push(bayInfo)
}
}
emitProgress(8,"评估锁定槽位与剩余次数")
const liveFriendCounts={...(ugPlanReq.friendUsedCounts||{})}
let runsLeftForLocked=remainingRuns
let lockedCountUsed=0
for(const bayInfo of lockedValidBays){if(runsLeftForLocked<=0){bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,locked:true,status:"skipped_no_runs",reason:"今日剩余次数不足，本轮无需派发",team:bayInfo.lockedTeam,advice:null,value:0,avgFloor:0,lootBonus:maxTeamLootBonus(bayInfo.lockedTeam),banAlert:null
})
continue
}
runsLeftForLocked--
lockedCountUsed++
for(const m of bayInfo.lockedTeam){if(!m||(!m.is_lent&&!m.lent&&!String(m.source_uid||m.uid||"").startsWith("f:")))continue
const fid=extractLentFriendId(m.source_uid||m.uid,m)
if(fid)liveFriendCounts[fid]=(liveFriendCounts[fid]||0) + 1
}
const advice=evalUgTeamAtFloors(gameData,bayInfo.lockedTeam,bayInfo.themeTypes,ugPlanReq,200,objective)
const pickedEval=advice?.evaluations?.find(e=>e.startFloor===advice.recommendedFloor)||advice?.evaluations?.[0]||null
bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,locked:true,status:"locked",team:bayInfo.lockedTeam,advice,value:Number(pickedEval?.value??advice?.value??0),avgFloor:Number(pickedEval?.avgFloor??0),lootBonus:maxTeamLootBonus(bayInfo.lockedTeam),banAlert:null
})
}
const effectiveRuns=Math.max(0,remainingRuns - lockedCountUsed)
const dispatchCap=Math.min(unlockedBays.length,effectiveRuns)
if(dispatchCap===0){for(const bayInfo of unlockedBays){bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,locked:false,status:"skipped_no_runs",reason:"今日剩余次数不足，本轮无需派发",team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
}
}else{let availOwn=Array.isArray(ugPlanReq.candidatePool)?ugPlanReq.candidatePool.slice():[]
let availFriends=(Array.isArray(ugPlanReq.friendCandidates)?ugPlanReq.friendCandidates:[]).filter(m=>{const fid=extractLentFriendId(m.source_uid||m.uid,m)
return!fid||(liveFriendCounts[fid]||0)<UG_FRIEND_DAILY_BORROW_MAX
})
let reservedCarryCount=0
const removeUsed=team=>{const usedSet=new Set(team.map(m=>String(m.source_uid||m.uid)))
for(const m of team){if(!m||(!m.is_lent&&!m.lent&&!String(m.source_uid||m.uid||"").startsWith("f:")))continue
const fid=extractLentFriendId(m.source_uid||m.uid,m)
if(fid)liveFriendCounts[fid]=(liveFriendCounts[fid]||0) + 1
}
availOwn=availOwn.filter(m=>!usedSet.has(String(m.source_uid||m.uid)))
availFriends=availFriends.filter(m=>{const uid=String(m.source_uid||m.uid)
if(usedSet.has(uid))return false
const fid=extractLentFriendId(uid,m)
return!fid||(liveFriendCounts[fid]||0)<UG_FRIEND_DAILY_BORROW_MAX
})
}
const plannedEntries=[]
if(strategy==="max_depth"){const pending=unlockedBays.slice()
for(let step=0;step<dispatchCap&&pending.length>0;step++){emitProgress(15 + Math.round((step / Math.max(1,dispatchCap))*65),`极限冲层求解第 ${step + 1}/${dispatchCap} 槽`)
let bestIdx= -1
let bestPack=null
for(let i=0;i<pending.length;i++){const bayInfo=pending[i]
const ownScored=scoreOwnPoolForBay(gameData,availOwn,bayInfo,ugPlanReq,"depth",recRuns,adviceRuns)
if(!ownScored)continue
const fullScored=maybeInjectBestFriendMon(gameData,ownScored,availFriends,bayInfo,ugPlanReq,"depth",swapRuns)
if(!bestPack||fullScored.avgFloor>bestPack.avgFloor + 0.05||(Math.abs(fullScored.avgFloor - bestPack.avgFloor)<=0.05&&fullScored.value>bestPack.value)){bestIdx=i
bestPack=fullScored
}
}
if(bestIdx<0||!bestPack)break
const chosenBay=pending.splice(bestIdx,1)[0]
removeUsed(bestPack.team)
plannedEntries.push({bayInfo:chosenBay,...bestPack})
}
for(const skippedBay of pending){bayResultsMap.set(skippedBay.bay,{bay:skippedBay.bay,themeKey:skippedBay.themeKey,themeNameZh:skippedBay.themeNameZh,themeTypes:skippedBay.themeTypes,locked:false,status:unlockedBays.length>dispatchCap?"skipped_no_runs":"skipped_no_mons",reason:unlockedBays.length>dispatchCap?"今日剩余次数不足，本轮无需派发":"可用未占用宝可梦不足 3 只",team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
}
}else{const totalTeamsPossible=Math.min(effectiveRuns,Math.floor(availOwn.length / 3))
const futureBatches=effectiveRuns>dispatchCap?Math.max(0,Math.min(totalTeamsPossible - dispatchCap,6)):0
let workingOwn=availOwn.slice()
const reservedCarries=[]
if(futureBatches>0&&availOwn.length>=(dispatchCap + futureBatches)*3){const rankedByPower=availOwn.slice().sort((a,b)=>monPowerScore(gameData,b) - monPowerScore(gameData,a))
const reserveSet=new Set()
for(let i=0;i<futureBatches;i++){const pick=rankedByPower[dispatchCap + i]
if(pick){reserveSet.add(String(pick.source_uid||pick.uid))
reservedCarries.push(pick)
}
}
if(reserveSet.size>0&&availOwn.length - reserveSet.size>=dispatchCap*3){workingOwn=availOwn.filter(m=>!reserveSet.has(String(m.source_uid||m.uid)))
reservedCarryCount=reserveSet.size
}
}
const pending=unlockedBays.slice()
if(pending.length>dispatchCap){emitProgress(16,"剩余次数少于空闲槽，优选高收益主题槽")
const rankedBays=[]
for(const bayInfo of pending){const preview=scoreOwnPoolForBay(gameData,workingOwn,bayInfo,ugPlanReq,"value",Math.max(12,Math.floor(recRuns*0.7)),Math.max(10,Math.floor(adviceRuns*0.7)))
rankedBays.push({bayInfo,score:preview?.value||0})
}
rankedBays.sort((a,b)=>b.score - a.score)
const keepSet=new Set(rankedBays.slice(0,dispatchCap).map(x=>x.bayInfo.bay))
for(const item of rankedBays.slice(dispatchCap)){bayResultsMap.set(item.bayInfo.bay,{bay:item.bayInfo.bay,themeKey:item.bayInfo.themeKey,themeNameZh:item.bayInfo.themeNameZh,themeTypes:item.bayInfo.themeTypes,locked:false,status:"skipped_no_runs",reason:"今日剩余次数不足，本轮无需派发",team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
}
pending.length=0
for(const item of rankedBays){if(keepSet.has(item.bayInfo.bay))pending.push(item.bayInfo)
}
}
const poolForAssign=workingOwn.slice()
const dropFromWorking=team=>{const usedSet=new Set(team.map(m=>String(m.source_uid||m.uid)))
for(let i=poolForAssign.length - 1;i>=0;i--){if(usedSet.has(String(poolForAssign[i].source_uid||poolForAssign[i].uid)))poolForAssign.splice(i,1)
}
removeUsed(team)
}
const usedSeedIds=new Set()
const rankedCurrentPool=poolForAssign.slice().sort((a,b)=>monPowerScore(gameData,b) - monPowerScore(gameData,a))
const carrySeeds=reservedCarryCount>0?rankedCurrentPool.slice(0,pending.length):[]
for(let step=0;step<pending.length;step++){emitProgress(25 + Math.round((step / Math.max(1,pending.length))*45),`总收益优化第 ${step + 1}/${pending.length} 槽`)
const bayInfo=pending[step]
let subPool=poolForAssign
if(reservedCarryCount>0&&carrySeeds.length===pending.length){const otherSeeds=new Set(carrySeeds.filter((m,idx)=>idx!==step&&!usedSeedIds.has(String(m.source_uid||m.uid))).map(m=>String(m.source_uid||m.uid)))
const filtered=poolForAssign.filter(m=>!otherSeeds.has(String(m.source_uid||m.uid)))
if(filtered.length>=3)subPool=filtered
}
const ownScored=scoreOwnPoolForBay(gameData,subPool,bayInfo,ugPlanReq,"value",recRuns,adviceRuns)
if(!ownScored){bayResultsMap.set(bayInfo.bay,{bay:bayInfo.bay,themeKey:bayInfo.themeKey,themeNameZh:bayInfo.themeNameZh,themeTypes:bayInfo.themeTypes,locked:false,status:"skipped_no_mons",reason:"可用未占用宝可梦不足 3 只",team:[],advice:null,value:0,avgFloor:0,lootBonus:0,banAlert:null
})
continue
}
const fullScored=maybeInjectBestFriendMon(gameData,ownScored,availFriends,bayInfo,ugPlanReq,"value",swapRuns)
for(const m of fullScored.team)usedSeedIds.add(String(m.source_uid||m.uid))
dropFromWorking(fullScored.team)
plannedEntries.push({bayInfo,...fullScored})
}
const nearFloors=(...advs)=>{
const all=ugPlanReq.candidateFloors
const keep=new Set()
for(const adv of advs){
const i=all.indexOf(Number(adv?.recommendedFloor))
if(i<0)return ugPlanReq
for(let k=i - 1;k<=i + 1;k++)if(k>=0&&k<all.length)keep.add(all[k])
}
const reach=Math.min(...advs.map(adv=>{
const ev=adv?.evaluations?.find(e=>e.startFloor===adv.recommendedFloor)
return Number(ev?.p10Floor)||0
}))
return{...ugPlanReq,candidateFloors:all.filter(f=>keep.has(f)),easyBelow:Math.max(0,reach - 20)}
}
if(plannedEntries.length>=2){emitProgress(74,"执行跨槽位交换局部调优")
for(const entry of plannedEntries){const baseAdv=evalUgTeamAtFloors(gameData,entry.team,entry.bayInfo.themeTypes,ugPlanReq,swapRuns,"value")
const baseEv=baseAdv?.evaluations?.find(e=>e.startFloor===baseAdv.recommendedFloor)||baseAdv?.evaluations?.[0]
entry.advice=baseAdv
entry.value=Number(baseEv?.value??baseAdv?.value??entry.value??0)
entry.avgFloor=Number(baseEv?.avgFloor??entry.avgFloor??0)
}
for(let a=0;a<plannedEntries.length;a++){for(let b=a + 1;b<plannedEntries.length;b++){let improved=true
let guard=0
while(improved&&guard<4){guard++
improved=false
const ea=plannedEntries[a]
const eb=plannedEntries[b]
const baseSum=ea.value + eb.value
let bestSwap=null
const options=[]
const valueOf=adv=>Number((adv?.evaluations?.find(e=>e.startFloor===adv.recommendedFloor)||adv?.evaluations?.[0])?.value||0)
for(let ia=0;ia<3;ia++){for(let ib=0;ib<3;ib++){const ta=ea.team.slice()
const tb=eb.team.slice()
const tmp=ta[ia]
ta[ia]=tb[ib]
tb[ib]=tmp
if(!ugTeamIsLegal(ta,gameData)||!ugTeamIsLegal(tb,gameData))continue
const quickA=evalUgTeamAtFloors(gameData,ta,ea.bayInfo.themeTypes,nearFloors(ea.advice),4,"value")
const quickB=evalUgTeamAtFloors(gameData,tb,eb.bayInfo.themeTypes,nearFloors(eb.advice),4,"value")
options.push({ta,tb,quick:valueOf(quickA) + valueOf(quickB)})
}
}
options.sort((x,y)=>y.quick - x.quick)
{
for(const{ta,tb}of options.slice(0,isDeep?5:3)){
const advA=evalUgTeamAtFloors(gameData,ta,ea.bayInfo.themeTypes,nearFloors(ea.advice),swapRuns,"value")
const advB=evalUgTeamAtFloors(gameData,tb,eb.bayInfo.themeTypes,nearFloors(eb.advice),swapRuns,"value")
const evA=advA?.evaluations?.find(e=>e.startFloor===advA.recommendedFloor)||advA?.evaluations?.[0]
const evB=advB?.evaluations?.find(e=>e.startFloor===advB.recommendedFloor)||advB?.evaluations?.[0]
const sumVal=Number(evA?.value??advA?.value??0) + Number(evB?.value??advB?.value??0)
if(sumVal>baseSum + 1e-3&&(!bestSwap||sumVal>bestSwap.sumVal)){bestSwap={sumVal,ta,tb,advA,advB,valA:Number(evA?.value??advA?.value??0),valB:Number(evB?.value??advB?.value??0),floorA:Number(evA?.avgFloor??0),floorB:Number(evB?.avgFloor??0)
}
}
}
}
if(bestSwap){ea.team=bestSwap.ta
ea.advice=bestSwap.advA
ea.value=bestSwap.valA
ea.avgFloor=bestSwap.floorA
eb.team=bestSwap.tb
eb.advice=bestSwap.advB
eb.value=bestSwap.valB
eb.avgFloor=bestSwap.floorB
improved=true
}
}
}
}
}
// 每个槽位逐格试换还没用上的宝可梦：先少量场次筛，再加场次确认，确实更好才换
if(plannedEntries.length&&poolForAssign.length){
emitProgress(80,"逐格试换更合适的宝可梦")
const uidOf=m=>String(m.source_uid||m.uid)
const isLentMon=m=>Boolean(m.is_lent||m.lent||String(m.uid||"").startsWith("f:"))
const pick=adv=>adv?.evaluations?.find(e=>e.startFloor===adv.recommendedFloor)||adv?.evaluations?.[0]||null
const confirmRuns=isDeep?96:48
const width=isDeep?14:8
for(const entry of plannedEntries){
const themeTypes=entry.bayInfo.themeTypes
for(let round=0;round<(isDeep?3:2);round++){
const ranked=rankUgPoolForTheme(gameData,poolForAssign,themeTypes,ugPlanReq.maxDex,Boolean(ugPlanReq.isNight),Math.max(1,Math.round(entry.avgFloor||1))).slice(0,width)
const near=nearFloors(entry.advice)
const baseAdv=evalUgTeamAtFloors(gameData,entry.team,themeTypes,near,swapRuns,"value")
const baseVal=Number(pick(baseAdv)?.value||0)
const tries=[]
const quick=[]
for(const cand of ranked){
for(let slot=0;slot<3;slot++){
if(isLentMon(entry.team[slot]))continue
const trial=entry.team.slice()
trial[slot]={...cand,ban:[]}
if(!ugTeamIsLegal(trial,gameData))continue
const adv=evalUgTeamAtFloors(gameData,trial,themeTypes,near,4,"value")
quick.push({trial,slot,cand,val:Number(pick(adv)?.value||0)})
}
}
quick.sort((x,y)=>y.val - x.val)
for(const item of quick.slice(0,isDeep?12:7)){
const adv=evalUgTeamAtFloors(gameData,item.trial,themeTypes,near,swapRuns,"value")
item.val=Number(pick(adv)?.value||0)
if(item.val>baseVal)tries.push(item)
}
if(!tries.length)break
tries.sort((x,y)=>y.val - x.val)
const sureBase=evalUgTeamAtFloors(gameData,entry.team,themeTypes,near,confirmRuns,"value")
let best={adv:sureBase,val:Number(pick(sureBase)?.value||0)*1.01,item:null}
for(const item of tries.slice(0,4)){
const adv=evalUgTeamAtFloors(gameData,item.trial,themeTypes,near,confirmRuns,"value")
const val=Number(pick(adv)?.value||0)
if(val>best.val)best={adv,val,item}
}
if(!best.item)break
const dropped=entry.team[best.item.slot]
const at=poolForAssign.findIndex(m=>uidOf(m)===uidOf(best.item.cand))
const back=(ugPlanReq.candidatePool||[]).find(m=>uidOf(m)===uidOf(dropped))
if(at>=0)poolForAssign.splice(at,1)
if(back)poolForAssign.push(back)
entry.team=best.item.trial
entry.advice=best.adv
entry.value=best.val
entry.avgFloor=Number(pick(best.adv)?.avgFloor||0)
}
}
}
}
emitProgress(90,"校验各槽位最优出发层与变化技")
for(const entry of plannedEntries){const banAlert=evaluateSideModeBanOptimizationAlert(gameData,{mode:"recommend_underground",theme_types:entry.bayInfo.themeTypes,start_floor:entry.advice?.recommendedFloor||1,max_floor:Math.min(1000,Number(gameData?.cfg?.ugFloors)||1000),max_dex:ugPlanReq.maxDex,is_night:Boolean(ugPlanReq.isNight),arceus_unlocked:Boolean(ugPlanReq.arceusUnlocked),seed:ugPlanReq.seed + entry.bayInfo.bay*31
},{team:entry.team,sim:null},liveBansByUid,moveNamesZh,{runs:Math.max(20,adviceRuns),seed:ugPlanReq.seed + entry.bayInfo.bay*31}
)
const opsByUid=new Map()
if(banAlert?.showAlert){const liveMonMap=new Map(entry.team.filter(tm=>tm&&!tm.is_lent&&!String(tm.uid||"").startsWith("f:")).map(tm=>[String(tm.source_uid||tm.uid||""),tm]))
const syncTasks=buildTeamBanSyncTasks({gd:gameData,team:entry.team.filter(tm=>tm&&!tm.is_lent&&!String(tm.uid||"").startsWith("f:")),banAlert,liveBansByUid,liveMonByUid:liveMonMap,isBloc:false,isWorldBoss:false
})
for(const[uid,ops]of syncTasks)opsByUid.set(uid,ops)
}
const effectiveTeam=entry.team.map(m=>{if(!m||m.is_lent||String(m.uid||"").startsWith("f:"))return{...m,ban:[]}
const uid=String(m.source_uid||m.uid||"")
const banSet=new Set(Array.isArray(liveBansByUid[uid])?liveBansByUid[uid]:[])
for(const[moveKey,shouldBan]of opsByUid.get(uid)||[]){if(shouldBan)banSet.add(moveKey)
else banSet.delete(moveKey)
}
return{...m,ban:[...banSet].sort()}
})
const advice=evalUgTeamAtFloors(gameData,effectiveTeam,entry.bayInfo.themeTypes,ugPlanReq,200,objective)
const pickedEval=advice?.evaluations?.find(e=>e.startFloor===advice.recommendedFloor)||advice?.evaluations?.[0]||null
bayResultsMap.set(entry.bayInfo.bay,{bay:entry.bayInfo.bay,themeKey:entry.bayInfo.themeKey,themeNameZh:entry.bayInfo.themeNameZh,themeTypes:entry.bayInfo.themeTypes,locked:false,status:"planned",team:effectiveTeam,advice,value:Number(pickedEval?.value??advice?.value??entry.value??0),avgFloor:Number(pickedEval?.avgFloor??entry.avgFloor??0),lootBonus:maxTeamLootBonus(effectiveTeam),banAlert
})
}
ugPlanReq._reservedCarryCount=reservedCarryCount
}
const orderedBays=ugPlanReq.idleBays.map(b=>bayResultsMap.get(b.bay)).filter(Boolean)
const totalExpectedValue=orderedBays.reduce((acc,b)=>acc + (b.status==="planned"||b.status==="locked"?Number(b.value)||0:0),0)
emitProgress(99,"地下通道规划完成")
return{strategy,remainingRuns,perDay:ugPlanReq.perDay||remainingRuns,sentToday:ugPlanReq.sentToday||0,reservedCarryCount:ugPlanReq._reservedCarryCount||0,totalExpectedValue,bays:orderedBays
}
}
return{
evalUgTeamAtFloors,
planUndergroundExpeditionsCo,
evaluateUndergroundStartFloorsCo,
evaluateSideModeBanOptimizationAlertCo,
attachUndergroundAdviceToResultCo,SPEED_FARM_MIN_WIN_RATE,VALID_REGIONS,SHINY_DEX_QUEST_EXCL,SHINY_DEX_LEGEND_EXCL,REGION_ZH,RANK_ROMAN,BLOC_ROMAN,MIN_BAN_GAIN,LOW_WIN_RATE_THRESHOLD,TASTE_LABELS_ZH,TYPE_ZH,createMapControlMutex,normRegionKey,baseSpeciesId,speciesRegion,formatDexBadge,computeRegionShinyBonuses,collectBusyUids,parisDateKey,towerWeekKey,computePlayerMaxDex,isArceusUnlocked,formatBlocProgress,collectUndergroundExclusions,collectWorldBossExclusions,buildTowerCandidatePoolFromSave,buildPausedTowerRunSpecFromSave,makeRaidBattleSpec,isMonAllowedByLink,buildGlobalCandidatePool,buildCandidatePoolFromSave,resolveChapterStarterKey,detectStoryContextFromSave,parseSpriteSpeciesId,resolveUndergroundTheme,detectEvtContextFromTrigger,stageSupportsSpeedFarm,evaluateSpeedStrategyState,resolveRegionXpMult,computeUndergroundAllyLevelCap,summarizeTeamGrowthDiffs,isBlocZoneHpPenaltyActive,buildTeamBanSyncTasks,buildStageRequest,diffTeamStatusBans,evaluateBanOptimizationAlert,evaluateSideModeBanOptimizationAlert,UG_START_FLOOR_UNLOCKS,UG_GEM_SHARD_PRICES,UG_RARE_CANDY_SHARD_VALUE,UG_UNCOLLECTED_PLATE_SHARD_VALUE,UG_UNCOLLECTED_EVO_SHARD_VALUE,UG_FRIEND_LOOT_BONUSES,readUndergroundQuotaState,isRegionClearedBySave,getUnlockedUndergroundStartFloors,isKalosUnlocked,computeUndergroundTripValue,formatUndergroundDurationZh,formatUndergroundStartAdviceZh,selectOptimalUndergroundStartFloor,buildUndergroundStartEvalRequest,evaluateUndergroundStartFloors,summarizeUndergroundExpectedLoot,formatUndergroundGeodeBreakdownZh,ugTeamsMatchForAdvice,attachUndergroundAdviceToResult,buildUndergroundPlannerRequest,planUndergroundExpeditions
}
})()
})(__wmods);
(function(__wmods){let cachedGd=null
function ensureGameData(packInput,pokemonNamesZh){if(cachedGd){if(pokemonNamesZh&&__wmods.data_loader.applyPokemonNamesZh){__wmods.data_loader.applyPokemonNamesZh(cachedGd,pokemonNamesZh)
}
return cachedGd
}
if(!packInput)throw new Error("Missing battle pack in worker")
const raw=typeof packInput==="string"?JSON.parse(packInput):packInput
cachedGd=__wmods.data_loader.loadGameData(raw,pokemonNamesZh?{pokemonNamesZh}:null)
return cachedGd
}
// ---- 帮手线程：只负责模拟主线程分派来的队伍 ----
const evalContexts=new Map()
function serveHelper(port){
port.onmessage=ev=>{
const d=ev.data||{}
if(d.t==="ping"){
port.postMessage({t:"hello"})
return
}
if(d.t==="part"){
try{
port.postMessage({t:"part",id:d.id,out:d.kind==="ugTeam"?__wmods.team_rec_core.evalUgTeamAtFloors(cachedGd,d.data.team,d.data.themeTypes,d.data.req,d.data.runs,d.data.objective):__wmods.side_modes.runSplitPart(cachedGd,d.kind,d.data,d.range)})
}catch(err){
port.postMessage({t:"part",id:d.id,error:String(err&&err.message||err)})
}
return
}
if(d.t!=="run")return
const out=[]
try{
let c=evalContexts.get(d.ctxId)
if(!c){
if(!d.ctx)throw new Error("missing context")
c={ctx:d.ctx,prepared:__wmods.teambuilder.prepareEvalContext(cachedGd,d.ctx),mons:new Map()}
evalContexts.set(d.ctxId,c)
if(evalContexts.size>6)evalContexts.delete(evalContexts.keys().next().value)
}
for(const pair of d.mons||[])c.mons.set(pair[0],pair[1])
for(const item of d.items){
const team=item.team.map(id=>c.mons.get(id))
out.push(__wmods.teambuilder.runEvalJob(cachedGd,c.ctx,c.prepared,team,d.off,d.runs,item.cut,d.stats))
}
port.postMessage({t:"done",job:d.job,slice:d.slice,out})
}catch(err){
port.postMessage({t:"fail",job:d.job,slice:d.slice,error:String(err&&err.message||err)})
}
}
}
// ---- 主搜索线程：把一批队伍切成小份分给空闲的帮手 ----
const helpers=[]
const partWaits=new Map()
let partSeq=0
const perRunMs={}
// 一批互不相干的任务分给帮手，谁先做完谁拿下一个
async function runBatch(kind,items){
const ready=helpers.filter(h=>h.ready)
if(ready.length<2)return null
const out=new Array(items.length)
let next=0
const feed=async h=>{
while(next<items.length){
const at=next++
const id=++partSeq
out[at]=await new Promise((resolve,reject)=>{
partWaits.set(id,{resolve,reject})
h.port.postMessage({t:"part",id,kind,data:items[at]})
})
}
}
try{
await Promise.all(ready.flatMap(h=>[feed(h),feed(h)]))
return out
}catch{
return null
}
}
// 一次模拟的 from..to 场分给帮手一起打；太小的不值得分，直接自己算
async function splitRuns(kind,data,from,to,runLocal){
const n=to - from
const known=perRunMs[kind]
const ready=helpers.filter(h=>h.ready)
if(n<1)return null
if(!ready.length||n<2||known===undefined||known*n<0.7){
const t0=performance.now()
const only=runLocal([from,to])
const ms=(performance.now() - t0) / n
perRunMs[kind]=known===undefined?ms:known*0.8 + ms*0.2
return[only]
}
const k=Math.min(ready.length + 1,n)
const size=n / k
const edge=i=>from + Math.round(size*i)
const jobs=[]
for(let i=1;i<k;i++){
const id=++partSeq
const range=[edge(i),edge(i + 1)]
jobs.push(new Promise((resolve,reject)=>{
partWaits.set(id,{resolve,reject})
ready[i - 1].port.postMessage({t:"part",id,kind,data,range})
}).catch(()=>runLocal(range)))
}
const t0=performance.now()
const mine=runLocal([edge(0),edge(1)])
const ms=(performance.now() - t0) / Math.max(1,edge(1) - edge(0))
perRunMs[kind]=known*0.8 + ms*0.2
return[mine,...await Promise.all(jobs)]
}
let currentJob=null
let jobSeq=0
function attachHelper(port){
const h={port,ready:false,busy:false,known:new Map(),msPerRun:0}
port.onmessage=ev=>{
const d=ev.data||{}
if(d.t==="hello"){
h.ready=true
if(currentJob)currentJob.feed(h)
return
}
if(d.t==="part"){
const w=partWaits.get(d.id)
partWaits.delete(d.id)
if(w)d.error?w.reject(new Error(d.error)):w.resolve(d.out)
return
}
h.busy=false
if(currentJob&&d.job===currentJob.id)currentJob.receive(h,d)
}
helpers.push(h)
port.postMessage({t:"ping"})
}
function monToken(m){
return`${m.uid}/${m.id}/${m.candIdx}/${m.shiny?1:0}/${m.unequipMega?1:0}/${m.level}/${m.rank}/${(m.banMoves||[]).join(".")}`
}
function nextTick(){
return new Promise(resolve=>{
const ch=new MessageChannel()
ch.port1.onmessage=()=>{
ch.port1.close()
resolve()
}
ch.port2.postMessage(0)
})
}
let jobQueue=Promise.resolve()
function evaluateJobs(spec){
if(spec.mc)return null
const run=jobQueue.then(()=>dispatchJob(spec))
jobQueue=run.catch(()=>{})
return run
}
async function dispatchJob(spec){
if(!helpers.length)return null
if(!helpers.some(h=>h.ready))await nextTick()
if(!helpers.some(h=>h.ready))return null
return new Promise(resolve=>{
const n=spec.teams.length
const results=new Array(n)
const best=spec.known.slice().sort((a,b)=>b - a)
const cutFor=i=>{
let base=spec.cutoff
if(spec.keep&&best.length>=spec.keep&&best[spec.keep - 1]>base)base=best[spec.keep - 1]
return base> -1e17?base + (spec.extra?spec.extra[i]:0): -1e18
}
let cursor=0
let open=0
let settled=false
const slices=new Map()
let sliceSeq=0
const job={id:++jobSeq}
let timer=0
const finish=value=>{
if(settled)return
settled=true
clearTimeout(timer)
if(currentJob===job)currentJob=null
resolve(value)
}
// 某个帮手卡住时不死等：剩下的由主线程自己算
const arm=()=>{
clearTimeout(timer)
timer=setTimeout(()=>{
for(const[,s]of slices){
const at=helpers.indexOf(s.h)
if(at>=0)helpers.splice(at,1)
}
finish(results)
},15000)
}
job.feed=h=>{
if(settled||h.busy||!h.ready||cursor>=n)return
const left=n - cursor
const active=Math.max(1,helpers.filter(x=>x.ready).length)
const perTeam=h.msPerRun*spec.runs
const size=Math.max(1,Math.min(perTeam>0?Math.ceil(20 / perTeam):1,Math.ceil(left / (active*2))))
const start=cursor
const end=Math.min(n,start + size)
cursor=end
let known=h.known.get(spec.ctx.id)
const firstTime=!known
if(!known){
known=new Set()
h.known.set(spec.ctx.id,known)
if(h.known.size>6)h.known.delete(h.known.keys().next().value)
}
const mons=[]
const items=[]
for(let i=start;i<end;i++){
items.push({
cut:cutFor(i),
team:spec.teams[i].map(m=>{
const id=monToken(m)
if(!known.has(id)){
known.add(id)
mons.push([id,m])
}
return id
})
})
}
const slice=++sliceSeq
slices.set(slice,{h,start,end,at:performance.now()})
open++
h.busy=true
h.port.postMessage({t:"run",job:job.id,slice,ctxId:spec.ctx.id,ctx:firstTime?spec.ctx:null,mons,items,off:spec.off,runs:spec.runs,stats:spec.stats})
}
job.receive=(h,d)=>{
const s=slices.get(d.slice)
if(!s)return
slices.delete(d.slice)
open--
arm()
if(d.t==="done"){
let used=0
for(let i=s.start;i<s.end;i++){
const r=d.out[i - s.start]
results[i]=r
used +=r.runs
if(spec.keep&&!r.aborted){
best.push(spec.objective(r) - (spec.extra?spec.extra[i]:0))
best.sort((a,b)=>b - a)
if(best.length>spec.keep)best.length=spec.keep
}
}
const ms=(performance.now() - s.at) / Math.max(1,used)
h.msPerRun=h.msPerRun?h.msPerRun*0.6 + ms*0.4:ms
}else{
const at=helpers.indexOf(h)
if(at>=0)helpers.splice(at,1)
}
if(cursor<n)for(const x of helpers)job.feed(x)
if(!open)finish(results)
}
currentJob=job
arm()
for(const h of helpers)job.feed(h)
if(!open)finish(null)
})
}

self.onmessage=async function(ev){
const msg=ev&&ev.data?ev.data:{}
if(msg.action==="help"){
try{
ensureGameData(msg.packJson||msg.pack,null)
serveHelper(msg.port)
}catch{}
return
}
if(msg.action==="attach"){
attachHelper(msg.port)
return
}
const reqId=msg.reqId
__wmods.side_modes.coop.split=splitRuns
__wmods.side_modes.coop.batch=helpers.length>1?runBatch:null
__wmods.side_modes.coop.batchSize=helpers.length*3
const t0=typeof performance!=="undefined"&&performance.now?performance.now():Date.now()
try{if(msg.action==="evaluate_ug_start"){const gd=ensureGameData(msg.packJson||msg.pack,msg.pokemonNamesZh)
const ugAdvice=await __wmods.team_rec_core.evaluateUndergroundStartFloorsCo(gd,msg.ugEvalReq)
const elapsedMs=(typeof performance!=="undefined"&&performance.now?performance.now():Date.now()) - t0
self.postMessage({reqId,ok:true,action:"evaluate_ug_start",ugAdvice,elapsedMs})
return
}
if(msg.action==="plan_underground"){const onProgress=info=>{const pct=Math.max(0,Math.min(99,Math.round(Number(info&&info.pct)||0)))
const label=info&&info.label?String(info.label):""
self.postMessage({reqId,type:"progress",pct,label})
}
onProgress({pct:2,label:"加载战斗数据"})
const gd=ensureGameData(msg.packJson||msg.pack,msg.pokemonNamesZh)
const ugPlan=await __wmods.team_rec_core.planUndergroundExpeditionsCo(gd,msg.ugPlanReq,{moveNamesZh:msg.moveNamesZh||{},onProgress
})
const elapsedMs=(typeof performance!=="undefined"&&performance.now?performance.now():Date.now()) - t0
self.postMessage({reqId,ok:true,action:"plan_underground",ugPlan,elapsedMs})
return
}
if(msg.action==="evaluate_bans"){const gd=ensureGameData(msg.packJson||msg.pack,msg.pokemonNamesZh)
const banAlert=msg.sideModeReq
?await __wmods.team_rec_core.evaluateSideModeBanOptimizationAlertCo(gd,msg.sideModeReq,msg.recResult||null,msg.liveBansByUid||{},msg.moveNamesZh||{},Object.assign({seed:msg.seed||42},msg.compareRuns!=null?{runs:msg.compareRuns}:null))
:__wmods.team_rec_core.evaluateBanOptimizationAlert(gd,msg.battles||[],Boolean(msg.gauntlet),msg.recTeam||[],msg.liveBansByUid||{},msg.moveNamesZh||{},{runs:(msg.optSim&&msg.optSim.runs)||msg.compareRuns||120,seed:msg.seed||42,speedFarm:Boolean(msg.speedFarm),optSim:msg.optSim||null
})
const elapsedMs=(typeof performance!=="undefined"&&performance.now?performance.now():Date.now()) - t0
self.postMessage({reqId,ok:true,action:"evaluate_bans",banAlert,elapsedMs})
return
}
const onProgress=info=>{const pct=Math.max(0,Math.min(99,Math.round(Number(info&&info.pct)||0)))
const label=info&&info.label?String(info.label):""
self.postMessage({reqId,type:"progress",pct,label})
}
onProgress({pct:2,label:"加载战斗数据"})
const gd=ensureGameData(msg.packJson||msg.pack,msg.pokemonNamesZh)
const recommendReq=msg.recommendReq
const globalRecommendReq=msg.globalRecommendReq||null
const lowWinThreshold=msg.lowWinThreshold!=null?Number(msg.lowWinThreshold):0.05
const reqMode=String((recommendReq&&recommendReq.mode)||"recommend")
if(reqMode==="recommend"){const result=await __wmods.teambuilder.recommendFromRequestAsync(gd,recommendReq,{onProgress},evaluateJobs)
const topRec=result&&result.recommendations&&result.recommendations[0]?result.recommendations[0]:null
const boxWinRate=topRec?Number(topRec.win_rate)||0:0
const needGlobal=false
let banAlert={showAlert:false,hasDiff:false,reason:"no_win",liveWinRate:null,optWinRate:null,deltaWinRate:0,items:[],diffItems:[]
}
if(boxWinRate>0&&topRec&&topRec.team&&topRec.team.length){onProgress({pct:needGlobal?94:97,label:"校验变化技收益"})
banAlert=__wmods.team_rec_core.evaluateBanOptimizationAlert(gd,recommendReq.battles||[],Boolean(recommendReq.gauntlet),topRec.team,msg.liveBansByUid||{},msg.moveNamesZh||{},{runs:(topRec.sim&&topRec.sim.runs)||(recommendReq.search&&recommendReq.search.final_runs)||msg.compareRuns||120,seed:(recommendReq.search&&recommendReq.search.seed)||42,speedFarm:Boolean(recommendReq&&recommendReq.speed_farm),optSim:topRec.sim||null
})
}
let globalResult=null
if(needGlobal){onProgress({pct:95,label:"当前胜率偏低，正在计算全局参考阵容"})
globalResult=await __wmods.teambuilder.recommendFromRequestAsync(gd,(top=>top&&top.team&&top.team.length&&globalRecommendReq.growth?{...globalRecommendReq,base_hint:top.team.map(m=>({uid:m.uid,id:m.id,level:m.orig_level||m.level,rank:m.orig_rank!=null?m.orig_rank:m.rank||0,ban:m.ban||[]}))}:globalRecommendReq)(topRec),{
onProgress:info=>{
const gPct=95 + Math.round((Number(info&&info.pct)||0)*0.04)
const gLabel=info&&info.label?"全局参考：" + info.label:"正在计算全局参考阵容"
onProgress({pct:gPct,label:gLabel})
}
},evaluateJobs)
}
const elapsedMs=(typeof performance!=="undefined"&&performance.now?performance.now():Date.now()) - t0
self.postMessage({reqId,ok:true,action:"recommend",result,banAlert,globalResult,elapsedMs})
return
}
onProgress({pct:12,label:"构建模式模拟参数"})
const result=reqMode==="recommend_underground"?await __wmods.side_modes.recommendUndergroundFromRequestCo(gd,recommendReq,{onProgress}):reqMode==="recommend_tower"?await __wmods.side_modes.recommendTowerFromRequestCo(gd,recommendReq,{onProgress}):__wmods.side_modes.dispatchSideModeRequest(gd,recommendReq,{onProgress})
const topRaidWin=reqMode==="recommend_raid"?Number(result&&result.recommendations&&result.recommendations[0]&&result.recommendations[0].win_rate)||0:1
const needGlobal=false
onProgress({pct:needGlobal?93:94,label:"校验变化技收益"})
const banAlert=await __wmods.team_rec_core.evaluateSideModeBanOptimizationAlertCo(gd,recommendReq,result,msg.liveBansByUid||{},msg.moveNamesZh||{},{seed:recommendReq.seed||42})
if(reqMode==="recommend_underground"){onProgress({pct:97,label:"评估最优起始层与预计耗时"})
await __wmods.team_rec_core.attachUndergroundAdviceToResultCo(gd,recommendReq,result,{banAlert,liveBansByUid:msg.liveBansByUid||{}
})
}
let globalResult=null
if(needGlobal){onProgress({pct:95,label:"当前胜率偏低，正在计算全局参考阵容"})
globalResult=__wmods.side_modes.dispatchSideModeRequest(gd,globalRecommendReq,{onProgress:info=>{const gPct=95 + Math.round((Number(info&&info.pct)||0)*0.04)
const gLabel=info&&info.label?"全局参考：" + info.label:"正在计算全局参考阵容"
onProgress({pct:gPct,label:gLabel})
}
})
}
const elapsedMs=(typeof performance!=="undefined"&&performance.now?performance.now():Date.now()) - t0
self.postMessage({reqId,ok:true,action:"recommend",result,banAlert,globalResult,elapsedMs})
}catch(err){self.postMessage({reqId,ok:false,error:err&&err.message?String(err.message):String(err)
})
}
}
})(__wmods);
})();
