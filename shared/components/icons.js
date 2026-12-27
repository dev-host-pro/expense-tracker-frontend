const paths={
 chevron:'m6 9 6 6 6-6',
 calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4M8 14h2m3 0h2m-7 3h2',
 card:'M2 5h20v14H2zM2 10h20M6 15h4',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2q0-5 8-5t8 5v2',
 house:'M3 10l9-8 9 8v10q0 1-1 1h-5v-7H9v7H4q-1 0-1-1Z',
 wallet:'M20 9V7H5a2 2 0 0 1 0-4h12v4M3 5v14q0 2 2 2h15v-5m1-5h-5a2.5 2.5 0 0 0 0 5h5Z',
 plus:'M12 4v16M4 12h16',x:'M5 5l14 14M19 5 5 19',back:'M20 12H4m7-7-7 7 7 7',arrow:'M3 12h18m-7-7 7 7-7 7',menu:'M3 6h18M3 12h18M3 18h18',
 bell:'M5 10a7 7 0 0 1 14 0q0 5 2 7H3q2-2 2-7M10 20q2 3 4 0',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l3 2',
 chart:'M4 20v-7m7 7V4m8 16V9',up:'M5 18 18 5H7m11 0v11',down:'M19 6 6 19h11M6 19V8',
 meal:'M3 3v6q3 4 6 0V3M6 3v18M19 3q-6 3-5 11h5m0-11v18',
 bag:'M4 7h16l1 14H3ZM8 10V6a4 4 0 0 1 8 0v4',car:'M3 18v-6l3-7h12l3 7v6ZM4 12h16M6 15h2m8 0h2M6 18v2m12-2v2',
 bill:'M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 8h6m-6 5h4',
 heart:'M12 21 3 12C-2 4 8 0 12 7c4-7 14-3 9 5Z',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 play:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 8l6 4-6 4Z',
 plane:'m3 10 7-1 7-6q6-2 3 4l-6 6v7l-2 1-3-6-5-3Z',
 dots:'M5 12h1m5 0h1m5 0h1',brief:'M3 8h18v12H3ZM8 8V4h8v4M3 12q9 4 18 0',
 pen:'m4 15 12-12 5 5L9 20l-6 1Z',shop:'M3 11l2-7h14l2 7H3Zm2 0v10h14V11',
 bank:'M2 9l10-6 10 6ZM6 12v6m6-6v6m6-6v6M3 21h18',
 cash:'M2 5h20v14H2ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 gift:'M3 8h18v5H3ZM5 13v8h14v-8M12 8v13m0-13C2 8 7-3 12 8c5-11 10 0 0 0',
 trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 shield:'M12 2 4 5v7q0 6 8 10 8-4 8-10V5ZM8 12l3 3 5-6',
 check:'m4 12 5 5L20 6',target:'M21 12a9 9 0 1 1-9-9m5 9a5 5 0 1 1-5-5m0 5 9-9m-1 5h-4V4'
}
export function icon(name,size=21){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 const path=document.createElementNS(svg.namespaceURI,'path')
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',width:size,height:size,fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':true}))svg.setAttribute(k,v)
 path.setAttribute('d',paths[name]||paths.wallet);svg.append(path);return svg
}
