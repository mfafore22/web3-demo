import { useState } from "react";


const J = async r => { const ct=r.headers.get("content-type")||""; const x=ct.includes("json")?await r.json():await r.text(); if(!r.ok) throw new Error(typeof x==="string"?x:x?.error||r.statusText); if(typeof x==="string") throw new Error("Expected JSON"); return x; };
const get  = p => fetch(p).then(J);
const post = (p,b) => fetch(p,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}).then(J);
const isAddr = a => /^0x[a-fA-F0-9]{40}$/.test((a||"").trim());


const S = {
  page:{fontFamily:"system-ui, sans-serif",maxWidth:980,margin:"28px auto",padding:"0 16px"},
  grid:{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16},
  card:{border:"1px solid #e5e7eb",borderRadius:14,padding:16,boxShadow:"0 1px 2px rgba(0,0,0,.04)"},
  h:{margin:"0 0 10px 0",fontSize:18},
  row:{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"},
  input:{flex:"1 1 260px",padding:"10px 12px",border:"1px solid #ccc",borderRadius:10},
  btn:{padding:"10px 14px",border:"1px solid #bbb",borderRadius:10,background:"#fff",cursor:"pointer"},
  btnWarn:{padding:"10px 14px",border:"1px solid #d33",borderRadius:10,background:"#fff5f5",color:"#b00",cursor:"pointer"},
  pre:{background:"#fafafa",border:"1px dashed #e5e7eb",borderRadius:10,padding:12,whiteSpace:"pre-wrap",marginTop:10}
};

function Card({ title, children }) {
  return <section style={S.card}><h3 style={S.h}>{title}</h3>{children}</section>;
}

export default function App(){
  const [server,setServer]=useState(),[user,setUser]=useState(),[net,setNet]=useState();
  const [addr,setAddr]=useState(""),[bal,setBal]=useState();
  const [to,setTo]=useState(""),[eth,setEth]=useState("0.001"),[tx,setTx]=useState();

  return (
    <div style={S.page}>
      <h2 style={{margin:"0 0 8px 0"}}>Web3 Dashboard</h2>
      <p style={{color:"#6b7280"}}>Calls go to <code>/api/*</code> via Vite proxy.</p>

      <div style={S.grid}>
        <Card title="Accounts">
          <div style={S.row}>
            <button style={S.btn} onClick={async()=>{try{setServer(await get("/api/account"))}catch(e){setServer({error:e.message})}}}>Server account</button>
            <button style={S.btn} onClick={async()=>{
              if(!window.ethereum) return setUser({error:"Install MetaMask"});
              try{
                const [a]=await window.ethereum.request({method:"eth_requestAccounts"});
                const c=parseInt(await window.ethereum.request({method:"eth_chainId"}),16);
                setUser({address:a,chainId:c});
              }catch(e){ setUser({error:e.message}); }
            }}>Connect wallet</button>
          </div>
          <pre style={S.pre}>{JSON.stringify({server,user},null,2)}</pre>
        </Card>

        <Card title="Network">
          <div style={S.row}>
            <button style={S.btn} onClick={async()=>{try{setNet(await get("/api/network"))}catch(e){setNet({error:e.message})}}}>Load network</button>
          </div>
          <pre style={S.pre}>{JSON.stringify(net??"—",null,2)}</pre>
        </Card>
      </div>

      <div style={{height:16}} />

      <div style={S.grid}>
        <Card title="Balance">
          <div style={S.row}>
            <input style={S.input} placeholder="0x address" value={addr} onChange={e=>setAddr(e.target.value)} />
            <button style={S.btn} onClick={async()=>{
              if(!isAddr(addr)) return setBal({error:"Invalid address"});
              try{ setBal(await get(`/api/balance/${addr.trim()}`)); }catch(e){ setBal({error:e.message}); }
            }}>Get</button>
          </div>
          <pre style={S.pre}>{JSON.stringify(bal??"—",null,2)}</pre>
        </Card>

        <Card title="Send ETH (testnets)">
          <div style={S.row}>
            <input style={S.input} placeholder="recipient 0x..." value={to} onChange={e=>setTo(e.target.value)} />
            <input style={{...S.input,maxWidth:140}} placeholder="0.001" value={eth} onChange={e=>setEth(e.target.value)} />
            <button style={S.btnWarn} onClick={async()=>{
              if(!isAddr(to)) return setTx({error:"Invalid recipient"});
              if(!eth) return setTx({error:"Enter amount"});
              try{ setTx(await post("/api/send-eth",{to:to.trim(),valueEth:eth,confirmations:1})); }catch(e){ setTx({error:e.message}); }
            }}>Send</button>
          </div>
          <pre style={S.pre}>{JSON.stringify(tx??"—",null,2)}</pre>
        </Card>
      </div>
    </div>
  );
}
