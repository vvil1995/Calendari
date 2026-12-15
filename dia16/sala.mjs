const url='https://oxphchlqneroocjnokca.supabase.co';
const key='sb_publishable_1t8pHm2-DqkA0a4ygmJnNA_QoHJIaUd';
export function connect(test){
  if(!globalThis.supabase)throw Error('No s’ha pogut carregar la connexió.');
  const db=globalThis.supabase.createClient(url,key,{auth:{storageKey:'champions-auth-'+(test?'test':'real')}});
  let auth;
  function authenticate(){
    return auth??=(async()=>{
      const session=await db.auth.getSession();
      if(session.error)throw session.error;
      if(!session.data.session){
        const result=await db.auth.signInAnonymously();
        if(result.error)throw result.error;
      }
    })().catch(error=>{auth=null;throw error;});
  }
  return async (p_action,p_payload)=>{
    await authenticate();
    const {data,error}=await db.rpc('champions_room',{p_action,p_payload,p_test:test});
    if(error){
      if(error.code==='PGRST202'||error.code==='42883')throw Error('Les sales en línia encara s’han d’activar a Supabase.');
      throw Error(error.message);
    }
    return data;
  };
}
