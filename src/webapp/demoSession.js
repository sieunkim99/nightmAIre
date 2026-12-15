import {mergeDreams} from "./store.js";

// Browser-memory only: no fetch, participant codes, localStorage or research writes.
export function createDemoSession(role, examples) {
  if(!["child","parent"].includes(role))throw new Error("Invalid demo role");
  const pool=examples.filter(d=>role==="parent"?d.role==="parent":d.role!=="parent").slice(0,3);
  let state={startedAt:Date.now(),directorIntroSeen:false,dreams:[]};
  const view=()=>structuredClone({role,name:role==="child"?"미리보기":"보호자",band:role==="child"?"concrete":"parent",state,family:{mates:[]}});
  function advance(d){
    if(d.status!=="brewing")return d;
    return {...d,status:"choosing",demo:true,candidates:pool.map(n=>({id:n.id,title:n.title,preview:"예시 꿈 · "+n.premise}))};
  }
  return {
    view,
    persist(incoming,onStatus){
      state={...incoming,dreams:mergeDreams(incoming.dreams||[],state.dreams).map(advance)};
      onStatus?.("saved");
    },
    async sync(){return view();},
    async retry(id){state.dreams=state.dreams.map(d=>d.id===id?advance({...d,status:"brewing"}):d);return view();},
    async choose(id,selection){
      const d=state.dreams.find(x=>x.id===id);
      if(!d||d.status!=="choosing")throw new Error("다시 꿈 목록에서 골라 주세요.");
      if(selection.skip){d.status="skipped";return view();}
      const example=pool.find(n=>n.id===selection.candidateId);
      if(!example)throw new Error("목록에 있는 예시를 골라 주세요.");
      const {id:exampleId,role:exampleRole,...nightmare}=structuredClone(example);
      Object.assign(d,{status:"arrived",nightmare,temp:true,arrivedAt:Date.now()});
      return view();
    },
  };
}
