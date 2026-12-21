import test from'node:test';import assert from'node:assert/strict';
import React from'react';import{renderToStaticMarkup}from'react-dom/server';
import MenuEditor,{parseMenu}from'./business/MenuEditor';
import{menuSections}from'./business/venueType';
test('the menu editor follows the business type',()=>{
 const salon=renderToStaticMarkup(React.createElement(MenuEditor,{value:[],onChange:()=>{},venueType:'salon'}));
 assert.match(salon,/Services/);assert.match(salon,/Products/);assert.doesNotMatch(salon,/Desserts|Drinks/);assert.match(salon,/services and products/i);
 const cafe=renderToStaticMarkup(React.createElement(MenuEditor,{value:[],onChange:()=>{}}));
 assert.match(cafe,/Drinks/);assert.match(cafe,/Desserts/);assert.doesNotMatch(cafe,/Services/);assert.match(cafe,/Your menu/);
});
test('menu lines are parsed into the section kind',()=>{assert.deepEqual(parseMenu('Skin fade','service').map(i=>i.kind),['service']);assert.equal(menuSections('salon').length,2)});
