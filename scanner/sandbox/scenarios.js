// Safe local simulations. No network, no malware, no arbitrary commands.
const S={
 "credential-stuffing":["[SIM] login burst from fake identities","[ACTION] rate-limit + MFA challenge","[BLOCKED] credential stuffing stopped"],
 xss:["[SIM] script injection attempt in fake form","[ACTION] CSP + output encoding","[BLOCKED] XSS payload neutralised"],
 tracker:["[SIM] tracker fires before consent","[ACTION] consent gate holds tags","[BLOCKED] pre-consent tracking stopped"],
 ransomware:["[SIM] fake files renamed in sandbox folder","[ACTION] isolation + snapshot restore","[CONTAINED] ransomware behaviour contained"],
 miner:["[SIM] CPU spike from fake miner script","[ACTION] SRI/CSP removes unknown script","[REMOVED] cryptominer removed"]};
export async function runSandbox(name="all"){
 const names=name==="all"?Object.keys(S):[name];
 for(const n of names){ if(!S[n]) throw new Error("Unknown scenario: "+n+". Use: "+Object.keys(S).join(", "));
  console.log("\n▶ "+n+" (safe simulation, local only)");
  for(const line of S[n]){ console.log("  "+line); await new Promise(r=>setTimeout(r,120)); } }
 console.log("\nSandbox complete. No network, no real malware, no external target."); }
