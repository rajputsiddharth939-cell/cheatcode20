export default function handler(req,res){res.statusCode=404;res.setHeader?.('Content-Type','application/json');res.end(JSON.stringify({error:'Not found'}))}
