const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, 'Code.gs'), 'utf8');
const context = vm.createContext({console});
vm.runInContext(source, context);
const call = expression => vm.runInContext(expression, context);

assert.equal(call("pesoEmGramas_('1 kg')"), 1000);
assert.equal(call("pesoEmGramas_('500 g')"), 500);
assert.equal(call("pesoEmGramas_('250g')"), 250);
assert.equal(call("pesoEmGramas_('5 kg')"), 5000);

call(`catalogoTeste = {
  produtos: [
    {produtoId:'P1000', codigoInterno:'CDC-GOU-GRA-1KG-MD', sku:'CDC-GOU-GRA-1KG-MD', produto:'Gourmet', linha:'Gourmet', formato:'Grãos', peso:'1 kg', torra:'Média'},
    {produtoId:'P500', codigoInterno:'CDC-GOU-GRA-500G-MD', sku:'CDC-GOU-GRA-500G-MD', produto:'Gourmet', linha:'Gourmet', formato:'Grãos', peso:'500 g', torra:'Média'},
    {produtoId:'P250', codigoInterno:'CDC-GOU-GRA-250G-MD', sku:'CDC-GOU-GRA-250G-MD', produto:'Gourmet', linha:'Gourmet', formato:'Grãos', peso:'250 g', torra:'Média'},
    {produtoId:'P500E', codigoInterno:'CDC-GOU-GRA-500G-ES', sku:'CDC-GOU-GRA-500G-ES', produto:'Gourmet', linha:'Gourmet', formato:'Grãos', peso:'500 g', torra:'Escura'}
  ],
  codigos: [{codigo:'7890000000001', tipo:'EAN IMPRESSO', skus:['CDC-GOU-GRA-1KG-MD','CDC-GOU-GRA-500G-MD']}]
}`);

assert.equal(call("resolverProdutoLido_(catalogoTeste,'CDC-GOU-GRA-500G-MD',null,false).produto.produtoId"), 'P500');
assert.equal(call("resolverProdutoLido_(catalogoTeste,'7890000000001',null,false).ambiguo"), true);
assert.equal(call("resolverProdutoLido_(catalogoTeste,'7890000000001',catalogoTeste.produtos[0],true).produto.produtoId"), 'P1000');
assert.equal(call("mesmaFamilia_(catalogoTeste.produtos[0],catalogoTeste.produtos[1])"), true);
assert.equal(call("mesmaFamilia_(catalogoTeste.produtos[0],catalogoTeste.produtos[3])"), false);

call(`itemTeste = {data:{ItemID:'ITEM-1', ProdutoID:'P1000', QuantidadePedida:1}}; itensTeste=[itemTeste]; confsTeste=[]`);
assert.equal(call("escolherItemParaProduto_(itensTeste,catalogoTeste.produtos[1],catalogoTeste,confsTeste).data.ItemID"), 'ITEM-1');
call("confsTeste.push({ItemID:'ITEM-1',ProdutoID:'P500',CodigoLido:'CDC-GOU-GRA-500G-MD',Resultado:'CORRETO'})");
assert.equal(call("gramasConferidasItem_(itemTeste.data,confsTeste,catalogoTeste)"), 500);
assert.equal(call("escolherItemParaProduto_(itensTeste,catalogoTeste.produtos[1],catalogoTeste,confsTeste).data.ItemID"), 'ITEM-1');
call("confsTeste.push({ItemID:'ITEM-1',ProdutoID:'P500',CodigoLido:'CDC-GOU-GRA-500G-MD',Resultado:'CORRETO'})");
assert.equal(call("gramasConferidasItem_(itemTeste.data,confsTeste,catalogoTeste)"), 1000);
assert.equal(call("escolherItemParaProduto_(itensTeste,catalogoTeste.produtos[1],catalogoTeste,confsTeste).data.ItemID"), 'ITEM-1');

call(`confs250 = [
  {ItemID:'ITEM-1',ProdutoID:'P250',CodigoLido:'CDC-GOU-GRA-250G-MD',Resultado:'CORRETO'},
  {ItemID:'ITEM-1',ProdutoID:'P250',CodigoLido:'CDC-GOU-GRA-250G-MD',Resultado:'CORRETO'},
  {ItemID:'ITEM-1',ProdutoID:'P250',CodigoLido:'CDC-GOU-GRA-250G-MD',Resultado:'CORRETO'},
  {ItemID:'ITEM-1',ProdutoID:'P250',CodigoLido:'CDC-GOU-GRA-250G-MD',Resultado:'CORRETO'}
]`);
assert.equal(call("gramasConferidasItem_(itemTeste.data,confs250,catalogoTeste)"), 1000);

console.log('OK: 1 kg, 2x500 g, 4x250 g, EAN ambíguo e torra incompatível.');
