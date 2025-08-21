
require('dotenv').config();
const express = require('express');
const { ethers } = require('ethers');

const PORT = parseInt(process.env.PORT || '3000', 10);
const RPC  = process.env.RPC_HTTP;
if (!RPC) { console.error('Missing RPC_HTTP'); process.exit(1); }

const app = express();
app.use(express.json());

const provider = new ethers.JsonRpcProvider(RPC);


let CHAIN_ID = null;
(async () => {
  try {
    const net = await provider.getNetwork();
    CHAIN_ID = Number(net.chainId);
    const head = await provider.getBlockNumber();
    console.log(`Connected chainId=${CHAIN_ID} head=${head}`);
  } catch (e) {
    console.warn('RPC check failed:', e.message);
  }
})();

/* routes */
app.get('/api/health', (_req,res)=>res.json({ ok:true }));

app.get('/api/network', async (_req,res)=>{
  try {
    const [net, block] = await Promise.all([provider.getNetwork(), provider.getBlockNumber()]);
    res.json({ chainId:Number(net.chainId), latestBlock:block });
  } catch (e) { res.status(500).json({ error:e.message }); }
});

// server account: none configured → return address:null (no error)
app.get('/api/account', (_req,res)=>{
  res.json({ address: null, chainId: CHAIN_ID });
});

app.get('/api/balance/:address', async (req,res)=>{
  const a = (req.params.address || '').trim();
  if (!ethers.isAddress(a)) return res.status(400).json({ error:'Invalid address' });
  try {
    const wei = await provider.getBalance(a);
    res.json({ address:a, wei: wei.toString(), ether: ethers.formatEther(wei) });
  } catch (e) { res.status(500).json({ error:e.message }); }
});

// send-eth is disabled until a server key is added
app.post('/api/send-eth', (_req,res)=>{
  res.status(400).json({ error: 'send-eth disabled (no server PRIVATE_KEY configured)' });
});

app.listen(PORT, ()=>console.log(`API http://localhost:${PORT}`));
