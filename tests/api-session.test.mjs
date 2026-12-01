import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../js/skinscope-api.js',import.meta.url),'utf8');
test('a temporary server outage never erases a saved authentication token',async()=>{
 let token='saved-token';const window={SKINSCOPE_API_URL:'https://example.test',dispatchEvent(){}};
 const context={window,localStorage:{getItem:()=>token,setItem:(_,v)=>token=v,removeItem:()=>token=''},CustomEvent:class{},fetch:async()=>{throw new Error('offline');}};
 vm.runInNewContext(source,context);const result=await window.SkinScopeApi.getSession();assert.equal(result.unavailable,true);assert.equal(token,'saved-token');
 context.fetch=async()=>({ok:false,status:401,json:async()=>({message:'Session expired'})});await window.SkinScopeApi.getSession();assert.equal(token,'');
});
