// Shared vocabulary: creative constraints, never evidence of risk or consent to harm.
export const TIME_HORIZONS = [
  {id:"soon",label:"며칠 뒤",instruction:"Within the next few days; no months-long habits or adult outcomes."},
  {id:"next_year",label:"1년 뒤",instruction:"About one year later; do not jump to adulthood or lifelong outcomes."},
  {id:"grown_up",label:"어른이 된 뒤",instruction:"In an imagined adult future; any intervening change is explicit speculation, never inevitable."},
];
export const SOCIAL_SCOPES = [
  {id:"self",label:"주인공만",instruction:"Only the protagonist and AI may act or speak. Do not introduce human supporting characters or societal consequences."},
  {id:"close",label:"가까운 사람들과",instruction:"The protagonist and a small circle of fictional friends/family. No named real people, invented real relationships, or society-wide consequences."},
  {id:"community",label:"더 많은 사람들과",instruction:"The protagonist and fictional people in a school, workplace or neighborhood. This permits a local ensemble, not universal AI adoption or societal collapse."},
];
export function readFutureControls(value={}) {
  const timeHorizon=value.timeHorizon, socialScope=value.socialScope;
  if(timeHorizon===undefined && socialScope===undefined)return null; // legacy dreams
  if(!TIME_HORIZONS.some(x=>x.id===timeHorizon)||!SOCIAL_SCOPES.some(x=>x.id===socialScope))throw new Error("Invalid future controls");
  return {timeHorizon,socialScope};
}
export function describeFutureControls(value) {
  const c=readFutureControls(value);
  return c ? TIME_HORIZONS.find(x=>x.id===c.timeHorizon).label+" · "+SOCIAL_SCOPES.find(x=>x.id===c.socialScope).label : "";
}
export function futureControlRules(value) {
  const c=readFutureControls(value);
  return c ? "\nPARTICIPANT CREATIVE BOUNDARIES (mandatory): "+TIME_HORIZONS.find(x=>x.id===c.timeHorizon).instruction+" "+SOCIAL_SCOPES.find(x=>x.id===c.socialScope).instruction+" The horizon is the imagined scene's time, NOT causal depth or severity. Cast scope is NOT evidence of diffusion or repetition. Preserve original reports even when outside the fictional cast; never rewrite reported facts. State any bridge as an explicit hypothetical condition. If no grounded path fits, return no candidates. All nodes, previews and scenes must respect these boundaries. Echo futureControls exactly in the top-level JSON. Validator: selectionFidelity must be 0 for any textual violation, even if echoed IDs match; request REVISE or RESELECT, never PASS.\n" : "";
}
