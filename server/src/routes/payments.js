const router = require('express').Router();
const pool = require('../db/pool');
router.get('/',async(req,res,next)=>{try{const [rows]=await pool.query('SELECT p.*,f.name AS farmer_name FROM farmer_payments p JOIN farmers f ON f.id=p.farmer_id ORDER BY p.id DESC LIMIT 200');res.json(rows);}catch(e){next(e);}});
router.get('/balances',async(req,res,next)=>{try{const [rows]=await pool.query(`SELECT f.id,f.name,COALESCE((SELECT SUM(c.total_amount) FROM milk_collections c WHERE c.farmer_id=f.id),0) AS earned,COALESCE((SELECT SUM(p.amount) FROM farmer_payments p WHERE p.farmer_id=f.id),0) AS paid FROM farmers f ORDER BY f.name`);res.json(rows.map(r=>({...r,balance:(Number(r.earned)-Number(r.paid)).toFixed(2)})));}catch(e){next(e);}});
router.post('/',async(req,res,next)=>{try{
 const id=Number(req.body.farmer_id),amount=Number(req.body.amount),date=req.body.payment_date;
 if(!Number.isInteger(id)||id<1||!Number.isFinite(amount)||amount<=0||!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return res.status(400).json({message:'Farmer ID, positive amount and payment date required.'});
 const [farmers]=await pool.query('SELECT id FROM farmers WHERE id=?',[id]);if(!farmers.length)return res.status(404).json({message:'Farmer not found.'});
 const [result]=await pool.query('INSERT INTO farmer_payments(farmer_id,amount,payment_date,reference) VALUES(?,?,?,?)',[id,amount,date,req.body.reference||null]);res.status(201).json({id:result.insertId});
}catch(e){next(e);}});
module.exports = router;
