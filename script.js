'use strict';
const KEY = 'pockettrack_transactions_v1';
const form = document.getElementById('transactionForm');
const list = document.getElementById('transactions');
const filter = document.getElementById('filter');
const money = value => new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR'}).format(value);
function loadTransactions(){try{const data = JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(data)?data:[];}catch{return [];}}
let transactions = loadTransactions();
function save(){localStorage.setItem(KEY, JSON.stringify(transactions));}
function render(){
  const income = transactions.filter(t=>t.type==='income').reduce((sum,t)=>sum+t.amount,0);
  const expenses = transactions.filter(t=>t.type==='expense').reduce((sum,t)=>sum+t.amount,0);
  document.getElementById('balance').textContent=money(income-expenses);
  document.getElementById('income').textContent=money(income);
  document.getElementById('expenses').textContent=money(expenses);
  list.replaceChildren();
  const shown=transactions.filter(t=>filter.value==='all'||t.type===filter.value);
  document.getElementById('empty').hidden=shown.length>0;
  shown.forEach(t=>{
    const li=document.createElement('li');li.className='item';
    const info=document.createElement('div');const name=document.createElement('strong');name.textContent=t.description;
    const details=document.createElement('small');details.textContent=`${t.category} • ${t.date}`;
    info.append(name,details);
    const right=document.createElement('div');right.className='right';const val=document.createElement('span');val.className='amount '+(t.type==='income'?'green':'red');val.textContent=(t.type==='income'?'+':'−')+money(t.amount);
    const del=document.createElement('button');del.className='delete';del.type='button';del.textContent='Delete';del.setAttribute('aria-label',`Delete ${t.description}`);
    del.addEventListener('click',()=>{transactions=transactions.filter(item=>item.id!==t.id);save();render();});
    right.append(val,del);li.append(info,right);list.append(li);
  });
}
form.addEventListener('submit',event=>{
  event.preventDefault();
  const description=document.getElementById('description').value.trim();
  const amount=Number(document.getElementById('amount').value);
  if(!description||!Number.isFinite(amount)||amount<=0||amount>100000000){alert('Enter a description and a valid positive amount.');return;}
  transactions.unshift({id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random(),description,amount:Math.round(amount*100)/100,type:document.getElementById('type').value,category:document.getElementById('category').value,date:new Date().toLocaleDateString('en-IN')});
  save();form.reset();render();
});
filter.addEventListener('change',render);
document.getElementById('clearBtn').addEventListener('click',()=>{if(transactions.length&&confirm('Delete all transactions?')){transactions=[];save();render();}});
render();
